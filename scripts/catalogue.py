"""Join the licensed Waste Wizard vocabulary with Toronto's publication-day routing facts."""
import argparse
from collections import defaultdict
from datetime import date
from hashlib import sha256
import json
from pathlib import Path
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
TERMS = 'https://ckan0.cf.opendata.inter.prod-toronto.ca/dataset/76ea33f1-31f0-42ea-a295-385fb4d94ea9/resource/274fde37-233c-485d-bc68-8177f0793412/download/2023-11-27-waste-wizard-data-from-towaste-app.json'
ROUTES = 'https://www.toronto.ca/data/swms/wastewizard/data.json'
KINDS = {'Blue Bin':'blue', 'Green Bin':'green', 'Garbage':'grey', 'HHW':'hazard',
         'Oversized':'large', 'Oversize':'large', 'Electronic Waste':'electronic',
         'Depot':'depot','Yard Waste':'yard','Metal Items':'metal','Not Accepted':'other','Christmas Tree':'tree'}
# A stream name alone can lose important conditions. Only use simple groups directly.
SIMPLE = {'Garbage (miscellaneous 1)', 'Garbage (miscellaneous 2)', 'Garbage (hair & teeth)',
          'Garbage (compostable & wooden items)', 'Garbage (bathroom)', 'Garbage (pet-related)',
          'Green Bin (fruits and veggies)', 'Green Bin (food - meat, fish & seafood)',
          'Green Bin (cereal, grains & baked goods)', 'Green Bin (dairy)',
          'Green Bin (spreads, sauces, flavourings)', 'Green Bin (pet waste)',
          'NEW Blue Bin (Boxboard)', 'NEW Blue Bin (Paper)', 'NEW Blue Bin (Cardboard Boxes)',
          'NEW Blue Bin (Metal)', 'NEW Blue Bin (Glass Containers)', 'NEW Blue Bin (Cartons)',
          'NEW Blue Bin (Plastic Containers) 1','NEW Blue Bin (Plastic Containers) 2',
          'NEW Blue Bin (Flexible Plastic Packaging)', 'NEW Blue Bin (Foam Packaging)',
          'NEW Blue Bin (Aluminum Foil and Trays)', 'NEW Blue Bin (Paper Laminate Containers)',
          'NEW Blue Bin (Paper Laminate Packaging)'}
def key(text):
    return ' '.join(text.casefold().split())

def match(vocab, groups):
    keywords = defaultdict(set)
    for group in groups:
        for name in group['keywords'].split(','):
            route = KINDS[group['category']]
            keywords[key(name)].add((group['id'], route, group['title'] in SIMPLE))
    rows = []
    for row in vocab:
        found = keywords[key(row['item'])]
        facts = next(iter(found)) if len(found) == 1 else (None,None,False)
        rows.append([row['id'], row['item'], *facts])
    if not rows or len(set(x[0] for x in rows)) != len(rows):
        raise ValueError('Missing or duplicate City item IDs')
    return rows

def load(file, url):
    if file:
        return file.read_bytes()
    with urlopen(url, timeout=45) as response:
        return response.read(9_000_000)

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--terms', type=Path)
    p.add_argument('--routes', type=Path)
    p.add_argument('--retrieved', required=True, type=date.fromisoformat)
    p.add_argument('--out', type=Path, required=True)
    args=p.parse_args()
    terms=load(args.terms, TERMS)
    groups=load(args.routes, ROUTES)
    rows=match(json.loads(terms),json.loads(groups))
    links=sum(bool(r[2]) for r in rows)
    if len(rows)<2000 or links < len(rows)*.60:
        raise ValueError('Inspect vocabulary size or unusually low join rate.')
    obj={'terms':TERMS,'termsEdition':'2023-11-27','termsSHA256':sha256(terms).hexdigest(),
         'routes':ROUTES,'routesSHA256':sha256(groups).hexdigest(),'retrieved':args.retrieved.isoformat(),
         'columns':['itemID','name','currentGroupID','currentStream','simpleGroup'], 'items':rows}
    args.out.write_text(json.dumps(obj,ensure_ascii=False,separators=(',',':'))+'\n')
    print(f'{len(rows)} City names, {links} unique group matches, {sum(r[4] for r in rows)} simple matches')

if __name__=='__main__':
    main()
