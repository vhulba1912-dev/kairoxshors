import json,os,make
def test_make_imports(ep02):
    tm=json.load(open(os.path.join(ep02,'timing.json')))
    assert abs(make.T('ep02_hatched','a+1.15')-(tm['lines']['a'][0]+1.15))<1e-6
