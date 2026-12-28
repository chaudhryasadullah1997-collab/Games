// Puts the game together: public/ to try it, and with --one the page for the web (dist/web) and a single file that starts with a double-click.
import { build } from 'esbuild'
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { serve } from './serve.mjs'
const { version } = JSON.parse(readFileSync('package.json')), v = version.replace(/\.0$/, '')
await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2022', outfile: 'public/game.js', logLevel: 'warning', legalComments: 'none', ignoreAnnotations: true }) // the package says some of its files do nothing on load, and then bones are missing
// each engine is a script of its own, fetched after the title
const ENGINES = ['way', 'wreck', 'kit']
// this Effekseer asks its machine code for a stack it no longer gives out: borrow the room from the heap instead
const heap = { name: 'heap', setup (b) { b.onLoad({ filter: /effekseer\.js$/ }, a => ({ contents: readFileSync(a.path, 'utf8').replaceAll('Module.stackSave()', '0').replaceAll('Module.stackAlloc(', 'Module._malloc(').replaceAll('Module.stackRestore(stack)', 'Module._free(arrmem)') })) } }
await build({ entryPoints: ENGINES.map(n => ({ in: `src/engines/${n}.js`, out: 'engine-' + n })), bundle: true, minify: true, format: 'iife', target: 'es2022', outdir: 'public', logLevel: 'error', legalComments: 'none', platform: 'browser', external: ['fs', 'path', 'module', 'node:*', 'worker_threads'], define: { g: 'kitShelf' }, charset: 'utf8', plugins: [heap] })
copyFileSync('src/index.html', 'public/index.html'); console.log('game.js', (readFileSync('public/game.js').length / 1e6).toFixed(2), 'MB')
// a model or an engine gets a third smaller, a picture or a sound does not
const tight = b => { const z = gzipSync(b, { level: 9 }); return z.length < b.length * .92 ? '~' + z.toString('base64') : b.toString('base64') }
if (process.argv.includes('--one')) {
  const page = readFileSync('src/index.html', 'utf8'), tag = '<script src="game.js"></script>', js = readFileSync('public/game.js', 'utf8').replaceAll('</script', '<\\/script'), packs = readdirSync('public/a').map(d => [d, JSON.stringify(Object.fromEntries(readdirSync(`public/a/${d}`).map(f => [`${d}/${f}`, /webp|mp3|ttf|mp4/.test(f) ? readFileSync(`public/a/${d}/${f}`).toString('base64') : tight(readFileSync(`public/a/${d}/${f}`))])))])
  rmSync('dist', { recursive: true, force: true }); mkdirSync('dist/web', { recursive: true }); for (const f of ['game', ...ENGINES.map(n => 'engine-' + n)]) copyFileSync(`public/${f}.js`, `dist/web/${f}.js`); writeFileSync('dist/web/index.html', page.replace(tag, `<script>PACK={}</script>${tag}`)); for (const [d, s] of packs) writeFileSync(`dist/web/pack-${d}.js`, `Object.assign(PACK,${s})`)
  writeFileSync(`dist/Fractured Realms ${v}.html`, page.replace(tag, () => `${packs.map(([d, s]) => `<script type="text/plain" id="pack-${d}">${s}</script>`).join('\n')}\n${ENGINES.map(n => `<script type="text/plain" id="code-${n}">${tight(readFileSync(`public/engine-${n}.js`))}</script>`).join('\n')}\n<script>PACK={}</script><script>${js}</script>`)); console.log('one file and the page for the web made')
}
if (process.argv.includes('--serve')) serve('public', 8127).then(() => console.log('http://localhost:8127'))
