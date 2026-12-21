import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {key, split, choices, index, suggest, resolve, plan, listText} from '../web/model.mjs';
import {examples, questions, rules, reviewed, sources, binNames, itemAliases} from '../web/rules.mjs';

const read = name => JSON.parse(readFileSync(new URL('../web/'+name,import.meta.url)));
const data = read('catalogue.json'), db = index(data.items);
const resolveList = text => split(text).map(input=>resolve(db,input));
const single = item => resolve(db,item).pieces[0];

test('one coffee order produces separate recycling and organics lines',()=>{
  const {groups,total,pending}=plan(resolveList(examples.cafe.list),'house');
  assert.deepEqual([total,pending],[5,0]);
  assert.deepEqual(groups.get('blue').map(p=>p.code),['cup','lid','sleeve']);
  assert.deepEqual(groups.get('green').map(p=>p.code),['napkin','food']);
  assert.deepEqual(choices('set').parts.map(p=>p.code),['cup','lid','sleeve']);
});

test('food soil, cleaning residue and material change the answer',()=>{
  assert.deepEqual(resolve(db,'pizza box').options,['clean','dirty','split']);
  assert.deepEqual(choices('split').parts.map(p=>p.route),['blue','green']);
  assert.equal(single('cleaning wipe').route,'grey');
  assert.equal(single('napkin').route,'green');
  assert.equal(single('compostable coffee cups').route,'grey');
  assert.equal(single('black plastic lid').route,'blue');
  assert.ok(resolve(db,'coffee cup').options.includes('compost'));
  assert.ok(!resolve(db,'container').pieces);
  assert.equal(single('Nespresso coffee pods').route,'check');
  assert.equal(single('compostable coffee pods').route,'check');
  assert.equal(single('wine bottle').route,'check');
});

test('explicit choices, supplemental citations and examples are all defined',()=>{
  for(const [code,name,route,,,source] of rules) {
    assert.equal(single(name).code,code,name);
    assert.ok(binNames[route]);
    if(source)assert.ok(sources[source]);
  }
  for(const [,,options] of questions)for(const code of options.split(' ')){
    const {name,parts}=choices(code);
    assert.ok(name && parts.length>0 && parts.every(Boolean));
  }
  for(const {preset} of read('examples.json'))assert.ok(examples[preset].list);
  for(const {list} of Object.values(examples)){
    assert.ok(resolveList(list).every(row=>row.pieces||row.options));
  }
});

test('search accepts alternative languages and keeps pasted lists separate',()=>{
  assert.deepEqual(split(' café, 盖子；phone\r\n cup; lid，'),['café','盖子','phone','cup','lid']);
  assert.equal(single('gobelet EN PAPIER').code,'cup');
  assert.equal(single('电池').code,'battery');
  assert.equal(single('cascara de platano').code,'food');
  assert.equal(key('mélange'),'melange');
  assert.deepEqual(suggest(db,' '),[]);
  assert.ok(suggest(db,'paper coffee').includes('Paper coffee cup'));
  assert.ok(!resolve(db,'coffee cu').pieces);
  assert.ok(!resolve(db,'spare part unknown').pieces);
});

test('the feed supplies dated streams and IDs, ambiguous or incomplete entries stay unresolved',()=>{
  assert.equal(data.retrieved,reviewed);
  assert.equal(single('paper coffee cups').id,'A0870');
  assert.equal(single('paper coffee cups').route,'blue');
  assert.equal(single('wax coated coffee cup').route,'check');
  assert.equal(single('cleaning pads').route,'check');
  assert.equal(single('plastic pails (<20 L)').id,'A0341');
  assert.equal(single('plastic pails (>20 L)').id,'A1918');
  for(const {name} of db.terms) {
    assert.equal(split(name).length,1,name);
    const row=resolve(db,name);
    assert.ok(row.pieces||row.options,name);
  }
});

test('reviewed multilingual aliases are backed by a City ID in the same stream',()=>{
  for(const [id,aliases] of Object.entries(itemAliases)){
    for(const alias of aliases.split('|'))assert.equal(single(alias).id,id,alias);
  }
  assert.equal(single('手机').id,'A0532');
  assert.equal(single('boîte à pizza grasse').id,'A1461');
  assert.equal(single('cáscara de plátano').id,'A1392');
});

test('new terms are discoverable without changing a hard-coded list length',()=>{
  const term = 'example item after refresh';
  const extended=index([...data.items,['X',term,'another-group','green',true]]);
  assert.ok(suggest(extended,'after refresh').includes(term));
  assert.equal(resolve(extended,term).pieces[0].route,'green');
});

test('building and drop-off cases stay separate in the printed and copied plan',()=>{
  const rows=resolveList(examples.drawer.list+', cupcake mystery');
  const {groups,pending}=plan(rows,'private');
  assert.equal(pending,1);
  assert.equal(groups.get('building').length,2);
  assert.equal(groups.get('hazard').length,2);
  assert.equal(groups.get('electronic').length,1);
  assert.ok(!groups.has('grey'));
  const copy=listText(rows,'private','Private',reviewed);
  assert.ok(copy.includes('Check first · cupcake mystery'));
  assert.ok(copy.includes('Confirm the collection program'));
  assert.ok(copy.includes(reviewed));
});
