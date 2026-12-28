// What every weapon, special, spell and big move does. Numbers are in data.js.
import { dirTo } from './body.js'
import { play as kit } from './extra.js'
import { SPELLS, U } from './data.js'
import { dist, rand, turn, TAU } from './math.js'

const ahead = (H, d, a = H.face) => ({ x: H.x + Math.sin(a) * d, y: H.y, z: H.z + Math.cos(a) * d }), FIRE = [1, .46, .14], INK = [.6, .4, 1]
const hot = H => H.has('fire') ? [1, .5, .18] : H.w.c
const THRUST = { blade: 0, spear: 290, rapier: 270, pole: 280, fork: 260, shears: 235, wheel: 200 }

// ---- close ----
export function strike (H, I) {
  const G = H.G, W = H.w, q = H.aim(I, W.lash ? 6.5 : undefined), rush = G.t < (H.after ?? 0); H.after = 0
  if (rush) { H.combo = 0; const t = THRUST[H.weapon]; H.begin('rush', { h: .08, d: .36, dir: q.dir, foe: q.foe, reach: t ? t * U * .8 : 2.9, big: true, ribbon: .22, hit: () => { const w = H.power(); H.kx += Math.sin(H.face) * 4; H.kz += Math.cos(H.face) * 4; G.sound.play('swing', { rate: .85 }); if (t) thrust(H, t * U, 42 * w, { kn: 5, po: 2, heavy: true }); else { const r = 3.05 * H.up.area, a = H.weapon === 'blade' ? .8 : 9; G.fx.slash(H, H.face, { r, wide: a > 3 ? 6 : 1.7, t: .24, col: hot(H) }); G.arc(H, H.face, r, a, 40 * w, { kn: 6.5, po: 2.4, heavy: true, back: W.back }) } mark(H, true); after(H, 40 * w, 2.8) } }); return }
  const n = W.hits.length, i = H.comboT > 0 || H.atk ? H.combo % n : 0; H.combo = (i + 1) % n; const [h, d] = W.tm[i], [r0, wide, dm, kn, po] = W.hits[i], big = i === n - 1, r = r0 * U * 1.1 * (wide ? H.up.area : 1)
  H.begin('atk' + i, { h, d, dir: q.dir, foe: q.foe, reach: W.lash ? 0 : r, big, ribbon: h > .15 ? .28 : .2, hit: () => {
    const w = H.power(), o = { kn: kn * U, po, heavy: big || dm > 30, burn: W.burn && 2.5, back: W.back, snip: W.snip, small: dm < 18 && !big }; G.sound.play(o.heavy ? 'heavy' : 'swing', { v: .8 }); if (W.lash) lash(H, r)
    if (!wide) thrust(H, r, dm * w, o); else { const a = Math.min(9, wide / 2); G.fx.slash(H, H.face, { r: r + .2, wide: Math.min(6.1, wide + .4), flip: i % 2 === 0, t: big ? .32 : .22, tilt: big ? 0 : i % 2 ? -.18 : .18, y: big ? .9 : 1.05, col: hot(H), inn: wide > 5 ? .4 : .25 }); G.arc(H, H.face, r, wide > 5 ? 9 : a, dm * w, o) }
    mark(H, big); if (!big) { after(H, dm * w, r); return } G.shake(.12); G.realm.ripple(ahead(H, 1.6), 1.4); after(H, dm * w, r)
    if (W.wave) G.shot({ ...ahead(H, .8), y: H.y + .9, d: H.face, v: 10.5, r: .6, life: .5, dm: W.wave * w, kind: 'wave', mine: true, pierce: true, c: W.c, kn: 3, po: 1, soft: true })
    if (W.burst) G.blast(ahead(H, 1), W.burst * U * H.up.area, 26 * w, { kn: 5, po: 1.7, burn: 2, c: FIRE }); if (W.lamp) for (const l of G.hall().lamps) if (dist(l.p, H) < 6) G.touch(l, H.face); if (W.toll) { G.sound.play('bell', { rate: .8 }); G.ring(H, 5.3, 10, 24 * w, { c: W.c, kn: 2.6, po: 1.2, stun: .8 }) } if (W.glass) shatter(H, 7, .55, 15 * w)
  } })
}
// everyone in a line in front of you
function thrust (H, len, dm, o) { const G = H.G, a = H.face; len *= H.up.area; G.fx.beam({ ...ahead(H, .5), y: H.y + 1.1 }, { ...ahead(H, len), y: H.y + 1 }, .3, hot(H), .17); G.fx.beam({ ...ahead(H, .8), y: H.y + 1.1 }, { ...ahead(H, len), y: H.y + 1 }, .1, [1, 1, 1], .13); G.line(H, a, len, .4, dm, o) }
function lash (H, len, a = H.face) { const p = H.nodes.weapon.getAbsolutePosition(), s = [Math.cos(a), -Math.sin(a)]; let last = { x: p.x, y: p.y, z: p.z }; for (let k = 1; k < 9; k++) { const u = k / 8, b = Math.sin(u * TAU) * .5 * (1 - u), n = { x: H.x + Math.sin(a) * len * u + s[0] * b, y: H.y + 1.1, z: H.z + Math.cos(a) * len * u + s[1] * b }; H.G.fx.beam(last, n, .09, H.w.c, .2); last = n } H.G.fx.glint(last.x, last.y, last.z, 1.1, H.w.c) }
// what some weapons leave behind with every blow
function mark (H, big) {
  const G = H.G, W = H.w; if (W.floor) for (const q of big ? [-.9, 0, .9] : [0]) G.fire(ahead(H, big ? 2.1 : 1.8, H.face + q), W.floor, { c: W.ink ? INK : FIRE, dm: 5 * H.power(false) })
  if (W.hum) G.shot({ ...ahead(H, 1), y: H.y + 1, d: H.face, v: 11, r: .5, life: .5, dm: W.hum * (big ? 2 : 1) * H.power(false), kind: 'wave', mine: true, pierce: true, c: W.c, kn: 2, po: big ? 2 : .8, soft: true })
}
// what comes after a blow by itself: ghosts, your reflection
function after (H, dm, r) {
  const G = H.G, f = H.face; H.blows++; if (H.has('echo') && H.blows % 4 === 0) for (const k of [1, 2]) { const p = { x: H.x, y: H.y, z: H.z }; G.fx.wait(.13 * k, () => { G.fx.slash(p, f, { r: r + .3, wide: 2.6, col: [.45, .85, .95], flip: k === 1, t: .24 }); G.arc(p, f, r + .3, 1.2, dm * .45, { kn: 1, po: .6, soft: true }) }) }
  if (H.twinT > 0 && G.twin?.on) { const T = G.twin; T.rig.act('atk' + H.blows % H.moves); G.fx.slash(T, T.face, { r: 2.4, wide: 2.6, col: [.5, .95, .9], t: .24 }); G.arc(T, T.face, 2.5, 1.4, Math.max(16, dm * .7), { kn: 1.5, po: .8, soft: true }) }
}
function shatter (H, n, wide, dm) { const G = H.G; G.sound.play('shatter', { rate: .9 }); const p = ahead(H, 1.3); G.fx.sparksAt(p.x, p.y + 1, p.z, 14, [.6, .85, 1], 7, .15, { shard: true }); for (let k = 0; k < n; k++) G.shot({ ...ahead(H, .5), y: H.y + 1, d: H.face + (k / (n - 1) - .5) * 2 * wide, v: rand(13, 17), r: .18, life: .5, dm, kind: 'arrow', mine: true, pierce: true, c: [[.5, .8, 1], [1, .7, .35], [1, .4, .45]][k % 3], kn: 1.5, po: .5, soft: true }); if (H.glass) { H.glass.scaling.x = .12; G.fx.wait(.35, () => G.fx.run(.35, u => { H.glass.scaling.x = .12 + .88 * u })) } }

// ---- hold, then let go ----
const arrow = (H, d, ch, perfect, w = H.power()) => H.G.shot({ ...ahead(H, .5, d), y: H.y + 1.25, d, v: 10 + 9 * ch, r: .18, life: 1.1, dm: (15 + 36 * ch) * w, kind: 'arrow', mine: true, pierce: true, c: perfect ? [1, .91, .69] : H.w.c, crit: perfect, kn: 2 + 2.6 * ch, po: 1 + 2 * ch, back: 0 })
export function release (H, q, ch, perfect) {
  const G = H.G, W = H.w, w = H.power(), rush = G.t < (H.after ?? 0) + .3; H.after = 0; H.face = H.yaw = q.dir
  if (W.k === 'bow') { H.begin('atk0', { h: .01, d: .2, dir: q.dir, foe: q.foe, reach: 0, full: 1, hit: () => { for (const a of rush ? [-.2, 0, .2] : [0]) arrow(H, q.dir + a, ch, perfect, w); H.kx -= Math.sin(q.dir) * 2 * ch; H.kz -= Math.cos(q.dir) * 2 * ch; G.sound.play('bow'); after(H, 30 * w * ch, 3) } }); return }
  H.rig.go(); H.begin(null, { h: .16, d: .42, dir: q.dir, foe: q.foe, reach: 2.4, big: true, ribbon: .3, hit: () => { const c = ahead(H, 1.5), k = rush ? 1.3 : 1; H.kx += Math.sin(H.face) * 4 * ch; H.kz += Math.cos(H.face) * 4 * ch; G.sound.play('slam', { rate: 1.2 - ch * .3 }); G.fx.slash(H, H.face, { r: 2.5 * H.up.area, wide: 2.8, col: hot(H), t: .3 }); G.arc(H, H.face, 2.35 * H.up.area, 1.3, (24 + 56 * ch) * w * k, { kn: 5 + 9 * ch, po: 2 + 4.5 * ch, heavy: true, up: ch > .9 ? 5 : 0 }); G.shake(.15 + .3 * ch); if (ch > .95) { G.blast(c, 1.9 * H.up.area, 24 * w, { kn: 5, po: 2, c: W.c }); G.realm.wave(c, W.c, 1.5) } after(H, 60 * ch * w, 2.4) } })
}

// ---- from afar ----
export function gun (H, I) {
  const G = H.G, W = H.w, q = H.aim(I, 13), rush = G.t < (H.after ?? 0); H.after = 0; H.shots = (H.shots ?? 0) + 1; const quick = W.rate > 5, anim = !quick || H.shots % (W.rate > 8 ? 4 : 2) === 0 ? 'atk' + (H.shots / (quick ? 2 : 1) | 0) % H.moves : null
  H.begin(anim, { h: quick ? .01 : .05, d: 1 / W.rate, dir: q.dir, foe: q.foe, reach: 0, full: 1, speed: W.rate < 3 ? 1 : 1.6, hit: () => {
    const w = H.power(), a = H.face, fan = !rush || ['beam', 'ray', 'disc', 'ring'].includes(W.shot) ? W.fan ?? [0] : W.fan ? [-.6, -.3, 0, .3, .6] : [-.24, 0, .24], b = { mine: true, c: W.c, v: (W.v ?? 0) * U, life: W.life, r: .2, y: H.y + 1.15, back: W.back }
    for (const f of fan) {
      const d = a + f, p = ahead(H, .7, d); Object.assign(p, { y: b.y, d })
      switch (W.shot) {
        case 'fire': { const h = H.shots % 3 === 0; G.sound.play('whoof', { v: h ? .8 : .5, rate: h ? .85 : 1.15 }); G.fx.flash(p.x, p.y, p.z, W.c, h ? 7 : 5, 2.4, .16); H.kx -= Math.sin(d) * (h ? 3 : 1.2); H.kz -= Math.cos(d) * (h ? 3 : 1.2); G.shot({ ...b, ...p, r: h ? .4 : .28, dm: W.d * (h ? 1.9 : 1) * w, R: W.R * U * (h ? 1.4 : 1), kind: 'fire', burn: 2.5, kn: 2.6, po: h ? 1.8 : .9 }); break }
        case 'needle': G.sound.play('needle', { v: .5 }); G.shot({ ...b, ...p, d: d + rand(-.05, .05), r: .14, dm: W.d * w, kind: 'needle', po: .35, kn: .4, stick: 1, small: true }); break
        case 'bolt': G.sound.play('bow', { v: .7 }); G.shot({ ...b, ...p, dm: W.d * w, kind: 'arrow', pierce: true, po: .8, kn: 1 }); break
        case 'ring': G.sound.play('bell', { v: .45, rate: 1.6 }); G.ring(H, W.R * U * 1.1 * H.up.area, b.v, W.d * w, { c: W.c, kn: 2.6, po: .8, weapon: true }); break
        case 'beam': if (H.shots % 3 === 0) G.sound.play('laser', { v: .3 }); G.beam(H, d, 9, W.d * w, W.c, { kn: .3, po: .28, small: true }); break
        case 'flame': G.sound.play('fire', { v: .3, rate: 1.5 }); G.shot({ ...b, ...p, dm: W.d * w, kind: 'candle', burn: 2, home: 1, po: .6, kn: .6 }); break
        case 'bird': G.sound.play('dash', { v: .25, rate: 1.7 }); G.shot({ ...b, ...p, r: .28, dm: W.d * w, kind: 'paper', home: 1, po: .8, kn: 1 }); break
        case 'bubble': G.sound.play('whoof', { v: .5, rate: .7 }); G.shot({ ...b, ...p, r: .42, dm: W.d * w, R: W.R * U, kind: 'bubble', burn: 2.5, floor: W.floor, kn: 2.6, po: 1.6 }); break
        case 'disc': G.sound.play('swing', { rate: 1.3 }); H.bare(true); G.shot({ ...b, ...p, r: .6, dm: W.d * w, turn: .42, kind: 'disc', pierce: true, po: 1.3, kn: 2, end: () => H.bare(false) }); break
        case 'ray': G.sound.play('laser', { rate: .6 }); G.beam(H, d, 15, W.d * w, W.c, { kn: 4, po: 2.8, heavy: true, wide: .3 }); G.fx.glint(p.x, p.y, p.z, 1.8, W.c); G.shake(.2)
      }
    } after(H, W.d * w, 2.4)
  } })
}

// ---- the special of each weapon ----
export function special (H, I, part = 1) {
  const G = H.G, W = H.w, far = W.k === 'gun' || W.k === 'bow', q = H.aim(I, far ? 13 : H.weapon === 'pole' ? 9 : 5.5), w = H.power(part === 1) * part, A = H.up.area, c = W.c, a = H.spot(q); H.scd = H.scdM = W.scd * H.up.cd; H.face = q.dir; if (H.has('whirl')) G.pull(H, 6, 7)
  const later = (t, f) => G.fx.wait(t, () => { if (!H.dead && G.hero === H) f() }), slow = { h: .1, d: .4, dir: q.dir, foe: q.foe, reach: 0, big: true, ribbon: .3 }, go = (o, f) => H.begin('sp', { ...slow, ...o, hit: f }), slash = (r, wide, o = {}) => G.fx.slash(H, H.face, { r, wide, col: c, t: .36, ...o })
  const S = {
    kiln: () => go({ reach: 2 }, () => { G.sound.play('heavy'); slash(2.3, 2.6, { tilt: 1.1 }); H.kx += Math.sin(H.face) * 3; H.kz += Math.cos(H.face) * 3; G.arc(H, H.face, 2.1 * A, 1.1, 62 * w, { kn: 1, po: 4, heavy: true, up: 9, burn: 2.5 }); G.shake(.2) }),
    blade: () => { H.turnT = .32; go({ h: .15, d: .46, reach: 2.6, whole: true, ribbon: .34 }, () => { const r = 3.2 * A; G.sound.play('heavy', { rate: 1.1 }); slash(r, 6.1, { inn: .4 }); G.fx.ring(H, r + .2, c, .35); G.clearShots(H, r + .5); G.arc(H, 0, r, 9, 46 * w, { kn: 9, po: 3.2, heavy: true, up: 4.5 }); G.shake(.2); G.realm.wave(H, c, .8); H.inv = Math.max(H.inv, .15) }) },
    cutters: () => { const l = Math.min(5, Math.max(2.4, q.foe ? dist(q.foe, H) + 1.3 : 4)), p = { x: H.x, y: H.y, z: H.z }; go({ h: .03, d: .3 }, () => { const t = G.realm.fit(ahead(H, l), .32); G.fx.beam({ ...p, y: p.y + 1 }, { ...t, y: t.y + 1 }, .4, c, .28); H.x = t.x; H.z = t.z; H.inv = Math.max(H.inv, .3); G.line(p, H.face, l, .7, 38 * w, { kn: 1, po: 3, back: 2, heavy: true }); G.sound.play('dash') }) },
    spear: () => go({}, () => { G.sound.play('heavy'); thrust(H, 6.6, 46 * w, { kn: 5, po: 3, heavy: true }) }),
    maul: () => { H.rig.act('sp', { whole: true }); H.begin(null, { ...slow, h: .2, hit: () => G.well(a, .7, () => G.blast(a, 2.5 * A, 58 * w, { kn: 2, po: 4, c })) }) },
    bow: () => go({ full: 1 }, () => { for (let i = 0; i < 9; i++) later(.1 + i * .07, () => G.fall({ x: a.x + rand(-1.5, 1.5), y: a.y, z: a.z + rand(-1.5, 1.5) }, .95, 25 * w, c, .18)) }),
    staff: () => go({}, () => { for (let i = 0; i < 3; i++) later(i * .18, () => G.fall({ x: a.x + (i ? rand(-1.6, 1.6) : 0), y: a.y, z: a.z + (i ? rand(-1.6, 1.6) : 0) }, 1.7 * A, 48 * w, c, .4, { burn: 2.5 })) }),
    needle: () => { let n = 0; for (const e of [...G.foes]) if (e.live() && e.stuck) { n++; G.fx.beam({ x: e.x, y: e.y + 1, z: e.z }, { x: H.x, y: H.y + 1, z: H.z }, .1, c, .28); const s = e.stuck; e.stuck = 0; G.hit(e, 15 * s * w, { kn: -3, po: s * .6, dir: dirTo(H, e), heavy: s > 4 }) } if (n) { G.sound.play('finish'); G.shake(.2); go({ d: .3 }) } else H.scd = .2 },
    bell: () => go({}, () => { G.sound.play('bell'); G.ring(H, 7 * A, 11.5, 52 * w, { c, kn: 5, po: 2, stun: 1.2 }) }),
    prism: () => go({ d: .5 }, () => { G.sound.play('laser', { rate: .8 }); for (let i = 0; i < 6; i++) later(i * .05, () => { for (const f of [-.36, -.18, 0, .18, .36]) G.beam(H, H.face + f, 10, 9 * w, c, { kn: .5, po: .3, small: true, soft: true }) }) }),
    scythe: () => { G.pull(H, 6.5, 9); for (const e of G.foes) if (e.live() && dist(e, H) < 6.5) G.fx.beam({ x: e.x, y: e.y + 1, z: e.z }, { x: H.x, y: H.y + 1, z: H.z }, .08, c, .3); go({ h: .24, d: .6, whole: true }, () => { slash(3.4 * A, 6, { inn: .4 }); G.sound.play('heavy'); G.arc(H, 0, 3.3 * A, 9, 66 * w, { kn: 2, po: 3.2, heavy: true }); G.shake(.3) }) },
    anchor: () => go({ h: .14, d: .5 }, () => { const len = 7, d = H.face, p = { x: H.x, y: H.y, z: H.z }; H.bare(true); G.sound.play('heavy'); G.fx.beam({ ...p, y: p.y + 1 }, { ...ahead(H, len), y: p.y + 1 }, .16, [.8, .7, .6], .42); const got = G.line(H, d, len, .7, 50 * w, { kn: 0, po: 3, stun: 1, heavy: true }); later(.2, () => { const t = ahead(H, len, d); G.sound.play('slam', { p: t }); G.shake(.3); G.fx.ring(t, 1.6, c, .3); for (const e of got) if (e.live() && !e.K.boss) G.draw(e, ahead(H, 1.4, d), 5) }); later(.4, () => H.bare(false)) }),
    rapier: () => { H.inv = Math.max(H.inv, .6); go({ h: .02, d: .5 }, () => { for (let i = 0; i < 8; i++) later(i * .055, () => { H.rig.act('atk' + i % 3, { speed: 2.2 }); const o = rand(-.12, .12); G.fx.beam({ ...ahead(H, .5), y: H.y + 1.1 + o }, { ...ahead(H, 3, H.face + o), y: H.y + 1 + o }, .18, c, .14); G.line(H, H.face, 3 * A, .4, 12 * w, { kn: .4, po: .7, small: i < 7, heavy: i === 7 }); G.sound.play('needle') }) }) },
    crossbow: () => go({}, () => { G.sound.play('heavy'); H.kx -= Math.sin(H.face) * 4; H.kz -= Math.cos(H.face) * 4; G.shot({ ...ahead(H, .7), y: H.y + 1.1, d: H.face, v: 16, r: .4, life: .8, dm: 95 * w, R: 2.5 * A, kind: 'fire', mine: true, c, kn: 5, po: 3.5 }) }),
    pole: () => go({ h: .18 }, () => { G.fall(a, 2, 44 * w, c, .3, { stun: 1.3, burn: 2, end: () => { for (const l of G.hall().lamps) if (dist(l.p, a) < 7) G.touch(l, 0); for (let i = 0; i < 3; i++) G.fire({ x: a.x + Math.cos(i * 2.1), y: a.y, z: a.z + Math.sin(i * 2.1) }, 3) } }) }),
    censer: () => go({ h: .05, d: .72, whole: true }, () => { for (let i = 0; i < 3; i++) later(i * .2, () => { if (i) { H.rig.act('sp', { speed: 1.5, whole: true }); H.trail.on = .3 } slash(3.2 * A, 6, { flip: i % 2 }); G.sound.play('swing', { rate: .8 }); G.arc(H, 0, 3.1 * A, 9, 21 * w, { kn: 2.6, po: 1.4, burn: 2.5, heavy: true }); for (let k = 0; k < 3; k++) { const e = (i + k * 3) * TAU / 9; G.fire({ x: H.x + Math.cos(e) * 2.4, y: H.y, z: H.z + Math.sin(e) * 2.4 }, 3) } }) }),
    candles: () => go({}, () => { const L = G.foes.filter(e => e.live() && e.burnT > 0 && dist(e, H) < 10).slice(0, 8); G.sound.play('fire'); for (const e of L) { e.burnT = 0; G.blast({ x: e.x, y: e.y, z: e.z }, 1.7, 38 * w, { kn: 3, po: 1.6, c }) } if (!L.length) G.ring(H, 5.3, 10, 28 * w, { c, kn: 2.6, po: 1, burn: 3 }) }),
    shards: () => go({}, () => { for (let i = 0; i < 12; i++) { const d = H.face + i * TAU / 12; G.shot({ ...ahead(H, .4, d), y: H.y + 1, d, v: 14, r: .22, life: 1.5, turn: .5, dm: 16 * w, kind: 'arrow', mine: true, pierce: true, c, po: .7, kn: .6 }) } G.sound.play('swing', { rate: 1.4 }) }),
    pavise: () => { H.inv = Math.max(H.inv, .5); H.dashD = q.dir; go({ h: .01, d: .42 }, () => { H.dashT = .26; G.sound.play('heavy'); for (let i = 0; i < 6; i++) later(i * .045, () => { G.fx.ring(ahead(H, .9), 1.4, c, .2); G.arc(H, H.face, 2 * A, 1.7, 15 * w, { kn: 8, po: 1.7, heavy: i === 5, small: i < 5 }) }) }) },
    owl: () => go({}, () => { H.bare(true); for (let i = 0; i < 12; i++) later(i * .17, () => { slash(3 * A, 3.4, { t: .22, y: 1, col: c }); G.fx.slash(H, i * 2.1, { r: 3 * A, wide: 3.4, col: c, t: .22 }); G.arc(H, 0, 3 * A, 9, 13 * w, { kn: 1, po: .8, small: true }); if (i % 3 === 0) G.sound.play('swing', { v: .5, rate: 1.5 }); if (i === 11) H.bare(false) }) }),
    shears: () => go({ h: .14 }, () => { G.sound.play('finish', { rate: 1.3 }); for (const f of [0, 1]) slash(3.7, 1.4, { flip: f, t: .3 }); G.arc(H, H.face, 3.7 * A, .8, 48 * w, { kn: 2, po: 2.4, heavy: true, snip: .34 }) }),
    whip: () => go({ h: .14 }, () => { G.sound.play('swing', { rate: .7 }); for (const f of [-.5, -.17, .17, .5]) lash(H, 6.8, H.face + f); const t = ahead(H, 1.4), L = G.foes.filter(e => e.live() && dist(e, H) < 7.4 + e.r && Math.abs(turn(H.face, dirTo(H, e))) < .85); for (const e of L) { G.hit(e, 30 * w, { po: 1.6, kn: 0, stun: 1, dir: dirTo(H, e) }); if (e.live() && !e.K.boss) G.draw(e, t, 5) } }),
    clapper: () => go({ h: .16, d: .5 }, () => { G.shake(.4); G.sound.play('slam'); G.realm.wave(H, c, 1.6); for (let i = 0; i < 3; i++) later(i * .3, () => { G.sound.play('bell', { rate: .7 + i * .12 }); G.ring(H, 6.8 * A, 9, 25 * w, { c, kn: 3, po: 1.4, stun: .9 }) }) }),
    fork: () => go({}, () => { G.sound.play('bell', { rate: 1.9 }); for (const f of [-.7, 0, .7]) G.shot({ ...ahead(H, .6), y: H.y + 1, d: H.face + f, v: 12, r: .9, life: .7, dm: 32 * w, kind: 'wave', mine: true, pierce: true, c, kn: 4, po: 3.4 }) }),
    brush: () => go({}, () => { G.sound.play('slam', { v: .6, rate: .8 }); for (let i = 0; i < 9; i++) later(i * .03, () => { const p = ahead(H, 1.6 + (i / 3 | 0) * 1.6, H.face + [-.5, 0, .5][i % 3]); G.fire(p, 4, { c: INK, dm: 6 * w }); G.arc(p, 0, 1.4, 9, 18 * w, { kn: 2, po: .9, small: true }) }) }),
    drafts: () => go({}, () => { for (let i = 0; i < 12; i++) later(i * .05, () => { G.shot({ x: H.x, y: H.y + 1.4, z: H.z, d: H.face + i * TAU / 12, v: 7, r: .28, life: 2.4, dm: 22 * w, kind: 'paper', mine: true, home: 1, c, po: .8, kn: 1 }); if (i % 3 === 0) G.sound.play('dash', { v: .3, rate: 1.6 }) }) }),
    wheel: () => go({}, () => { G.sound.play('heavy'); G.shot({ ...ahead(H, .7), y: H.y + .7, d: H.face, v: 8.5, r: .8, life: 1.3, every: .14, dm: 14 * w, kind: 'disc', mine: true, pierce: true, c, po: 1.3, kn: .6, small: true }) }),
    telescope: () => go({}, () => { G.sound.play('power'); G.fall(a, 3 * A, 112 * w, c, .7, { kn: 7, po: 5 }) }),
    blowpipe: () => go({}, () => { G.well(a, .4, () => { for (const e of G.foes) if (e.live() && !e.K.boss && dist(e, a) < 3.4) G.float(e, .9); G.fx.flash(a.x, a.y + 1.4, a.z, c, 7, 3, .7); G.fx.wait(.75, () => G.blast(a, 2.9 * A, 56 * w, { kn: 5, po: 3, burn: 2.5, c })) }) }),
    greatpane: () => go({ h: .15 }, () => { shatter(H, 14, Math.PI * 13 / 14, 25 * w); G.blast(ahead(H, 1.2), 2 * A, 38 * w, { kn: 5.5, po: 2.4, c }) })
  }; S[H.weapon]()
}

// ---- spells ----
export function spell (H, I) {
  const G = H.G, S = SPELLS[H.spell]; H.ecd = H.ecdM = S.cd * H.up.cd * .9; const q = H.aim(I, 12), a = H.spot(q, 8); H.begin(H.spell === 'boot' || H.spell === 'ravens' ? 'throw' : 'cast', { h: .16, d: .36, dir: q.dir, foe: q.foe, reach: 0, speed: 1.2, hit: () => { cast(H, H.spell, a, 1); if (H.has('twice')) G.fx.wait(.5, () => { if (!H.dead) cast(H, H.spell, a, .7) }) } }); G.sound.play('power', { v: .8 }); G.fx.ring(H, 1.9, H.w.c, .45); if (H.has('venom')) for (const e of G.foes) if (e.live() && dist(e, H) < 7) e.venomT = 5
}
function cast (H, n, a, part) {
  const G = H.G, w = H.power(false) * part, later = (t, f) => G.fx.wait(t, () => { if (!H.dead && G.hero === H) f() }), A = H.up.area
  ;({
    boot: () => G.fall(a, 2.5 * A, 120 * w, [1, .7, .35], .45, { kn: 7, po: 6, big: true }),
    flare: () => { kit(G, 'holy', H, 1.5); G.fx.flash(H.x, H.y + 3, H.z, [1, .8, .5], 18, 5, .9); G.clearShots(H, 7); G.blast(H, 5.3 * A, 24 * w, { kn: 3, po: 1.5, stun: 1.6, c: [1, .82, .5] }); for (const l of G.hall().lamps) if (dist(l.p, H) < 8) G.touch(l, 0) },
    pyre: () => { for (let i = 0; i < 3; i++) later(i * .28, () => { G.sound.play('fire'); G.ring(H, 5.6 * A, 8.4, 20 * w, { c: FIRE, kn: 2.6, po: 1, burn: 3 }); for (let j = 0; j < 7; j++) { const e = j * TAU / 7 + i; G.fx.boom(H.x + Math.cos(e) * 1.8, H.y + .6, H.z + Math.sin(e) * 1.8, .8, FIRE, .5) } }) },
    snuff: () => { H.hidden = 3; H.triple = 1; H.inv = Math.max(H.inv, .4); G.fx.puff(H.x, H.y + .8, H.z, 9, [.05, .06, .09], 1, 2, .8); for (const f of G.foes) if (f.token && f.state !== 'wind') f.token = false },
    tilt: () => { G.shake(.6); G.sound.play('slam', { rate: .7 }); for (const e of G.foes) if (e.live()) { const k = e.K.boss ? 3 : 15; e.kx += Math.sin(H.face) * k; e.kz += Math.cos(H.face) * k; e.thrown = .8; G.stun(e, e.K.boss ? 0 : .7); G.hit(e, 16 * w, { po: 1.5, dir: H.face, kn: 0, soft: true }) } G.realm.wave(H, [.8, .7, 1], 2) },
    float: () => { G.fx.ring(a, 4, [.75, .8, 1], .7); for (const e of G.foes) if (e.live() && dist(e, a) < 4.2) G.float(e, e.K.boss ? .8 : 3) },
    leash: () => { const L = G.foes.filter(e => e.live() && dist(e, H) < 7); G.sound.play('needle'); for (const e of L) { G.fx.beam({ x: e.x, y: e.y + 1, z: e.z }, { x: a.x, y: a.y + .6, z: a.z }, .11, [1, .35, .4], .5); G.hit(e, 22 * w, { kn: 0, po: 2, stun: e.K.boss ? 0 : 1.3, soft: true, dir: dirTo(H, e) }); if (e.live() && !e.K.boss) G.draw(e, a, 5) } },
    toll: () => { kit(G, 'holy', H, 1.8); G.sound.play('bell'); G.blast(H, 4.7 * A, 28 * w, { kn: 10, po: 2, stun: 1.2, c: [1, .82, .5] }); G.realm.wave(H, [1, .8, .5], 1.6) },
    ink: () => { const p = { x: H.x, y: H.y, z: H.z }, d = H.face; for (let i = 0; i < 9; i++) later(i * .05, () => { const s = { x: p.x + Math.sin(d) * (1 + i * .85), y: p.y, z: p.z + Math.cos(d) * (1 + i * .85) }; G.fire(s, 3.2, { c: INK, dm: 7 * w }); G.arc(s, 0, .9, 9, 13 * w, { kn: 1, po: .5, soft: true, small: true }) }) },
    reflect: () => { H.twinT = 7 },
    frost: () => { for (let i = 0; i < 3; i++) later(i * .3, () => { G.fx.ring(H, 5, [.65, .92, 1], .5); G.sound.play('shatter', { v: .4, rate: 1.5 }); for (const e of [...G.foes]) if (e.live() && dist(e, H) < 5) { G.hit(e, 13 * w, { kn: .5, po: .8, soft: true, dir: dirTo(H, e) }); if (e.live()) G.chill(e, 3) } }) },
    spears: () => { for (let i = 0; i < 3; i++) H.lances.push({ x: H.x, y: H.y + 1.6, z: H.z, t: 1 + i * .35 }) },
    ravens: () => { for (let i = 0; i < 6; i++) later(i * .09, () => { G.shot({ x: H.x, y: H.y + 1.4, z: H.z, d: H.face + (i - 2.5) * .5, v: 8, r: .3, life: 2.4, dm: 26 * w, kind: 'raven', mine: true, home: 1, c: INK, po: 1, kn: 1.3, soft: true }); G.sound.play('dash', { v: .3, rate: 1.5 }) }) }
  })[n]()
}

// ---- once in a while: the big move of each hero ----
export function bigMove (H, I) {
  const G = H.G, w = H.power(false), c = H.H.c, near = () => G.foes.filter(e => e.live()).sort((a, b) => dist(a, H) - dist(b, H)), later = (t, f) => G.fx.wait(t, () => { if (!H.dead && G.hero === H && G.state === 'play') f() }), q = H.aim(I, 12); H.big = 0; H.inv = 1.8; G.hud.toast(H.H.ul, '', 1.4); G.sound.play('power'); G.slowmo(.35, .5); G.fx.ring(H, 4.5, c, .7); G.flashScreen(.35)
  const jump = (e, i) => { const a = rand(0, TAU), p = G.realm.fit({ x: e.x + Math.sin(a) * (e.r + .8), z: e.z + Math.cos(a) * (e.r + .8) }, .32, G.k); G.fx.puff(H.x, H.y + .8, H.z, 2, c, .7, .5, .4); H.x = p.x; H.z = p.z; H.face = H.yaw = dirTo(H, e); H.rig.act('atk' + i % H.moves, { speed: 1.8 }); H.inv = Math.max(H.inv, .4) }
  const rain = (n, col, r, dm, o) => { for (let i = 0; i < n; i++) later(i * .13, () => { const L = near(), e = L[i % (L.length || 1)], p = e ? { x: e.x, y: e.y, z: e.z } : G.realm.fit({ x: H.x + rand(-4, 4), z: H.z + rand(-4, 4) }, .2, G.k); G.fall(p, r, dm * w, col, .35, o) }) }
  H.begin('big', { h: .45, d: .85, dir: q.dir, foe: null, reach: 0, big: true, whole: true, hit: {
    lamplighter: () => { kit(G, 'holy', H, 2.2); H.heal(25); G.sound.play('bell'); G.sound.play('boom'); G.shake(.7); G.flashScreen(.5); for (const l of G.hall().lamps) G.touch(l, 0, true); for (let i = 0; i < 3; i++) later(i * .22, () => { G.fx.ring(H, 9.5, [1, .82, .48], .55); G.sound.play('slam', { rate: 1.3 }); G.clearShots(H, 10); G.arc(H, 0, 9.5, 9, 58 * w, { kn: 6, po: 4, heavy: true, soft: true }) }); G.realm.wave(H, [1, .75, .4], 2.4) },
    kindler: () => rain(9, FIRE, 2.2, 56, { burn: 3, kn: 4, po: 2.4 }), leadsmith: () => rain(9, [.75, .7, .85], 2.4, 62, { kn: 5, po: 5, stun: .6 }), inkwright: () => rain(9, INK, 2.2, 50, { kn: 3, po: 2.4, end: p => G.fire(p, 5, { c: INK, dm: 8 * w }) }),
    cutter: () => { for (let i = 0; i < 14; i++) later(i * .08, () => { const L = near(), e = L[i % (L.length || 1)]; if (!e) return; jump(e, i); G.fx.slash(e, H.face, { r: 1.9, wide: 2.6, col: c, flip: i % 2, tilt: rand(-1, 1) }); G.hit(e, 27 * w, { crit: true, kn: 1, po: 1.4, dir: H.face }) }) },
    watcher: () => { kit(G, 'light', H, 1.6); G.frozen = 3; G.sound.play('bell', { rate: .5 }); H.up.crit += 1; G.fx.wait(4.5, () => { H.up.crit = Math.max(.08, H.up.crit - 1) }) },
    seamstress: () => { const p = G.realm.fit(ahead(H, 3), .5, G.k); for (const e of near()) { G.fx.beam({ x: e.x, y: e.y + 1, z: e.z }, { x: p.x, y: p.y + 1, z: p.z }, .14, c, .6); e.stuck = Math.min(14, (e.stuck ?? 0) + 6); G.stun(e, e.K.boss ? .6 : 1.7); if (!e.K.boss) G.draw(e, p, 5) } later(.55, () => { G.blast(p, 4 * H.up.area, 165 * w, { kn: 1, po: 6, c }); G.shake(.6) }) },
    bellringer: () => { for (let i = 0; i < 4; i++) later(i * .45, () => { kit(G, 'holy', H, 2); G.sound.play('bell'); G.shake(.4); G.clearShots(H, 30); G.ring(H, 16, 20, 62 * w, { c, kn: 4, po: 2.4, stun: 1.2 }) }) },
    lensgrinder: () => { kit(G, 'storm', H, 1); H.inv = 2; for (let i = 0; i < 14; i++) later(i * .09, () => { if (i % 3 === 0) G.sound.play('laser', { v: .6 }); for (let k = 0; k < 6; k++) G.beam(H, k * TAU / 6 + i * .1, 14, 14 * w, c, { kn: .5, po: .5, small: true, soft: true }) }) },
    glassblower: () => { const C = [[.72, .64, 1], [1, .7, .28], [.25, .88, .93], [.5, .7, 1], [.95, .93, .86], [1, .82, .48], [1, .42, .18]]; for (let i = 0; i < 7; i++) later(i * .2, () => { const e = near()[0], z = i === 6; if (e) jump(e, i); const p = ahead(H, 1); G.blast(p, z ? 4 : 2.3, (z ? 105 : 36) * w, { kn: z ? 8 : 1, po: z ? 5 : 1.5, burn: z ? 3 : 0, c: C[i] }); G.shake(z ? .6 : .2) }) }
  }[H.cls] })
}
