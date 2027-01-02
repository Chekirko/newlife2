const $ = selector => document.querySelector(selector)
const archive = JSON.parse($('#archive').textContent)
const stage = $('#stage')
const views = Array.from($('#views').children)
const counts = Array.from($('#counts').children)
const options = new URLSearchParams(location.hash.slice(1))
let view = views[options.get('view')] ? Number(options.get('view')) : 1
let count = [1, 2, 3].includes(+options.get('count')) ? +options.get('count') : 3
let paired = view > 0 && options.get('pair') === '1'
let actual = false
let paused = matchMedia('(prefers-reduced-motion: reduce)').matches
let timer, frames = []
$('#width').value = options.get('width') || (innerWidth < 1000 ? '0' : '1366')
if ($('#width').selectedIndex < 0) $('#width').selectedIndex = 0

// The archive is a static snapshot. Each design uses the same subset in date order.
function link(text, slug = '') {
  return `<a class="updates-link" target="_blank" rel="noopener" href="https://newlife2.vercel.app/events${slug}"><span>${text}</span></a>`
}
function poster(e) {
  return `<button class="print" data-image="${e.image}" aria-label="Збільшити афішу — ${e.title}">
    <img alt="${e.title}" src="${e.image}"></button>`
}
function copy(e, role, date = true) {
  return `<div class="copy">
    ${date ? `<div class="when"><time datetime="${e.iso}">${e.date}</time><span>${e.tag}</span></div>` : ''}
    <h3 class="${role}"><a target="_blank" rel="noopener" href="https://newlife2.vercel.app/events/${e.slug}">${e.title}</a></h3>
    ${e.description ? `<p>${e.description}</p>` : ''}
    ${link('Детальніше', '/' + e.slug)}
  </div>`
}
function calendarDate(e) {
  const [day, month, year, hour] = e.date.replace(',', '').split(' ')
  return `<time class="date" datetime="${e.iso}"><b>${day.padStart(2,'0')}</b><span>${month} ${year}</span><strong>${hour}</strong></time>`
}
function variant(index) {
  if (!index) return $('#old' + count).innerHTML
  const events = archive.slice(-count)
  const [first, ...rest] = events
  const all = link('Усі події')
  const heading = '<h2 class="section-title">Найближчі події</h2>'
  let body
  if (index === 1) {
    body = `<article class="lead">
      <div class="invitation">
        <h2 class="section-label">Найближча подія</h2>
        ${copy(first, 'section-title')}
        ${rest.length ? '' : all}
      </div>
      ${poster(first)}
    </article>
    ${rest.length ? `<div class="next"><h3 class="subheading">Далі в календарі</h3>${all}</div>` : ''}
    ${rest.map(e => `<article class="following">${poster(e)}${copy(e, 'subheading')}</article>`).join('')}`
  } else if (index === 2) {
    body = `<div class="agenda-head">${heading}${all}</div>
      <div class="agenda">${events.map(e => `<article>
        ${calendarDate(e)}<div class="entry"><span class="kind">${e.tag}</span>${copy(e,'subheading',false)}</div>${poster(e)}
      </article>`).join('')}</div>`
  } else {
    body = `<div class="wall-head"><span class="section-label section-label-center">Не пропустіть</span>${heading}</div>
      <div class="wall">${events.map(e => `<article>${poster(e)}${copy(e,count === 1 ? 'feature-title' : 'subheading')}</article>`).join('')}</div>
      <div class="wall-end">${all}</div>`
  }
  return `<section class="proposal design${index} n${count}"><div class="container-larexa">${body}</div></section>`
}

// Keep the real page width inside each frame. Only the surrounding viewer scales.
function layout() {
  const available = Math.floor((stage.clientWidth - (paired ? 12 : 0)) / frames.length)
  const width = +$('#width').value || Math.max(320, stage.clientWidth)
  const scale = actual ? 1 : Math.min(1, available / width)
  $('#zoom').disabled = width <= available
  for (const f of frames) {
    f.frame.style.width = width + 'px'
    f.frame.style.transform = `scale(${scale})`
    f.pane.style.width = width * scale + 'px'
    f.scale = scale
    f.width = width
  }
  return width
}
function measure() {
  const heights = []
  for (const f of frames) {
    const main = f.frame.contentDocument?.querySelector('main')
    if (!main || !f.ready) return
    f.block = main.children[1]
    f.frame.style.height = Math.ceil(main.getBoundingClientRect().height) + 'px'
    f.pane.style.height = Math.ceil(main.getBoundingClientRect().height * f.scale) + 'px'
    heights.push(Math.round(f.block.getBoundingClientRect().height))
  }
  const last = frames.at(-1)
  const height = paired ? `Зараз ${heights[0]} · ${['','А','Б','В'][view]} ${heights[1]} px` : `Висота ${heights[0]} px`
  $('#metric').textContent = `${height}  ·  ${last.width} px  ·  ${Math.round(last.scale * 100)} %`
}
function jump() {
  const f = frames[0]
  if (!f?.block) return
  const bar = $('header')
  const offset = getComputedStyle(bar).position === 'sticky' ? bar.offsetHeight : 0
  const top = stage.getBoundingClientRect().top + scrollY + f.block.offsetTop * f.scale
  scrollTo(0, top - offset - Math.min(90 * f.scale, innerHeight * .08))
}
function openImage(button) {
  const modal = $('dialog')
  const img = modal.querySelector('img')
  img.src = button.dataset.image
  img.alt = button.querySelector('img').alt
  modal.onclose = () => {
    button.ownerDocument.defaultView.focus()
    button.focus({preventScroll:true})
  }
  modal.showModal()
}
$('#close').onclick = () => $('dialog').close()
$('dialog').onclick = e => { if (e.target === $('dialog')) $('dialog').close() }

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
async function draw() {
  clearInterval(timer)
  $('#pause').hidden = true
  $('#pause').textContent = paused ? 'Автогортання' : 'Пауза'
  $('#pair').disabled = view === 0
  $('#pair').setAttribute('aria-pressed', paired)
  $('#zoom').textContent = actual ? 'Вмістити' : '100 %'
  views.forEach((b,i) => b.setAttribute('aria-pressed', i === view))
  counts.forEach((b,i) => b.setAttribute('aria-pressed', i + 1 === count))
  history.replaceState(null,'',`#view=${view}&count=${count}&width=${$('#width').value}&pair=${+paired}`)
  stage.replaceChildren()
  frames = (paired ? [0,view] : [view]).map(index => {
    const pane = document.createElement('div')
    pane.className = 'pane'
    const frame = document.createElement('iframe')
    frame.title = views[index].textContent
    pane.append(frame)
    stage.append(pane)
    return {pane,frame,index}
  })
  const current = frames
  layout()
  await Promise.all(current.map(f => new Promise(resolve => {
    f.frame.onload = async () => {
      const doc = f.frame.contentDocument
      if (!doc?.querySelector('main') || current !== frames) return resolve()
      await Promise.all([doc.fonts.ready, ...Array.from(doc.querySelectorAll('img[loading=eager],.print img'), img => img.decode().catch(() => {}))])
      if (current !== frames) return resolve()
      doc.querySelectorAll('.print').forEach(b => { b.onclick = () => openImage(b) })
      f.ready = true
      resolve()
    }
    f.frame.srcdoc = `<!doctype html><html lang="uk"><head><meta charset="utf-8">
      <link rel="stylesheet" href="home-events/site.css">
      <link rel="stylesheet" href="home-events/variants.css">
      <title>${f.frame.title}</title></head>
      <body class="antialiased"><main>${$('#hero').innerHTML}${variant(f.index)}${$('#vision').innerHTML}</main></body></html>`
  })))
  if (current !== frames) return
  measure()
  if (frames[0].index === 0 && count > 1) slider(frames[0])
  measure()
  stage.scrollLeft = 0
  jump()
}

views.forEach((b,i) => { b.onclick = () => { view = i; if (!i) paired = false; draw() } })
counts.forEach((b,i) => { b.onclick = () => { count = i+1; draw() } })
$('#width').onchange = () => { actual = false; draw() }
$('#pair').onclick = () => { paired = !paired; actual = false; draw() }
$('#zoom').onclick = () => { actual = !actual; draw() }
$('#pause').onclick = () => { paused = !paused; $('#pause').textContent = paused ? 'Автогортання' : 'Пауза' }
$('#jump').onclick = jump
$('.skip').onclick = e => {
  e.preventDefault()
  const block = frames[0]?.block
  if (!block) return
  block.tabIndex = -1
  block.focus({preventScroll:true})
  jump()
}
let resizeTimer
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer)
  resizeTimer = setTimeout(draw,120)
})
draw()
