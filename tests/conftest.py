import os,sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path[:0]=[ROOT,os.path.join(ROOT,'engine')]
import pytest
@pytest.fixture
def ep02():return os.path.join(ROOT,'episodes','ep02_hatched')
