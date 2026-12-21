import {rules, questions, bundles, binNames, streams, itemAliases} from './rules.mjs';

export const key = value => value.normalize('NFKD').toLowerCase().replaceAll('<',' less than ').replaceAll('>',' greater than ').replace(/\p{M}/gu,'')
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
export const split = list => list.split(/[\r\n,;，；、]+/).map(value=>value.trim()).filter(Boolean);

const byCode = new Map(), exact = new Map(), ask = new Map();
for (const [code, name, route, note, more, secondary] of rules) {
  const aliases = [name,...more.split('|')];
  const rule = {code,name,route,note,aliases,secondary};
  byCode.set(code,rule);
  for (const label of aliases) exact.set(key(label),rule);
}
for (const [prompt, aliases, options] of questions) {
  for (const label of aliases.split('|')) ask.set(key(label),{prompt,options:options.split(' ')});
}

export function choices(code) {
  if (bundles[code]) return {name:bundles[code][0],parts:bundles[code][1].split(' ').map(k=>byCode.get(k))};
  const rule=byCode.get(code);
  return {name:rule.name,parts:[rule]};
}
export function index(items) {
  const city = new Map(), terms = new Map(), aliases = new Map();
  for (const [id,name,group,category,simple] of items) {
    const term=key(name), entry={id,name:name.trim(),group,category,simple};
    if(group && itemAliases[id]) {
      for(const alias of itemAliases[id].split('|'))aliases.set(key(alias),entry);
    }
    city.set(term,city.has(term)?null:entry);
    if(!terms.has(term)) terms.set(term,{name:entry.name.replace(/[,;，；、]\s*/g,' / '),keys:[term]});
  }
  for (const rule of byCode.values()) {
    terms.set(key(rule.name),{name:rule.name,keys:rule.aliases.map(key),quick:true});
  }
  for(const [label] of ask) if(!terms.has(label)) terms.set(label,{name:label,keys:[label],quick:true});
  return {city,aliases,terms:[...terms.values()]};
}

export function suggest(db, query, limit=6) {
  const k=key(query), words=k.split(' ').filter(Boolean);
  if (!k) return [];
  const candidates=[];
  for(const row of db.terms) {
    let best=10;
    for(const t of row.keys) {
      if (t===k) best=0;
      else if(t.startsWith(k)) best=Math.min(best,1);
      else if(words.every(word=>t.includes(word))) best=Math.min(best,2);
    }
    if(best<10) candidates.push([row.name,best+(row.quick?0:0.5)]);
  }
  return candidates.sort((a,b)=>a[1]-b[1]||a[0].length-b[0].length||a[0].localeCompare(b[0])).slice(0,limit).map(a=>a[0]);
}

export function resolve(db, input) {
  const term=key(input), item=db.city.get(term);
  if(ask.has(term)) return {input,...ask.get(term)};
  if(exact.has(term)) {
    const rule=exact.get(term), reference=db.aliases.get(term);
    const piece=reference?.category===rule.route ? {...rule,id:reference.id,secondary:rule.secondary||'wizard'} : rule;
    return {input,pieces:[piece]};
  }
  // Old packaging records can disagree with today's City and provider advice.
  if(/\b(coffee pod|coffee pods|k cup|k cups|coffee capsules|nespresso|tassimo)\b/.test(term))
    return {input,pieces:[byCode.get('pod')]};
  if(!item) return {input,prompt:'Choose an exact match or edit the item.',matches:suggest(db,input,4)};
  const {name,id,category,simple}=item;
  const general=category&&binNames[category];
  const direct=simple && !/\b(battery|batteries|insect|repellent|pesticide|hazardous|chemical|fireworks)\b/.test(term);
  const route = direct || category==='hazard' || category==='electronic' ? category : 'check';
  let note=streams[route];
  if(!general) note='This City name has no single current match. Look it up in Waste Wizard before sorting.';
  else if(route==='check') note='City group · '+general+'. Read the full item conditions in Waste Wizard before sorting.';
  return {input,pieces:[{name,id,route,note,secondary:'wizard'}]};
}

export function plan(rows, mode) {
  const groups=new Map();
  let pending=0, total=0;
  for(const row of rows) {
    if(!row.pieces){pending++;continue}
    for(const piece of row.pieces) {
      const stream=mode==='private' && ['blue','grey','green'].includes(piece.route)?'building':piece.route;
      if(!groups.has(stream)) groups.set(stream,[]);
      groups.get(stream).push({...piece,input:row.input});
      total++;
    }
  }
  return {groups,pending,total};
}

export function listText(rows,mode,site,date) {
  const {groups}=plan(rows,mode);
  const result=['Which Bin? · Toronto · '+date,site];
  for(const row of rows.filter(r=>!r.pieces)) result.push('Check first · '+row.input);
  for(const [route,items] of groups) {
    result.push('',binNames[route]||'Check with building management');
    for(const item of items) result.push('• '+item.input+' — '+item.name+' · '+
      (route==='building'?'Confirm the collection program before using this reference. Toronto standard · '+binNames[item.route]+'. ':'')+item.note);
  }
  result.push('Verify special items and collection with toronto.ca/wastewizard and circularmaterials.ca.');
  return result.join('\n');
}
