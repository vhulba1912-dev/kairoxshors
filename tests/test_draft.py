import os,json,shutil,subprocess,pytest,make
EP='_t_draft'

def _probe(f):
    o=subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height,r_frame_rate','-of','csv=p=0',f],text=True)
    w,h,r=o.strip().split(',');return int(w),int(h),r

def test_package_refuses_draft():
    d=make.D(EP);os.makedirs(d,exist_ok=True)
    try:
        json.dump({'package':{}},open(d+'/story.json','w'))
        subprocess.run(['ffmpeg','-y','-v','error','-f','lavfi','-i','testsrc=s=540x960:d=1','-pix_fmt','yuv420p',d+'/video.mp4'],check=True)
        with pytest.raises(SystemExit,match='draft video, render final first'):make.package(EP)
        os.remove(d+'/video.mp4')
        with pytest.raises(SystemExit,match='draft video, render final first'):make.package(EP)
    finally:shutil.rmtree(d)

def test_draft_dims():
    out=make.D('ep02_hatched')+'/video_draft.mp4'
    if os.path.exists(out):os.remove(out)
    subprocess.run(make.UVP+['engine/shot.py','ep02_hatched','video','--draft','--range','0','2'],cwd=make.ROOT,check=True,capture_output=True)
    assert _probe(out)==(540,960,'15/1')
    assert int(float(subprocess.check_output(['ffprobe','-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=nb_read_frames','-of','csv=p=0',out])))==30

def test_log_built_appends_once(tmp_path,monkeypatch):
    monkeypatch.setattr(make,'ROOT',str(tmp_path))
    (tmp_path/'log.md').write_text('| ep | arc | boss | setting | status |\n|---|---|---|---|---|\n| ep01 | slow boss | hen | nest | posted |\n')
    b={'arc_name':'watcher reveal','boss':'owl','setting':'snow'}
    make.log_built('ep03_owl',b);make.log_built('ep03_owl',b)
    rows=(tmp_path/'log.md').read_text().splitlines()
    assert rows[-1]=='| ep03_owl | watcher reveal | owl | snow | built |' and len(rows)==4

def test_package_requires_qa_pass():
    d=make.D(EP);os.makedirs(d,exist_ok=True)
    try:
        json.dump({'package':{}},open(d+'/story.json','w'))
        subprocess.run(['ffmpeg','-y','-v','error','-f','lavfi','-i','testsrc=s=1080x1920:d=1','-pix_fmt','yuv420p',d+'/video.mp4'],check=True)
        with pytest.raises(SystemExit,match='QA has not passed'):make.package(EP)
        json.dump({'PASS':False},open(d+'/qa.json','w'))
        with pytest.raises(SystemExit,match='QA has not passed'):make.package(EP)
    finally:shutil.rmtree(d)
