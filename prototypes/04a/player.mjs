import { createFilm, cuts, duration, stills } from './film.mjs'

const labels = {
  en: {
    error: 'The image could not load. Read the scene descriptions below.',
    play: 'Play', pause: 'Pause', replay: 'Replay', seek: 'Story position',
    summary: 'Scene descriptions and explanation',
    action: 'Try the conversation with and without a call',
    metaphor: 'The golden thread represents a thought held in working memory. The ripples suggest possible interference. This is a conceptual metaphor, not a neurological simulation.',
    scenes: [
      'Two friends talk in a café. A golden thread runs from the speaker’s hand to a photo of Tehran.',
      'A phone lights up on the table. The camera moves closer as the phone rings.',
      'The golden thread circles the photo, keeping it in view.',
      'Turquoise ripples cross the thread. The photo drifts away from the centre.',
      'Back at the table, only a short piece of thread remains by the speaker’s hand.',
    ],
  },
  fa: {
    error: 'تصویر بارگذاری نشد. شرح صحنه‌ها را در پایین صفحه بخوانید.',
    play: 'پخش', pause: 'مکث', replay: 'پخش دوباره', seek: 'موقعیت در روایت',
    summary: 'شرح صحنه‌ها و توضیح علمی',
    action: 'گفت‌وگو را با تماس و بدون تماس امتحان کن',
    metaphor: 'رشتهٔ طلایی نماد فکری است که در حافظهٔ کاری نگه می‌داریم. موج‌ها تداخل احتمالی را نشان می‌دهند. این تصویر یک استعارهٔ مفهومی است و فعالیت مغز را شبیه‌سازی نمی‌کند.',
    scenes: [
      'دو دوست در کافه حرف می‌زنند. رشته‌ای طلایی از دست گوینده به عکسی از تهران می‌رسد.',
      'صفحهٔ گوشی روی میز روشن می‌شود. گوشی زنگ می‌خورد و دوربین نزدیک‌تر می‌شود.',
      'رشتهٔ طلایی دور عکس می‌چرخد و آن را در دید نگه می‌دارد.',
      'موج‌های فیروزه‌ای از روی رشته می‌گذرند. عکس از مرکز قاب دور می‌شود.',
      'دوباره کنار میز هستیم. فقط تکه‌ای از رشته کنار دست گوینده مانده است.',
    ],
  },
}

const get = id => document.getElementById(id)
const play = get('play')
const replay = get('replay')
const seek = get('seek')
const action = get('action')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const cafe = new Image()
cafe.src = '/cafe.webp'
const copy = await fetch('/copy.json').then(response => response.json()).catch(() => {
  const error = get('error')
  error.textContent = 'متن بارگذاری نشد. صفحه را دوباره باز کنید. / Text unavailable. Reload the page.'
  error.hidden = false
})
let draw
let locale = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'fa'
let time = 0
let frame = null
let scene = -1
let descriptions = []

function updateControls() {
  play.textContent = labels[locale][frame === null ? 'play' : 'pause']
  action.hidden = time < duration
}

function render(value) {
  time = Math.min(value, duration)
  const next = cuts.findLastIndex(cut => time >= cut)
  if (next !== scene) {
    scene = next
    get('scene').textContent = descriptions[scene]
    if (motion.matches) draw?.(stills[scene])
  }
  if (!motion.matches) draw?.(time)
  seek.value = time
  const seconds = Math.floor(time)
  get('clock').textContent = `0:${String(seconds).padStart(2, '0')} / 0:16`
  seek.setAttribute('aria-valuetext', `${seconds} / 16 · ${descriptions[scene]}`)
  updateControls()
}

function localize() {
  const ui = labels[locale]
  const text = copy[locale]
  document.documentElement.lang = locale
  document.documentElement.dir = locale === 'fa' ? 'rtl' : 'ltr'
  document.title = text.heading
  const language = get('language')
  language.lang = locale === 'fa' ? 'en' : 'fa'
  language.dir = locale === 'fa' ? 'ltr' : 'rtl'
  language.textContent = locale === 'fa' ? 'English' : 'فارسی'
  for (const id of ['heading', 'reason', 'explanation', 'draft', 'note', 'disclaimer']) get(id).textContent = text[id]
  for (const id of ['replay', 'summary', 'metaphor', 'action', 'error']) get(id).textContent = ui[id]
  action.href = `http://127.0.0.1:3000/${locale}/shorts/conversation`
  seek.setAttribute('aria-label', ui.seek)
  const captions = [text.opening, text.call, '', '', text.interrupted]
  descriptions = ui.scenes.map((description, i) => [description, captions[i]].filter(Boolean).join(' '))
  get('story').replaceChildren(...descriptions.map((description) => {
    const item = document.createElement('li')
    item.textContent = description
    return item
  }))
  scene = -1
  render(time)
}

function pause() {
  cancelAnimationFrame(frame)
  frame = null
  updateControls()
}

function start() {
  pause()
  if (time === duration) render(0)
  const origin = performance.now() - time * 1000
  function tick(now) {
    render(Math.max(0, (now - origin) / 1000))
    if (time === duration) pause()
    else frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
  updateControls()
}

play.onclick = () => frame === null ? start() : pause()
replay.onclick = () => {
  render(0)
  start()
}
seek.oninput = () => {
  pause()
  render(Number(seek.value))
}
get('language').onclick = () => {
  locale = locale === 'fa' ? 'en' : 'fa'
  history.replaceState(null, '', `?lang=${locale}`)
  localize()
}
motion.onchange = () => {
  scene = -1
  render(time)
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause()
})
if (copy) {
  localize()
  try {
    await cafe.decode()
    draw = createFilm(document.querySelector('canvas'), cafe)
    scene = -1
    render(0)
    for (const control of [play, replay, seek]) control.disabled = false
  }
  catch {
    get('error').hidden = false
    document.querySelector('.screen').hidden = true
    document.querySelector('.controls').hidden = true
    document.querySelector('details').open = true
  }
}
