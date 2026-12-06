import checks
def fr(t,caps=(),heads=(),chars=()):return {'t':t,'caps':list(caps),'heads':list(heads),'chars':list(chars)}
CAP={'text':'IT WAS HERS','line':'a','x0':300,'y0':1290,'x1':780,'y1':1410}
def test_face_overlap():
    L=[fr(3.0,[CAP],[{'id':'H','x0':400,'y0':900,'x1':700,'y1':1200}]),
       fr(4.0,[CAP],[{'id':'H','x0':400,'y0':1100,'x1':700,'y1':1400}])]
    assert checks.face_overlap(L)==[4.0]
def test_face_touching_edge_ok():   # <15% of the head inside the caption box is fine
    L=[fr(4.0,[CAP],[{'id':'H','x0':400,'y0':1000,'x1':700,'y1':1300}])]
    assert checks.face_overlap(L)==[]
def test_caption_linger_across_cut():
    lines={'k':[29.0,30.0,'It never forgot...']};cap=dict(CAP,line='k')
    L=[fr(30.1,[cap]),fr(30.25,[cap])]
    assert checks.caption_linger(L,lines,cuts=[30.2])==[30.25]
    assert checks.caption_linger(L,lines,cuts=[])==[]
def test_caption_linger_too_long():
    lines={'k':[29.0,30.0,'x']};cap=dict(CAP,line='k')
    assert checks.caption_linger([fr(30.5,[cap])],lines,cuts=[],slack=0.4)==[30.5]
def test_head_crop_needs_duration():
    h={'id':'K','x0':900,'y0':400,'x1':1150,'y1':700}
    short=[fr(1+i/6,heads=[h]) for i in range(2)]
    long=[fr(1+i/6,heads=[h]) for i in range(4)]
    assert checks.head_crop(short)==[]
    assert checks.head_crop(long)==[1.0]
def test_like_position():
    st={'shots':[{'at':0},{'at':10.9,'over':[{'type':'like'}]}]}
    assert abs(checks.like_position(st,lambda x:x,32.1)-10.9/32.1)<1e-9
def test_head_fully_offscreen_is_not_a_crop():
    h={'id':'K','x0':1378,'y0':400,'x1':2261,'y1':700}
    assert checks.head_crop([fr(1+i/6,heads=[h]) for i in range(6)])==[]
def test_head_crop_top_edge():   # a comb/head cut by the top of the frame is a crop too
    h={'id':'H','x0':300,'y0':-40,'x1':800,'y1':500}
    assert checks.head_crop([fr(1+i/6,heads=[h]) for i in range(4)])==[1.0]
