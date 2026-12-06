import json,pytest,make
def test_comma_variants():
    v=make.comma_variants("The egg he stole was hers.",["he"])
    assert v[0]=="The egg, he stole was hers." and v[1]=="The egg... he stole was hers."
def test_comma_variants_first_word_untouched():
    assert make.comma_variants("Hit like now.",["hit"])[0]=="Hit like now."
def _ep(tmp_path,monkeypatch,miss):
    d=tmp_path/'ep';d.mkdir();json.dump({'lines':[{'id':'f','text':'She was hers.'}]},open(d/'story.json','w'))
    monkeypatch.setattr(make,'D',lambda ep:str(d));calls=[]
    monkeypatch.setattr(make,'_tts',lambda ep,only=None:calls.append(only))
    monkeypatch.setattr(make,'_misheard',lambda ep:dict(miss(len(calls))))
    return d,calls
def test_voice_retries_only_misheard_lines(tmp_path,monkeypatch):
    d,calls=_ep(tmp_path,monkeypatch,lambda n:{'f':['hers']} if n==1 else {})
    make.voice('x');assert calls==[None,['f']]
    assert json.load(open(d/'story.json'))['lines'][0]['say']=="She was, hers."
def test_voice_gives_up_loudly(tmp_path,monkeypatch):
    d,calls=_ep(tmp_path,monkeypatch,lambda n:{'f':['hers']})
    with pytest.raises(SystemExit,match=r"line f still misheard: \['hers'\]"):make.voice('x')
    assert calls==[None,['f'],['f']]
