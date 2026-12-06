"""Layout checks on episodes/<ep>/layout.json (frames: {t, caps:[{text,line,box}], heads:[box], chars:[box]}).
Each check returns the times (s) that fail. Pure functions; make.py qa wires them in."""
def _area(b):return max(0,b['x1']-b['x0'])*max(0,b['y1']-b['y0'])
def _inter(a,b):return _area({'x0':max(a['x0'],b['x0']),'y0':max(a['y0'],b['y0']),'x1':min(a['x1'],b['x1']),'y1':min(a['y1'],b['y1'])})

def face_overlap(layout,frac=0.15):
    """a caption covers more than `frac` of a head"""
    return [f['t'] for f in layout if any(_inter(h,c)>frac*_area(h) for h in f['heads'] for c in f['caps'] if _area(h))]

def caption_linger(layout,lines,cuts,slack=0.4):
    """a caption still up `slack` s after its line ended, or carried across a shot cut after its line ended"""
    bad=[]
    for f in layout:
        for c in f['caps']:
            e=lines[c['line']][1]
            if f['t']>e+slack or any(e<=x<=f['t'] for x in cuts if f['t']>e):bad.append(f['t']);break
    return bad

def head_crop(layout,w=1080,min_dur=0.45):
    """a head cut by the left/right/top frame edge for at least min_dur s (start times of each run)"""
    out=[];run={}
    for f in layout:
        now={h['id'] for h in f['heads'] if (h['x0']<0<h['x1']) or (h['x0']<w<h['x1']) or (h['y0']<0<h['y1'])}
        for i in list(run):
            if i not in now:del run[i]
        for i in now:
            s=run.setdefault(i,f['t'])
            if f['t']-s>=min_dur and s not in out:out.append(s)
    return out

def like_position(story,T,duration):
    """fraction of the video at which the like prompt's shot starts"""
    for s in story['shots']:
        if any(o.get('type')=='like' for o in s.get('over',[])):return T(s['at'])/duration
    return None
