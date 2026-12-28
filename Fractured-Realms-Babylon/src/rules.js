// The rule each of the newer realms plays by, over and above a fight: time that stops, a foot, fire over paper, a line you draw, cars.
// A rule may answer: tick, struck (a blow lands somewhere), touch (what stands about was struck), gift (a dodge at the last moment), fell (one dies), holds (it stands still), draw.
import { Mesh } from '@babylonjs/core/Meshes/mesh.js'
import { VertexBuffer } from '@babylonjs/core/Buffers/buffer.js'
import { RawTexture } from '@babylonjs/core/Materials/Textures/rawTexture.js'
import { Texture } from '@babylonjs/core/Materials/Textures/texture.js'
import { dirTo } from './body.js'
import { noise, shader, sky } from './art.js'
import { Stones, at, box, cyl, ring, lay } from './shapes.js'
import { TAU, clamp, dist, ease, lerp, pick, rand, turn, qaxis } from './math.js'
import { piece } from './riddles.js'

const FIRE = [1, .46, .14], GOLD = [1, .86, .42]
class Rule {
  constructor (G) { this.G = G; this.k = -1; this.n = 0; this.goals = [] }
  // three or five things to do, for the task that only this realm has. Each one: where, and whether it is done
  hush () { for (const g of this.goals) g.o?.off(); this.goals = [] }
  edge (n, u, a = rand(0, TAU)) { const H = this.H, R = this.G.realm; return Array.from({ length: n }, (_, i) => ({ ...R.fit({ x: H.c[0] + Math.cos(a + i * TAU / n) * H.r * u, z: H.c[2] + Math.sin(a + i * TAU / n) * H.r * u }, 1.4, this.k), rung: false })) }
  got (g, words, c = GOLD) { const G = this.G; g.rung = true; G.sound.play('bell', { p: g, rate: 1 + .2 * this.goals.filter(q => q.rung).length }); G.fx.ring(g, 3, c, .6); G.hud.number(g, words, 'open'); G.hero.fill(8) }
  get deep () { return Math.min(5, this.G.run.n) }
  get on () { return this.G.fight && this.G.state === 'play' }
  tick (dt) { const G = this.G; if (G.k !== this.k) { this.leave?.(); this.k = G.k; this.H = G.hall(); this.enter?.() } this.run?.(dt) }
  loose (S, mat = this.G.realm.iron) { const G = this.G, m = S.mesh('loose', G.scene, mat); m.unfreezeWorldMatrix(); m.doNotSyncBoundingInfo = false; m.receiveShadows = true; G.realm.all.push(m); G.realm.casters.push(m); G.casters.push(m); return m }
}

// ---- the Stopped Hall. Nothing hurries until the clock strikes ----
const STILL = 4.4, RUN = 1.45
class Clock extends Rule {
  constructor (G) { super(G); this.t = 0; this.beat = 0; this.last = 9; const S = new Stones(.3); lay(S, box(.5, .12, 9), at(0, 0, 4.6)); lay(S, cyl(.6, 0, 1.4, 4), at(0, 0, 9.6, qaxis([1, 0, 0], Math.PI / 2))); lay(S, cyl(.7, .7, .3, 16), at(0, 0, 0)); this.hand = this.loose(S); this.a = 0 }
  enter () { this.a = this.k * 1.3; this.t = 0; this.beat = 0; const c = this.H.c; this.hand.position.set(c[0], c[1] + .26, c[2]) }
  get pace () { return lerp(.32, 1.5, this.beat) } // how fast their shots fly
  run (dt) {
    const G = this.G, fast = G.boss?.on && !G.boss.dead && G.boss.stage > 2 ? 1.5 : 1, on = this.on; this.hand.scaling.setAll((this.H.r - 3) / 10.3); if (on) this.t += dt * fast; else this.t = Math.min(this.t, STILL - 1.5); const strike = this.t > STILL, left = STILL - this.t; for (const g of this.goals) if (!g.rung) for (const s of G.shots) if (s.mine && s.gold && dist(s, g) < 1.3) { this.got(g, 'It rings'); s.t = s.life; break } this.beat += ((strike ? 1 : 0) - this.beat) * ease(dt, 7)
    if (on && !strike) { const m = Math.ceil(left / .4); if (m <= 3 && m !== this.last) { G.sound.play('tick', { v: .7, rate: 1.1 - m * .1 }); if (m === 3 && this.k > 0) { this.a0 = this.a; this.w = G.fx.warn('fan', { x: this.H.c[0], y: this.H.c[1], z: this.H.c[2] }, { r: this.H.r - 2.6, dir: this.a + Math.PI / 4, wide: Math.PI / 4, col: [1, .55, .2] }) } } this.last = m; this.w?.set(clamp(1 - left / 1.2, 0, 1)) }
    if (strike && !this.struck1) { this.struck1 = true; this.stroke() } if (strike && this.a1 != null) this.a += (this.a1 - this.a) * ease(dt, 14); if (this.t > STILL + RUN) { this.t = 0; this.struck1 = false; this.n++; this.a = this.a1 ?? this.a; this.a1 = null } this.hand.rotation.y = this.a
  }
  stroke () {
    const G = this.G, H = G.hero, hall = this.H, c = { x: hall.c[0], y: hall.c[1], z: hall.c[2] }; G.sound.play('bell', { v: .7, rate: .62 }); G.shake(.18); G.realm.wave(c, [1, .7, .3], 1.4); G.fx.ring(c, hall.r * .8, [1, .72, .3], .5)
    if (this.w) { this.w.done(); this.w = null; this.a1 = this.a0 + Math.PI / 2; const mid = this.a0 + Math.PI / 4, len = hall.r - 2.6; G.fx.slash(c, mid, { r: len, wide: 1.75, col: GOLD, t: .35, y: .7, inn: .3 }); G.sound.play('heavy', { rate: .6 }); G.each(H => dist(c, H) > .8 && G.onFan(c, mid, len, Math.PI / 4) && H.hurt(15, null, 'the great hand')); for (const e of [...G.foes]) if (e.live() && dist(e, c) < len && Math.abs(turn(mid, dirTo(c, e))) < Math.PI / 4) G.hit(e, 40 + 8 * this.deep, { soft: true, jump: true, kn: 6, po: 3, dir: mid + Math.PI / 2 }) }
    if (this.n % 2) { const a = rand(0, TAU); for (let i = 0; i < 3 + Math.min(3, this.k); i++) { const b = a + (i - 2) * .22, p = { x: c.x + Math.sin(b) * hall.r * .95, z: c.z + Math.cos(b) * hall.r * .95 }; G.shot({ ...p, y: c.y + 1.1, d: dirTo(p, H), v: 7, r: .26, life: 5, dm: 9, c: [1, .5, .14], by: 'a stroke of the clock' }) } }
    for (const e of G.foes) if (e.live() && (e.kind === 'panther' || e.K.boss && e.stage > 1)) e.cd = Math.min(e.cd, .05)
  }
  // a shot you strike goes home in gold
  struck (p, r, dir, a) { const G = this.G; for (const s of G.shots) if (!s.mine && dist(s, p) < r + .5 && (a > 3 || dist(s, p) < .6 || Math.abs(turn(dir, dirTo(p, s))) < a + .3)) this.back(s, dir) }
  back (s, dir) { const G = this.G, bell = this.goals.filter(g => !g.rung && Math.abs(turn(dir, dirTo(s, g))) < .6).sort((x, y) => dist(x, s) - dist(y, s))[0], e = bell ?? G.foes.filter(f => f.live()).sort((x, y) => Math.abs(turn(dir, dirTo(s, x))) * 3 + dist(x, s) * .2 - Math.abs(turn(dir, dirTo(s, y))) * 3 - dist(y, s) * .2)[0]; Object.assign(s, { mine: 1, t: 0, life: 1.6, v: 24, dm: 46 * G.hero.up.dmg, c: GOLD, d: e ? dirTo(s, e) : dir, home: bell ? 0 : 1, gold: 1, soft: true, po: 3, kn: 4, seen: null, kind: 'arrow' }); G.sound.play('parry', { v: .7 }); G.fx.glint(s.x, s.y, s.z, 1.4, GOLD); G.hero.fill(3); G.hud.teach('gold', 'It goes back in gold', 'Strike a shot and it flies home. The clock slows them down for you.') }
  gift (H) { const G = this.G; G.frozen = Math.max(G.frozen, 1.5); G.fx.ring(H, 9, [.5, .75, 1], .6); G.sound.play('bell', { v: .5, rate: 2 }); G.hud.number(H, 'Time stops', 'perfect'); return true }
  touch (l) { const G = this.G, p = { x: l.p.x, y: l.p.y, z: l.p.z }; G.sound.play('shatter', { p, v: .6 }); G.fx.sparksAt(...l.f, 26, [1, .82, .5], 5, .09); G.fx.ring(p, 7, GOLD, .6); for (const e of [...G.foes]) if (e.live() && dist(e, p) < 7) { G.hit(e, 14 * G.hero.up.dmg, { soft: true, po: 2, dir: dirTo(p, e) }); if (e.live()) { G.stun(e, 1.2); e.cold = 4 } } for (const s of G.shots) if (!s.mine && dist(s, p) < 7) this.back(s, dirTo(p, s)); return 9 }
  // three bells at the wall: only a shot that you turned reaches them
  job () { const H = this.H; this.goals = this.edge(3, .86); for (const g of this.goals) { const S = new Stones(.4), a = Math.atan2(H.c[0] - g.x, H.c[2] - g.z); for (const s of [-1, 1]) lay(S, box(.2, 3, .2), at(s * .95, 1.5, 0)); lay(S, box(2.3, .24, .3), at(0, 3, 0)); lay(S, box(2.6, .3, 1), at(0, .1, 0)); lay(S, cyl(.62, .34, .9, 16), at(0, 2.1, 0)); lay(S, cyl(.34, .06, .22, 16), at(0, 2.65, 0)); lay(S, ring(.5, .68, .1, 20), at(0, 1.65, 0)); g.o = piece(this.G, S, g, .9, this.G.realm.iron); g.o.m.rotation.y = a } }
  leave () { this.w?.done(); this.w = null; this.a1 = null; this.struck1 = false; this.hush() }
}

// ---- the Kitchen Floor. Somebody walks here who never looks down ----
class Kitchen extends Rule {
  constructor (G) { super(G); this.foot = G.prop('foot', { x: 0, y: 60, z: 0 }, 7, 0); this.f = { s: 'away', t: 4 }; this.crumbs = []; const S = new Stones(.5); lay(S, cyl(.62, .62, .14, 18), at(0, .1, 0)); lay(S, ring(.44, .62, .24, 18), at(0, .1, 0)); for (const s of [-1, 1]) for (const u of [-1, 1]) lay(S, cyl(.09, .09, .04, 6), at(s * .15, .19, u * .15)); const m = this.loose(S, G.realm.trim); this.buttons = Array.from({ length: 5 }, (_, i) => { const q = i ? m.clone('loose' + i) : m; if (i) { G.realm.all.push(q); G.realm.casters.push(q); G.casters.push(q) } return { m: q, vx: 0, vz: 0, r: .6, a: 0 } }) }
  enter () { const G = this.G, H = this.H; this.crumbs = []; this.loaves = this.edge(2, .74, this.k).map(p => ({ ...p, hp: 3, o: G.prop('bread', p, 1.1, this.k) })); this.buttons.forEach((b, i) => { const a = i * TAU / 5 + this.k, p = G.realm.fit({ x: H.c[0] + Math.cos(a) * H.r * .6, z: H.c[2] + Math.sin(a) * H.r * .6 }, .8, this.k); Object.assign(b, { x: p.x, z: p.z, y: p.y, vx: 0, vz: 0, seen: null }) }); this.f = { s: 'away', t: 4 }; this.up() }
  // lifted out of sight, and out of your way
  up () { this.foot.position.y = 60; sky.foot = [0, 0, 1, 0]; if (this.block) { this.H.blocks = this.H.blocks.filter(b => b !== this.block); this.block = null } }
  // it comes for p. mine: you called it, and it is not after you
  come (p, t = 2.5, o = {}) { this.f = { s: 'seek', t, x: p.x, z: p.z, a: rand(0, TAU), ...o }; this.G.sound.play('growl', { rate: .35, v: .5 }) }
  under (p, m = 0) { const f = this.f, dx = p.x - f.x, dz = p.z - f.z, u = dx * Math.sin(f.a) + dz * Math.cos(f.a), v = dx * Math.cos(f.a) - dz * Math.sin(f.a); return (u / (3.4 + m)) ** 2 + (v / (1.6 + m)) ** 2 < 1 }
  run (dt) {
    const G = this.G, H = G.hero, f = this.f, hall = this.H; f.t -= dt; const set = y => { this.foot.position.set(f.x, hall.c[1] + y, f.z); this.foot.rotation.y = f.a }
    if (f.s === 'away') { if (f.t <= 0 && this.on && !(this.k === G.end)) this.come(H) } else if (f.s === 'seek') { const k = 1 - f.t / 2.5; if (!f.stay) { const q = f.at ?? H; f.x += (q.x - f.x) * ease(dt, 3.4); f.z += (q.z - f.z) * ease(dt, 3.4) } const p = G.realm.fit(f, .8, this.k); f.x = p.x; f.z = p.z; sky.foot = [f.x, f.z, 3.9 - k * .5, .2 + .5 * k]; set(26 - 8 * k); if (f.t <= 0) { f.s = 'set'; f.t = .62; this.w = G.fx.warn('circle', { ...p, y: p.y }, { r: 2.9 }) } } else if (f.s === 'set') { this.w.set(1 - f.t / .62); sky.foot = [f.x, f.z, 3.4, .8]; set(18 + f.t * 3); if (f.t <= 0) { f.s = 'fall'; f.t = .12 } } else if (f.s === 'fall') { set(Math.max(0, 18 * f.t / .12)); if (f.t <= 0) { f.s = 'down'; f.t = 1; this.w.done(); this.stamp() } } else if (f.s === 'down') { set(0); if (f.t <= 0) { f.s = 'up'; f.t = .8; this.up(); set(0) } } else if (f.s === 'up') { const u = 1 - f.t / .8; set(26 * u * u); sky.foot = [f.x, f.z, 3.4, .8 * (1 - u)]; if (f.t <= 0) { this.up(); f.s = 'away'; f.t = this.goals.length ? rand(1.5, 2.8) : rand(6, 9) - Math.min(2, this.k * .5) } }
    for (const b of this.buttons) { const v = Math.hypot(b.vx, b.vz); if (v > .3) this.fly(b, v, dt); b.m.position.set(b.x, b.y + (v > .3 ? .5 : .04), b.z); b.m.rotation.x = v > .3 ? .2 : 0; b.m.rotation.y = b.a += v * dt * 1.4 }
    this.crumbs = this.crumbs.filter(c => { c.t -= dt; if (dist(c, H) < 1.1 && H.hp < H.mhp) { H.heal(5); G.sound.play('pickup', { v: .5 }); G.fx.sparksAt(c.x, c.y + .4, c.z, 6, [1, .85, .5], 3, .08); return false } return c.t > 0 })
  }
  stamp () {
    const G = this.G, H = G.hero, f = this.f, p = { x: f.x, y: this.H.c[1] + .1, z: f.z }; G.sound.play('slam', { rate: .5 }); G.sound.play('boom', { rate: .5, v: .6 }); G.shake(.9); G.fx.ring(p, 6, [1, .8, .5], .5); G.fx.puff(p.x, p.y + .4, p.z, 14, G.realm.dust, 1.6, 7, .6); G.realm.wave(p, [1, .75, .4], 1.5); let n = 0
    for (const e of [...G.foes]) if (e.live() && !e.K.stone && this.under(e, e.r)) { n++; G.hit(e, (e.K.boss ? 160 : 420) + 60 * this.deep, { soft: true, jump: true, heavy: true, po: 9, dir: rand(0, TAU) }); if (e.dead) this.crumb(e, 1) } if (n > 1) { G.hud.number(p, `${n} under one foot`, 'open'); G.flow(.2) } if (n) G.hero.fill(6 * n)
    for (const g of this.goals) if (!g.rung && this.under(g, 1.2)) { g.o.off(); this.got(g, 'Cracked'); this.crumb(g, 2); G.fx.sparksAt(g.x, g.y + .6, g.z, 26, [.6, .4, .2], 8, .16, { shard: true }); G.sound.play('shatter', { p: g, rate: .6 }) } G.each(H => { if (!this.under(H, .3) || !H.hurt(30, p, 'the foot')) return; const a = f.a + Math.PI / 2 * (Math.random() < .5 ? 1 : -1); H.kx += Math.sin(a) * 16; H.kz += Math.cos(a) * 16; G.hud.number(H, 'Crushed', 'dot') })
    for (const b of this.buttons) if (this.under(b, .6)) { const a = rand(0, TAU); this.shoot(b, a, 15) } this.H.blocks.push(this.block = { x: f.x, z: f.z, r: 1.5 }); if (dist(H, f) < 1.9 && H.inv > 0) { const q = G.realm.fit(H, .4, this.k); H.x = q.x; H.z = q.z }
  }
  crumb (p, n) { for (let i = 0; i < n; i++) this.crumbs.push({ ...this.G.realm.fit({ x: p.x + rand(-1, 1), z: p.z + rand(-1, 1) }, .3, this.k), t: 30 }) }
  shoot (b, dir, v = 19) { const G = this.G, L = G.foes.filter(e => e.live() && dist(e, b) < 15 && Math.abs(turn(dir, dirTo(b, e))) < .75).sort((x, y) => dist(x, b) - dist(y, b)), a = L[0] ? dirTo(b, L[0]) : dir; b.vx = Math.sin(a) * v; b.vz = Math.cos(a) * v; b.seen = new Set(); b.n = 0; G.sound.play('finish', { p: b, v: .5, rate: 1.5 }); G.fx.glint(b.x, b.y + .6, b.z, 1.2, GOLD) }
  fly (b, v, dt) {
    const G = this.G, H = this.H, q = Math.exp(-.62 * dt); b.x += b.vx * dt; b.z += b.vz * dt; b.vx *= q; b.vz *= q; if (v < 4) { b.vx *= Math.exp(-4 * dt); b.vz *= Math.exp(-4 * dt) } if (v > 6 && Math.random() < .5) G.fx.sparksAt(b.x, b.y + .5, b.z, 1, [1, .8, .4], 2, .07)
    const dx = b.x - H.c[0], dz = b.z - H.c[2], d = Math.hypot(dx, dz), off = (nx, nz, k) => { const s = b.vx * nx + b.vz * nz; if (s > 0) { b.vx = (b.vx - 2 * s * nx) * k; b.vz = (b.vz - 2 * s * nz) * k; G.sound.play('parry', { p: b, v: .3, rate: 1.6, gap: .08 }) } }; if (d > H.r - .7) { const k = (H.r - .7) / d; b.x = H.c[0] + dx * k; b.z = H.c[2] + dz * k; off(dx / d, dz / d, .94) } for (const o of H.blocks) { const x = o.x - b.x, z = o.z - b.z, l = Math.hypot(x, z); if (l < o.r + .6 && l > .01) { b.x = o.x - x / l * (o.r + .6); b.z = o.z - z / l * (o.r + .6); off(x / l, z / l, .9) } }
    if (v > 5) for (const e of [...G.foes]) if (e.live() && !b.seen.has(e) && dist(e, b) < e.r + .8) { b.seen.add(e); b.n++; G.hit(e, (34 + 7 * this.deep) * G.hero.up.dmg, { soft: true, jump: true, kn: 7, po: 3, dir: Math.atan2(b.vx, b.vz) }); if (b.n === 3) { G.hud.number(b, 'Three with one button', 'open'); G.hero.fill(20); G.flow(.2) } const next = G.foes.filter(f => f.live() && !b.seen.has(f) && dist(f, b) < 9).sort((x, y) => dist(x, b) - dist(y, b))[0]; if (next) { const a = dirTo(b, next), w = Math.max(14, v); b.vx = Math.sin(a) * w; b.vz = Math.cos(a) * w } break }
  }
  struck (p, r, dir, a) { for (const l of [...this.loaves ?? []]) if (dist(l, p) < r + .8 && (a > 3 || Math.abs(turn(dir, dirTo(p, l))) < a + .4)) { this.G.fx.sparksAt(l.x, l.y + .7, l.z, 9, [.9, .65, .3], 5, .11, { shard: true }); this.G.sound.play('hit', { p: l, v: .5 }); if (--l.hp <= 0) { l.o.setEnabled(false); this.loaves = this.loaves.filter(q => q !== l); this.crumb(l, 4) } }
    for (const b of this.buttons) if (dist(b, p) < r + .7 && (a > 3 || dist(b, p) < 1 || Math.abs(turn(dir, dirTo(p, b))) < a + .3)) { this.shoot(b, dir); this.G.hud.teach('button', 'A button', 'Strike it and it flies from one to the next.') } }
  gift (H) { this.G.arc(H, 0, 3.6, 9, 24 * H.up.dmg, { soft: true, kn: 7, po: 2, stun: .8 }); this.G.fx.puff(H.x, H.y + .4, H.z, 10, [.9, .85, .75], 1.3, 5, .6); if (this.f.s === 'away' && this.on && this.k !== this.G.end) { const e = this.G.near(H, 9); if (e) this.come(e, 1, { at: e }) } return true }
  draw (F) { for (const c of this.crumbs) { F.one(F.orbs, c.x, c.y + .25, c.z, .16, [.9, .7, .35], 1); F.one(F.halos, c.x, c.y + .3, c.z, .5, [1, .8, .4], .4) } }
  job () { const G = this.G; this.f.t = Math.min(this.f.t, 2); this.goals = this.edge(3, .55); for (const g of this.goals) { const o = G.prop('nut', { ...g, y: g.y - .1 }, 1.7, rand(0, TAU)), b = { x: g.x, z: g.z, r: 1.05 }; this.H.blocks.push(b); g.o = { off: () => { o.setEnabled(false); this.H.blocks = this.H.blocks.filter(q => q !== b) } } } }
  leave () { this.w?.done(); this.up(); this.hush(); for (const l of this.loaves ?? []) l.o.setEnabled(false); this.loaves = [] }
}

// ---- the small picture of a hall that the floor reads: burnt, ink, free, burning ----
const SIDE = 64, CELL = .625
class Sheet {
  constructor (scene) { this.d = new Uint8Array(SIDE * SIDE * 4); this.t = RawTexture.CreateRGBATexture(this.d, SIDE, SIDE, scene, false, false, Texture.BILINEAR_SAMPLINGMODE); this.t.wrapU = this.t.wrapV = Texture.CLAMP_ADDRESSMODE; sky.state = this.t }
  over (c) { this.x = c[0] - SIDE * CELL / 2; this.z = c[2] - SIDE * CELL / 2; sky.stateAt = [this.x, this.z, 1 / (SIDE * CELL)]; this.d.fill(0); this.send() }
  at (x, z) { const i = Math.floor((x - this.x) / CELL), j = Math.floor((z - this.z) / CELL); return i < 0 || j < 0 || i >= SIDE || j >= SIDE ? -1 : j * SIDE + i }
  mid (n) { return { x: this.x + (n % SIDE + .5) * CELL, z: this.z + (Math.floor(n / SIDE) + .5) * CELL } }
  send () { this.t.update(this.d) }
}

// ---- the Unread Library. The floor is paper ----
const WORDS = { FLAME: 'I eat paper, and I die in water.', GHOST: 'I still walk here, and I weigh nothing.', STORY: 'I begin with once. I end when you close me.', NIGHT: 'I come when you blow out the last candle.', WATER: 'A whole town lies under me.', HEART: 'You carry it, and it keeps time.', WORDS: 'Small and black. She could not stop them.' }
class Library extends Rule {
  constructor (G) { super(G); this.S = new Sheet(G.scene); this.hot = new Map(); this.gone = new Map(); this.ink = new Map(); this.kind = new Uint8Array(SIDE * SIDE); this.bite = 0 }
  get flame () { return this.G.hero.flame ?? 0 } set flame (t) { this.G.hero.flame = t } // of everyone's own weapon
  // 1: paper. Carpet does not burn, and there is nothing past the edge
  enter () { const S = this.S, H = this.H, m = H.mesh.runs, M = H.r; S.over(H.c); this.hot.clear(); this.gone.clear(); this.ink.clear(); for (let n = 0; n < SIDE * SIDE; n++) { const p = S.mid(n), x = p.x - H.c[0], z = p.z - H.c[2], r = Math.hypot(x, z), u = r / M; let rug = (u > .13 && u < .17) || (u > .36 && u < .42) || (u > .7 && u < .755); for (const i of [0, 2]) if (m[i] || m[i + 1]) rug ||= Math.abs(x * m[i + 1] - z * m[i]) < 1.75 && x * m[i] + z * m[i + 1] > M * .15; this.kind[n] = +(r < M - .2 && !rug) } }
  light (p, r = .7) { const S = this.S, k = Math.ceil(r / CELL); let any = false; for (let i = -k; i <= k; i++) for (let j = -k; j <= k; j++) { const q = { x: p.x + i * CELL, z: p.z + j * CELL }; if (i * i + j * j <= k * k) any = this.burn(S.at(q.x, q.z)) || any } if (any) { this.G.sound.play('fire', { p, v: .5, gap: .3 }); this.G.hud.teach('pages', 'Paper burns', 'Fire runs over the pages. It stops at carpet and at ink. Dash through it and your weapon burns.') } return any }
  burn (n) { if (n < 0 || !this.kind[n] || this.hot.has(n) || this.gone.has(n) || this.ink.has(n)) return false; this.hot.set(n, { t: rand(1.2, 1.7), s: rand(.09, .24) }); return true }
  spill (p, r = 1.4) { const S = this.S, k = Math.ceil(r / CELL); for (let i = -k; i <= k; i++) for (let j = -k; j <= k; j++) if (Math.hypot(i, j) * CELL <= r) { const n = S.at(p.x + i * CELL, p.z + j * CELL); if (n >= 0) { this.ink.set(n, 15); this.hot.delete(n) } } }
  isHot (p) { return this.hot.has(this.S.at(p.x, p.z)) }
  run (dt) {
    const G = this.G, H = G.hero, S = this.S; G.each(() => { if (this.flame > 0) this.flame -= dt }); if (this.goals.length) { this.told += dt; for (const g of this.goals) { g.wait -= dt; if (this.told > 14 && !g.rung && g.i === this.due && g.sign.c[2] < .5) this.sign(g, [1, 1, .8]) } } const busy = this.hot.size || this.gone.size || this.ink.size
    for (const [n, o] of this.hot) { o.t -= dt; if (o.s > 0 && (o.s -= dt) <= 0) for (const q of [1, -1, SIDE, -SIDE]) if (Math.random() < .93) this.burn(n + q); if (o.t <= 0) { this.hot.delete(n); this.gone.set(n, rand(9, 11)) } }
    for (const [n, t] of this.gone) t - dt <= 0 ? this.gone.delete(n) : this.gone.set(n, t - dt); for (const [n, t] of this.ink) t - dt <= 0 ? this.ink.delete(n) : this.ink.set(n, t - dt)
    if (busy || this.was) { const d = S.d; d.fill(0); for (const [n, o] of this.hot) { d[n * 4 + 3] = 255 * Math.min(1, o.t * 2); d[n * 4] = 255 * clamp(1 - o.t, 0, .8) } for (const [n, t] of this.gone) d[n * 4] = 255 * Math.min(1, t / 2); for (const [n, t] of this.ink) d[n * 4 + 1] = 255 * Math.min(1, t); S.send() } this.was = busy
    if (!this.hot.size) return; G.each(H => { if (H.dashT > 0 && this.isHot(H) && this.flame < 5.5) { this.flame = 6; G.sound.play('fire'); G.fx.ring(H, 1.8, FIRE, .35); G.hud.number(H, 'Your weapon burns', 'open') } })
    if ((this.bite -= dt) > 0) return; this.bite = .34; G.each(H => this.on && H.inv <= 0 && H.dashT <= 0 && this.isHot(H) && H.hurt(7, null, 'burning pages')); let n = 0; for (const e of [...G.foes]) if (e.live() && !(e.K.fly > .6) && this.isHot(e)) { n++; e.burnT = Math.max(e.burnT, 1.5); G.hit(e, (8 + 3 * this.deep) * (e.K.paper ? 1.8 : 1) * G.hero.up.dmg * (e.K.boss ? .6 : 1), { dot: true, jump: true }) } if (n > 3 && n > (this.best ?? 3)) { G.hud.number(H, `${n} in one fire`, 'open'); H.fill(10) } this.best = n
  }
  // the stand topples away from you, and its candles go with it
  touch (l, dir) { const G = this.G, p = { x: l.p.x + Math.sin(dir) * 1.8, y: l.p.y, z: l.p.z + Math.cos(dir) * 1.8 }; G.fx.sparksAt(...l.f, 24, [1, .6, .2], 8, .12, { dir }); G.sound.play('fell', { p, v: .7 }); this.light(p, 1.3); G.arc(p, 0, 1.9, 9, 20 * G.hero.up.dmg, { soft: true, burn: 4, kn: 3, po: 2 }); return 8 }
  struck (p, r, dir, a) { const g = this.goals.filter(g => !g.rung && g.wait <= 0 && dist(g, p) < r + .55 && (a > 3 || Math.abs(turn(dir, dirTo(p, g))) < a + .3)).sort((x, y) => dist(x, p) - dist(y, p))[0]; if (g) this.read(g); if (this.flame > 0) this.light({ x: p.x + Math.sin(dir) * r * .6, z: p.z + Math.cos(dir) * r * .6 }, .7) }
  // five open books with a letter over each. The riddle says in what order
  job () {
    const G = this.G, w = this.word = pick(Object.keys(WORDS)), I = [0, 1, 2, 3, 4].sort(() => Math.random() - .5); this.told = 0; this.goals = this.edge(5, .56); this.goals.forEach((g, i) => { const S = new Stones(.4); lay(S, cyl(.5, .3, .25, 8), at(0, .12, 0)); lay(S, cyl(.12, .1, 1, 8), at(0, .7, 0)); lay(S, box(1.25, .1, .85), at(0, 1.22, 0, qaxis([1, 0, 0], .4))); for (const s of [-1, 1]) lay(S, box(.54, .1, .72), at(s * .29, 1.32, .02, qaxis([1, 0, 0], .4))); g.o = piece(G, S, g, .55, G.realm.trim); g.i = I[i]; g.wait = 0; this.sign(g) }); G.hud.toast(WORDS[w], 'Five letters. Strike them in the right order.', 7)
  }
  sign (g, c = [1, .7, .35]) { g.sign = { x: g.x, y: g.y + .5, z: g.z, n: this.word[g.i], c, letter: 1 } }
  get due () { return this.goals.filter(g => g.rung).length }
  read (g) {
    const G = this.G; g.wait = .6; this.told = Math.min(this.told, 6); if (g.i === this.due) { this.got(g, this.word.slice(0, g.i + 1), [.5, 1, .8]); this.sign(g, [.3, 1, .75]); return }
    G.sound.play('shatter', { p: g, rate: .6 }); G.shake(.3); G.hud.number(g, 'Not yet', 'dot'); this.spill(g, 2.6); for (const q of this.goals) { q.rung = false; this.sign(q) } for (const s of [-1, 1]) G.spawn('inkpot', null, { at: G.realm.fit({ x: g.x + s * 1.2, z: g.z + 1.8 }, .5, this.k), small: 1 })
  }
  leave () { this.hush() }
  get burns () { return this.flame > 0 }
  gift (H) { const G = this.G; G.sound.play('shot'); for (let i = 0; i < 9; i++) G.shot({ x: H.x, y: H.y + 1.1, z: H.z, d: i * TAU / 9, v: 13, r: .24, life: .8, dm: 14 * H.up.dmg, c: [1, .93, .75], kind: 'paper', mine: 1, soft: true, pierce: 1, home: 1, po: 1, kn: 2, burn: this.flame > 0 ? 3 : 0 }); return true }
  fell (e) { if (e.kind === 'inkpot') this.spill(e, 1.5) }
  draw (F, near) { const G = this.G; let i = 0; for (const [n, o] of this.hot) { const m = i++; if (m % 3) continue; const p = this.S.mid(n), y = this.H.c[1] + .55, k = Math.min(1, o.t * 1.5); F.one(F.flames, p.x, y, p.z, .62 * k, FIRE, k, { f: (G.t * 30 + n * 7) % 36 }); if (m % 18 === 0) near.push({ l: { f: [p.x, y + .4, p.z], k: .8 * k, seed: n, c: FIRE }, d: 3 }) } G.each(H => { if (this.flame > 0) F.one(F.flames, H.x + Math.sin(H.yaw) * .7, H.y + 1.4, H.z + Math.cos(H.yaw) * .7, .34, FIRE, .9, { f: (G.t * 34) % 36, near: .4 }) }) }
}

// ---- the White Arena. You are the pen ----
const LIFE = 5.4, STEP = .34, HUES = [[1, .16, .12], [.2, .5, 1], [1, .7, .15]], MOST = 160
const within = (P, q) => { let on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i].z > q.z !== P[j].z > q.z && q.x < (P[j].x - P[i].x) * (q.z - P[i].z) / (P[j].z - P[i].z) + P[i].x) on = !on; return on }
export const area = P => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p.x * q.z - q.x * p.z }, 0)) / 2
class Arena extends Rule {
  constructor (G) { super(G); this.S = new Sheet(G.scene); this.Ls = [[], [], [], []]; this.lines = []; this.pen = 0; this.panes = [] }
  get L () { return this.Ls[this.G.hero.seat] } set L (v) { this.Ls[this.G.hero.seat] = v } // everyone draws a line
  ribbon (c) { const G = this.G, m = new Mesh('line', G.scene), P = new Float32Array(MOST * 6), U = new Float32Array(MOST * 4), I = []; for (let i = 0; i < MOST - 1; i++) I.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2); m.setVerticesData(VertexBuffer.PositionKind, P, true); m.setVerticesData(VertexBuffer.UVKind, U, true); m.setIndices(I); const mk = shader('line', `uniform vec4 col; uniform sampler2D wav; void main() { float n = texture2D(wav, wp.xz * .8).x, e = 1. - abs(vUV.y * 2. - 1.); float a = smoothstep(.12, .4, e + (n - .5) * .7) * vUV.x; gl_FragColor = vec4(col.rgb, a * col.a); }`, { blend: 'mix', uniforms: ['col'], samplers: ['wav'] })(); mk.setVector4('col', { x: c[0], y: c[1], z: c[2], w: c[3] }); mk.setTexture('wav', noise()); m.material = mk; m.alphaIndex = 1; m.alwaysSelectAsActiveMesh = true; m.doNotSyncBoundingInfo = true; m.isPickable = false; G.realm.all.push(m); return { m, P, U } }
  show (R, L, wide, life) { const { m, P, U } = R; m.setEnabled(L.length > 1); if (L.length < 2) return; const y = this.H.c[1] + .19; for (let i = 0; i < MOST; i++) { const a = L[Math.min(i, L.length - 1)], b = L[Math.min(i + 1, L.length - 1)], c = L[Math.max(0, Math.min(i, L.length - 1) - 1)], d = Math.hypot(b.x - c.x, b.z - c.z) || 1, nx = -(b.z - c.z) / d * wide, nz = (b.x - c.x) / d * wide, k = i < L.length ? Math.min(1, a.t * 1.6 / life * 3) : 0; P.set([a.x + nx, y, a.z + nz, a.x - nx, y, a.z - nz], i * 6); U.set([k, 0, k, 1], i * 4) } m.updateVerticesData(VertexBuffer.PositionKind, P); m.updateVerticesData(VertexBuffer.UVKind, U) }
  enter () { const H = this.H; this.S.over(H.c); this.Ls = [[], [], [], []]; this.panes = Array.from({ length: 6 }, (_, i) => { const a = i * TAU / 6 + this.k * .4 + .3, u = i % 2 ? .72 : .5; return { x: H.c[0] + Math.cos(a) * H.r * u, z: H.c[2] + Math.sin(a) * H.r * u, y: H.c[1] + .1, r: 1.5, hue: i % 3, v: 0, on: false } }); this.won = false }
  run (dt) {
    const G = this.G; if (this.pen > 0) this.pen -= dt
    for (const [i, p] of this.panes.entries()) { p.v += ((p.on ? 1 : 0) - p.v) * ease(dt, 2.5); sky.panes.set([p.x, p.z, p.r, p.hue + 1 + p.v * .98], i * 4) } if (!G.fight && G.won === this.k && !this.won && this.k >= 0) { this.won = true; this.panes.forEach((p, i) => G.fx.wait(i * .15, () => { p.on = true; G.fx.ring(p, 2, HUES[p.hue], .5) })) }
    for (const H of G.team) G.as(H, () => this.trace(H, dt))
  }
  trace (H, dt) {
    const G = this.G, L = this.L, long = this.pen > 0 ? 1.5 : 1; for (const p of L) p.t -= dt; while (L.length && L[0].t <= 0) L.shift(); if (L.length > MOST - 2) L.shift()
    if (G.state === 'play' && !H.dead) { const last = L.at(-1), d = last ? dist(last, H) : 9; if (d > 3) L.length = 0; if (d > STEP) { const p = { x: H.x, z: H.z, t: LIFE * long }; L.push(p); this.meet(p) } } for (const e of G.foes) if (e.kind === 'scribble' && e.live()) for (let i = L.length - 4; i > 0; i--) if (dist(L[i], e) < .5) { L.splice(0, i); G.fx.sparksAt(e.x, e.y + .3, e.z, 5, [.05, .05, .06], 3, .09, { shard: true }); break }
    this.show(this.lines[H.seat] ??= this.ribbon([.015, .013, .02, 1]), L, this.pen > 0 ? .24 : .15, 1)
  }
  meet (p) { const L = this.L, a = L.at(-2); for (let i = 0; i < L.length - 9; i++) { const q = L[i], r = L[i + 1]; if (dist(q, p) < .42 || (a && cross(a, p, q, r))) { const ring_ = L.slice(i); if (area(ring_) < 1.6) continue; this.L = [{ ...p }]; this.close(ring_); return } } }
  close (P) {
    const G = this.G, H = G.hero, n = P.length, c = { x: P.reduce((s, p) => s + p.x, 0) / n, y: H.y, z: P.reduce((s, p) => s + p.z, 0) / n }, big = Math.sqrt(area(P) / Math.PI), full = this.pen > 0 ? 2 : 1; G.sound.play('finish', { rate: .8 }); G.sound.play('slam', { v: .5, rate: 1.4 }); G.shake(.3); G.flow(.15); H.fill(5)
    for (let i = 0; i < n; i += 2) { const p = P[i]; G.fx.beam({ x: p.x, y: c.y + .1, z: p.z }, { x: p.x, y: c.y + 1.7, z: p.z }, .16, GOLD, .35) } const L = G.foes.filter(e => e.live() && (within(P, e) || P.some(p => dist(p, e) < e.r + .15))), dm = (30 + 9 * this.deep) * (1 + .22 * Math.max(0, L.length - 1)) * full * H.up.dmg; this.stain(P)
    for (const e of L) { G.hit(e, dm * (e.K.boss ? 1.7 : 1), { soft: true, jump: true, heavy: true, po: e.K.boss ? 7 : 4.5, dir: dirTo(e, c) }); if (e.live() && !e.K.boss) { G.stun(e, .5); G.draw(e, c, 1) } } if (L.length > 2) G.hud.number(c, `${L.length} in one ring`, 'open'); else if (L.length) G.hud.teach('ring', 'You closed the line', 'Everybody inside a ring you draw is struck. The more, the harder.')
    for (const p of this.panes) if (!p.on && within(P, p) && big > 1) { p.on = true; const col = HUES[p.hue]; if (this.goals.includes(p)) p.rung = true; G.sound.play('bell', { rate: 1.3 + p.hue * .2 }); G.fx.ring(p, 5, col, .7); G.fx.flash(p.x, p.y + 1, p.z, col, 11, 4, .5); if (p.hue === 0) G.blast(p, 5.3, 46 + 8 * this.deep, { soft: true, burn: 4, c: FIRE }); if (p.hue === 1) for (const e of [...G.foes]) if (e.live() && dist(e, p) < 12) { e.iceT = e.K.boss ? .7 : 2.6; if (!e.K.boss) G.stun(e, 2.6) } if (p.hue === 2) H.heal(12); G.hud.teach('pane', 'Its colour is back', 'Red burns, blue freezes, yellow heals.') }
  }
  // the ring stays on the paper as a stain
  stain (P) { const S = this.S, d = S.d; for (let n = 0; n < SIDE * SIDE; n++) if (d[n * 4 + 1]) d[n * 4 + 1] = Math.max(0, d[n * 4 + 1] - 50); for (const p of P) for (const [i, j] of [[0, 0], [.4, 0], [0, .4]]) { const n = S.at(p.x + i, p.z + j); if (n >= 0) d[n * 4 + 1] = 150 } S.send() }
  blot (p, r) { const S = this.S, k = Math.ceil(r / CELL); for (let i = -k; i <= k; i++) for (let j = -k; j <= k; j++) if (Math.hypot(i, j) * CELL < r) { const n = S.at(p.x + i * CELL, p.z + j * CELL); if (n >= 0) S.d[n * 4 + 1] = 230 } S.send() }
  fell (e) { if (!e.K.boss) this.blot(e, e.kind === 'bigblot' ? 1.6 : .8); if (e.kind === 'bigblot' && !e.over) for (let i = 0; i < 3; i++) this.G.fx.wait(.25, () => { if (this.G.fight) this.G.spawn('blot', null, { at: this.G.realm.fit({ x: e.x + rand(-1, 1), z: e.z + rand(-1, 1) }, .5, this.k) }) }) }
  touch (l) { const G = this.G; this.pen = 8; G.sound.play('shot', { rate: .6 }); G.fx.sparksAt(...l.f, 20, [.04, .035, .05], 6, .14, { shard: true }); this.blot(l.p, 1.4); G.hud.number(l.p, 'A full pen', 'open'); G.hud.teach('pen', 'A full pen', 'Your line lasts longer, and a ring strikes twice as hard.'); return 13 }
  job () { const a = rand(0, 6) | 0; for (const p of this.panes) { p.on = false } this.goals = [0, 1, 2].map(i => { const p = this.panes[(a + i * 2) % 6]; p.hue = i; p.rung = false; return p }) }
  leave () { this.goals = [] }
  gift (H) { this.G.arc(H, 0, 3.6, 9, 22 * H.up.dmg, { soft: true, kn: 6, po: 2 }); this.blot(H, 1.8); this.pen = Math.max(this.pen, 3); this.G.fx.sparksAt(H.x, H.y + .8, H.z, 26, [.03, .03, .04], 9, .15, { shard: true }); return true }
}
const cross = (a, b, c, d) => { const s = (p, q, r) => (q.x - p.x) * (r.z - p.z) - (q.z - p.z) * (r.x - p.x); return s(a, b, c) * s(a, b, d) < 0 && s(c, d, a) * s(c, d, b) < 0 }

// ---- the Real World. Look left and right ----
class City extends Rule {
  constructor (G) { super(G); this.cars = []; this.t = 6; for (const H of G.realm.halls) for (const q of H.taxis ?? []) G.prop('taxi', { x: q.x, y: H.c[1] + .13, z: q.z }, 1.75, q.a); this.pool = [0, 1, 2].map(() => { const o = G.prop('taxi', { x: 0, y: -90, z: 0 }, 1.75, 0); o.setEnabled(false); return { o, free: true } }) }
  // from the edge, through p, out at the other side. mine: it stops for you
  drive (p, a, o = {}) {
    const G = this.G, H = this.H, len = H.r * 2 + 12, dx = p.x - H.c[0], dz = p.z - H.c[2], u = dx * Math.sin(a) + dz * Math.cos(a), s = { x: p.x - Math.sin(a) * (u + len / 2), y: H.c[1] + .13, z: p.z - Math.cos(a) * (u + len / 2) }, t = o.t ?? .95, w = G.fx.warn('strip', s, { r: len, dir: a, wide: 1.2, col: o.mine ? [1, .75, .3] : undefined }), c = this.pool.find(q => q.free); if (!c) { w.done(); return } c.free = false; G.sound.play('growl', { rate: .55, v: .7 }); const q = k => ({ x: s.x + Math.sin(a) * k, y: s.y, z: s.z + Math.cos(a) * k }), hit = new Set()
    G.fx.run(t, u => { w.set(u); for (const m of [-.55, .55]) G.fx.beam({ x: s.x + Math.cos(a) * m, y: s.y + .7, z: s.z - Math.sin(a) * m }, { x: s.x + Math.cos(a) * m * 2 + Math.sin(a) * 12, y: s.y + .3, z: s.z - Math.sin(a) * m * 2 + Math.cos(a) * 12 }, .4 * u, [1, .9, .65], .04) }, () => { w.done(); G.sound.play('whoof', { v: .8 }); c.o.setEnabled(true); c.o.rotation.y = a; const T = len / 34; G.fx.run(T, u => { const at_ = q(u * len); c.o.position.set(at_.x, at_.y, at_.z); G.fx.flash(at_.x + Math.sin(a) * 4, at_.y + 1, at_.z + Math.cos(a) * 4, [1, .9, .7], 8, 2.4, .05)
      const near = e => { const x = e.x - at_.x, z = e.z - at_.z; return Math.abs(x * Math.cos(a) - z * Math.sin(a)) < 1.1 + (e.r ?? .3) && Math.abs(x * Math.sin(a) + z * Math.cos(a)) < 2.4 }; if (!o.mine) G.each(H => { if (hit.has(H) || !near(H)) return; hit.add(H); if (H.hurt(o.dm ?? 24, at_, 'a car')) { H.kx += Math.sin(a) * 18; H.kz += Math.cos(a) * 18 } }); for (const e of [...G.foes]) if (e.live() && !hit.has(e) && !(o.by === e) && near(e)) { hit.add(e); G.hit(e, (e.K.boss ? 130 : 95) + 26 * this.deep, { soft: true, jump: true, heavy: true, kn: 13, po: 6, dir: a }); G.hud.number(e, 'Run over', 'open') } }, () => { c.o.setEnabled(false); c.free = true }) })
  }
  enter () { this.t = 5 }
  leave () { for (const q of this.pool) { q.free = true; q.o.setEnabled(false) } }
  run (dt) { const G = this.G, H = G.hero; if (!this.on || this.k === G.end) return; if ((this.t -= dt) > 0) return; this.t = rand(6.5, 10) - Math.min(2.5, this.k * .8); this.drive({ x: H.x + H.vx * .5, z: H.z + H.vz * .5 }, pick([0, 1, 2, 3]) * Math.PI / 2 + .2 * this.k); G.hud.teach('car', 'Look left and right', 'A car comes where the lights are. It does not stop, for you or for them.') }
  // they stand still under a burning streetlight
  holds (e) { return e.kind === 'walker' && this.G.inLight(e) }
  gift (H) { const e = this.G.near(H, 11); if (e) this.drive(e, dirTo(H, e) + Math.PI / 2, { t: .4, mine: 1 }); else this.G.arc(H, 0, 3.6, 9, 20 * H.up.dmg, { soft: true, kn: 7, po: 2 }); return true }
}
class Window extends Rule { gift (H) { const G = this.G; G.fx.ring(H, 4.5, [1, .6, .9], .5); G.arc(H, 0, 4, 9, 34 * H.up.dmg, { soft: true, kn: 6, po: 3 }); G.fx.sparksAt(H.x, H.y + 1, H.z, 24, pick([[1, .5, .8], [.5, .8, 1], [1, .8, .4]]), 9, .14, { shard: true }); return true } }
export const makeRule = G => { const C = { clock: Clock, kitchen: Kitchen, library: Library, arena: Arena, city: City, window: Window }[G.realm.id]; return C ? new C(G) : null }
