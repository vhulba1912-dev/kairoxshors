import ideas
def test_unused_combos_excludes_used():
    c=ideas.unused_combos(['lost egg','sacrifice'],['hen','duck'],['nest'],{('lost egg','hen','nest')})
    assert ('lost egg','hen','nest') not in c and len(c)==3
def test_open_cliffhanger_first():
    out=ideas.candidates(['lost egg','sacrifice'],['hen','duck'],['nest'],set(),['Part 3: who was watching?'],n=3)
    assert out[0]['thread']=='Part 3: who was watching?' and len(out)==3
def test_prefers_new_boss_and_setting():
    used={('lost egg','hen','nest')}
    out=ideas.candidates(['lost egg','sacrifice'],['hen','duck'],['nest','pond'],used,[],n=2)
    assert out[0]['boss']=='duck' or out[0]['setting']=='pond'
def test_parse_files(tmp_path):
    (tmp_path/'ideas.md').write_text('# Arcs\n## lost egg\nbeats: hook carry\n## sacrifice\nbeats: hook\n')
    (tmp_path/'series.md').write_text('- [open] Part 3: who was watching? (ep02_hatched)\n- [done] Part 2 (ep01)\n')
    (tmp_path/'log.md').write_text('| ep | arc | boss | setting | status |\n|---|---|---|---|---|\n| ep02_hatched | lost egg | hen | nest | posted |\n')
    a,o,u=ideas.read(str(tmp_path))
    assert a==['lost egg','sacrifice'] and o==['Part 3: who was watching?'] and u=={('lost egg','hen','nest')}

def test_main_offers_every_setting():
    import compile
    assert ideas.all_settings()==list(compile.SETTINGS)
