import unittest
from heap_census import census,compare
def fixture(nodes):
    return {'snapshot':{'meta':{'node_fields':['type','name','id','self_size'],'node_types':[['object','string','array'],'string','number','number']}},'nodes':nodes,'strings':['Array','secret fixture']}
class CensusTests(unittest.TestCase):
    def test_counts_and_self_size(self):
        a=census(fixture([0,0,1,16,1,1,2,24]))
        self.assertEqual(a['categories']['object'],[1,16])
        self.assertEqual(a['categories']['string'],[1,24])
        self.assertNotIn('string: secret fixture',a['named'])
    def test_delta(self):
        a=census(fixture([0,0,1,16]))
        b=census(fixture([0,0,1,16,0,0,2,32]))
        self.assertEqual(compare(a,b)['largest_named_increases'][0]['delta_self_bytes'],32)
if __name__=='__main__':unittest.main()
