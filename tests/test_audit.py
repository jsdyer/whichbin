import json
from pathlib import Path
import unittest
from scripts import audit as data


class StudyTest(unittest.TestCase):
    def setUp(self):
        archive = json.loads((Path(__file__).resolve().parents[1] / 'web' / 'audit-2026-12-24.json').read_text())
        self.rows = archive['rows']
        self.expected = archive['expected']
        self.assertEqual(archive['sha256'], data.CONFIG['sha256'])

    def test_safeguards(self):
        data.validate(self.rows[::-1], self.expected)
        with self.assertRaises(ValueError):
            data.validate(self.rows[1:], self.expected)
        with self.assertRaises(ValueError):
            data.validate([self.rows[1], *self.rows[1:]], self.expected)
        with self.assertRaises(ValueError):
            data.build(b'changed')

    def test_results(self):
        self.assertEqual(9997, sum(x['units'] for x in self.rows))
        self.assertEqual(2839, sum(x['units'] for x in self.rows if x['group']=='Food Waste'))
        self.assertEqual('Black',next(r for r in self.rows if r['name']=='Compostable Plastics')['dest'])
        self.assertTrue(any(r['dest']=='Black' and r['recoverable']=='Compostable' for r in self.rows))
