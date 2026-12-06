import numpy as np,ears,make,pytest
SR=48000
def test_score_sync():
    assert ears.score_sync([1.0,2.0,3.0],[1.03,2.5,2.98])==[2.0]
def test_ears_finds_click():
    t=np.arange(3*SR)/SR;x=0.2*np.sin(2*np.pi*220*t);x[int(1.5*SR)]+=0.8
    c=ears.find_clicks(x,SR);assert c and abs(c[0]-1.5)<0.05
def test_no_click_on_clean_tone():
    t=np.arange(3*SR)/SR;assert ears.find_clicks(0.5*np.sin(2*np.pi*440*t),SR)==[]
def test_cutoff_detects_clipped_tail():
    t=np.arange(SR)/SR;x=0.4*np.sin(2*np.pi*200*t)          # ends at full level: cut off
    assert ears.is_cut_off(x,SR)
    x2=x*np.clip((0.9-t)/0.2,0,1)                            # fades out: fine
    assert not ears.is_cut_off(x2,SR)
def test_qa_fails_without_ears(monkeypatch):
    monkeypatch.setattr(ears,'PY','/nonexistent/python')
    r=ears.listen('/nonexistent.mp4',[])
    assert r['available'] is False
    assert make.ears_ok({'available':False})is False
def test_click_inside_sfx_window_skipped():
    t=np.arange(3*SR)/SR;x=0.2*np.sin(2*np.pi*220*t);x[int(1.5*SR)]+=0.8
    assert ears.find_clicks(x,SR,skip=[(1.4,2.0)])==[]
