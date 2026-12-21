import {examples, reviewed, sources, binNames} from './rules.mjs';
import {key,split,choices,index,suggest,resolve,plan,listText} from './model.mjs';
import {attachLens} from './cc-lens/lens.mjs';

const $=id=>document.getElementById(id);
function add(parent,tag,text='',cls=''){
  const el=document.createElement(tag);
  if(text)el.textContent=text;
  if(cls)el.className=cls;
  parent.append(el);
  return el;
}
function act(parent,name,handler,cls=''){
  const b=add(parent,'button',name,cls);
  b.type='button';
  b.onclick=handler;
  return b;
}
function source(parent,id) {
  const [name,url]=sources[id];
  const a=add(parent,'a',name);
  a.href=url;
  return a;
}
const items=$('items'), home=$('home');
let rows=[], db, lens;
const kind=()=>home.options[home.selectedIndex].textContent;
function collection(){
  const note=$('collection');
  note.textContent={
    house:'For City organics and garbage plus Circular Materials recycling.',
    apartment:'Confirm all three programs first. Follow the labels in your waste room. Ask staff where to leave special items.',
    private:'Private programs can differ. Confirm your building’s rules before using any bin.'
  }[home.value]+' ';
  if(home.value!=='house') source(note,home.value==='private'?'private':'flats');
}
function resetSummary(){
  $('copied').textContent='';
  $('print').disabled=$('copy').disabled=!rows.length;
  $('report').replaceChildren();$('choices').replaceChildren();
}
function updateChoice(i,replacement) {
  rows[i]=replacement;
  render();
  const next=$('choices').querySelector('button');
  (next||$('list-title')).focus({preventScroll:true});
}
function edit(i) {
  const before=items.value;
  const pos=rows.slice(0,i).reduce((offset,row)=>before.indexOf(row.input,offset)+row.input.length,0);
  const start=before.indexOf(rows[i].input,pos);
  items.focus();
  if(start>=0)items.setSelectionRange(start,start+rows[i].input.length);
}
function question(row,i){
  const block=add($('choices'),'div','','choice');
  add(block,'strong',row.input);
  add(block,'p',row.prompt);
  if(row.options) {
    for(const code of row.options) {
      const pick=choices(code);
      act(block,pick.name,()=>updateChoice(i,{...row,pieces:pick.parts}));
    }
  } else {
    for(const name of row.matches) act(block,name,()=>updateChoice(i,{...resolve(db,name),input:row.input}));
  }
  act(block,'Edit text',()=>edit(i),'plain');
  source(block,'wizard');
}
function advice(panel,piece,route) {
  const row=add(panel,'li');
  const compact=key(piece.input)===key(piece.name);
  add(row,'strong',compact?piece.name:piece.input);
  if(!compact)add(row,'span',' · '+piece.name,'matched');
  if(route==='building')add(row,'p','Toronto reference · '+binNames[piece.route]+'. Confirm the building’s rules first.','standard');
  add(row,'p',piece.note);
  const references=add(row,'div','','refs');
  if(piece.id)add(references,'span','City '+piece.id);
  const primary=sources[piece.route]?piece.route:'wizard';
  source(references,primary);
  if(piece.secondary&&primary!==piece.secondary)source(references,piece.secondary);
  if(piece.code==='pod')source(references,'blue');
  if(piece.options || piece.matches)act(references,'Change',()=>updateChoice(piece.index,resolve(db,piece.input)),'plain');
}
function render(){
  resetSummary();collection();
  const prepared=rows.map((r,i)=>({...r,pieces:r.pieces?.map(p=>({...p,index:i,options:r.options,matches:r.matches}))}));
  const {groups,pending,total}=plan(prepared,home.value);
  $('address').textContent=kind()+' · Toronto guidance checked '+reviewed;
  if(!rows.length){
    $('summary').textContent='Type a list or choose an example to get started.';
    return;
  }
  const checks=(groups.get('check')?.length||0)+(groups.get('building')?.length||0);
  $('summary').textContent=total+' '+(total===1?'piece':'pieces')+' listed'+(pending?' · '+pending+' awaiting a choice':'')+(checks?' · '+checks+' to verify':'');
  rows.forEach((r,i)=>{if(!r.pieces)question(r,i)});
  for(const route of ['check','building','blue','green','grey','hazard','electronic']){
    if(!groups.has(route))continue;
    const section=add($('report'),'section','','bin '+route);
    const h=add(section,'h3');
    const badge=add(h,'span',route==='check'||route==='building'?'?':'','symbol');
    badge.setAttribute('aria-hidden','true');
    add(h,'span',binNames[route]||'Confirm with the building');
    add(h,'span',String(groups.get(route).length),'count');
    const ul=add(section,'ul');
    for(const item of groups.get(route))advice(ul,item,route);
  }
  if(groups.has('hazard')||groups.has('electronic')){
    const trip=add($('report'),'aside','','handoff');
    add(trip,'strong','A separate trip');
    add(trip,'p','Opens the electronics and hazardous waste comparison. Check hours, item restrictions, fees and vehicle requirements. Your list stays here.');
    source(trip,'depot');
  }
}
function sort(scroll=false,keep=false){
  const existing=keep?rows.slice():[];
  rows=split(items.value).map((input,i)=>existing[i]?.input===input?existing[i]:resolve(db,input));
  render();
  if(scroll){
    if(rows.length){$('list-title').focus({preventScroll:true});$('ticket').scrollIntoView({block:'start'})}
    else items.focus();
  }
}
function dirty(){
  rows=[];resetSummary();$('summary').textContent='List changed. Select “Sort my list” for new results.';
}
function selectExample(preset){
  lens.reset();
  items.value=examples[preset].list;
  $('find').value='';$('matches').replaceChildren();
  sort();
  if(!items.value)items.focus();
}
function addMatch(name){
  if(items.value.length+name.length+1>items.maxLength){
    $('matches').textContent='Please shorten the list first.';return;
  }
  items.value=(items.value.trim()?items.value.trim()+'\n':'')+name;
  $('find').value='';$('matches').replaceChildren();
  sort(false,true);
  $('find').focus();
}
async function start() {
  const response=await fetch(new URL('./catalogue.json', import.meta.url));
  if(!response.ok)throw Error('Missing catalogue');
  const data=await response.json();
  if(data.retrieved!==reviewed||!data.items?.length)throw Error('Unreviewed edition');
  db=index(data.items);
  lens=attachLens($('lens'),{label:'Read a label',onText:text=>{
    const value=items.value.trim();
    const next=(value?value+'\n':'')+text.trim();
    if(next.length>items.maxLength){$('status').textContent='Too much text. Crop the photo to one label.';return}
    items.value=next;dirty();items.focus();items.setSelectionRange(next.length-text.trim().length,next.length);
    $('summary').textContent='Check the words from your photo and edit anything missing before sorting.';
  }});
  for(const [code,example] of Object.entries(examples)){
    if(code!=='reset')act($('samples'),example.label,()=>selectExample(code));
  }
  $('find').oninput=()=>{
    const matches=$('matches');
    matches.replaceChildren();
    const q=$('find').value.trim();
    if(!q)return;
    const options=suggest(db,q);
    if(!options.length){
      add(matches,'span','No match. Check the spelling or use ');
      source(matches,'wizard');
    }
    for(const name of options)act(matches,'+ '+name,()=>addMatch(name));
  };
  $('clear').onclick=()=>selectExample('reset');
  $('sort').onclick=()=>sort(true,true);
  $('print').onclick=()=>window.print();
  $('copy').onclick=async()=>{
    try{
      await navigator.clipboard.writeText(listText(rows,home.value,kind(),reviewed));
      $('copied').textContent='Copied';
    }catch{$('copied').textContent='Clipboard unavailable. Select the list or choose Print.'}
  };
  items.oninput=dirty;
  items.onkeydown=e=>{if((e.metaKey||e.ctrlKey)&&e.key==='Enter')sort(true,true)};
  home.onchange=()=>{if(rows.length)render();else collection()};
  selectExample(document.body.dataset.preset);
  $('status').textContent='';$('station').hidden=false;
}
start().catch(()=>{$('status').textContent='The item index could not load. Reload the page or use the official links below.'});
