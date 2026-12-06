"""Scene types: ctx -> {'shots':[...], 'sfx':[...], 'fx':{...}, 'music':[...], 'mood':str, 'whip':bool}. See compile.py for ctx."""
MOOD={'hook':'sad','carry':'warm','hatch':'warm','talk':'warm','like':'warm','chase':'tense','turn':'still','freeze':'still',
      'reunion':'hope','sacrifice':'sad','watcher':'eerie','comment':'eerie','loop':'eerie','react':'sad','wide':'sad'}
def wide(ctx):
    return {'shots':[{'at':ctx['rel'](ctx['start']),'light':ctx['light'],'cam':{'pos':[-1.5,4.2,46],'look':[-2.4,1.2,55],'fov':50},
                      'chars':[{'id':'K','x':-1.2,'z':54.6,'mood':'sad'},{'id':'H','x':-3.4,'z':55.8,'mood':'sad'},{'id':'C','x':-2.4,'z':55.2,'mood':'sad'}]}]}
SCENES={'wide':wide}
