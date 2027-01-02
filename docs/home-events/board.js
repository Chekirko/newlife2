const $ = selector => document.querySelector(selector)
const stage = $('#stage')
const buttons = name => Array.from($(name).children)
const places = buttons('#places')
const phones = buttons('#phones')
const counts = buttons('#counts')
const events = JSON.parse($('#archive').textContent)
const query = new URLSearchParams(location.hash.slice(1))
const option = (key,allowed,fallback) => {
  const value = Number(query.get(key))
  return query.has(key) && allowed.includes(value) ? value : fallback
}

let place = option('place',[0,1,2],2)
let phone = option('phone',[0,1],0)
let count = option('count',[1,2,3],3)
let mode = query.get('mode') || 'single'
let frames = []
let timer
let paused = matchMedia('(prefers-reduced-motion:reduce)').matches
const widths = buttons('#width').map(o=>Number(o.value))
$('#width').value = option('width',widths,innerWidth >= 1000 ? 1366 : 0)

const root = 'https://newlife2.vercel.app/events'
const all = `<a class="updates-link" target="_blank" rel="noopener" href="${root}"><span>Усі події</span></a>`
function image(e) {
  return `<button class="bill-image" aria-label="Збільшити афішу — ${e.title}"><img src="${e.image}" alt="${e.title}"></button>`
}
function caption(e,large=false) {
  return `<div class="bill-info">
    <time datetime="${e.iso}">${e.date}</time>
    <h3 class="${large?'feature-title':'card-title'}"><a href="${root}/${e.slug}" target="_blank" rel="noopener">${e.title}</a></h3>
  </div>`
}
function posters(mobile,rows) {
  const selected = events.slice(-count)
  const single = selected[0]
  const controls = `<div class="paging">
    <button aria-label="Попередня подія">←</button>
    <span aria-live="polite" aria-atomic="true">1 / ${count}</span>
    <button aria-label="Наступна подія">→</button>
  </div>`
  const content = count === 1 && !mobile ?
    `<article class="bill-single">${image(single)}<div>
      <h2 class="section-label">Найближча подія</h2>
      ${caption(single,true)}
      <div class="bill-links"><a class="updates-link" href="${root}/${single.slug}" target="_blank" rel="noopener"><span>Детальніше</span></a>${all}</div>
    </div></article>` :
    `<div class="bill-head"><h2 class="section-title">${count===1?'Найближча подія':'Найближчі події'}</h2>${mobile?'':all}</div>
    <div class="bill-list${count===2?' two':''}">
      ${selected.map(e=>`<article>${image(e)}${caption(e)}</article>`).join('')}
    </div>
    ${mobile?`<div class="bill-end">${count>1&&!rows?controls:''}${all}</div>`:''}`
  return `<section class="posters ${rows?'rows':'swipe'}"><div class="container-larexa">${content}</div></section>`
}
function page(f) {
  const sections = ['hero','vision','letter','services','community','news'].map(id=>$('#'+id).innerHTML)
  const block = f.old ? $('#old'+count).innerHTML : posters(f.width<700,f.rows)
  sections.splice([1,3,4][f.place],0,`<div class="insert">${block}</div>`)
  return `<!doctype html><html lang="uk">
    <head><meta charset="utf-8"><title>${f.label}</title>
      <link rel="stylesheet" href="home-events/site.css">
      <link rel="stylesheet" href="home-events/posters.css">
    </head>
    <body class="antialiased"><main>${sections.join('')}</main></body></html>`
}
function openPoster(b) {
  const dialog = $('dialog')
  const img = dialog.querySelector('img')
  img.src = b.firstElementChild.src
  img.alt = b.firstElementChild.alt
  dialog.onclose = () => {
    b.ownerDocument.defaultView.focus()
    b.focus({preventScroll:true})
  }
  dialog.showModal()
}
$('#close').onclick = ()=>$('dialog').close()
$('dialog').onclick = e=>{ if(e.target===$('dialog')) $('dialog').close() }

function swipe(root) {
  const list = root.querySelector('.bill-list')
  const items = Array.from(list.children)
  const [prev,status,next] = root.querySelector('.paging').children
  const positions = items.map(el=>Math.min(el.offsetLeft-items[0].offsetLeft,list.scrollWidth-list.clientWidth))
  let current = 0
  function update() {
    current = positions.reduce((k,x,i)=>Math.abs(x-list.scrollLeft)<Math.abs(positions[k]-list.scrollLeft)?i:k,0)
    const label = `${current+1} / ${items.length}`
    if(status.textContent!==label) status.textContent = label
    items.forEach((item,i)=>{
      const caption = item.querySelector('.bill-info')
      caption.style.opacity = i===current?'1':'0'
      caption.style.pointerEvents = i===current?'auto':'none'
    })
    prev.setAttribute('aria-disabled',current===0)
    next.setAttribute('aria-disabled',current===items.length-1)
  }
  function move(i,instant=false) {
    if(i<0||i>=items.length) return
    const smooth = !instant && !matchMedia('(prefers-reduced-motion:reduce)').matches
    list.scrollTo({left:positions[i],behavior:smooth?'smooth':'instant'})
  }
  prev.onclick = ()=>move(current-1)
  next.onclick = ()=>move(current+1)
  list.addEventListener('scroll',update,{passive:true})
  list.addEventListener('focusin',e=>{
    const i = items.indexOf(e.target.closest('article'))
    if (i!==current) move(i,true)
  })
  root.onkeydown = e=>{
    const step = e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0
    if(!step) return
    e.preventDefault()
    const i = current+step
    if(list.contains(e.target) && items[i]) {
      move(i,true)
      items[i].querySelector(e.target.tagName).focus({preventScroll:true})
    } else move(i)
  }
  update()
}

// EventsSlider's server markup is frozen in the templates. Recreate its controls offline.
function slider(f) {
  const root = f.block
  const visible = f.width < 768 ? 1 : 2
  const max = count - visible
  if (max < 1) return
  const track = root.querySelector('[style*="translateX"]')
  const arrows = root.querySelectorAll('button.absolute')
  const dots = root.querySelector('.mt-8')
  if (!arrows.length) {
    const source = $('#old3').content
    const box = track.parentElement.parentElement
    source.querySelectorAll('button.absolute').forEach((arrow,i) => i ? box.append(arrow.cloneNode(true)) : box.prepend(arrow.cloneNode(true)))
    box.after(source.querySelector('.mt-8').cloneNode(true))
    return slider(f)
  }
  while (dots.children.length < max + 1) dots.append(dots.lastElementChild.cloneNode())
  let position = 0
  function go(to) {
    position = (to + max + 1) % (max + 1)
    track.style.transform = `translateX(-${position * 100 / visible}%)`
    Array.from(track.children).forEach((card,i) => { card.inert = i < position || i >= position + visible })
    Array.from(dots.children).forEach((dot,i) => {
      dot.classList.toggle('bg-primary', i === position)
      dot.classList.toggle('bg-gray-300', i !== position)
      dot.setAttribute('aria-label', 'Перейти до слайду ' + (i+1))
      dot.onclick = () => go(i)
    })
  }
  go(0)
  arrows[0].onclick = () => go(position - 1)
  arrows[1].onclick = () => go(position + 1)
  $('#pause').hidden = false
  timer = setInterval(() => {
    if (!paused && !root.matches(':focus-within') && !$('dialog').open) go(position + 1)
  }, 5000)
}

function setup(f) {
  const doc = f.frame.contentDocument
  const main = doc.querySelector('main')
  f.block = doc.querySelector('.insert')
  if (f.old && count > 1) slider(f)
  f.block.querySelectorAll('.bill-image').forEach(b=>{ b.onclick=()=>openPoster(b) })
  if(f.block.querySelector('.paging')) swipe(f.block)
  f.height = Math.round(f.block.getBoundingClientRect().height)
  const total = Math.ceil(main.getBoundingClientRect().height)
  f.frame.style.height = total + 'px'
  f.pane.style.height = Math.ceil(total*f.scale)+'px'
  f.frame.style.visibility = 'visible'
}
function jump(focus=false) {
  if(!frames[0]?.block) return
  if(focus) {
    frames[0].block.tabIndex=-1
    frames[0].block.focus({preventScroll:true})
  }
  const top = Math.min(...frames.map(f=>f.block.offsetTop*f.scale))
  const bar = $('header')
  const base = getComputedStyle(bar).position==='sticky'?0:bar.offsetHeight
  scrollTo(0,base+top-Math.min(innerHeight*.13,140*frames[0].scale))
}
function labelFor(f) {
  if(f.old) return 'Як зараз'
  return mode==='phones' ? phones[f.rows].textContent : places[f.place].textContent
}
function choose(target) {
  place=target.place
  phone=target.rows
  mode='single'
  draw()
}
function setPressed(group,index) {
  group.forEach((button,i)=>button.setAttribute('aria-pressed',i===index))
}
async function draw() {
  clearInterval(timer)
  $('#pause').hidden=true
  $('#pause').textContent=paused?'Автогортання':'Пауза'
  const width = +$('#width').value || Math.max(320,stage.clientWidth)
  if(mode==='phones'&&width>=700) mode='single'
  const original = mode==='old'
  setPressed(places,original?-1:mode==='places'?3:place)
  setPressed(phones,original||width>=700?-1:mode==='phones'?2:phone)
  setPressed(counts,count-1)
  $('#old').setAttribute('aria-pressed',original)
  history.replaceState(null,'',`#place=${place}&phone=${phone}&count=${count}&width=${$('#width').value}&mode=${mode}`)
  stage.replaceChildren()
  $('#labels').replaceChildren()
  const models = mode==='places'?[0,1,2].map(i=>({place:i,rows:phone})):
    mode==='phones'?[0,1].map(rows=>({place,rows})):[{place:original?0:place,rows:phone,old:original}]
  const gap = parseFloat(getComputedStyle(stage).columnGap)
  const space = Math.floor((stage.clientWidth-(models.length-1)*gap)/models.length)
  const scale = Math.min(1,space/width)
  frames = models.map(m=>{
    const label = labelFor(m)
    const pane = document.createElement('div')
    const frame = document.createElement('iframe')
    pane.className='pane'
    pane.style.width=width*scale+'px'
    frame.title=label
    frame.style.cssText=`width:${width}px;transform:scale(${scale});visibility:hidden`
    pane.append(frame)
    stage.append(pane)
    if(models.length>1) {
      const b=document.createElement('button')
      b.textContent=label
      b.title='Розгорнути варіант'
      b.style.width=pane.style.width
      b.onclick=()=>choose(m)
      $('#labels').append(b)
    }
    return {...m,label,width,scale,pane,frame}
  })
  const active=frames
  await Promise.all(active.map(f=>new Promise(resolve=>{
    f.frame.onload=async()=>{
      const doc=f.frame.contentDocument
      if(active!==frames || !doc?.querySelector('main')) return resolve()
      await Promise.all([doc.fonts.ready,...Array.from(doc.images,i=>i.decode().catch(()=>{}))])
      if(active===frames) setup(f)
      resolve()
    }
    f.frame.srcdoc=page(f)
  })))
  if(active!==frames) return
  const heights = mode==='phones'?frames.map(f=>f.height).join(' / '):frames[0].height
  $('#metric').textContent=`Висота ${heights} px · Ширина ${width} px · ${Math.round(scale*100)} %`
  if(mode==='places') scrollTo(0,0)
  else jump()
}
places.forEach((b,i)=>b.onclick=()=>{
  if(i!==3) place=i
  mode=i===3?'places':mode==='phones'?'phones':'single'
  draw()
})
phones.forEach((b,i)=>b.onclick=()=>{
  if((+$('#width').value||stage.clientWidth)>=700) $('#width').value=390
  if(i!==2) phone=i
  mode=i===2?'phones':mode==='places'?'places':'single'
  draw()
})
counts.forEach((b,i)=>b.onclick=()=>{count=i+1;draw()})
$('#width').onchange=()=>draw()
$('#old').onclick=()=>{mode=mode==='old'?'single':'old';draw()}
$('#start').onclick=()=>scrollTo(0,0)
$('#jump').onclick=()=>jump()
$('.skip').onclick=e=>{e.preventDefault();jump(true)}
$('#pause').onclick=()=>{paused=!paused;$('#pause').textContent=paused?'Автогортання':'Пауза'}
let resizeTimer
let lastWidth=innerWidth
window.onresize=()=>{
  if(lastWidth===innerWidth) return
  lastWidth=innerWidth
  clearTimeout(resizeTimer)
  resizeTimer=setTimeout(draw,100)
}
draw()
