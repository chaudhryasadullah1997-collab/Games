// Three engines that help the game: a map for the walkers, falling pieces, and an artist's effects. They come after the title, and without them the game plays on as it did.
import { Matrix, Quaternion, Vector3 } from '@babylonjs/core/Maths/math.vector.js'
import { Stones, at, box, rock, lay } from './shapes.js'
import { bytes, code, need } from './files.js'
import { SIDE, seeded, dist, rand, TAU, qaxis } from './math.js'

// file, how much of its own size, seconds it takes, how high above the feet it stands
const KIT = { holy: ['ef_holy01', .55, 1.6], volt: ['ef_lightning01', .5, 1.2], bolt: ['ef_lightning02', .45, 1.2], storm: ['ef_lightning03', .6, 2], rays: ['ef_parts_hit02', .8, .7], light: ['Light', .5, 2], burst: ['ToonHit', .5, 1.2] }
const X = { way: null, wreck: null, kit: null }, bits = [], plays = []; let meshes = null, busy = null, seat = ''
const quiet = p => p.catch(e => { console.warn(e?.message ?? e); return null })
// phone: only the map, the rest would cost too much there
export async function wake (G, phone) {
  X.way = await quiet(code('way').then(f => f())); if (phone) return X
  X.wreck = await quiet(code('wreck').then(f => f()))
  X.kit = await quiet(need('efk').then(() => Promise.all([code('kit'), bytes('efk/list.json')])).then(([f, b]) => f(G.engine._gl, bytes, JSON.parse(new TextDecoder().decode(b))))); G.engine.wipeCaches(true)
  if (X.kit) G.scene.onAfterDrawPhaseObservable.add(() => { if (!plays.length) return; const C = X.kit.C; C.setProjectionMatrix(G.scene.getProjectionMatrix().m); C.setCameraMatrix(G.scene.getViewMatrix().m); C.draw(); G.engine.wipeCaches(true) }); return X
}
const rich = G => G.level > 0
// ---- the way round ----
const things = H => [...H.blocks.map(b => ({ x: b.x, z: b.z, r: b.r })), ...H.lamps.map(l => ({ x: l.p.x, z: l.p.z, r: .35 }))]
export const shut = (H, a, b, r) => things(H).some(o => { const x = b.x - a.x, z = b.z - a.z, l = x * x + z * z, t = l ? Math.max(0, Math.min(1, ((o.x - a.x) * x + (o.z - a.z) * z) / l)) : 0; return Math.hypot(a.x + x * t - o.x, a.z + z * t - o.z) < o.r + r * .8 && Math.hypot(b.x - o.x, b.z - o.z) > o.r + r })
// which way to walk when a thing stands between: the next corner of the path, or nothing
export function way (G, a, b, r) {
  const H = G.hall(); if (!X.way || !shut(H, a, b, r)) return null
  const L = things(H), c = H.c, key = G.realm.id + H.k + L.map(o => o.x.toFixed(1) + o.z.toFixed(1)).join(); if (key !== seat) { seat = key; busy = null; try { busy = X.way.lay(H.r, L.map(o => ({ x: o.x - c[0], z: o.z - c[2], r: o.r }))) } catch (e) { console.warn(e.message) } }
  if (!busy) return null; const q = busy({ x: a.x - c[0], z: a.z - c[2] }, { x: b.x - c[0], z: b.z - c[2] }).find(p => Math.hypot(p[0] + c[0] - a.x, p[1] + c[2] - a.z) > .5); return q ? { x: q[0] + c[0], z: q[1] + c[2] } : null
}
// ---- falling pieces ----
const SIZE = [[.5, .4, .45], [.32, .28, .36], [.14, .05, .8], [.2, .05, .5]]
let floor = ''
function shapes (G) {
  if (meshes) return; const R = seeded(8); meshes = SIZE.map((s, i) => { const S = new Stones(1.4); if (i < 2) lay(S, rock(R), at(0, 0, 0, undefined, s.map(v => v * .62))); else lay(S, box(...s), at(0, 0, 0)); const m = S.mesh('wreck' + i, G.scene, i < 2 ? G.realm.stone : G.realm.iron); m.unfreezeWorldMatrix(); m.alwaysSelectAsActiveMesh = true; m.receiveShadows = true; m.setEnabled(false); return m })
}
// kind: 'stone' or 'wood'. d: which way the blow went
export function crumble (G, p, n, kind = 'stone', d = null, k = 1) {
  if (!X.wreck || !rich(G) || SIDE.on) return; shapes(G); const H = G.hall(), key = G.realm.id + H.k + H.blocks.length; if (key !== floor) { floor = key; X.wreck.lay(H, things(H)) }
  for (let i = 0; i < n; i++) { while (bits.length >= 24 * G.level) X.wreck.drop(bits.shift().b); const j = (kind === 'wood' ? 2 : 0) + i % 2, a = rand(0, TAU), v = rand(1, 4); bits.push({ j, t: 0, m: rand(6.5, 9), b: X.wreck.add(SIZE[j], [p.x + Math.sin(a) * .3, p.y + rand(.4, 1.3), p.z + Math.cos(a) * .3], qaxis([Math.sin(a), 0, Math.cos(a)], rand(0, 6)), [(Math.sin(a) * v + (d === null ? 0 : Math.sin(d) * 4)) * k, rand(2.5, 6) * k, (Math.cos(a) * v + (d === null ? 0 : Math.cos(d) * 4)) * k], [rand(-9, 9), rand(-9, 9), rand(-9, 9)]) }) }
}
export function shove (p, r, k = 1) { for (const q of bits) { const w = q.at; if (!w) continue; const x = w[0] - p.x, z = w[2] - p.z, l = Math.hypot(x, z) || 1; if (l < r) X.wreck.push(q.b, [x / l * 5 * k * (1 - l / r * .6), 4.5 * k * (1 - l / r * .6), z / l * 5 * k * (1 - l / r * .6)]) } }
const M = new Matrix(), P = new Vector3(), Q = new Quaternion(), S3 = new Vector3()
// ---- an artist's effect ----
const DOTS = { volt: 'bolt', storm: 'bolt', bolt: 'bolt', holy: 'heal', light: 'heal', burst: 'slam' }
export function play (G, name, p, size = 1) { if (G.fx.dots) return G.fx.px(DOTS[name] ?? 'parry', p, Math.max(.5, size * .45)); if (!X.kit || !rich(G)) return false; const [f, k, t] = KIT[name], h = X.kit.C.play(X.kit.made[f], p.x, SIDE.on ? .9 : p.y ?? 0, p.z); if (!h) return false; h.setScale(k * size, k * size, k * size); plays.push({ h, t }); return true }
export function tick (G, dt) {
  if (bits.length) {
    X.wreck.step(dt); const by = SIZE.map(() => []); for (let i = bits.length - 1; i >= 0; i--) { const q = bits[i]; q.t += dt; const w = q.at = X.wreck.where(q.b); if (q.t > q.m || w[1] < -30) { X.wreck.drop(q.b); bits.splice(i, 1); continue } const s = Math.min(1, (q.m - q.t) * 2); S3.setAll(s); P.set(w[0], w[1], w[2]); Q.set(w[3], w[4], w[5], w[6]); Matrix.ComposeToRef(S3, Q, P, M); by[q.j].push(...M.m) }
    meshes.forEach((m, j) => { m.setEnabled(by[j].length > 0); if (by[j].length) m.thinInstanceSetBuffer('matrix', new Float32Array(by[j]), 16, false) })
  }
  if (plays.length) { X.kit.C.update(dt * 60); for (let i = plays.length - 1; i >= 0; i--) { const q = plays[i]; if ((q.t -= dt) < 0) { q.h.stop(); plays.splice(i, 1) } } }
}
export function clear () { for (const q of bits.splice(0)) X.wreck.drop(q.b); meshes?.forEach(m => m.setEnabled(false)); for (const q of plays.splice(0)) q.h.stop(); floor = seat = '' }
export const state = () => ({ way: !!X.way, wreck: !!X.wreck, kit: !!X.kit, bits: bits.length, plays: plays.length })
