"""Check defensive joins and the public pages built from the same snapshot."""
from pathlib import Path
import json
import re
import shutil
import sys
from tempfile import TemporaryDirectory
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from build import ROOT, build
from catalogue import match, ROUTES, TERMS


class CatalogueTests(unittest.TestCase):
    def test_publication_day_categories_override_legacy_only_when_unambiguous(self):
        items = [{'id': k, 'item': k, 'category':'Garbage'} for k in ['coffee cup', 'mixed', 'old', 'paint']]
        groups = [
            dict(id='recycle', category='Blue Bin', keywords='Coffee    cup, mixed', title='NEW Blue Bin (Paper)'),
            dict(id='special', category='HHW', keywords='paint,mixed', title='Special conditions'),
        ]
        joined = match(items, groups)
        self.assertEqual([row[2:] for row in joined], [
            ['recycle','blue',True], [None,None,False], [None,None,False], ['special','hazard',False]])
        with self.assertRaisesRegex(ValueError, 'duplicate'):
            match(items + items, groups)
        with self.assertRaises(KeyError):
            match(items, [dict(groups[0], category='Unknown')])

    def test_catalogue_provenance(self):
        data = json.loads((ROOT/'web/catalogue.json').read_text())
        self.assertEqual(data['terms'], TERMS)
        self.assertEqual(data['routes'], ROUTES)
        for key in ['termsSHA256','routesSHA256']:
            self.assertRegex(data[key], '^[a-f0-9]{64}$')
        self.assertGreaterEqual(len(data['items']), 2000)
        self.assertEqual(len({r[0] for r in data['items']}), len(data['items']))
        self.assertTrue(all(len(row)==len(data['columns']) for row in data['items']))

    def test_pages_metadata_routes_and_sources(self):
        with TemporaryDirectory() as folder:
            root = Path(folder)
            shutil.copytree(ROOT/'web',root/'web')
            for f in ('tool.json','README.md'):
                shutil.copyfile(ROOT/f,root/f)
            build(root)
            home = (root/'dist/index.html').read_text()
            data = json.loads((root/'dist/catalogue.json').read_text())
            self.assertIn(f"{len(data['items']):,} City names", home)
            self.assertIn('Open Government Licence – Toronto', home)
            self.assertIn(data['retrieved'], home)
            graph = json.loads(re.search(r'<script type="application/ld\+json">(.+?)</script>', home).group(1))
            self.assertEqual(graph['@graph'][1]['@type'], 'Dataset')
            self.assertIn(ROUTES,graph['@graph'][1]['isBasedOn'])
            for example in json.loads((root/'web/examples.json').read_text()):
                slug = example['slug']
                self.assertIn(f'href="./{slug}/"',home)
                page = (root/'dist'/slug/'index.html').read_text()
                self.assertIn(f'<title>{example["title"]} · CoolCode</title>',page)
                self.assertIn(f'data-preset="{example["preset"]}"',page)
                self.assertIn('href="../catalogue.json"',page)
                self.assertIn('src="../app.mjs"',page)
                self.assertIn(f'href="https://coolcode.ca/whichbin/{slug}/"',page)
                self.assertEqual(page.count('tool-metrics.js'),1)
