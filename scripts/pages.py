"""Configure the question pages using the same app, examples and catalogue."""
from html import escape
import json,re

TERMS='https://open.toronto.ca/dataset/waste-wizard-lookup-table/'

def configured(page, root, entry=None):
    spec=entry or {'preset':'cafe','answer':'Try a coffee run. Separate the ordinary paper cup, plastic lid and dry sleeve for recycling. A food-stained napkin and leftover muffin belong in organics. A cup labelled compostable takes a different route.'}
    if entry:
        page=re.sub('<title>.*?</title>','<title>{{TITLE}} · CoolCode</title>',page,count=1)
    title='{{TITLE}}' if entry else 'One order, five pieces'
    data=json.loads((root/'web/catalogue.json').read_text())
    values={'PRESET':spec['preset'],'ANSWER':spec['answer'],'NAMES':f"{len(data['items']):,}",
            'MATCHES':f"{sum(bool(x[2]) for x in data['items']):,}",'CAPTURE':data['retrieved']}
    page=page.replace('{{QUESTION}}',title)
    for field, text in values.items():
        page=page.replace('{{'+field+'}}',escape(text,quote=True))
    return page

def presets(root):
    entries=json.loads((root/'web/examples.json').read_text())
    slugs=set()
    for entry in entries:
        stem=entry['slug']
        if not re.fullmatch('[a-z0-9]+(?:-[a-z0-9]+)*',stem) or stem in slugs:
            raise ValueError('Invalid example URL')
        slugs.add(stem)
    return entries

def dataset(tool, page, asset_prefix):
    if tool['id']!='whichbin' or '{{PRESET}}' in page or asset_prefix!='./':
        return []
    url='https://coolcode.ca'+tool['url']
    return [{'@type':'Dataset','@id':url+'#catalogue','name':'Toronto Waste Wizard item names and dated routing matches',
            'description':'City of Toronto open item names matched to municipal feed groups by exact keyword, with ambiguous and missing matches retained.',
            'creator':{'@type':'Organization','name':'CoolCode.ca'},
            'isBasedOn':[TERMS,'https://www.toronto.ca/data/swms/wastewizard/data.json'],
            'url':url+'#catalogue','spatialCoverage':'Toronto, Ontario, Canada',
            'distribution':{'@type':'DataDownload','contentUrl':url+'catalogue.json','encodingFormat':'application/json'}}]
