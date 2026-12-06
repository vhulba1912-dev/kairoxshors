"""Story ideas: arcs (ideas.md) x bosses (drawn in chars.js) x settings (scenes.ANCHORS), minus what log.md already used.
python engine/ideas.py  -> 5 candidates, open cliffhangers (series.md) first. The agent writes hooks/titles for them."""
import os,re,itertools
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def read(root=ROOT):
    t=lambda f:open(os.path.join(root,f)).read() if os.path.exists(os.path.join(root,f)) else ''
    arcs=re.findall(r'^## (.+?)\s*$',t('ideas.md'),re.M)
    opn=[re.sub(r'\s*\([^)]*\)\s*$','',x).strip() for x in re.findall(r'^- \[open\] (.+)$',t('series.md'),re.M)]
    used=set()
    for row in t('log.md').splitlines():
        c=[x.strip() for x in row.strip('|').split('|')]
        if len(c)>=4 and c[0] not in ('ep','') and not c[0].startswith('-'):used.add((c[1],c[2],c[3]))
    return arcs,opn,used
def unused_combos(arcs,bosses,settings,used):
    return [c for c in itertools.product(arcs,bosses,settings) if c not in used]
def candidates(arcs,bosses,settings,used,open_threads,n=5):
    ub={b for _,b,_ in used};us={s for _,_,s in used};ua={a for a,_,_ in used}
    pool=sorted(unused_combos(arcs,bosses,settings,used),key=lambda c:-((c[1] not in ub)+(c[2] not in us)+(c[0] not in ua)))
    out=[{'thread':th,'arc':'watcher reveal' if 'watch' in th.lower() else pool[0][0],'boss':pool[i][1] if pool else 'hen','setting':pool[i][2] if pool else 'nest'} for i,th in enumerate(open_threads[:n])]
    out+=[{'thread':None,'arc':a,'boss':b,'setting':s} for a,b,s in pool[len(out):][:n-len(out)]]
    return out
def drawn_bosses():
    js=open(os.path.join(ROOT,'engine','chars.js')).read();return [b for b in ('hen','duck','owl','swan') if re.search(rf'export function {b}\b',js)]
if __name__=='__main__':
    import sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import scenes
    a,o,u=read()
    for i,c in enumerate(candidates(a,drawn_bosses(),list(scenes.ANCHORS),u,o),1):print(i,c)
