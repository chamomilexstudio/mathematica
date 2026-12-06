"""Validate the generated graph and link structure plus the determinate self-checks."""
from collections import Counter
from fractions import Fraction
from html.parser import HTMLParser
from itertools import product
from math import gcd
from pathlib import Path
from urllib.parse import urlsplit, unquote
import importlib.util
import json
import unittest

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('build_atlas', ROOT / 'tools/build_atlas.py')
atlas = importlib.util.module_from_spec(spec); spec.loader.exec_module(atlas)
DATA = json.loads((ROOT/'concepts.json').read_text())
BY_ID = {c['id']: c for c in DATA['concepts']}

class Scanner(HTMLParser):
    def __init__(self): super().__init__(); self.ids=[]; self.refs=[]
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if a.get('id'):self.ids.append(a['id'])
        for key in ('href','src'):
            if a.get(key):self.refs.append(a[key])

class AtlasTests(unittest.TestCase):
    def test_graph_and_generation(self):
        self.assertEqual(atlas.validate(DATA), BY_ID)
        self.assertEqual(len(BY_ID), 22)
        self.assertEqual(sum(len(c['prerequisites']) for c in BY_ID.values()), 36)
        self.assertEqual(atlas.build(DATA), (ROOT/'atlas.html').read_text())
    def test_local_links_and_anchors(self):
        pages={}
        for path in ROOT.glob('*.html'):
            s=Scanner();s.feed(path.read_text());pages[path.resolve()]=s
            self.assertEqual(len(s.ids),len(set(s.ids)),str(path))
        for path,s in pages.items():
            for ref in s.refs:
                url=urlsplit(ref)
                if url.scheme or url.netloc:continue
                dest=(path.parent/unquote(url.path)).resolve() if url.path else path
                self.assertTrue(dest.exists(),(path,ref))
                if url.fragment and dest in pages:self.assertIn(unquote(url.fragment),pages[dest].ids,(path,ref))
    def test_numeric_self_checks(self):
        # The arithmetic here independently checks the examples' stated answers.
        answers={'operations':5*7-8,'equality-variables':(22+3)//5,'divisibility':gcd(24,36),'ratios':3*(35//7),'area':8*6-3*2,'sequences':4+11*5,'symmetry':360//6,'rates':int(Fraction(15,25)*60),'expected-value':int(8*Fraction(1,4))}
        for key,value in answers.items():
            self.assertIn(str(value),BY_ID[key]['answer'],key)
        self.assertEqual(Fraction(2,3)-Fraction(1,4),Fraction(5,12));self.assertIn('5/12',BY_ID['fractions']['answer'])
        self.assertEqual((1-4,-2+3),(-3,1));self.assertIn('(−3, 1)',BY_ID['coordinates']['answer'])
        self.assertIn('(−1, 2)',BY_ID['transformations']['answer'])
        outcomes={''.join(t) for t in product('HT',repeat=3) if t.count('H')==2};self.assertEqual(outcomes,{'HHT','HTH','THH'});self.assertTrue(all(o in BY_ID['sample-spaces']['answer'] for o in outcomes))
        self.assertEqual(Fraction(sum(t.count('H')==1 for t in product('HT',repeat=2)),4),Fraction(1,2));self.assertIn('1/2',BY_ID['probability']['answer'])
        a,b={1,3,5},{3,4,5};self.assertEqual(a&b,{3,5});self.assertEqual(a|b,{1,3,4,5})
        for n in range(-10,11):self.assertEqual((n+n+1)%2,1)
    def test_new_foundations(self):
        self.assertEqual({'a','c'}-{'b','c'},{'a'})
        self.assertEqual({'a','b','c','d'}-{'a','c'},{'b','d'})
        for x in range(-5,6):
            self.assertEqual(4*(x-3),4*x-12)
            self.assertEqual(6*x+18,6*(x+3))
        self.assertEqual(Fraction(9-5,3-1),2)
        self.assertEqual(5-2*1,3)
    def test_invalid_prerequisite_rejected(self):
        invalid=json.loads(json.dumps(DATA));invalid['concepts'][0]['prerequisites']=['probability']
        with self.assertRaises(AssertionError):atlas.validate(invalid)

if __name__=='__main__':unittest.main()
