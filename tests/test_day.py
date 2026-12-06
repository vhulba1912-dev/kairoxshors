import os,json,make
def setup(tmp_path,monkeypatch):
    d=tmp_path/'ep';d.mkdir();monkeypatch.setattr(make,'D',lambda ep:str(d));ran=[]
    outs={'build':'story.json','render':'video.mp4','mix':'ep.mp4','qa':'qa.json','package':'package.md'}
    def stage(name):
        def f(ep,*a,**k):
            ran.append(name);p=d/outs[name]
            p.write_text(json.dumps({'PASS':True}) if name=='qa' else 'x')
            return True
        return f
    monkeypatch.setattr(make,'STAGES',{k:stage(k) for k in outs});monkeypatch.setattr(make,'stage_output',lambda ep,s:str(d/outs[s]))
    return d,ran
def test_day_runs_all_stages_once(tmp_path,monkeypatch):
    d,ran=setup(tmp_path,monkeypatch);make.day(['ep']);assert ran==['build','render','mix','qa','package']
    ran.clear();make.day(['ep']);assert ran==[]
def test_day_resumes_and_reruns_missing(tmp_path,monkeypatch):
    d,ran=setup(tmp_path,monkeypatch);(d/'.done').mkdir()
    (d/'.done'/'build').write_text(make.inputs_hash('ep'));(d/'.done'/'render').write_text('')
    (d/'story.json').write_text('x')          # build output present, render output missing
    make.day(['ep']);assert ran==['render','mix','qa','package']
def test_day_stops_episode_on_qa_fail(tmp_path,monkeypatch):
    d,ran=setup(tmp_path,monkeypatch);monkeypatch.setitem(make.STAGES,'qa',lambda ep:ran.append('qa') or False)
    r=make.day(['ep']);assert ran==['build','render','mix','qa'] and r['ep']['qa']=='FAIL'
def test_rerun_stage_invalidates_later_stages(tmp_path,monkeypatch):
    d,ran=setup(tmp_path,monkeypatch);make.day(['ep']);ran.clear()
    os.remove(d/'.done'/'build')              # e.g. beats edited: rebuild
    make.day(['ep']);assert ran==['build','render','mix','qa','package']

def test_failed_stage_does_not_leave_stale_markers(tmp_path,monkeypatch):
    d,ran=setup(tmp_path,monkeypatch);make.day(['ep']);ran.clear()
    os.remove(d/'.done'/'build')
    def bad_render(ep,*a,**k):ran.append('render');raise SystemExit('render failed')
    monkeypatch.setitem(make.STAGES,'render',bad_render)
    make.day(['ep']);ran.clear()
    r=make.day(['ep']);assert ran[:1]==['render'] and r['ep']['render']=='FAIL'

def test_qa_skipped_only_when_passed(tmp_path,monkeypatch):
    d,ran=setup(tmp_path,monkeypatch);make.day(['ep']);ran.clear()
    (d/'qa.json').write_text(json.dumps({'PASS':False}))
    make.day(['ep']);assert ran==['qa','package']

def test_beats_edit_triggers_rebuild(tmp_path,monkeypatch):
    d,ran=setup(tmp_path,monkeypatch);(d/'beats.json').write_text('{"a":1}')
    make.day(['ep']);ran.clear()
    (d/'beats.json').write_text('{"a":2}')
    make.day(['ep']);assert ran==['build','render','mix','qa','package']

def test_day_survives_any_stage_error(tmp_path,monkeypatch):
    d,ran=setup(tmp_path,monkeypatch)
    def boom(ep,*a,**k):raise RuntimeError('ffmpeg died')
    monkeypatch.setitem(make.STAGES,'mix',boom)
    r=make.day(['ep','ep']);assert r['ep']['mix']=='FAIL'
