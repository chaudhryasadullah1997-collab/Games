// The four who keep the realms. Each strikes in rows of blows, has moves of its own, and changes twice.
import { dirTo } from './body.js'
import { Foe } from './foes.js'
import { TAU, clamp, dist, pick, rand, turn } from './math.js'

export const B = { boss: 1, hp: 8200, po: 64, dm: 18 }
// rows: blows one after another, per stage. [what, how long it warns, how far, how wide]. order: what it does, one after another, per stage
export const BOSSES = {
  snuffer: { K: { ...B, n: 'The Snuffer', from: 'r-drowned', size: 4.3, sp: 2.3, r: 1, c: [.5, .85, .88], arm: 'anchor' }, col: [.55, .95, 1], helps: ['lampeater', 'jelly'],
    rows: [[['sweep', .8, 4.8, 1.2], ['sweep', .5, 4.8, 1.2], ['smash', 1.05, 3.2, 2.7]], [['spin', .95, 4.6], ['smash', .6, 3.2, 2.5], ['sweep', 1, 5, 1.3]], [['smash', .8, 3, 2.4], ['sweep', .45, 4.8, 1.3], ['sweep', .45, 4.8, 1.3], ['spin', .9, 4.8]]], order: [['row', 'leap', 'row', 'drip'], ['leap', 'row', 'inhale', 'row', 'tide', 'drip'], ['tide', 'row', 'leap', 'row', 'inhale', 'drip', 'row']] },
  bob: { K: { ...B, n: 'The Iron Mouth', from: 'r-forge', size: 4.7, sp: 2, r: 1.15, c: [1, .5, .2], fly: .2, glow: .12 }, col: [1, .55, .2], helps: ['spark', 'ant'],
    rows: [[['stab', .8, 5, 1.4], ['stab', .5, 5, 1.4], ['smash', 1.1, 3.4, 2.8]], [['sweep', .8, 5, 1.2], ['smash', .65, 3.2, 2.6], ['stab', 1, 5.6, 1.5]], [['stab', .6, 5, 1.4], ['sweep', .5, 5, 1.2], ['spin', 1, 4.8]]], order: [['row', 'breath', 'row', 'pour'], ['breath', 'row', 'hammer', 'pour', 'row'], ['hammer', 'row', 'grate', 'breath', 'row', 'pour']] },
  choir: { K: { ...B, n: 'The Choir', from: 'r-quiet', size: 4.4, sp: 1.6, r: 1.2, c: [.95, .93, .9], hp: 7600 }, col: [1, .96, .9], helps: ['listener', 'gazer'],
    rows: [[['spin', .85, 4], ['spin', .55, 4], ['smash', 1.1, 3, 2.7]], [['sweep', .75, 4.8, 1.3], ['sweep', .5, 4.8, 1.3], ['spin', 1.1, 4.6]], [['spin', .8, 4.2], ['sweep', .45, 4.8, 1.3], ['smash', .8, 3, 2.7]]], order: [['chorus', 'row', 'volley', 'row', 'canon'], ['canon', 'row', 'chorus', 'pipes', 'row', 'volley'], ['pipes', 'row', 'chorus', 'canon', 'row', 'volley']] },
  orrery: { K: { ...B, n: 'The Orrery', from: 'r-space', size: 4.8, sp: 2.1, r: 1.15, c: [1, .8, .4], fly: .4, glow: .15, hp: 7800 }, col: [1, .8, .45], helps: ['comet', 'starmoth'],
    rows: [[['spin', .8, 3.9], ['stab', .55, 6.5, .95], ['spin', 1.1, 4.6]], [['sweep', .7, 4.8, 1.2], ['sweep', .48, 4.8, 1.2], ['stab', 1, 7, 1.05]], [['stab', .7, 7, 1], ['spin', .5, 4.2], ['sweep', .6, 4.8, 1.2]]], order: [['planets', 'row', 'falling', 'row'], ['hands', 'row', 'well', 'planets', 'row'], ['falling', 'row', 'hands', 'well', 'row', 'planets']] }
}
export class Boss extends Foe {
  constructor (G, kind, D = BOSSES[kind]) { super(G, kind, D.K); this.D = D; this.quick = 6 }
  born (p, tough) { super.born(p, tough); this.stage = 1; this.order = []; this.cd = 1.2; this.n = -1; this.passT = 2; return this }
  roar (v = 1) { const G = this.G; G.sound.play(G.own('roar'), { v }) }
  think (dt, d, slow) {
    const G = this.G, H = G.hero, a = dirTo(this, H); this.face = a; this.passing(dt)
    const want = this.hp < this.mhp * .33 ? 3 : this.hp < this.mhp * .66 ? 2 : 1; if (want > this.stage) { this.stage = want; this.rage(); return }
    if (d > 3.4) this.go(dt, a, this.K.sp * (1 + .18 * this.stage), slow); else this.go(dt, a + 1.57 * this.side, this.K.sp * .35, slow)
    if (this.cd > 0) return; if (!this.order.length) this.order = [...this.D.order[this.stage - 1]]
    const m = this.order.shift(); if (m === 'row' && d > 5.2) { this.order.unshift('row'); this.near(); return } this[m]()
  }
  near () { this.leap(1) }
  passing () { }
  rage () {
    const G = this.G, h = G.hero, c = this.D.col, S = G.R.stages[this.stage - 2]; this.drop(); this.roar(); G.shake(.8); G.fx.ring(this, 9, c, .7); G.realm.wave(this, c, 2.4); G.hud.toast(...S); const d = dist(this, h); if (d < 7) { const a = dirTo(this, h); h.kx += Math.sin(a) * 14; h.kz += Math.cos(a) * 14 }
    for (let i = 0; i < this.stage; i++) G.fx.wait(.5 + i * .3, () => { if (!this.dead && this.D.helps.length) G.spawn(pick(this.D.helps)) }); this.wind('breath', .9, () => {}, { rest: .3 }); this.cd = .8; this.changed?.()
  }
  // blows in a row. After the last it stands open
  row () { const S = this.D.rows, L = [...S[(this.n += 1) % (this.stage > 2 ? 3 : 2)]]; if (this.stage > 1) L.unshift(['sweep', .7, 4.8, 1.2]); this.next(L) }
  next (L) {
    const G = this.G, H = G.hero, [what, t, len, w] = L.shift(), last = !L.length, a = this.face = dirTo(this, { x: H.x + H.vx * .16, z: H.z + H.vz * .16 }), step = clamp(dist(this, H) - len * .55, 0, 4.4); this.yaw += turn(this.yaw, a) * .6; this.kx = Math.sin(a) * step * 5; this.kz = Math.cos(a) * step * 5; this.hand++
    const p = G.realm.fit({ x: this.x + Math.sin(a) * step * .5, z: this.z + Math.cos(a) * step * .5 }, this.r), c = { x: p.x + Math.sin(a) * len * .8, y: p.y, z: p.z + Math.cos(a) * len * .8 }, dm = this.K.dm, col = this.D.col, by = this.K.n
    const warn = what === 'sweep' ? G.fx.warn('fan', p, { r: len, dir: a, wide: w }) : what === 'stab' ? G.fx.warn('strip', p, { r: len, dir: a, wide: w }) : what === 'smash' ? G.fx.warn('circle', c, { r: w }) : G.fx.warn('circle', p, { r: len }); this.growl(.65, .8)
    this.wind(what === 'sweep' ? 'sweep' + this.hand % 2 : what, t * (this.stage > 2 ? .9 : 1), () => {
      this.x = p.x; this.z = p.z; this.kx = this.kz = 0; G.shake(.25); const y = this.size * .24, s = this.hand % 2 ? 1 : -1
      if (what === 'sweep') { this.twist = 1.3 * s; G.sound.play('heavy', { p: this, rate: .7 }); G.fx.slash(p, a, { r: len + .3, wide: w * 2.2, col, flip: this.hand % 2 === 0, t: .34, y }); G.each(H => G.onFan(p, a, len, w) && H.hurt(dm, this, by)) }
      if (what === 'stab') { G.sound.play('heavy', { p: this, rate: .8 }); const q = k => ({ x: p.x + Math.sin(a) * k, y: p.y + y, z: p.z + Math.cos(a) * k }); G.fx.beam(q(.8), q(len), w * .9, col, .26); G.fx.beam(q(.8), q(len), w * .3, [1, 1, 1], .2); G.each(H => G.onStrip(p, a, len, w) && H.hurt(dm, this, by)) }
      if (what === 'smash') { G.sound.play('slam', { p: this }); G.shake(.55); G.realm.wave(c, col, 1.8); G.fx.ring(c, w + .8, col, .4); G.fx.sparksAt(c.x, c.y + .2, c.z, 20, [.3, .34, .34], 8, .14, { shard: true, life: .8 }); G.fx.puff(c.x, c.y + .3, c.z, 6, G.realm.dust, 1.2, 3, .55); G.each(H => dist(c, H) < w + .3 && H.hurt(dm * 1.3, c, by)) }
      if (what === 'spin') { this.twist = -5.6 * s; G.sound.play('heavy', { p: this, rate: .6 }); G.fx.slash(p, a, { r: len + .2, wide: 6.2, col, t: .42, y, inn: .4 }); G.each(H => dist(p, H) < len + .3 && H.hurt(dm, this, by)) }
      if (last) this.open(); else { this.state = 'link'; G.fx.wait(.16, () => { if (this.state === 'link') this.next(L) }) }
    }, { rest: .2, warn })
  }
  open () { const G = this.G; this.state = 'rest'; this.stunT = 1.9 * G.mode.wait; this.cd = 1.1; this.token = false; this.gold(this.stunT); G.hud.number(this, 'Open', 'open'); G.sound.play('bell', { v: .35, rate: 1.5 }); this.rig?.act('hit', { speed: .4 }); this.leanTo = 0; this.lean = .45 }
  // a gold ring that closes: as long as it is there, everything hurts it more
  gold (t) { const G = this.G; this.ring?.done(); const r = this.ring = G.fx.warn('gold', this, { r: this.r + 1.9, col: [1, .74, .3] }); G.fx.run(t, v => { if (this.ring === r) r.set(1 - v) }) }
  hopTo (p, m, h, f) { this.state = 'air'; this.hop = { a: { x: this.x, z: this.z }, b: p, t: 0, m, h, f } }
  leap (n = this.stage + 1) {
    const G = this.G, H = G.hero, lamp = this.kind === 'snuffer' && n === 1 ? G.hall().lamps.filter(l => l.on && l.lock <= 0 && dist(l.p, H) < 9)[0] : null, p = G.realm.fit(lamp ? { x: lamp.p.x, z: lamp.p.z + .6 } : { x: H.x + H.vx * .35, z: H.z + H.vz * .35 }, 1), w = G.fx.warn('circle', p, { r: 2.5 }), col = this.D.col; this.face = dirTo(this, p); this.wind('leap', .5, () => {
      this.warns.push(w); this.hopTo(p, .46, 5, () => { w.done(); this.warns = []; G.sound.play('slam', { p: this }); G.shake(.6); G.realm.wave(p, col, 1.8); G.fx.ring(p, 3.2, col, .4); G.fx.sparksAt(p.x, p.y + .2, p.z, 16, [.3, .36, .36], 8, .13, { shard: true }); G.fx.puff(p.x, p.y + .2, p.z, 6, G.realm.dust, 1.1, 3.4, .5); this.lean = .4; G.each(H => dist(p, H) < 2.7 && H.hurt(this.K.dm * 1.2, p, this.K.n)); if (this.kind === 'snuffer') for (const l of G.hall().lamps) if (dist(l.p, p) < 2.8 && l.lock <= 0) G.light(l, false); if (n > 1) { this.state = 'link'; G.fx.wait(.28, () => { if (this.state === 'link') this.leap(n - 1) }) } else if (this.stage > 1 || lamp) this.open(); else { this.state = 'rest'; this.st = .9; this.cd = 1 } })
    }, { rest: .1 })
  }
  // circles on the floor that go off after t seconds
  spots (L, r, dm, o = {}) { for (const [p, wait] of L) this.G.fx.wait(wait, () => { if (!this.dead) this.G.lob(o.from ? this : null, p, r, dm, { t: .8, by: this.K.n, c: this.D.col, ...o }) }) }
  ahead (k = 1, j = 0) { const H = this.G.hero; return { x: H.x + H.vx * k + rand(-j, j), z: H.z + H.vz * k + rand(-j, j) } }

  // ---- the Snuffer. It is not after you. It is after the light ----
  drip () { const G = this.G; this.cd = 1.7; this.wind('breath', .55, () => { const a0 = rand(0, TAU), n = this.stage > 1 ? 9 : 7, L = []; for (let i = 0; i < n; i++) for (let j = 1; j < 6; j++) { const a = a0 + i * TAU / n + j * .27, p = { x: this.x + Math.sin(a) * j * 2.3, z: this.z + Math.cos(a) * j * 2.3 }, q = G.realm.fit(p, .1); if (dist(p, q) < .7) L.push([q, j * .2]) } this.spots(L, 1.05, this.K.dm * .8, { quiet: 1 }) }, { rest: 1.2 }) }
  tide () { const G = this.G; this.cd = 1.4; const n = this.stage; this.wind('breath', .7, () => { G.sound.play('power', { rate: .7 }); for (let i = 0; i < n; i++) G.fx.wait(i * 1.25, () => { if (!this.dead) G.tide(i % 2 === 0, this.K.dm) }) }, { rest: n * 1.1 }) }
  // it draws in the light. Only a lamp or two stay: stand beside one
  inhale () { const G = this.G, L = [...G.hall().lamps].sort(() => Math.random() - .5), keep = this.stage > 2 ? 1 : 2; L.sort((a, b) => dist(a.p, this) > 7 ? -1 : 1); L.forEach((l, i) => { G.light(l, i < keep, false); l.lock = 4 }); this.cd = 1.5; G.hud.toast('It draws in the light', 'Stand beside a burning lamp'); G.sound.play('power', { rate: .6 }); G.gloom = 1; const rings = L.slice(0, keep).map(l => { const w = G.fx.warn('gold', l.p, { r: 2.9, col: [1, .74, .3] }); w.set(1); return w }); this.wind('breath', 3, () => { this.clean = null; G.gloom = 0; rings.forEach(r => r.done()); G.sound.play('bell'); G.shake(.7); G.fx.ring(this, 18, [.45, .95, .95], .6); G.realm.wave(this, [.4, .9, .9], 2.5); G.each(H => { if (!L.some(l => l.on && dist(l.p, H) < 3)) { H.inv = 0; H.hurt(this.K.dm * 2.1, this, this.K.n) } }); G.fx.wait(.7, () => L.forEach(l => { l.lock = 0; G.light(l, true, false) })); this.open() }, { rest: 1 }); this.clean = () => { G.gloom = 0; rings.forEach(r => r.done()) } }
}

// ---- the Iron Mouth. A furnace that eats ----
export class Bob extends Boss {
  // a cone of fire that turns after you
  breath () {
    const G = this.G, H = G.hero, wide = .42, len = 9.5; this.cd = 1.2; let a = this.face, T = 0, t = 0; const w = G.fx.warn('fan', this, { r: len, dir: a, wide }); this.wind(null, .9, () => {
      const end = 2.4 + this.stage * .3; this.state = 'rest'; this.st = end + .5; this.token = true; G.fx.run(end, (_, dt) => {
        if (this.dead || this.stunT > 0) return; a += clamp(turn(a, dirTo(this, H)), -.95 * dt, .95 * dt); this.face = this.yaw = a; this.lean = .16; t += dt; T += dt; if (t > .05) { t = 0; for (const k of [0, 1]) { const b = a + rand(-wide, wide), v = rand(8, 13); G.fx.sparksAt(this.x + Math.sin(a) * 1.4, this.y + 1.5, this.z + Math.cos(a) * 1.4, 1, [1, .5, .15], v, .16, { dir: b, up: .1, grav: 2, life: .8 }); const q = rand(1.6, len); G.fx.blaze(this.x + Math.sin(b) * q, this.y + .7, this.z + Math.cos(b) * q, .5 + q * .09, [1, .42, .12], .34) } G.sound.play('fire', { p: this, v: .5, rate: .7, gap: .22 }) }
        G.each(H => G.onFan(this, a, len, wide) && H.hurt(this.K.dm * .7, this, this.K.n))
      }, () => { if (!this.dead && this.state === 'rest') this.open() })
    }, { warn: w }); G.sound.play('power', { rate: .6 })
  }
  hammer (n = this.stage + 2) { const G = this.G, p = G.realm.fit(this.ahead(.3), 1), w = G.fx.warn('circle', p, { r: 2.4 }); this.face = dirTo(this, p); this.wind(null, .4, () => { this.warns.push(w); this.hopTo(p, .42, 3.2, () => { w.done(); this.warns = []; G.sound.play('slam', { p: this, rate: .8 }); G.shake(.6); G.realm.wave(p, [1, .5, .2], 1.8); this.lean = .4; G.each(H => dist(p, H) < 2.6 && H.hurt(this.K.dm * 1.2, p, this.K.n)); G.ring(p, 11, 7, this.K.dm * .8, { by: this.K.n, c: [1, .5, .2] }); if (n > 1) { this.state = 'link'; G.fx.wait(.42, () => { if (this.state === 'link') this.hammer(n - 1) }) } else this.open() }) }, { rest: .1 }) }
  pour () { this.cd = 1.4; this.wind(null, .7, () => { this.G.sound.play('shot', { rate: .6 }); this.spots(Array.from({ length: 7 + this.stage * 2 }, (_, i) => [i % 3 ? this.ahead(0, 5) : this.ahead(.7), i * .16]), 1.5, this.K.dm, { from: 1, t: .95, floor: 3 }) }, { rest: 1.6 }) }
  // the grate in the floor: every other strip, then the ones between
  grate () { const G = this.G, H = G.hall(), dir = pick([0, Math.PI / 2]), w = 1.35; this.cd = 1.6; this.wind(null, .5, () => { for (const k of [0, 1]) G.fx.wait(k * 1.25, () => { if (this.dead) return; for (let i = -6; i <= 6; i++) if ((i + 6) % 2 === k) { const o = i * w * 2, half = Math.sqrt(Math.max(0, H.r ** 2 - o * o)); if (half < 2) continue; const c = { x: H.c[0] + Math.cos(dir) * o, z: H.c[2] - Math.sin(dir) * o }; G.lane({ x: c.x - Math.sin(dir) * half, y: H.c[1] + .1, z: c.z - Math.cos(dir) * half }, dir, half * 2, w, this.K.dm, { t: 1.05, by: this.K.n, c: [1, .45, .15], fire: 1 }) } }) }, { rest: 2.4 }) }
  passing (dt) { if (this.stage < 2 || (this.passT -= dt) > 0) return; this.passT = this.stage > 2 ? 2.2 : 1.5; this.G.lob(null, this.ahead(.6, 1), 1.2, this.K.dm * .7, { t: 1, by: 'the melting roof', c: [1, .5, .2], floor: 1.6 }) }
  changed () { if (this.stage > 2) this.G.shrink(.56) }
}

// ---- the Choir. Everything it does can be heard before it comes ----
export class Choir extends Boss {
  near () { const p = this.G.realm.fit(this.ahead(.2), this.r), a = dirTo(this, p), d = dist(this, p); this.wind(null, .35, () => this.hopTo({ x: this.x + Math.sin(a) * Math.max(0, d - 2.4), z: this.z + Math.cos(a) * Math.max(0, d - 2.4) }, .5, .6, () => { this.state = 'go' }), { rest: .1 }) }
  sing (n, gap, f, rest) { const G = this.G; this.wind(null, .8, () => { this.st = this.after = n * gap + rest; for (let i = 0; i < n; i++) G.fx.wait(i * gap, () => { if (this.dead || this.stunT > 0) return; this.lean = .22; G.sound.play('bell', { p: this, v: .7, rate: .7 + i * .09 }); f(i) }); G.fx.wait(n * gap + .3, () => { if (this.live() && this.state === 'rest') this.open() }) }, { rest: 1 }) }
  chorus () { const G = this.G; this.cd = 1; this.sing(2 + this.stage, .72, () => G.ring(this, 17, 7.5, this.K.dm, { by: this.K.n, c: [1, .95, .88] }), .5) }
  volley () { this.cd = 1; this.sing(2 + this.stage, .55, i => this.shots(11, .15, 7.2, { dir: this.face + (i % 2 ? .075 : 0) }), .5) }
  // round and round, one voice after another, and each circle rings
  canon () { const G = this.G; this.cd = 1.2; this.wind(null, .6, () => { const n = 6 + this.stage, L = Array.from({ length: n }, (_, i) => { const a = i * TAU / n, q = G.realm.fit({ x: G.hero.x + Math.sin(a) * 3, z: G.hero.z + Math.cos(a) * 3 }, .3); return [i === n - 1 ? this.ahead(0) : q, i * .24] }); this.spots(L, 1.7, this.K.dm, { t: 1, bell: 1 }) }, { rest: 2.4 }) }
  pipes () { const G = this.G, H = G.hall(), w = 1.5, dir = Math.PI / 2; this.cd = 1.4; this.wind(null, .5, () => { for (const k of [0, 1]) G.fx.wait(k * 1.2, () => { if (this.dead) return; for (let i = -5; i <= 5; i++) if ((i + 5) % 2 === k) { const o = i * w * 2, half = Math.sqrt(Math.max(0, H.r ** 2 - o * o)); if (half < 2) continue; G.lane({ x: H.c[0] - half, y: H.c[1] + .1, z: H.c[2] + o }, dir, half * 2, w, this.K.dm, { t: 1.05, by: this.K.n, c: [1, .95, .88] }) } }) }, { rest: 2.3 }) }
  passing (dt) {
    if (this.stage < 2 || (this.passT -= dt) > 0) return; const G = this.G, H = G.hall(); this.passT = this.stage > 2 ? 1.9 : 4.2
    if (this.stage > 2) { G.lob(null, this.ahead(.7, .6), 1.35, this.K.dm * .8, { t: .95, by: 'an open grave', c: [.8, .82, .88] }); return } const l = pick(H.lamps); G.sound.play('bell', { p: l.p, v: .6 }); G.fx.glint(...l.f, 1.6, [1, .95, .85]); G.ring(l.p, 15, 5.4, this.K.dm * .8, { by: 'a bell', c: [1, .95, .88] })
  }
}

// ---- the Orrery. It counts, and the sky does as it says ----
export class Orrery extends Boss {
  planets () { const G = this.G; this.cd = 1.2; this.wind(null, .7, () => { const n = 14 + this.stage * 3, a0 = this.face; this.st = this.after = n * .11 + .4; for (let i = 0; i < n; i++) G.fx.wait(i * .11, () => { if (this.dead || this.stunT > 0) return; this.twist = .3; this.shots(this.stage > 1 ? 4 : 3, 0, 5, { dir: a0 + i * .23 }) }); G.fx.wait(n * .11 + .3, () => { if (this.live() && this.state === 'rest') this.open() }) }, { rest: 1 }) }
  // the hands of the dial
  hands () { const G = this.G; this.cd = 1.3; this.wind(null, .5, () => { const a0 = dirTo(this, G.hero), p = { x: this.x, y: this.y, z: this.z }, s = pick([-1, 1]); for (let i = 0; i < 6; i++) G.fx.wait(i * .34, () => { if (!this.dead) for (let k = 0; k < 3; k++) G.lane(p, a0 + k * TAU / 3 + s * i * .33, 15, .8, this.K.dm, { t: .8, by: this.K.n, c: [1, .8, .45] }) }) }, { rest: 3 }) }
  falling () { this.cd = 1.4; this.wind(null, .7, () => { this.G.sound.play('power', { rate: 1.2 }); this.spots(Array.from({ length: 9 + this.stage * 3 }, (_, i) => [i % 3 === 2 ? this.ahead(0, 6) : this.ahead(.55), i * .19]), 1.45, this.K.dm, { t: .85, sky: 1 }) }, { rest: 1.9 }) }
  well () { const G = this.G, H = G.hero, w = G.fx.warn('circle', this, { r: 5.3 }); this.cd = 1.5; G.sound.play('power', { rate: .5 }); this.wind(null, 2.1, () => { G.sound.play('boom'); G.sound.play('slam', { rate: .7 }); G.shake(.8); G.fx.boom(this.x, this.y + 1.5, this.z, 5, [1, .7, .4], .8); G.each(H => dist(this, H) < 5.6 && H.hurt(this.K.dm * 1.7, this, this.K.n)); G.ring(this, 15, 8, this.K.dm * .8, { by: this.K.n, c: [1, .8, .45] }); this.open() }, { warn: w }); this.winding = dt => { G.each(H => { const q = dist(this, H); if (q > 1.6 && H.dashT <= 0) { const a = dirTo(H, this), k = Math.min(3.9, 2 + q * .2) * dt; H.x += Math.sin(a) * k; H.z += Math.cos(a) * k } }); this.twist += dt * 2; if (Math.random() < .7) { const b = rand(0, TAU), r = rand(4, 8); G.fx.beam({ x: this.x + Math.sin(b) * r, y: this.y + .5, z: this.z + Math.cos(b) * r }, { x: this.x + Math.sin(b) * r * .55, y: this.y + 1.4, z: this.z + Math.cos(b) * r * .55 }, .08, [1, .75, .45], .2) } } }
  changed () { this.G.shrink(this.stage > 2 ? .52 : .7, this.stage > 2) }
}
