// Puts the game together: public/ to try it, and with --one the page for the web (dist/web) and a single file that starts with a double-click.
import { build } from 'esbuild'
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { serve } from './serve.mjs'
const { version } = JSON.parse(readFileSync('package.json')), v = version.replace(/\.0$/, '')
await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2022', outfile: 'public/game.js', logLevel: 'warning', legalComments: 'none', ignoreAnnotations: true }) // the package says some of its files do nothing on load, and then bones are missing
copyFileSync('src/index.html', 'public/index.html'); console.log('game.js', (readFileSync('public/game.js').length / 1e6).toFixed(2), 'MB')
if (process.argv.includes('--one')) {
  const page = readFileSync('src/index.html', 'utf8'), tag = '<script src="game.js"></script>', js = readFileSync('public/game.js', 'utf8').replaceAll('</script', '<\\/script'), packs = readdirSync('public/a').map(d => [d, JSON.stringify(Object.fromEntries(readdirSync(`public/a/${d}`).map(f => [`${d}/${f}`, readFileSync(`public/a/${d}/${f}`).toString('base64')])))])
  rmSync('dist', { recursive: true, force: true }); mkdirSync('dist/web', { recursive: true }); copyFileSync('public/game.js', 'dist/web/game.js'); writeFileSync('dist/web/index.html', page.replace(tag, `<script>PACK={}</script>${tag}`)); for (const [d, s] of packs) writeFileSync(`dist/web/pack-${d}.js`, `Object.assign(PACK,${s})`)
  writeFileSync(`dist/Fractured Realms ${v}.html`, page.replace(tag, () => `${packs.map(([d, s]) => `<script type="text/plain" id="pack-${d}">${s}</script>`).join('\n')}\n<script>PACK={}</script><script>${js}</script>`)); console.log('one file and the page for the web made')
}
if (process.argv.includes('--serve')) serve('public', 8127).then(() => console.log('http://localhost:8127'))
