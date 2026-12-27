import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
const T = { html: 'text/html', js: 'text/javascript', webp: 'image/webp', mp3: 'audio/mpeg', json: 'application/json', glb: 'model/gltf-binary', ttf: 'font/ttf' }
export const serve = (dir, port = 0) => new Promise(ok => { const s = createServer((q, r) => { const f = dir + (q.url.split('?')[0] === '/' ? '/index.html' : decodeURIComponent(q.url.split('?')[0])); if (f.includes('..')) { r.writeHead(403).end(); return } try { const b = readFileSync(f); r.writeHead(200, { 'content-type': T[f.split('.').pop()] ?? 'application/octet-stream' }).end(b) } catch { r.writeHead(404).end() } }).listen(port, () => ok(s)) })
