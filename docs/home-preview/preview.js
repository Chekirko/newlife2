const $ = selector => document.querySelector(selector)
const stage = $('#stage')
const frame = $('iframe')
const screens = [390, 820, 1180, 1366, 0]
const devices = ['Телефон', 'Планшет ↕', 'Планшет ↔', 'Комп’ютер', 'Як у вікні']
const groups = [
  { id: 'schedule', label: 'Розклад', names: ['Запрошення', 'Афіша', 'Зустрінемось у неділю'] },
  { id: 'news', label: 'Новини', names: ['Журнал', 'Газета', 'Фоторепортаж'] }
]
let active = groups[0]
let screenIndex = innerWidth < 700 ? 4 : innerWidth < 1000 ? 1 : 3
let fullSize = false
let scale = 1

// Render controls in both wide and compact toolbars from the same choices.
function choices(row, select, names, pick, devices = false) {
  names.forEach((name, i) => {
    const button = document.createElement('button')
    if (devices && screens[i]) button.append(document.createElement('i'))
    button.append(name)
    button.onclick = () => pick(i)
    row.append(button)
    select.add(new Option(name, i))
  })
  select.onchange = () => pick(select.selectedIndex)
  return index => {
    select.selectedIndex = index
    Array.from(row.children).forEach((button, i) => button.setAttribute('aria-pressed', i === index))
  }
}

const chooseScreen = choices($('#devices'), $('#device'),
  devices.map((name, i) => screens[i] ? name + ' ' + screens[i] : name),
  i => { screenIndex = i; fullSize = false; layout() }, true)

const origin = 'https://newlife2.vercel.app'
const address = 'м. Борислав, вул. Героїв ОУН-УПА, 11'
const heading = '<span class="eyebrow">Приєднуйтесь до нас</span><h2>Розклад богослужінь</h2>'
function visit(dark = false) {
  return `<div class="visit">
    <a class="btn ${dark ? 'btn-white' : 'btn-grad'}" href="${origin}/contact">Запланувати візит</a>
    <a class="jump" href="${origin}/contact#map">Як нас знайти</a>
  </div>`
}

function schedules(wave) {
  const services = wave.querySelector('p.text-lg').textContent.split(' | ').map(item => {
    const [when, title] = item.split(' — ')
    const [day, hour] = when.split(' ')
    return {day, hour, title}
  })
  const sunday = services[0]
  const rows = services.map(({day, hour, title}) =>
    `<li><strong>${day}</strong><span>${title}</span><time>${hour}</time></li>`)
  return [
    `<section class="plan invite"><div class="container-larexa">
      <div>${heading}<p class="sunday">Зустрінемось у неділю</p>
      <time class="hour">${sunday.hour}</time><p>${sunday.title}</p></div>
      <ul>${rows.slice(1).join('')}</ul>
      <div class="where"><p>${address}</p>${visit()}</div>
    </div></section>`,
    `<section class="plan poster"><div class="container-larexa">
      <div>${heading}</div><ul>${rows.join('')}</ul>
      <div class="where"><p>${address}</p>${visit(true)}</div>
    </div></section>`,
    `<section class="plan facade"><div class="container-larexa">
      <div>${heading}</div>
      <figure><img src="../public/images/news2.jpg" alt="Фасад церкви «Нове Життя»">
      <figcaption>${address}</figcaption></figure>
      <ul>${rows.join('')}</ul>${visit()}
    </div></section>`
  ]
}

function newspapers(slider) {
  const stories = Array.from(slider.querySelectorAll('a'), link => {
    const image = link.querySelector('img')
    const ministry = link.querySelector('[title]')?.title
    const category = link.querySelector('span').textContent
    const date = link.querySelector('time').textContent
    return `<article><a href="${link.href}">
      <img src="${image.getAttribute('src')}" alt="">
      <div class="byline"><time>${date}</time><span>${category}</span>${ministry ? '<span>' + ministry + '</span>' : ''}</div>
      ${link.querySelector('h3').outerHTML.replace(/ class="[^"]*"/, '')}
      <p>${link.querySelector('p').textContent}</p>
    </a></article>`
  })
  return ['magazine','paper','report'].map(style =>
    `<section class="edition ${style}"><div class="container-larexa">
      <div class="masthead">
        <div><span class="letter-label">Новини</span><h2>Що нового в церкві</h2></div>
        <a href="${origin}/news" class="jump">Усі новини</a>
      </div>
      <div class="stories">${stories.slice(0,5).join('')}</div>
    </div></section>`)
}

// Static reference carousel. Manual navigation keeps the same story in view for comparison.
function carousel(slider) {
  const cards = [...slider.querySelectorAll('a')].map(a => a.parentElement)
  const track = cards[0].parentElement
  const [prev,next,first] = slider.querySelectorAll('button')
  const dots = first.parentElement
  let index = 0
  return width => {
    const count = width < 640 ? 1 : width < 1024 ? 2 : 3
    const pages = cards.length - count + 1
    function go(i) {
      index = (i + pages) % pages
      track.style.transform = 'translateX(-' + (index * 100 / count) + '%)'
      cards.forEach((card, j) => {
        card.style.width = 100 / count + '%'
        card.inert = j < index || j >= index + count
      })
      Array.from(dots.children).forEach((dot, j) => dot.setAttribute('aria-pressed', j === index))
    }
    if (dots.children.length !== pages || !dots.firstChild.onclick) {
      dots.replaceChildren()
      for (let i = 0; i < pages; i++) {
        const dot = first.cloneNode()
        dot.setAttribute('aria-label', 'Слайд ' + (i + 1))
        dot.onclick = () => go(i)
        dots.append(dot)
      }
    }
    prev.onclick = () => go(index - 1)
    next.onclick = () => go(index + 1)
    go(Math.min(index, pages - 1))
  }
}

function addGroup(group, original, variants) {
  const panel = $('#' + group.id)
  panel.innerHTML = `<button title="Перейти до секції">${group.label}</button>
    <div class="options" role="group" aria-label="${group.label}"></div>
    <div class="compact"><select aria-label="${group.label}"></select></div>`
  const labels = ['Як зараз', ...group.names.map((n,i) => (i+1) + '. ' + n), 'Усі три']
  const sync = choices(panel.querySelector('.options'), panel.querySelector('select'), labels, show)
  if (group.id === 'schedule') panel.querySelector('select').options[3].text = '3. З фасадом'
  original.insertAdjacentHTML('afterend', variants.join(''))
  const blocks = [original]
  for (let i = 1; i <= 3; i++) {
    const section = blocks[i-1].nextElementSibling
    blocks.push(section)
  }
  const captions = blocks.map((block, i) => {
    const caption = document.createElement('div')
    caption.className = 'caption'
    caption.textContent = group.label + '  /  ' + labels[i]
    block.before(caption)
    return caption
  })
  function show(index) {
    sync(index)
    group.index = index
    blocks.forEach((section, i) => {
      section.hidden = index === 4 ? i === 0 : index !== i
      captions[i].hidden = index !== 4 || i === 0
    })
    group.target = index === 4 ? captions[1] : blocks[index]
    active = group
    if (ready) layout()
  }
  panel.querySelector('button').onclick = () => show(group.index)
  group.blocks = blocks
  show(group.id === 'schedule' ? 2 : 1)
}

let ready = false
let updateSlider
function measure() {
  const height = frame.contentDocument.querySelector('main').offsetHeight
  frame.style.height = height + 'px'
  $('#sheet').style.height = Math.ceil(height * scale) + 'px'
  const {index, blocks, label} = active
  const shown = blocks.map(b => b.offsetHeight).filter(Boolean)
  const name = index === 4 ? '1 / 2 / 3' : index ? active.names[index - 1] : 'Як зараз'
  const note = index ? ' · зараз ' + active.baseline + ' px' : active.id === 'news' ? ' · ручне гортання' : ''
  $('#info').textContent = label + ' · ' + name + ' · ' + shown.join(' / ') + ' px заввишки' + note
}
function layout() {
  if (!ready) return
  chooseScreen(screenIndex)
  const width = screens[screenIndex] || stage.clientWidth
  scale = fullSize ? 1 : Math.min(1, stage.clientWidth / width)
  frame.style.width = width + 'px'
  frame.style.transform = 'scale(' + scale + ')'
  $('#sheet').style.width = Math.floor(width * scale) + 'px'
  $('#zoom').textContent = fullSize ? 'Вмістити' : Math.round(scale * 100) + '% · ' + width
  $('#zoom').setAttribute('aria-pressed', fullSize)
  groups.forEach(g => $('#' + g.id).classList.toggle('active', g === active))
  updateSlider(width)
  for (const group of groups) {
    const reference = group.blocks[0]
    reference.hidden = false
    group.baseline = reference.offsetHeight
    reference.hidden = group.index !== 0
  }
  measure()
  stage.scrollTo(0, active.target.getBoundingClientRect().top * scale - Math.min(48, stage.clientHeight * .06))
}

frame.onload = async () => {
  const doc = frame.contentDocument
  const wave = doc.querySelector('#wave')
  const slider = doc.querySelector('#slider')
  addGroup(groups[0], wave, schedules(wave))
  addGroup(groups[1], slider, newspapers(slider))
  updateSlider = carousel(slider)
  frame.style.width = (screens[screenIndex] || stage.clientWidth) + 'px'
  await doc.fonts.ready
  ready = true
  layout()
  $('.skip-content').onclick = event => {
    event.preventDefault()
    layout()
    active.target.tabIndex = -1
    active.target.focus({preventScroll:true})
  }
  new ResizeObserver(measure).observe(doc.querySelector('main'))
  window.addEventListener('resize', layout)
  $('#zoom').onclick = () => { fullSize = !fullSize; layout() }
}
frame.srcdoc = '<!doctype html><html lang="uk"><head><base target="_blank"><title>Ескізи головної</title></head><body>' + $('#home').innerHTML + '</body></html>'
