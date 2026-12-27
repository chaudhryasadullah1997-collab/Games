// Puts the game together: public/ for the web, and with --one a single file that starts with a double-click.
import { build } from 'esbuild'
import { copyFileSync, readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs'
import { createServer } from 'node:http'
await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2022', outfile: 'public/game.js', logLevel: 'warning', legalComments: 'none', ignoreAnnotations: true }) // the package says some of its files do nothing on load, and then bones are missing
copyFileSync('src/index.html', 'public/index.html'); console.log('game.js', (readFileSync('public/game.js').length / 1e6).toFixed(2), 'MB')
if (process.argv.includes('--one')) {
  const pack = Object.fromEntries(readdirSync('public/a').map(f => [f, readFileSync('public/a/' + f).toString('base64')])), js = readFileSync('public/game.js', 'utf8').replaceAll('</script', '<\\/script'); mkdirSync('dist', { recursive: true })
  writeFileSync('dist/Fractured Realms 2.7.html', readFileSync('src/index.html', 'utf8').replace('<script src="game.js"></script>', () => `<script>PACK=${JSON.stringify(pack)}</script><script>${js}</script>`)); // the same for a web page that may only load scripts beside it
  mkdirSync('dist/web', { recursive: true }); copyFileSync('public/game.js', 'dist/web/game.js'); writeFileSync('dist/web/pack.js', `PACK=${JSON.stringify(pack)}`); writeFileSync('dist/web/index.html', readFileSync('src/index.html', 'utf8').replace('<script src="game.js">', '<script src="pack.js"></script><script src="game.js">')); console.log('one file made')
}
if (process.argv.includes('--serve')) { const T = { html: 'text/html', js: 'text/javascript', webp: 'image/webp', mp3: 'audio/mpeg', json: 'application/json', glb: 'model/gltf-binary', ttf: 'font/ttf' }; createServer((q, r) => { const f = 'public' + (q.url.split('?')[0] === '/' ? '/index.html' : decodeURIComponent(q.url.split('?')[0])); if (f.includes('..')) { r.writeHead(403).end(); return } try { const b = readFileSync(f); r.writeHead(200, { 'content-type': T[f.split('.').pop()] ?? 'application/octet-stream' }).end(b) } catch { r.writeHead(404).end() } }).listen(8127, () => console.log('http://localhost:8127')) }
