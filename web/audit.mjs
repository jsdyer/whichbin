const $ = id => document.getElementById('audit-' + id)
const node = (tag, text, css) => {
  const el = document.createElement(tag)
  if (text != null) el.textContent = text
  if (css) el.className = css
  return el
}
const params = new URLSearchParams(location.search)
function link(state) {
  const url = new URL(location.href)
  url.search = new URLSearchParams(state)
  url.hash = 'audit'
  $('link').href = url.href
}

const kg = value => value.toFixed(2)+' kg'
const pct = units => (units/100).toFixed(2)+'%'
const sum = rows => rows.reduce((acc,r)=>acc+r.units,0)
const carts = {Blue:['#115795','Recycling'],Green:['#196241','Organics'],Black:['#293044','Garbage'],Other:['#764882','Other route']}
function start({rows,defaults}) {
  const food=rows.filter(r=>r.group==='Food Waste').sort((a,b)=>b.units-a.units)
  const share=sum(food)
  const scores=new Map()
  const selected=()=>rows.find(r=>r.row===+$('material').value)
  const mass=units=>+$('weight').value*units/10000
  const item=rows.find(r=>r.row===+params.get('material')) || rows.find(r=>r.name===defaults.starter) || rows[0]
  $('weight').value=+params.get('kg') || defaults.kg
  if (params.has('guess') && /^\d{1,3}$/.test(params.get('guess'))) $('food').value=params.get('guess')
  $('material').replaceChildren(...rows.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(r=>new Option(r.name,r.row)))
  $('material').value=item.row
  function show(open) {
    const guess=+$('food').value*100
    $('mass').textContent=+$('weight').value+' kg'
    $('guess').textContent=kg(mass(guess))+' ('+pct(guess)+')'
    $('food').setAttribute('aria-valuetext',$('guess').textContent)
    const level=open?share:guess
    $('dial').textContent=pct(level)
    $('level').setAttribute('y',202-112*level/10000)
    $('level').setAttribute('height',112*level/10000)
    $('open').hidden=!open
    $('reveal').textContent=open?'Guess again':'Open the bag'
    const gap=mass(Math.abs(share-guess))
    $('answer').textContent=open?'Food made up '+pct(share)+' by weight. That’s '+kg(mass(share))+
      ' in this bag. '+(gap<.005?'Right on target!':'Your guess was '+kg(gap)+(guess>share?' high.':' low.')):''
    $('split').replaceChildren(...food.map(r=>{
      const piece=node('div',r.name)
      piece.append(node('b',kg(mass(r.units))),node('span',pct(r.units)+' · row '+r.row))
      return piece
    }))
    update()
    list()
  }
  function list() {
    const matches=rows.filter(r=>!$('filter').value || r.dest===$('filter').value).sort((a,b)=>b.units-a.units)
    $('total').textContent=matches.length+' materials · '+pct(sum(matches))+' · '+kg(mass(sum(matches)))
    $('table').replaceChildren(...matches.map(r=>{
      const entry=node('div')
      entry.append(node('span',r.name+' · '+r.dest+' · row '+r.row),
        node('b',pct(r.units)+'\n'+Math.round(mass(r.units)*1000)+' g'))
      return entry
    }))
  }
  function update() {
    const r=selected(), previous=scores.get(r.row)
    $('tag').replaceChildren(node('span',r.name+' · '+Math.round(mass(r.units)*1000)+' g'))
    const correct=[...scores].filter(([id,answer])=>rows.find(r=>r.row===id).dest===answer).length
    $('score').textContent=correct+' correct · '+scores.size+' of '+rows.length+' tried'
    $('check').textContent=previous? (previous===r.dest?'Correct! ':'You chose '+previous+'. ')+
      'Calgary listed '+r.dest+' for '+r.name+' · '+pct(r.units)+' of the bag · row '+r.row+'.':'Pick a destination.'
    $('next').textContent=scores.size===rows.length?'New round':'Next material →'
    for (const btn of $('carts').children) btn.setAttribute('aria-pressed',String(btn.dataset.cart===previous))
    $('tag').draggable=!previous
    link({kg:$('weight').value,guess:$('food').value,material:r.row,...($('open').hidden?{}:{sort:1})})
  }
  function pick(dest) {
    const id=selected().row
    if (!scores.has(id)) scores.set(id,dest)
    update()
  }
  for (const [dest,[color,subtitle]] of Object.entries(carts)) {
    const btn=node('button',dest)
    btn.dataset.cart=dest
    btn.style.setProperty('--bin',color)
    btn.append(node('span',subtitle))
    btn.onclick=()=>pick(dest)
    btn.ondragover=event=>{event.preventDefault();btn.classList.add('drag')}
    btn.ondragleave=()=>btn.classList.remove('drag')
    btn.ondrop=event=>{
      event.preventDefault()
      btn.classList.remove('drag')
      if (event.dataTransfer.getData('text/plain')===String(selected().row)) pick(dest)
    }
    $('carts').append(btn)
    $('filter').add(new Option(dest,dest))
  }
  $('tag').ondragstart=event=>event.dataTransfer.setData('text/plain',String(selected().row))
  $('weight').oninput=()=>show(!$('open').hidden)
  $('food').oninput=()=>show(false)
  $('filter').onchange=list
  $('reveal').onclick=()=>show($('open').hidden)
  $('material').onchange=update
  $('next').onclick=()=>{
    if (scores.size===rows.length) scores.clear()
    const choices=rows.filter(r=>!scores.has(r.row) && r.row!==selected().row)
    if (!choices.length) {
      $('check').textContent='Pick a destination to finish this round.'
      return
    }
    $('material').value=choices[Math.floor(Math.random()*choices.length)].row
    update()
    $('carts').firstElementChild.focus({preventScroll:true})
  }
  show(params.get('sort')==='1')
}

fetch(new URL('./audit-2026-12-24.json', import.meta.url))
  .then(response => {
    if (!response.ok) throw Error('Could not load capture')
    return response.json()
  })
  .then(start)
  .catch(() => {
    $('error').hidden = false
    $('error').textContent = 'This capture could not load. Try reloading or open the publisher’s source below.'
  })
