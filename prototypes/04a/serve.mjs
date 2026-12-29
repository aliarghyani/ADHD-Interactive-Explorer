import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { conversationCopy } from '../../features/shorts/conversation.ts'

const load = path => readFile(new URL(path, import.meta.url))
const copy = {}
for (const locale of ['en', 'fa']) {
  const { records } = JSON.parse(await load(`../../knowledge/source/localization/${locale}.json`))
  const disclaimer = records.find(record => record.targetId === 'SAFETY_GLOBAL_EDUCATIONAL_DISCLAIMER')?.fields.text
  if (!disclaimer?.trim()) throw new Error(`Missing educational disclaimer for ${locale}`)
  copy[locale] = { ...conversationCopy[locale], disclaimer }
}

// Only these files are exposed, independently of the Nuxt public directory.
const files = new Map([
  ['/', ['text/html', await load('index.html')]],
  ['/copy.json', ['application/json', JSON.stringify(copy)]],
  ['/film.mjs', ['text/javascript', await load('film.mjs')]],
  ['/player.mjs', ['text/javascript', await load('player.mjs')]],
  ['/style.css', ['text/css', await load('style.css')]],
  ['/cafe.webp', ['image/webp', await load('../../app/assets/shorts/conversation.webp')]],
  ['/Shabnam.woff2', ['font/woff2', await load('../../public/fonts/Shabnam.woff2')]],
  ['/Shabnam-Bold.woff2', ['font/woff2', await load('../../public/fonts/Shabnam-Bold.woff2')]],
])

createServer((request, response) => {
  const file = files.get(request.url.split('?')[0])
  if (!file || request.method !== 'GET') {
    response.writeHead(404).end()
    return
  }
  response.writeHead(200, {
    'Content-Type': file[0] + (file[0].startsWith('text/') ? '; charset=utf-8' : ''),
    'Cache-Control': 'no-store',
    'X-Robots-Tag': 'noindex, nofollow',
  }).end(file[1])
}).listen(4174, '127.0.0.1', () => console.log('http://127.0.0.1:4174/'))
