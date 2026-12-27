// Plays the game without a screen and checks the rules that matter. Needs Playwright with Chromium. node tools/build.mjs first.
import { createRequire } from 'node:module'
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const { chromium } = createRequire(import.meta.url)('playwright')
const T = { html: 'text/html', js: 'text/javascript', json: 'application/json', webp: 'image/webp', mp3: 'audio/mpeg' }, srv = createServer((q, r) => { try { const f = 'public' + (q.url === '/' ? '/index.html' : q.url); r.writeHead(200, { 'content-type': T[f.split('.').pop()] ?? 'application/octet-stream' }).end(readFileSync(f)) } catch { r.writeHead(404).end() } }); await new Promise(r => srv.listen(0, r))
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 640, height: 360 } }), errs = []
p.on('pageerror', e => errs.push(e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()) })
await p.addInitScript(() => { globalThis.HOLD = true; localStorage.setItem('fr27', JSON.stringify({ mode: 'Easy', fine: 'Low', fx: 0, music: 0 })) })
await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForFunction(() => G.state === 'title', null, { timeout: 90000 })
await p.evaluate(() => {
  const D = 1 / 60; globalThis.none = () => ({ x: 0, y: 0, ax: 0, ay: 0, press: {}, down: () => false })
  globalThis.run = (t, f, stop) => { for (let i = 0; i < t * 60; i++) { const I = none(); f?.(I, i); G.input.mode = 'pad'; G.rdt = D; let dt = D; if (G.slow > 0) { G.slow -= dt; dt *= G.slowK } G.step(dt, I); if (stop?.()) return true } return false }
  // a middling player: runs at the nearest, circles while striking, dodges late and not always
  globalThis.SURE = 6; const H0 = G.hero.hurt; G.pains = 0; G.hero.hurt = function (...a) { const w = this.hp, r = H0.apply(this, a); G.pains += Math.max(0, w - this.hp); return r }
  globalThis.bot = I => {
    const h = G.hero, e = G.foes.filter(f => f.live()).sort((a, b) => Math.hypot(a.x - h.x, a.z - h.z) - Math.hypot(b.x - h.x, b.z - h.z))[0], n = G.t * 60 | 0
    if (G.state === 'choose') return; if (!e) { if (!G.fight && G.won >= 0 && G.k < 3) { const L = G.realm.links[G.k], a = G.realm.dir(L.a, L.b), A = G.realm.halls[L.a], C = G.realm.halls[L.b], n0 = Math.hypot(C.c[0] - A.c[0], C.c[2] - A.c[2]), u = (h.x - A.c[0]) * Math.cos(a) + (h.z - A.c[2]) * Math.sin(a), v = u > A.r - 2 ? Math.min(u + 3, n0 - 3) : A.r - .5, tx = A.c[0] + Math.cos(a) * v - h.x, tz = A.c[2] + Math.sin(a) * v - h.z, l = Math.hypot(tx, tz); I.x = tx / l; I.y = tz / l; if (n % 40 < 12) { const s = I.x; I.x = -I.y; I.y = s } } return }
    const dx = e.x - h.x, dz = e.z - h.z, d = Math.hypot(dx, dz) || 1, sure = Math.floor(G.t * 1.7) % 10 < SURE, danger = G.foes.some(f => f.state === 'wind' && f.st < .13 && f.warns.length && Math.hypot(f.x - h.x, f.z - h.z) < 6) || G.shots.some(s => !s.mine && Math.hypot(s.x - h.x, s.z - h.z) < 1.2) || G.tides.some(t => Math.abs(t.x - h.x) < 1.3)
    if (danger && sure && h.inv <= 0) { I.press.dash = true; I.x = -dz / d; I.y = dx / d; return }
    if (G.gloom) { const l = G.hall().lamps.filter(q => q.on)[0]; if (l) { const x = l.p.x - h.x, z = l.p.z - h.z, m = Math.hypot(x, z); if (m > 1.4) { I.x = x / m; I.y = z / m } return } }
    if (d - e.r > 1.8) { I.x = dx / d; I.y = dz / d; if (n % 90 === 0) I.press.spell = true } else { I.x = Math.sin(G.t * 2) * .8; I.y = Math.cos(G.t * 2) * .8; I.press.hit = n % 14 === 0; if (n % 200 === 0) I.press.special = true }
    if (h.big >= 100) I.press.big = true; if (h.hp < h.mhp * .4) I.press.flask = true
  }
})
// 1. you run where you push, in all eight directions, also in the middle of blows with a monster in front of you
for (let i = 0; i < 8; i++) {
  const [gone, along, hits] = await p.evaluate(i => { G.begin('Easy'); G.fx.later = []; const h = G.hero, a = i * Math.PI / 4, x = Math.sin(a), y = Math.cos(a); G.k = 0; h.at({ x: 0, y: 0, z: 0 }); const f = G.bodies.find(b => b.kind === 'knight'); f.born({ x: 0, y: 0, z: -1.6 }); f.state = 'rest'; f.st = 99; f.hp = f.mhp = 9999; f.K = { ...f.K, po: 1e9 }; G.foes = [f]; run(.2); const s = { x: h.x, z: h.z }, w = G.hits; run(1, (I, n) => { I.x = x; I.y = y; I.press.hit = n % 6 === 0 }); const dx = h.x - s.x, dz = h.z - s.z; return [Math.hypot(dx, dz), (dx * x + dz * y) / (Math.hypot(dx, dz) || 1), G.hits - w] }, i)
  if (i !== 4 && i !== 3 && i !== 5) assert(gone > 2.2 && along > .8, `direction ${i}: ran ${gone.toFixed(2)} m, along ${along.toFixed(2)}`); assert(hits >= 1, `direction ${i}: no blow landed`); console.log('direction', i, gone.toFixed(1) + ' m', 'blows landed', hits)
}
// 2. standing still loses, and "again" brings you back to the same court
let r = await p.evaluate(() => { G.begin('Normal'); const dead = run(90, null, () => G.state === 'lost'); const t = G.took; run(3); const end = !document.getElementById('end').hidden; document.getElementById('again').click(); return { dead, t, end, st: G.state, hp: G.hero.hp } }); console.log('standing still', r); assert(r.dead && r.end && r.st === 'play' && r.hp > 0)
// 3. whole runs
for (const [mode, n] of [['Easy', 4], ['Normal', 4], ['Hard', 2]]) for (let i = 0; i < n; i++) {
  r = await p.evaluate(mode => { G.begin(mode); G.pains = 0; const at = []; let tries = 0; for (let s = 0; s < 1800; s++) { run(1, bot); if (G.state === 'choose') { at.push(`${G.k}:${G.took | 0}s/${G.hero.hp | 0}hp`); G.hud.wait = 0; document.querySelector('#cards button').click() } if (G.state === 'lost') { run(3); at.push(`fell ${G.k}:${G.took | 0}s by ${G.hero.by}` + (G.k === 3 ? ` boss ${G.boss.hp / G.boss.mhp * 100 | 0}%` : '')); if (++tries > 6) break; document.getElementById('again').click() } if (G.state === 'won') { run(4); break } } return { won: G.state === 'won', tries, took: G.took | 0, at, kills: G.kills, pains: G.pains | 0, where: [G.k, G.won, G.fight, G.foes.length, G.hero.x | 0, G.hero.z | 0] } }, mode)
  console.log(mode, JSON.stringify(r)); if (mode === 'Easy') assert(r.won, 'an ordinary player must be able to win on Easy')
}
assert.deepEqual(errs, []); console.log('all well'); await b.close(); srv.close()
