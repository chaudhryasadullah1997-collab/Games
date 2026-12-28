// What lies in wait in the floor, and what may be blown up. Traps bite whoever stands there: you, and them.
import { TransformNode } from '@babylonjs/core/Meshes/transformNode.js'
import { Stones, at, box, cyl, ring, lay } from './shapes.js'
import { dirTo } from './body.js'
import { TRAPS, KEGS } from './data.js'
import * as Extra from './extra.js'
import { TAU, dist, pick, rand, qaxis, qyaw, qmul } from './math.js'

const HOT = [1, .25, .08], N = { spikes: 'the spikes', jaws: 'the iron jaws', saw: 'the saw', flame: 'the fire in the floor', axe: 'the great axe' }
const cone = (S, x, y, z, r, h, q) => lay(S, cyl(r, 0, h, 5, false), at(x, y + h / 2, z, q))
// the parts of each kind: what lies still, what moves
const SHAPE = {
  spikes: (A, B) => { lay(A, cyl(1.5, 1.42, .1, 22), at(0, .05, 0)); for (let i = 0; i < 17; i++) { const a = i * 2.4, q = .34 * Math.sqrt(i); cone(B, Math.cos(a) * q, 0, Math.sin(a) * q, .11, 1.15 + .3 * (i % 3)) } },
  jaws: (A, B) => { lay(A, cyl(.5, .42, .12, 12), at(0, .06, 0)); lay(A, ring(1, 1.2, .14, 24), at(0, .1, 0)); for (let i = 0; i < 9; i++) { const a = (i + .5) * Math.PI / 9; cone(B, Math.cos(a) * 1.1, 0, Math.sin(a) * 1.1, .12, .6) } },
  saw: (A, B) => { lay(A, box(7.2, .07, .42), at(0, .035, 0)); const q = qaxis([1, 0, 0], Math.PI / 2); lay(B, cyl(.8, .8, .07, 24), at(0, 0, 0, q)); lay(B, cyl(.8, .8, .07, 24), at(0, 0, 0, qaxis([1, 0, 0], -Math.PI / 2))); for (let i = 0; i < 14; i++) { const a = i * TAU / 14; lay(B, box(.22, .22, .06), at(Math.cos(a) * .82, Math.sin(a) * .82, 0, qaxis([0, 0, 1], a + .5))) } },
  flame: A => { lay(A, cyl(1.3, 1.2, .12, 18), at(0, .06, 0)); for (let i = -2; i < 3; i++) lay(A, box(2 - Math.abs(i) * .35, .05, .1), at(0, .15, i * .34)) },
  axe: (A, B) => { for (const s of [-1, 1]) lay(A, box(.32, 5.2, .32), at(0, 2.6, s * 2.9)); lay(A, box(.36, .3, 6.2), at(0, 5.2, 0)); lay(B, cyl(.07, .07, 3.7, 6), at(0, -1.85, 0)); for (const s of [-1, 1]) lay(B, box(.1, .8, 1), at(0, -3.95, s * .42, qaxis([1, 0, 0], s * .5))) }
}
// one of each is built when a realm is, the others borrow its shape
export function arm (G) {
  const R = G.realm, L = G.traps = [], K = G.kegs = [], last = R.halls.length - 1, made = {}, free = (p, k, m) => { const q = R.fit(p, m, k); return dist(p, q) < .05 && R.halls[k].lamps.every(l => dist(l.p, p) > m + .5) && L.every(t => t.hall !== k || dist(t, p) > 4.6) && K.every(t => t.hall !== k || dist(t, p) > 3) && R.links.every(l => [l.a, l.b].every(j => { if (j !== k) return true; const a = R.dir(k, l.a === k ? l.b : l.a), H = R.halls[k]; return Math.hypot(p.x - H.c[0] - Math.cos(a) * H.r, p.z - H.c[2] - Math.sin(a) * H.r) > 5 })) }
  const spot = (k, m) => { const H = R.halls[k]; for (let i = 0; i < 40; i++) { const a = rand(0, TAU), r = H.r * rand(.2, .72), p = { x: H.c[0] + Math.cos(a) * r, z: H.c[2] + Math.sin(a) * r }; if (free(p, k, m)) return { ...p, y: H.c[1] + R.ground(p.x, p.z) } } return null }
  const part = (name, i, S) => { const key = name + i; let m = made[key]; if (!m) { m = made[key] = S.mesh('trap', G.scene, i ? R.dark : R.iron); if (!m) return null; m.unfreezeWorldMatrix(); m.doNotSyncBoundingInfo = false; m.setEnabled(false); R.all.push(m) } const c = m.clone('trap'); c.setEnabled(true); c.receiveShadows = true; c.isPickable = false; R.all.push(c); G.casters.push(c); R.casters.push(c); return c }
  const stand = (kind, k, p, turn = 0) => { const A = new Stones(.4), B = new Stones(.4); if (!made[kind + 0] || !made[kind + 1]) SHAPE[kind](A, B); const o = new TransformNode('trap', G.scene); o.position.set(p.x, p.y, p.z); o.rotation.y = turn; R.all.push(o); const a = part(kind, 0, A), b = kind === 'flame' ? null : part(kind, 1, B); a.parent = o; if (b) b.parent = o; const t = { ...p, kind, hall: k, o, b, turn, t: rand(0, 3), st: 0, cd: 0 }; if (kind === 'jaws') { t.b2 = part(kind, 1, B); t.b2.parent = o; t.b2.rotation.y = Math.PI } if (kind === 'axe') b.position.y = 5; if (kind === 'spikes') b.position.y = -1.6; if (kind === 'saw') b.position.y = .25; L.push(t) }
  if (!R.flat) R.halls.forEach((H, k) => {
    if (k === last) return; for (let i = 0; i < Math.min(1 + k, 3); i++) { const kind = pick(TRAPS[R.id]), p = spot(k, kind === 'saw' ? 3.8 : kind === 'axe' ? 3.2 : 1.8); if (p) stand(kind, k, p, rand(0, TAU)) }
    if (KEGS[R.id]) for (let i = 0; i < 2 + k % 2; i++) { const p = spot(k, .8); if (!p) continue; const S = new Stones(.5), bell = R.id === 'quiet', star = ['space', 'window'].includes(R.id); if (!made.keg0) { if (bell) { for (const s of [-1, 1]) lay(S, box(.1, 1.7, .1), at(s * .55, .85, 0)); lay(S, box(1.3, .12, .14), at(0, 1.7, 0)); R.model(S, 'bigbell', at(0, .95, 0, qyaw(0), .7)) } else if (star) for (let j = 0; j < 5; j++) lay(S, cyl(.16, 0, j ? .8 : 1.4, 5), at(j ? Math.cos(j * 1.6) * .25 : 0, j ? .35 : .7, j ? Math.sin(j * 1.6) * .25 : 0, qmul(qyaw(-j * 1.6), qaxis([0, 0, 1], j ? -.5 : 0)))); else { lay(S, cyl(.4, .5, .55, 14, false), at(0, .275, 0)); lay(S, cyl(.5, .4, .55, 14), at(0, .825, 0)); for (const y of [.18, .92]) lay(S, cyl(.48, .48, .09, 14), at(0, y, 0)) } } const m = part('keg', 0, S); m.position.set(p.x, p.y, p.z); K.push({ ...p, hall: k, m, on: true, block: null }); const b = { x: p.x, z: p.z, r: .45 }; H.blocks.push(b); K.at(-1).block = b }
  })
}
const DEEP = -1.6
export function tick (G, dt) {
  let any; const R = G.realm, k = G.k, foes = G.foes, bite = (t, p, r, dm, o = {}) => {
    G.each(H => { if (dist(p, H) < r + .2 && H.dashT <= 0 && H.hurt(dm, o.from ?? p, N[t.kind])) { o.you?.(H); any = true } })
    for (const e of [...foes]) if (e.live() && !e.K.boss && !(e.K.fly > .6) && !e.K.guest && dist(e, p) < r + e.r) G.hit(e, 34 * (1 + .3 * (G.run?.n ?? 0)), { soft: true, jump: true, po: 2, dir: dirTo(p, e), kn: o.kn ?? 2, stun: o.stun })
  }
  for (const t of G.traps) {
    if (Math.abs(t.hall - k) > 1) continue; t.t += dt; const near = G.fight && t.hall === k && !t.off; t.cd -= dt
    switch (t.kind) {
      case 'spikes': { if (t.st === 0 && near && t.cd <= 0 && (G.each(H => dist(t, H) < 1.4) || foes.some(e => e.live() && !e.K.fly && dist(e, t) < 1.3))) { t.st = .6; t.w = G.fx.warn('circle', t, { r: 1.55 }); G.sound.play('tick', { p: t }) } if (t.st > 0) { t.st -= dt; t.w.set(1 - t.st / .6); if (t.st <= 0) { t.w.done(); t.st = 0; t.cd = 2.6; t.up = .9; G.sound.play('slam', { p: t, v: .6, rate: 1.5 }); bite(t, t, 1.5, 16, { kn: 5 }) } } t.up = Math.max(0, (t.up ?? 0) - dt); const y = t.up > 0 ? 0 : t.st > 0 ? DEEP + .3 : DEEP; t.b.position.y += (y - t.b.position.y) * Math.min(1, dt * (y ? 6 : 30)); break }
      case 'jaws': { if (near && t.cd <= 0 && (G.each(H => dist(t, H) < .85 && H.dashT <= 0) || foes.some(e => e.live() && !e.K.fly && !e.K.boss && dist(e, t) < .8))) { t.cd = 4; t.shut = 1.2; G.sound.play('slam', { p: t, v: .7, rate: 1.7 }); bite(t, t, .9, 14, { kn: 0, stun: 1.5, you: H => { H.stuckT = .55 } }) } t.shut = Math.max(0, (t.shut ?? 0) - dt); const a = t.shut > 0 ? 1.25 : 0; for (const b of [t.b, t.b2]) b.rotation.x += (-a - b.rotation.x) * Math.min(1, dt * (a ? 34 : 3)); break }
      case 'saw': { const x = Math.sin(t.t * 1.15) * 3.1, v = Math.cos(t.t * 1.15); t.b.position.x = x; t.b.rotation.z -= dt * 14 * Math.sign(v); if (near) { const p = { x: t.x + Math.cos(t.turn) * x, y: t.y, z: t.z - Math.sin(t.turn) * x }; if (Math.random() < .3) G.fx.sparksAt(p.x, p.y + .1, p.z, 1, [1, .7, .3], 5, .06); if (t.cd <= 0) { const h0 = G.hits; any = false; bite(t, p, .8, 15, { kn: 6 }); if (G.hits !== h0 || any) t.cd = .5 } } break }
      case 'flame': { const u = near ? t.t % 4.2 : (t.t = 0); t.glow = u > 2.6 ? Math.min(1, (u - 2.6) / .8) : 0; if (u > 2.6 && u < 3.4 && !t.w) t.w = G.fx.warn('circle', t, { r: 1.35 }); if (t.w) { t.w.set((u - 2.6) / .8); if (u > 3.4 || u < 2.6) { t.w.done(); t.w = null; if (u > 3.4) G.sound.play('fire', { p: t }) } } if (u > 3.4 && u < 4) { G.fx.blaze(t.x + rand(-.5, .5), t.y + rand(.4, 2.2), t.z + rand(-.5, .5), rand(.7, 1.2), [1, .46, .14], .25); if (t.cd <= 0) { t.cd = .55; bite(t, t, 1.3, 15) ; for (const e of foes) if (e.live() && dist(e, t) < 1.6) e.burnT = 3 } } break }
      case 'axe': { const a = Math.sin(t.t * 2.1) * 1.05; t.b.rotation.x = a; if (near) { const s = -Math.sin(a) * 3.95, low = Math.cos(a) > .72; if (low && t.cd <= 0) { const p = { x: t.x + Math.sin(t.turn) * s, y: t.y, z: t.z + Math.cos(t.turn) * s }, h0 = G.hits; any = false; bite(t, p, .75, 18, { kn: 8 }); if (G.hits !== h0 || any) { t.cd = .6; G.sound.play('heavy', { p: t }) } } } break }
    }
  }
}
export function draw (G, F) { const c = KEGS[G.realm.id]?.[0]; for (const t of G.traps) if (Math.abs(t.hall - G.k) < 2) { if (t.glow > 0) F.one(F.halos, t.x, t.y + .2, t.z, 1.5, HOT, t.glow * .8); else if (t.kind === 'jaws') F.one(F.halos, t.x, t.y + .2, t.z, 1.1, HOT, .22) } if (c) for (const q of G.kegs) if (q.on && Math.abs(q.hall - G.k) < 2) F.one(F.halos, q.x, q.y + .7, q.z, 1.3, c, .3 + .1 * Math.sin(G.t * 3 + q.x)) }
// everything that strikes somewhere asks whether a barrel stands there
export function struck (G, p, r) { for (const q of G.kegs) if (q.on && q.hall === G.k && dist(q, p) < r + .6) { q.on = false; G.fx.wait(.12, () => burst(G, q)) } }
function burst (G, q) {
  const id = G.realm.id, c = KEGS[id][0], p = { x: q.x, y: q.y, z: q.z }, d = 62 + 14 * (G.run?.n ?? 0), o = { jump: true, soft: true, c }, src = G.fx.src; G.fx.src = null
  if (id === 'quiet') { G.sound.play('bell', { p, rate: .6 }); G.ring(p, 7.4, 9, d * .5, { c, kn: 3, po: 2, stun: 1.7 }); G.fx.run(1.4, u => { q.m.rotation.z = Math.sin(u * 22) * .5 * (1 - u) }); G.fx.wait(7, () => { q.on = true }); G.fx.src = src; return }
  q.m.setEnabled(false); const B = G.realm.halls[q.hall].blocks, i = B.indexOf(q.block); if (i >= 0) B.splice(i, 1); G.fx.sparksAt(p.x, p.y + .8, p.z, 18, c.map(v => v * .7), 8, .15, { shard: true, life: .9 }); Extra.crumble(G, p, 9, ['space', 'window'].includes(id) ? 'stone' : 'wood', null, 1.2)
  if (id === 'clock') { G.sound.play('power', { p, rate: 1.6 }); G.fx.ring(p, 6, c, .8); for (const e of G.foes) if (e.live() && dist(e, p) < 6) e.K.boss ? G.stun(e, 1) : G.stun(e, 3.2) } else if (id === 'space') { G.fx.ring(p, 7, c, .6); G.sound.play('power', { p, rate: .5 }); for (let j = 0; j < 5; j++) G.fx.wait(j * .11, () => G.pull(p, 7.5, 5)); G.fx.wait(.65, () => G.blast(p, 3.7, d, { ...o, kn: 6, po: 3, stun: .6 })) } else if (id === 'library' || id === 'arena') { G.blast(p, 3.4, d * .8, { ...o, kn: 2, po: 2 }); for (const e of G.foes) if (e.live() && dist(e, p) < 4.5) G.chill(e, 4) } else if (id === 'window') { G.blast(p, 2.4, d * .7, { ...o, kn: 3, po: 2 }); for (let j = 0; j < 8; j++) G.beam(p, j * TAU / 8, 6.8, d * .5, [.5 + .5 * Math.sin(j), .6, .5 + .5 * Math.cos(j)], o) } else if (id === 'city') { G.blast(p, 4.2, d * .45, { ...o, kn: 8, po: 2 }); for (const e of G.others(p, 7, 6)) { G.fx.beam({ ...p, y: p.y + 1 }, { x: e.x, y: e.y + 1, z: e.z }, .13, [.6, .85, 1], .2); G.hit(e, d * .6, { ...o, po: 1 }) } } else { G.blast(p, id === 'forge' ? 4.5 : 3.5, d * (id === 'forge' ? 1.35 : 1), { ...o, kn: 6, po: 3, burn: 3 }); G.fire(p, 3.5) }
  G.fx.src = src
}
