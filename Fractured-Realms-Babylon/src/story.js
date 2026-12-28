// What happened that night, told in pieces: the glazier, the ones who never got out, what they left behind, a memory after every keeper, the film at the start and two ways to end it.
import { LINES, TITLES, GHOSTS, LAND } from './tale.js'
import { REALMS } from './data.js'
import { MOST } from './keep.js'
import { put, gone, gain } from './loot.js'
import { Stones, ID } from './shapes.js'
import { paint } from './art.js'
import { bytes, file, need } from './files.js'
import { dirTo } from './body.js'
import { SIDE, dist, ease, pick, turn } from './math.js'

// where the sound of a line lies: with its realm, with its hero, or with the workshop
const where = (G, k) => k[0] === 'h' ? `h-${k.slice(2)}/voice` : /^[em]_/.test(k) ? `r-${G.realm.id}/${k}` : 'home/' + k
export async function say (G, k, who = '') { const t = LINES[k]; if (!t) return; G.save.said[k] = 1; G.hud.speak(who, t, 1.6 + t.length * .055); if (/^(g_|i\d|end)/.test(k)) await need('home').catch(() => {}); const d = await G.sound.say(where(G, k)); if (d) G.hud.speak(who, t, d + .6) }

// ---- the workshop. asked: you want her to speak ----
export function glazier (G, asked) {
  const S = G.save, fresh = k => !S.said[k], n = Object.keys(S.mem).length, cls = S.hero, big = [[7, 'g_m7'], [5, 'g_m5'], [3, 'g_m3'], [1, 'g_m1']].find(q => n >= q[0]), end = ['open', 'mend'].find(k => S.ends[k] && fresh('g_' + k))
  const k = fresh('g_first') ? 'g_first' : big && fresh(big[1]) ? big[1] : end ? 'g_' + end : S.tot.runs && fresh('g_again') ? 'g_again' : asked && fresh('h_' + cls) ? 'h_' + cls : asked ? pick(['g_l0', 'g_l1', 'g_l2', 'h_' + cls]) : null; if (k) say(G, k, 'The glazier')
}

// ---- in the halls ----
let mist
export function haunt (G) { // two of them in every realm, in the first hall and in the third. They come close, speak once, and go
  G.ghosts = (GHOSTS[G.realm.id] ?? []).map(([body, big], n) => { const H = G.realm.halls[n * 2]; if (!H || !LINES[`e_${G.realm.id}${n}`]) return null; const S = new Stones(1); S.put(G.statue.L, G.statue.N, ID); const m = S.mesh('ghost', G.scene, mist ??= paint('mist', 'ghost', { color: [150, 200, 210] })), a = n ? 2.2 : .5, p = G.realm.fit({ x: H.c[0] + Math.cos(a) * H.r * .5, z: H.c[2] + Math.sin(a) * H.r * .5 }, .6, H.k), red = body === 'redcoat'; m.unfreezeWorldMatrix(); m.doNotSyncBoundingInfo = false; m.scaling.setAll(1.85 * big); if (SIDE.on) p.y -= p.z + 1; SIDE.flat(m, p.x, .93 * big + (SIDE.on ? 0 : p.y), p.z, -1.4); m.receiveShadows = false; m.look = { flash: red ? [.8, .1, .05, .45] : [0, 0, 0, 0], gone: 1, glow: 0 }; m.setEnabled(false); G.realm.all.push(m); return { ...p, m, big, k: H.k, key: `e_${G.realm.id}${n}`, t: -1, here: 0 } }).filter(Boolean)
}
export function haunting (G, dt) {
  const H = G.hero; for (const g of G.ghosts ?? []) { const near = G.k === g.k && g.t !== 0 && !G.fight; g.here += ((near ? 1 : 0) - g.here) * ease(dt, near ? 1.5 : 3); const on = g.here > .03; if (g.m.isEnabled() !== on) g.m.setEnabled(on); if (!on) continue; g.m.look.gone = 1 - g.here; g.m.rotation.y += turn(g.m.rotation.y, dirTo(g, H)) * ease(dt, 2); g.m.position.y = g.y + (.93 + .05 * Math.sin(G.t * 1.4 + g.k)) * g.big
    if (g.t < 0 && near && dist(g, H) < 4.8 && G.state === 'play') { g.t = 2 + LINES[g.key].length * .06; say(G, g.key); G.sound.play('bell', { p: g, v: .25, rate: 1.9 }); gain(G, 6, g) } if (g.t > 0) g.t = Math.max(0, g.t - dt) }
}
// one great thing in a hall: you see it from the door. Once the hall is won you may look closer
export function settle (G) {
  const R = G.realm; G.lands = []; for (const [k, n, s, far, name, t, act, c] of LAND[R.id] ?? []) {
    const H = R.halls[k], X = G.shapes['l-' + n]; if (!H || !X) continue; let a = -Math.PI / 2, p; for (let i = 0; i < 40; i++) { a = -Math.PI / 2 + (i + 1 >> 1) * .11 * (i % 2 ? -1 : 1); p = { x: H.c[0] + Math.cos(a) * H.r * far, z: H.c[2] + Math.sin(a) * H.r * far }; if ((H.free?.(a, .34) ?? true) && H.lamps.every(l => dist(l.p, p) > 3) && H.blocks.every(b => dist(b, p) > b.r + 2.4)) break }
    p.y = H.c[1] + R.ground(p.x, p.z); const yaw = Math.atan2(H.c[0] - p.x, H.c[2] - p.z) + ({ boat: .7, bigbell: .5, scope: .4, desk: Math.PI, crucible: .3 }[n] ?? 0), o = G.prop('l-' + n, p, s * X.tall, yaw); if (n === 'coat' && G.shapes['l-redcoat']) G.prop('l-redcoat', { x: p.x, y: p.y + .87, z: p.z }, 1.3 * G.shapes['l-redcoat'].tall, yaw + .12); if (n === 'boat') o.rotation.z = .1
    const r = Math.max(X.wide, .1) * s * .42; H.blocks.push({ x: p.x, z: p.z, r }); const d = { x: (H.c[0] - p.x) / (H.r * far), z: (H.c[2] - p.z) / (H.r * far) }; G.lands.push({ k, n, x: p.x + d.x * (r + .8), y: p.y, z: p.z + d.z * (r + .8), name, t, act, c, lamp: { f: [p.x + d.x * (r + 1), p.y + Math.min(3.4, s * .6) + .6, p.z + d.z * (r + 1)], k: .9, seed: k, c } })
  }
}
export function tend (G) { // what there is to look at in the hall you have won
  for (const q of G.lands ?? []) if (q.k === G.k && !q.done) { const s = put(G, { x: q.x, y: q.y, z: q.z, r: 2.4, n: q.name, t: q.t, act: q.act, i: 14, c: q.c, low: 1, look: 1 }); s.f = () => { q.done = 1; gone(G, s); G.sound.play('pickup'); G.fx.ring(s, 2.6, q.c, .7); gain(G, 8, s); if (q.n === 'noodle') G.hero.heal(20); if (q.n === 'bigbell') { G.sound.play('bell', { rate: .5 }); G.realm.wave(s, [1, .8, .5], 3); G.shake(.4) } if (q.n === 'organ') [.5, .6, .75, 1].forEach((r, i) => G.fx.wait(i * .16, () => G.sound.play('bell', { v: .5, rate: r }))) } }
}
// what the pane remembers. It comes after its keeper has fallen, and leaves a pane for your pattern
export function memory (G, then) {
  const id = G.realm.id, S = G.save, k = 'm_' + id, first = !S.mem[id]; S.mem[id] = 1; const more = S.pts < MOST; if (more) S.pts++; G.keep(); if (!LINES[k]) { then(); return } G.state = 'choose'; G.hud.memory({ pic: `r-${id}`, title: TITLES[id] ?? REALMS[id].n, text: LINES[k], note: [first ? 'A piece of that night.' : '', more ? 'One pane more to set in your pattern.' : ''].join(' ') }, () => { G.sound.hush(); then() }); say(G, k)
}
// the last choice there is
export function finale (G, then) {
  G.state = 'choose'; const go = k => () => { G.save.ends[k] = 1; G.keep(); G.hud.memory({ pic: 'r-window', title: k === 'mend' ? 'The same evening' : 'Morning', text: LINES['end_' + k], note: '' }, () => { G.sound.hush(); then(k) }); say(G, 'end_' + k) }
  G.hud.cards('The last pane is in your hand', [{ i: 14, n: 'Pour it whole again', t: 'Everyone comes home. It is evening, and it stays evening.', f: go('mend') }, { i: 12, n: 'Take it out', t: 'Let the morning in, and let them go.', f: go('open') }])
}

// ---- the film before the first run. Anything you press ends it, and a film that will not play keeps nobody out ----
const TIMES = [[.6, 5.5], [6.2, 8.8], [9.3, 15.6], [16, 21]]
export async function film (G) {
  const box = document.getElementById('film'), v = box.querySelector('video'), w = box.querySelector('p'); if (!G.save.told.includes('film')) { G.save.told.push('film'); G.keep() } G.hud.open('film'); G.sound.hush(); let done, off = false; const over = new Promise(r => { done = r }), end = () => { if (!off) { off = true; done() } }, t0 = performance.now(), key = () => { if (performance.now() - t0 > 400) end() }
  G.filmEnds = key; box.onpointerdown = key; addEventListener('keydown', key); try { await Promise.all([need('film'), need('home')]); if (!off) { v.src = file('film/intro.mp4'); v.onended = v.onerror = end; await v.play() } } catch { end() }
  const music = G.sound.vol.music; G.sound.vol.music = 0; G.sound.level(); let told = 0; const tick = setInterval(() => { const t = v.currentTime; TIMES.forEach(([a, b], i) => { if (t >= a && told === i) { told++; w.textContent = LINES['i' + (i + 1)]; G.sound.say('home/i' + (i + 1)) } if (t > b + .5 && told === i + 1) w.textContent = '' }) }, 100); setTimeout(end, 40000); await over
  clearInterval(tick); removeEventListener('keydown', key); G.filmEnds = null; v.pause(); v.removeAttribute('src'); v.load(); w.textContent = ''; G.sound.hush(); G.sound.vol.music = music; G.sound.level()
}

// ---- the first minute of the very first run: one thing after another, on someone who does not strike back ----
export function lesson (G) {
  const H = G.hero, key = a => G.hud.key(a), f = G.bodies.find(b => !b.on && !b.K.guest && b.rig) ?? G.bodies[0]; f.born(G.realm.fit({ x: H.x, z: H.z - 5 }, .6, 0)); const hold = () => { f.state = 'rest'; f.st = 9; f.hp = f.mhp; f.po = 0 }; G.foes.push(f); let i = 0, n = 0, was = { x: H.x, z: H.z }, a0 = H.blows, wait = 1.2, hits = G.hits
  const L = [['Run', () => G.input.mode === 'touch' ? 'Slide your left thumb over the picture.' : G.input.mode === 'pad' ? 'With the left stick.' : 'With W, A, S and D, or the arrows.', () => { n += Math.hypot(H.x - was.x, H.z - was.z); was = { x: H.x, z: H.z }; return n > 5 }],
    ['Strike', () => `${key('hit')}. You may keep running while you strike.`, () => G.hits - hits >= 3], ['Dash', () => `${key('dash')}. Dash through a blow at the last moment, and you strike back twice as hard.`, () => H.dashT > 0], ['Your special', () => `${key('special')}. Every weapon has its own.`, () => H.scd > 0], ['Your spell', () => `${key('spell')}. It comes back after a while.`, () => H.ecd > 0]]
  const show = () => G.hud.toast(L[i][0], L[i][1](), 30); G.lesson = dt => { if (G.state !== 'play') return; hold(); if (wait > 0) { if ((wait -= dt) <= 0) { if (i < L.length) { hits = G.hits; show() } else { G.lesson = null; G.save.told.push('lesson'); G.kill(f, { self: true }); G.clearShots(H, 99); gain(G, 20); G.hud.toast('That is all you need', 'Twenty glass for the workshop. Now they come.', 3.5); G.fx.wait(2.6, () => G.wave0()) } } return } if (L[i][2]()) { i++; wait = .9; G.sound.play('pickup'); G.hud.toast('Good', '', .8) } }
}
