// Two riddles for a hall that is quiet: moonlight that needs mirrors, and four bells that sing first. Nothing happens to whoever walks on.
import { Stones, at, box, cyl, frame, ring, lay } from './shapes.js'
import { rare, gain, put } from './loot.js'
import { dirTo } from './body.js'
import { TAU, pick } from './math.js'

const MOON = [.65, 1, 1], TONES = [[.8, [.35, .6, 1]], [1, [.4, 1, .6]], [1.2, [1, .8, .3]], [1.5, [1, .4, .5]]]
// something built of simple shapes that stands by itself, and stands in your way
export function piece (G, S, p, r = 0, mat = G.realm.trim) { const R = G.realm, m = S.mesh('piece', G.scene, mat); m.unfreezeWorldMatrix(); m.doNotSyncBoundingInfo = false; m.position.set(p.x, p.y, p.z); m.receiveShadows = true; R.all.push(m); R.casters.push(m); G.casters.push(m); const H = G.hall(), b = { x: p.x, z: p.z, r }; if (r) H.blocks.push(b); return { m, off () { m.setEnabled(false); H.blocks = H.blocks.filter(q => q !== b) } } }
const prize = (G, a, b) => { G.spots = G.spots.filter(s => !s.riddle); G.sound.play('power'); gain(G, 10, G.hero); G.hud.toast(a, b); G.fx.wait(1.6, () => { if (G.state !== 'play') return; G.state = 'choose'; G.hud.cards('A rare light. Choose one', rare(G)) }) }

// a mirror stands right when its number is 0. Every turn is an eighth
export function mirrors (G) {
  const H = G.hall(), [cx, , cz] = H.c, u = H.r / 14, P = [[-H.r / u * .8, -2], [-1.5, 3.4], [3.6, -4.2], [6, 4.4], [-4.5, -7.5]].map(([x, z]) => G.realm.fit({ x: cx + x * u, z: cz + z * u }, .8, G.k)), M = [], lit = { on: false }
  const S = new Stones(.5); lay(S, cyl(.4, .5, .5, 8), at(0, .25, 0)); lay(S, cyl(.34, .3, .8, 6), at(0, .95, 0)); lay(S, cyl(.5, .05, .5, 6), at(0, 1.6, 0)); const goal = piece(G, S, P[4], .5, G.realm.iron)
  for (let i = 1; i < 4; i++) {
    const S = new Stones(.5), o = { k: 1 + Math.random() * 7 | 0, base: dirTo(P[i], P[i + 1]), p: P[i] }; lay(S, cyl(.5, .38, .3, 12), at(0, .15, 0)); lay(S, cyl(.09, .09, .7, 8), at(0, .5, 0)); lay(S, frame(.42, 1.1, .12, -.07, .07), at(0, .75, 0)); lay(S, box(.8, 1.35, .05), at(0, 1.4, 0)); o.g = piece(G, S, P[i], .45, G.realm.iron); o.yaw = o.base + o.k * TAU / 8; M.push(o)
    const s = { ...P[i], r: 1.8, riddle: 1, n: 'A mirror on a stand', t: 'Moonlight falls on the first one. Bring it to the dead lantern.', act: 'Turn it', i: 21, c: MOON }; s.f = () => { if (lit.on) return; o.k = (o.k + 7) % 8; G.sound.play('tick', { p: o.p }); if (M.every(q => !q.k)) { lit.on = true; G.fx.ring(P[4], 4, MOON, .8); G.fx.flash(P[4].x, P[4].y + 1.6, P[4].z, MOON, 12, 5, 1.2); prize(G, 'The moon finds the lantern', 'It remembers how to burn, and gives you some of it.') } }; put(G, s)
  }
  G.hud.toast('Moonlight in the hall', 'Turn the mirrors until it reaches the dead lantern.', 4.5)
  G.riddle = { M, tick (dt) { let on = true; for (const [i, o] of M.entries()) { const y = o.base + o.k * TAU / 8; o.yaw += Math.atan2(Math.sin(y - o.yaw), Math.cos(y - o.yaw)) * Math.min(1, dt * 14); o.g.m.rotation.y = o.yaw; const a = P[i], b = P[i + 1]; if (on) G.fx.beam({ x: a.x, y: a.y + (i ? 1.45 : 9), z: a.z }, { x: b.x, y: b.y + 1.45, z: b.z }, .1, MOON, .05); on &&= !o.k } const q = M.find(o => o.k) ?? null, a = q?.p ?? P[3], d = q ? q.base + q.k * TAU / 8 : 0; if (q ? M.slice(0, M.indexOf(q)).every(o => !o.k) : true) G.fx.beam({ x: a.x, y: a.y + 1.45, z: a.z }, q ? { x: a.x + Math.sin(d) * 5, y: a.y + 1.45, z: a.z + Math.cos(d) * 5 } : { x: P[4].x, y: P[4].y + 1.4, z: P[4].z }, .1, MOON, .05) } }
}

// they sing, you answer
export function bells (G) {
  const H = G.hall(), tune = Array.from({ length: 4 }, () => pick([0, 1, 2, 3])), k = G.k, st = { i: 0, busy: true, done: false }, B = TONES.map(([rate, c], i) => { const a = Math.PI * 1.15 + i * Math.PI * .235, p = G.realm.fit({ x: H.c[0] + Math.cos(a) * H.r * .5, z: H.c[2] + Math.sin(a) * H.r * .5 }, .9, G.k), F = new Stones(.5), S = new Stones(.5); lay(F, box(1.1, .35, 1.1), at(0, .17, 0)); for (const s of [-1, 1]) lay(F, box(.12, 1.9, .12), at(s * .55, 1.2, 0)); lay(F, box(1.4, .14, .2), at(0, 2.15, 0)); piece(G, F, p, .6); lay(S, cyl(.4, .22, .55, 14), at(0, -.55, 0)); lay(S, cyl(.22, .05, .16, 14), at(0, -.2, 0)); lay(S, ring(.3, .44, .08, 18), at(0, -.82, 0)); return { p, rate, c, v: 0, g: piece(G, S, { ...p, y: p.y + 2.1 }, 0, G.realm.iron) } })
  const ringIt = i => { const b = B[i]; b.v = 1; G.sound.play('bell', { p: b.p, rate: b.rate }); G.fx.ring(b.p, 2.4, b.c, .7); G.fx.flash(b.p.x, b.p.y + 1.6, b.p.z, b.c, 7, 2.5, .6) }, here = () => G.k === k && !G.fight && G.state === 'play', sing = () => { st.busy = true; st.i = 0; tune.forEach((n, i) => G.fx.wait(.8 + i * .75, () => { if (here()) ringIt(n) })); G.fx.wait(3.7, () => { st.busy = false }) }
  B.forEach((b, i) => { const s = { ...b.p, r: 1.8, riddle: 1, n: 'A bell', t: 'Four bells sang. Ring them back in the same order.', act: 'Ring it', c: b.c }; s.f = () => { if (st.busy || st.done) return; ringIt(i); if (tune[st.i] !== i) { G.sound.play('growl', { p: b.p }); G.hud.toast('Not that one', 'Listen again.'); sing(); return } if (++st.i === 4) { st.done = true; prize(G, 'The Quiet hears you', 'For a moment it remembers the song.') } }; put(G, s) })
  G.hud.toast('Four bells', 'Listen, then ring them in the same order.', 4.5); sing(); G.riddle = { tune, st, tick (dt) { for (const b of B) { b.v = Math.max(0, b.v - dt); b.g.m.rotation.z = Math.sin(b.v * 16) * b.v * .4 } } }
}
