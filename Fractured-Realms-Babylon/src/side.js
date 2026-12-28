// The Flat Page and The Long Fall: a realm you see from the side. The floor of every other realm is the picture here: x runs to the right, z runs down,
// and the eye looks straight at it. So blows, shots, circles and rings work as they do everywhere. What is upright is built upright and hung on SIDE.page, which stands it up.
import { CreatePlane } from '@babylonjs/core/Meshes/Builders/planeBuilder.js'
import { Mesh } from '@babylonjs/core/Meshes/mesh.js'
import { TransformNode } from '@babylonjs/core/Meshes/transformNode.js'
import { shader, tex, noise, paint } from './art.js'
import { MAPS } from './maps.js'
import { Realm } from './realm.js'
import { chest, gain } from './loot.js'
import { Stones, at, box, cyl, lay, torus } from './shapes.js'
import { SIDE, clamp, dist, ease, lerp, pick, qaxis, rand, seeded, turn, TAU } from './math.js'

const HALF = .3, FEET = 1, DEEP = 2.5, GOLD = [1, .72, .34], RED = [1, .2, .12], INK = 4.7 // you run 6.4
export class Side extends Realm {
  // ---- what it is built of ----
  build () {
    if (!SIDE.page || SIDE.page.isDisposed()) { SIDE.page = new TransformNode('page', this.scene); SIDE.page.rotation.x = -Math.PI / 2 }
    const S = MAPS[this.id]; this.flat = true; this.hook = !!this.D.hook; this.rows = []; this.lights = []; this.panes = []; this.thorns = []; this.blades = []; this.springs = []; this.floods = []; this.candles = []; this.loose = new Map(); this.drawn = new Map(); this.lit = null; this.start = null; let x0 = 0, open = 0
    for (const seg of S) {
      const w = Math.max(...seg.map(r => r.length)); seg.forEach((r, i) => { const y = seg.length - 1 - i; for (let j = 0; j < w; j++) {
        const x = x0 + j, c = r[j] ?? ' ', p = { x: x + .5, y: 0, z: -y - FEET }; this.set(x, y, c); if (c === 'S') this.start = p; if (c === '[') open = x; if (c === ']') this.zone(open, x + 1, seg.length - seg.findIndex(q => q.includes('###'))); if (c === 'H') this.lights.push({ x: x + .5, y: 0, z: -y - .5, h: y + .5, t: 0, off: 0 })
        if (c === '*') this.panes.push({ x: x + .5, z: -y - .5 }); if (c === 'c') this.candles.push(p); if (c === 'C') this.chest = p; if (c === 'o') this.springs.push({ ...p, t: 0 }); if (c === '^' || c === 't') this.thorns.push({ ...p, h: y, timed: c === 't', up: 1, ph: (x >> 1) % 2 }); if (c === 'x' || c === 'p') this.blades.push({ ...p, h: y, press: c === 'p', t: x * .7, cd: 0 })
        if (c === '!') this.floods.push({ x0: x + .5, x1: x + 60, x: null }); if (c === '.') this.floods.at(-1).x1 = x + .5; if (c === '~') this.loose.set(x + ',' + y, { x, y, t: -1 }); if (c === '?') this.drawn.set(x + ',' + y, { x, y, t: -1 })
      } }); x0 += w
    } for (const p of [...this.candles, ...this.springs]) p.z = -(this.under(p.x, -p.z - FEET) ?? 0) - FEET; this.wide = x0; this.links = this.halls.slice(1).map((_, i) => ({ a: i, b: i + 1, open: false, up: 0 })); this.solids(S); this.moves()
  }
  set (x, y, c) { if (c !== ' ') (this.rows[y] ??= [])[x] = c }
  zone (a, b, y) { const k = this.halls.length, x = (a + b) / 2, H = { k, name: this.D.names[k], n: 0, c: [x, 0, -y - FEET - 1.5], r: (b - a) / 2, x0: a, x1: b, blocks: [], lamps: [] }; this.halls.push(H) }
  upright (S, name, mat, cast = true) { const m = S.mesh(name, this.scene, mat); if (!m) return null; m.unfreezeWorldMatrix(); m.parent = SIDE.page; m.computeWorldMatrix(true); m.doNotSyncBoundingInfo = false; m.refreshBoundingInfo(); return this.keep(m, cast, false) }
  solids (segs) {
    const R = seeded(5); let x0 = 0; for (const seg of segs) {
      const w = Math.max(...seg.map(r => r.length)), S = new Stones(.34), T = new Stones(.5), P = new Stones(.5), I = new Stones(.4), run = (y, test, f) => { for (let x = x0; x < x0 + w; x++) if (test(x, y)) { const a = x; while (x < x0 + w && test(x, y)) x++; f(a, x, y) } }
      for (let y = 0; y < seg.length; y++) {
        run(y, (x, y) => this.hard(x, y), (a, b) => { const low = y ? 1 : 14; lay(S, box(b - a, low, 3.2), at((a + b) / 2, y + 1 - low / 2, -.9)) }); run(y, (x, y) => this.hard(x, y) && !this.hard(x, y + 1), (a, b) => { lay(T, box(b - a + .1, .16, 3.36), at((a + b) / 2, y + .95, -.9)); for (let x = a; x < b; x += 1.5) if (R() < .4) lay(T, box(.5 + R() * .5, .2 + R() * .25, .12), at(x + .5, y + .72 - R() * .3, .74)) })
        run(y, (x, y) => this.cell(x, y) === '=', (a, b) => { lay(P, box(b - a, .18, 2.2), at((a + b) / 2, y + .9, -.4)); for (const x of [a + .3, b - .3]) { lay(P, box(.14, .5, .14), at(x, y + .6, .5, qaxis([0, 0, 1], x < (a + b) / 2 ? -.6 : .6))); lay(I, cyl(.03, .03, 9, 4, false), at(x, y + 5.3, -1.2)) } })
        run(y, (x, y) => this.cell(x, y) === '~', (a, b) => { for (let x = a; x < b; x += 1) lay(I, cyl(.025, .025, 9, 4, false), at(x + .5, y + 5.3, -1.3)) })
      } this.upright(S, 'tiles', this.stone); this.upright(T, 'tops', this.trim); this.upright(P, 'planks', this.trim); this.upright(I, 'ropes', this.iron, false); x0 += w
    }
    // fires in the places where they wait for you, and lanterns on the way
    const F = new Stones(.4), stand = (x, y) => { lay(F, cyl(.34, .2, .2, 10), at(x, y + .1, .45)); lay(F, cyl(.06, .06, 1.5, 7), at(x, y + .9, .45)); lay(F, cyl(.2, .42, .3, 12), at(x, y + 1.7, .45)) }, post = (x, y) => { lay(F, cyl(.16, .1, .2, 8), at(x, y + .1, .45)); lay(F, cyl(.05, .05, 2.6, 6), at(x, y + 1.4, .45)); lay(F, box(.5, .06, .06), at(x + .2, y + 2.6, .45)); lay(F, cyl(.05, .16, .12, 6), at(x + .4, y + 2.05, .45)); lay(F, cyl(.16, .05, .12, 6), at(x + .4, y + 2.45, .45)) }
    for (const H of this.halls) for (const s of [-1, 1]) { const x = H.c[0] + s * H.r * .62, p = this.fit({ x, z: H.c[2] }, .2, H.k), y = -p.z - FEET; stand(p.x, y); H.lamps.push(this.thing([p.x, 0, p.z], H, 2.05)) }
    this.posts = []; for (let x = 9; x < this.wide - 3; x += 13) { const y = this.top(x); if (y > 0 && y < 9 && this.top(x + 1) === y && ' '.includes(this.cell(x, y)) && !this.halls.some(H => x > H.x0 - 1 && x < H.x1 + 1)) { post(x + .3, y); this.posts.push({ f: [x + .7, 2.25, -y - FEET], k: .7, seed: x, c: GOLD }) } } this.upright(F, 'fires', this.iron)
    const C = new Stones(1); for (const p of this.candles) { const y = -p.z - FEET; lay(C, cyl(.2, .16, .9, 9), at(p.x, y + .45, .5)); lay(C, cyl(.34, .26, .14, 9), at(p.x, y + .07, .5)) } this.upright(C, 'candles', this.wax = paint('wax', 'stone', { color: [104, 88, 66] }), false)
  }
  // everything here that moves
  moves () {
    const one = (make, name, mat, L, f) => { let m = null; for (const q of L) { let c = m; if (!m) { const S = new Stones(.5); make(S); m = c = this.upright(S, name, mat); if (!m) return } else { c = m.clone(name, SIDE.page); c.isPickable = false; c.receiveShadows = true; this.all.push(c); this.casters.push(c) } q.m = c; f(q, c) } }, red = this.red = paint('red', 'stone', { color: [150, 34, 26] })
    one(S => lay(S, box(.96, .2, 2.1), at(0, 0, 0)), 'loose', this.wax, [...this.loose.values()], (q, m) => m.position.set(q.x + .5, q.y + .9, -.4)); one(S => lay(S, box(1, .2, 2.1), at(0, 0, 0)), 'drawn', this.dark, [...this.drawn.values()], (q, m) => { m.position.set(q.x + .5, q.y + .9, -.4); m.setEnabled(false) })
    one(S => { for (let i = 0; i < 6; i++) lay(S, cyl(.12, 0, .62 + .18 * (i % 2), 5, false), at((i - 2.5) * .18, .32, (i % 3 - 1) * .5, qaxis([0, 0, 1], (2.5 - i) * .09))) }, 'thorn', this.id === 'page' ? this.iron : this.dark, this.thorns, (q, m) => m.position.set(q.x, q.h, 0))
    one(S => { for (let i = 0; i < 5; i++) lay(S, torus(.32, .045, 14, 5), at(0, .1 + i * .11, 0, qaxis([1, 0, 0], Math.PI / 2))); lay(S, cyl(.6, .66, .16, 16), at(0, .68, 0)) }, 'spring', red, this.springs, (q, m) => m.position.set(q.x, -q.z - FEET, 0))
    one(S => { lay(S, cyl(.05, .05, 4.4, 6), at(0, -2.2, 0)); for (const s of [-1, 1]) { lay(S, box(.75, .95, .12), at(s * .42, -4.35, 0, qaxis([0, 0, 1], s * .35))); lay(S, box(.12, 1.25, .06), at(s * .84, -4.42, 0, qaxis([0, 0, 1], s * .35))) } }, 'axe', this.iron, this.blades.filter(b => !b.press), (q, m) => m.position.set(q.x, q.h + 5.4, -.1))
    one(S => { lay(S, box(1.7, 1.3, 1.8), at(0, .65, 0)); lay(S, box(1.84, .2, 1.94), at(0, .1, 0)); lay(S, cyl(.16, .16, 12, 8), at(0, 7, 0)); for (let i = 0; i < 4; i++) lay(S, cyl(0, .14, .28, 5), at(-.6 + i * .4, -.14, .3)) }, 'press', this.iron, this.blades.filter(b => b.press), (q, m) => m.position.set(q.x, q.h + 4, -.1))
    this.gates = this.halls.slice(0, -1).map(H => ({ k: H.k, x: H.x1 + .4, h: -H.c[2] - FEET - 1.5, up: 0 })); one(S => { for (let i = -3; i < 4; i++) { lay(S, cyl(.05, .05, 12, 6), at(0, 6, i * .42)); lay(S, cyl(0, .1, .25, 5), at(0, .1, i * .42)) } for (const y of [.8, 3, 6, 9]) lay(S, box(.1, .14, 2.8), at(0, y, 0)); lay(S, box(.5, .5, 3.2), at(0, 11.9, 0)) }, 'bars', this.iron, this.gates, (q, m) => m.position.set(q.x, q.h, -.9))
  }
  // the picture behind, and a cut-out one nearer by that slides past faster
  sky () {
    const page = this.id === 'page', D = this.D, mk = shader('back', `uniform sampler2D pic; uniform vec3 tone; uniform vec3 low; uniform vec4 how; uniform float pTime; void main() { vec2 u = vec2(1. - abs(mod(vUV.x * how.x, 2.) - 1.), vUV.y * how.y + how.z); float out_ = max(u.y - 1., -u.y); vec4 c = texture2D(pic, vec2(u.x, 1. - clamp(u.y, .004, .996))); if (how.w > .5) { if (out_ > 0. || c.a < .02) discard; c.rgb *= tone; c.rgb = mix(c.rgb, low, .35); gl_FragColor = vec4(c.rgb * c.a, c.a); return; } vec3 q = pow(c.rgb, vec3(1.25)) * tone; q = mix(q, low, smoothstep(.0, .32, out_)); gl_FragColor = vec4(q, 1.); }`, { blend: 'premul', uniforms: ['tone', 'low', 'how'], samplers: ['pic'] })
    const layer = (name, w, h, y, d, tone, near) => { const m = mk(), tall = near ? h : h * 3, long = this.wide + 160, s = CreatePlane(name, { width: long, height: tall, sideOrientation: Mesh.DOUBLESIDE }, this.scene); m.setTexture('pic', tex(`r-${this.id}/${name}`, near ? {} : { clampIt: true })); m.setVector3('tone', { x: tone[0], y: tone[1], z: tone[2] }); m.setVector3('low', { x: D.air.mist[0], y: D.air.mist[1], z: D.air.mist[2] }); m.setVector4('how', { x: long / w, y: tall / h, z: near ? 0 : -1, w: +near }); m.disableDepthWrite = true; s.material = m; s.parent = SIDE.page; s.position.set(this.wide / 2, y, d); s.rotation.y = Math.PI; s.isPickable = false; s.alwaysSelectAsActiveMesh = true; s.alphaIndex = near ? -1 : -2; this.all.push(s); return s }
    this.dome = layer('far', page ? 74 : 60, page ? 31.7 : 25.7, page ? 10.4 : 7.6, -22, page ? [.62, .47, .36] : [.95, 1, 1.05], false); this.close = page ? layer('near', 50, 10, 8.4, -9.5, [.5, .38, .3], true) : layer('near', 58, 24.8, 5.4, -12, [.42, .5, .54], true)
  }
  sea () {} far () {} ground () { return 0 } wet () { return false } ripple () {} wave () {}
  dir () { return 0 }
  dispose () { super.dispose(); this.close.material.dispose(); this.wax.dispose(); this.red.dispose(); this.flood?.material.dispose() }

  // ---- where things may stand. Heights are counted upwards here ----
  cell (x, y) { return this.rows[y]?.[x] ?? ' ' }
  hard (x, y) { return this.cell(x, y) === '#' }
  full (x, h) { return this.hard(Math.floor(x), Math.floor(h)) }
  solid (p) { return this.full(p.x, -p.z) }
  board (x, y) { const c = this.cell(x, y), k = x + ',' + y; return c === '=' || c === '~' && this.loose.get(k).t < .55 || c === '?' && this.drawn.get(k).t > .12 }
  top (x) { for (let y = 9; y > 0; y--) if (this.hard(x, y - 1) && !this.hard(x, y)) return y; return 0 }
  under (x, h) { for (let y = Math.floor(h + .05) - 1; y >= 0; y--) { const c = Math.floor(x); if (this.hard(c, y) || this.board(c, y)) return y + 1 } return null } // the floor below, or none
  ends (x, r, hall) { let a = .5, b = this.wide - .5; if (hall >= 0) { a = this.halls[hall].x0 + r; b = this.halls[hall].x1 - r } else for (const g of this.gates ?? []) if (!this.links[g.k].open) { if (x < g.x) b = Math.min(b, g.x - r - .1); else a = Math.max(a, g.x + r + .1) } return [a, b] }
  // the nearest place where something can stand
  fit (p, r, hall = this.lock) {
    const [a, b] = this.ends(p.x, r, hall), x = clamp(p.x, a, b); let h = clamp(-p.z - FEET + .35, 0, 15); for (let i = 0; i < 12 && this.full(x, h); i++) h = Math.floor(h) + 1
    for (let i = 0; i < 26; i++) { const q = clamp(x + (i + 1 >> 1) * .5 * (i % 2 ? 1 : -1), a, b); if (this.full(q, h)) continue; const f = this.under(q, h); if (f != null) return { x: q, y: 0, z: -f - FEET } } return { x, y: 0, z: -h - FEET }
  }
  height () { return null }
  hallAt (x) { return this.halls.findIndex(H => x > H.x0 && x < H.x1) }
  // moves b from where it was to where it wants to be, a little at a time. m: from its middle to its feet
  step (b, x0, z0, half, m, through) {
    const [a, e] = this.ends(x0, half, this.lock), tall = Math.min(m * 1.8, 2.4), R = { floor: false, roof: false, wall: 0 }; let x = x0, h = -z0 - m, dx = b.x - x0, dh = z0 - b.z; const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dh)) / .3)); dx /= n; dh /= n
    for (let i = 0; i < n; i++) {
      if (dx) { const q = x + dx + half * Math.sign(dx); if ([.06, tall * .5, tall].some(k => this.full(q, h + k))) R.wall = Math.sign(dx); else x += dx }
      let y = h + dh; if (dh > 0 && [-1, 1].some(s => this.full(x + s * half * .8, y + tall))) { y = h; R.roof = true }
      if (dh < 0) for (const s of [-1, 0, 1]) { const cx = Math.floor(x + s * half * .8), cy = Math.floor(y); if (this.hard(cx, cy) || this.board(cx, cy) && !through && h >= cy + .999) { y = Math.max(y, cy + 1); R.floor = true } } h = y
    } const c = clamp(x, a, e); if (c !== x) R.wall ||= Math.sign(x - c); b.x = c; b.z = Math.max(-17, -h - m); return R
  }

  // ---- you: running, jumping, climbing ----
  run (H, dt, I, slow) {
    const G = this.G, top = 6.4 * H.H.sp * H.up.speed * slow, mx = I.x, hold = I.down('jump'); H.foot -= dt; H.jumpB -= dt; H.flung -= dt; H.ropeCd -= dt; if (I.press.jump) H.jumpB = .14; H.through = I.y > .6 && hold; if (H.diving && H.dead) H.diving = false
    if (I.press.hit && I.y > .6 && H.foot <= 0 && !H.rope && !H.diving) { H.diving = true; H.bufHit = 0; H.atk = null; H.rig.act('dash', { speed: .8 }) } if (H.diving) { H.vx += (mx * top * .5 - H.vx) * ease(dt, 12); H.vz = 21; H.bufHit = 0; return }
    if (this.hook) { const want = I.down('special'); if (want && !H.rope && !H.prey && H.ropeCd <= 0) this.throw(H, I); if (H.rope && (!want || H.rope.off > 0)) this.let(H); if (H.prey) { this.pounce(H, dt); return } if (H.rope) { this.swing(H, dt, mx); return } }
    if (H.dashT > 0) { H.vz = 0; H.vx = Math.sin(H.dashD) * top; H.jumpB = I.press.jump ? .14 : H.jumpB; return }
    const air = H.foot <= 0; H.vx += clamp(mx * top - H.vx, -dt * (air ? 40 : 90), dt * (air ? 40 : 90)) * (air && Math.abs(H.vx) > top && Math.sign(mx) === Math.sign(H.vx) ? .4 : 1)
    H.vz += dt * (H.vz < 0 && (hold || H.flung > 0) ? 24 : 42) * (H.atk && air && H.vz > 0 ? .35 : 1); H.vz = Math.min(H.vz, 19); if (H.z < -15.5) H.vz = Math.max(H.vz, -3)
    // hands on the wall
    let w = 0; if (air) for (const s of [-1, 1]) if (this.full(H.x + s * .42, -H.z) && this.full(H.x + s * .42, -H.z - .7)) w = s; if (w && Math.sign(mx) === w && H.vz > 3.2) { H.vz = 3.2; if (Math.random() < dt * 14) G.fx.sparksAt(H.x + w * .35, 1, H.z, 1, [.8, .75, .65], 1.5, .07) }
    if (H.jumpB > 0 && !H.through) { if (!air) this.up(H, 13.4); else if (w) { this.up(H, 12.8); H.vx = -w * top * 1.35; H.face = -w * Math.PI / 2 } else if (H.jumps > 0) { H.jumps--; this.up(H, 12); G.fx.ring({ x: H.x, z: H.z + .7 }, .9, [.7, .95, 1], .3); H.rig.act('dash', { speed: 1.4 }) } }
    if (!hold && H.vz < -6 && H.flung <= 0) H.vz = Math.min(-6, H.vz + dt * 60)
  }
  up (H, v) { H.vz = -v; H.jumpB = 0; H.foot = 0; this.G.sound.play('dash', { v: .4, rate: 1.3 }); this.G.fx.sparksAt(H.x, .1, H.z, 5, [.8, .75, .65], 2.4, .07) }
  // after everything has pushed you: where you end up
  land (H, x0, z0, dt) {
    const G = this.G, v = H.vz, f = this.step(H, x0, z0, HALF, FEET, H.through); if (f.roof && H.vz < 0) H.vz = 0; if (f.wall && !H.rope) H.vx *= .3
    if (f.floor && v >= 0) {
      if (H.foot <= 0 && v > 9) { G.fx.sparksAt(H.x, .1, H.z, 7, [.75, .7, .6], 3, .08); G.sound.play('step', { v: .7 }) } H.vz = 1; H.foot = .1; H.jumps = 1; for (const s of [-.25, .25]) { const q = this.loose.get(Math.floor(H.x + s) + ',' + Math.floor(-H.z - FEET - .5)); if (q && q.t < 0) { q.t = 0; G.sound.play('tick', { p: H, rate: .7 }) } }
      if (this.full(H.x, -H.z - FEET - .5) && !this.thorns.some(t => Math.abs(t.x - H.x) < 1.6)) H.safe = { x: H.x, z: H.z }
      if (H.diving) { H.diving = false; H.vz = -7; H.foot = 0; G.fx.src = 'hit'; G.arc(H, 0, 2.7, 9, 46 * H.power(), { heavy: true, kn: 5, po: 4, up: 7 }); G.fx.src = null; G.fx.ring(H, 2.9, H.w.c, .35); G.sound.play('slam', { v: .7 }); G.shake(.3); H.inv = Math.max(H.inv, .2) }
    }
    if (H.z > DEEP) { H.inv = 0; H.hurt(10, null, 'the drop'); if (!H.dead) this.save(H) }
  }
  save (H) { const s = H.safe ?? this.lit ?? this.start; H.at({ x: s.x, y: 0, z: s.z - .6 }); H.vx = H.kx = H.kz = 0; H.vz = -5; H.inv = 1.4; H.jumps = 1; H.rope = H.prey = null; H.diving = false; this.G.fx.flash(H.x, 1, H.z, [1, .8, .5], 6, 2, .3); if (!this.G.many) this.G.look(true) }
  // ---- the hook ----
  aim (H, I) { const G = this.G; if (H.mouse && !globalThis.HOLD) return G.pointer; const x = I.ax || I.x || Math.sign(Math.sin(H.face)) * .5, y = I.ax || I.ay ? I.ay : Math.min(I.y, -.6), l = Math.hypot(x, y) || 1; return { x: H.x + x / l * 7, z: H.z + y / l * 7 } }
  throw (H, I) {
    const G = this.G, p = this.aim(H, I), way = q => Math.atan2(q.x - H.x, H.z - q.z), a = way(p), L = this.lock >= 0 ? this.halls[this.lock] : null; let best = null, bd = 1.25; for (const h of this.lights) { const d = dist(h, H); if (h.off > 0 || d > 13 || h.z > H.z - .8 || L && (h.x < L.x0 || h.x > L.x1)) continue; const s = Math.abs(turn(a, way(h))) + d * .035 + dist(h, p) * .03; if (s < bd) { bd = s; best = h } }
    let foe = null, fd = best ? Math.abs(turn(a, way(best))) - .1 : .7; for (const e of G.foes) { const d = dist(e, H); if (!e.live() || d > 10 || d < e.r + 1.6) continue; const s = Math.abs(turn(a, way(e))); if (s < fd) { fd = s; foe = e } }
    if (foe) { H.prey = foe; H.ropeCd = .6; H.atk = null; H.rig.act('dash', { speed: 1 }); G.sound.play('needle', { rate: .8 }); G.fx.glint(foe.x, 1, foe.z, 1.6, GOLD); return } if (!best) return
    H.rope = best; best.t = 0; H.jumps = 1; H.bumped = new Map(); H.ropeL = dist(H, best) - .7; G.sound.play('needle'); G.fx.sparksAt(best.x, 1, best.z, 8, GOLD, 4, .08); const [nx, nz] = this.reach(H), gx = -nz, gz = nx, s = Math.sign(I.x) || Math.sign(best.x - H.x) || 1, v = H.vx * gx + H.vz * gz, k = Math.max(0, 10 - v * s) * s; H.vx += gx * k; H.vz += gz * k // you always start with a swing
  }
  reach (H) { const x = H.rope.x - H.x, z = H.rope.z - H.z + .7, l = Math.hypot(x, z); return l > .05 ? [x / l, z / l] : [0, -1] } // from the hands to the light
  // a pendulum: the rope is reeled in to a good length, the stick drives you on, letting go throws you
  swing (H, dt, mx) {
    const G = this.G, h = H.rope; h.t += dt; if (h.t > 6) { h.off = 2.6; G.sound.play('tick', { p: h }); G.fx.sparksAt(h.x, 1, h.z, 8, GOLD, 3, .08); this.let(H); return }
    const far = Math.hypot(h.x - H.x, h.z - H.z + .7), [nx, nz] = this.reach(H), low = this.under(h.x, h.h), most = low != null ? Math.min(5.2, h.h - low - 2.1) : 5.2; H.ropeL = Math.min(H.ropeL, far); H.ropeL += clamp(clamp(H.ropeL, 2.2, Math.max(2.2, most)) - H.ropeL, -11 * dt, 11 * dt)
    let x = H.vx - nz * mx * 20 * dt, z = H.vz + 30 * dt + nx * mx * 20 * dt; const out = x * nx + z * nz, pull = clamp((far - H.ropeL) * 14, 0, 15); if (far > H.ropeL && out < pull) { x += nx * (pull - out); z += nz * (pull - out) } const v = Math.hypot(x, z), k = v > 17 ? 17 / v : 1; H.vx = x * k; H.vz = z * k; H.foot = 0; if (Math.abs(H.vx) > 2) H.face = Math.sign(H.vx) * Math.PI / 2
    if (v > 9 && Math.random() < dt * 30) G.fx.sparksAt(H.x, .6, H.z, 1, GOLD, 1.5, .07); if (v > 7) for (const e of [...G.foes]) if (e.live() && dist(e, H) < e.r + .9 && (H.bumped.get(e) ?? 0) < G.t) { H.bumped.set(e, G.t + .5); G.fx.src = 'hit'; G.hit(e, (16 + v * 1.7) * H.power(false), { po: 2.4, kn: 7, dir: Math.atan2(H.vx, H.vz), heavy: true }); G.fx.src = null; G.fx.slash(H, Math.atan2(H.vx, H.vz), { r: 1.9, wide: 4, col: H.w.c }); G.felt({}) } // whoever is in the way is kicked aside
    if (H.jumpB > 0) { H.jumpB = 0; this.let(H); H.vz = Math.min(H.vz - 4, -11.5) }
  }
  let (H) { H.rope = null; H.ropeCd = .1; H.vx *= 1.25; H.vz = Math.min(H.vz, -4) * 1.15; H.flung = .35; H.jumps = 1; H.rig.act('dash', { speed: .9 }) }
  // the hook in a monster: you fly to it and strike
  pounce (H, dt) {
    const G = this.G, e = H.prey; if (!e.live() || H.dead) { H.prey = null; return } const x = e.x - H.x, z = e.z - H.z, l = Math.hypot(x, z) || 1, stuck = H.vx && Math.hypot(H.x - H.px, H.z - H.pz) < dt * 6; H.inv = Math.max(H.inv, .1); H.face = Math.atan2(x, z); H.px = H.x; H.pz = H.z; H.vx = x / l * Math.min(27, l / dt); H.vz = z / l * Math.min(27, l / dt); this.line(H, e)
    if (l > e.r + .9 + dt * 27 && !stuck) return; H.prey = null; H.vx = 0; H.vz = -6; if (l > e.r + 1.6) return
    H.vz = -11.5; H.vx = -Math.sign(x) * 2; H.foot = 0; H.jumps = 1; H.dashes = Math.max(H.dashes, 1); H.inv = Math.max(H.inv, .35); G.fx.src = 'hit'; G.fx.slash(H, H.face, { r: 2.4, wide: 4, col: H.w.c }); G.hit(e, 38 * H.power(), { heavy: true, po: 3, kn: 4, dir: H.face }); G.fx.src = null; G.felt({ heavy: true })
  }
  line (H, q) { this.G.fx.beam({ x: H.x, y: 1.75, z: H.z }, { x: q.x, y: 1, z: q.z }, .08, GOLD, .03) }

  // ---- them ----
  walk (e, x0, z0, dt) {
    const H = this.G.hero, fly = e.K.fly, dash = e.state === 'dash'; if (!fly) { if (dash) e.sink = 0; else { e.sink = Math.min(19, (e.sink ?? 0) + 38 * dt); e.z = z0 + (e.kz + e.sink) * dt } } else if (e.state === 'go' && !e.K.boss) { const f = this.under(e.x, -e.z); if (f != null && -e.z - f < 1.5) e.z -= 2.4 * dt }
    const f = this.step(e, x0, z0, Math.min(e.r, .6), e.mid, e.downT > 0); e.downT = (e.downT ?? 0) - dt; if (fly) { if (e.z > 1) e.z = 1; return } if (f.roof && e.sink < 0) e.sink = 0; if (f.floor) e.sink = Math.min(e.sink, 1); e.jumpT = (e.jumpT ?? 0) - dt
    if (f.floor && e.state === 'go' && e.jumpT < 0) { const up = e.z + e.mid - H.z - FEET, near = Math.abs(H.x - e.x) < 6; if (up > 1.5 && near || f.wall && e.vx) { e.sink = e.K.boss ? -17 : -15; e.jumpT = rand(.9, 2) } else if (up < -1.4 && near && !this.full(e.x, -e.z - e.mid - .5)) { e.downT = .25; e.jumpT = .6 } }
    if (e.z - e.mid > DEEP) { if (e.K.boss) { const p = this.fit({ x: H.x, z: H.z }, 1); e.x = p.x; e.z = p.z + FEET - e.mid } else { this.G.hud.number(e, 'Over the edge', 'open'); this.G.kill(e, { over: true }) } }
  }

  // ---- each picture ----
  tick (dt) {
    const G = this.G, H = G.hero; this.t += dt; for (const L of this.links) L.up += clamp((L.open ? 1 : 0) - L.up, -dt * 2, dt * .8); for (const g of this.gates) g.m.position.y = g.h + 10 * this.links[g.k].up ** 2; for (const K of this.halls) for (const l of K.lamps) { l.k += ((l.on ? 1 : 0) - l.k) * Math.min(1, dt * 6); if (l.lock > 0 && (l.lock -= dt) <= 0) l.on = true }
    if (G.state !== 'play') return; const near = (q, r, H = G.hero) => Math.abs(q.x - H.x) < r && !H.dead
    for (const q of this.loose.values()) if (q.t >= 0) { q.t += dt; const gone = q.t > .55; q.m.position.x = q.x + .5 + (gone ? 0 : Math.sin(this.t * 60) * .04); if (gone && q.m.isEnabled()) { q.m.setEnabled(false); G.fx.sparksAt(q.x + .5, 0, -q.y - 1.6, 6, [.6, .4, .3], 3, .1, { shard: true }) } if (q.t > 3.4) { q.t = -1; q.m.setEnabled(true) } }
    for (const q of this.drawn.values()) if (q.t < 0) { if (G.each(H => q.x + .5 - H.x < 7.4 && q.x + .5 - H.x > -3)) { q.t = 0; q.m.setEnabled(true); G.sound.play('tick', { v: .3, rate: 1.5 }); G.fx.sparksAt(q.x + .5, 0, -q.y - 1.9, 5, [.1, .06, .08], 2.5, .08) } } else if (q.t < .3) { q.t += dt; const g = clamp(q.t / .26, .02, 1); q.m.scaling.x = g; q.m.position.x = q.x + g * .5 }
    for (const t of this.thorns) { if (t.timed) { const u = (this.t + t.ph * .9) % 1.8; t.up += clamp((u > .95 ? 1 : 0) - t.up, -dt * 5, dt * 9); t.m.position.y = t.h - .8 * (1 - t.up) + (u > .7 && u < .95 ? .16 : 0) } if (t.up > .6) G.each(H => { if (near(t, .62, H) && -H.z - FEET < t.h + .55 && -H.z - FEET > t.h - .4 && H.dashT <= 0 && H.hurt(12, null, 'the thorns') && !H.dead) { if (t.timed) { H.vz = -11; H.jumps = 1 } else this.save(H) } }) }
    for (const s of this.springs) { s.t = Math.max(0, s.t - dt); s.m.scaling.y = clamp(1 + Math.sin(s.t * 34) * s.t * 1.6, .4, 1.9); G.each(H => { if (!(near(s, .75, H) && Math.abs(H.z - s.z) < .6 && H.vz >= -2 && s.t < .25)) return; s.t = .45; H.vz = -19; H.flung = .7; H.foot = 0; H.jumps = 1; H.diving = false; H.rig.act('dash', { speed: 1.2 }); G.sound.play('bow', { rate: .7 }); G.fx.ring({ x: s.x, z: s.z + .3 }, 1.4, [1, .6, .4], .35) }) }
    for (const b of this.blades) { b.t += dt; if (b.press) { const u = b.t % 2.6, up = u < 1.5 ? 4 : u < 1.62 ? 4 * (1 - (u - 1.5) / .12) : u < 2 ? 0 : 4 * (u - 2) / .6; b.m.position.set(b.x + (u > 1.1 && u < 1.5 ? Math.sin(b.t * 70) * .04 : 0), b.h + up + .2, -.1); if (u > 1.62 && b.last <= 1.62 && near(b, 14)) { G.sound.play('slam', { p: b, v: .5 }); G.fx.puff(b.x, .2, b.z, 4, this.dust, .8, 2, .4); if (near(b, 6)) G.shake(.15) } b.last = u; G.each(H => u > 1.5 && u < 2 && near(b, 1.05, H) && -H.z - FEET < b.h + up + .4 && H.hurt(18, { x: b.x, z: H.z }, 'the press')) } else { const a = Math.sin(b.t * 2.1) * 1.15; b.m.rotation.z = a; if (G.each(H => Math.hypot(b.x + Math.sin(a) * 4.4 - H.x, -b.h - 5.4 + Math.cos(a) * 4.4 - H.z) < 1.15 && H.hurt(16, { x: b.x + Math.sin(a) * 4.4, z: H.z }, 'the great axe'))) G.sound.play('heavy', { p: b }) } }
    this.panes = this.panes.filter(g => { if (!G.each(H => dist(g, H) <= 1.25)) return true; gain(G, 1); G.sound.play('pickup', { v: .4, rate: 1.4 }); return false }); for (const c of this.candles) if (c !== this.lit && this.lock < 0 && G.each(H => dist(c, H) < 1.4)) { this.lit = c; G.each(H => { H.safe = c; H.heal(6) }); G.sound.play('fire', { v: .4, rate: 1.4 }); G.fx.ring(c, 1.6, GOLD, .4) }
    if (this.chest && this.chest !== 1 && near(this.chest, 12)) { chest(G, this.chest); this.chest = 1 } for (const h of this.lights) h.off -= dt; for (const H of G.team) if (H.rope) this.line(H, H.rope); for (const f of this.floods) this.pour(f, dt)
  }
  // she spilled the ink: run
  pour (f, dt) {
    const G = this.G, L = G.team.filter(h => !h.dead); if (!L.length) return; const H = L.reduce((a, b) => b.x > a.x ? b : a); if (f.end >= 1.2) return; if (f.x == null) { if (H.x < f.x0 || H.x > f.x1) return; f.x = f.x0 - 8.5; G.hud.toast('She spilled the ink', 'Run! Do not let it catch you.'); G.shake(.6); G.sound.play(G.own('roar'), { v: .8, rate: .6 }); G.sound.play('slam', { rate: .7 }) }
    if (!this.flood) { const mk = shader('flood', `uniform sampler2D wav; uniform float pTime; uniform float gone; void main() { float y = vUV.y * 24., n = texture2D(wav, vec2(vUV.y * 1.1 - pTime * .11, pTime * .07)).x + .5 * texture2D(wav, vec2(vUV.y * 3.7 + pTime * .2, .3)).x, e = 37.6 + (n - .75) * 3.4 + sin(y * .9 + pTime * 3.) * .35, x = vUV.x * 40., d = e - x; if (d < 0.) discard; float s = texture2D(wav, vec2(x * .06 - pTime * .16, y * .05)).x; vec3 c = mix(vec3(.012, .008, .02), vec3(.10, .07, .17), smoothstep(.5, .8, s)) + vec3(.5, .38, .8) * smoothstep(.22, 0., d) * .6; float a = smoothstep(0., .06, d) * (1. - gone); gl_FragColor = vec4(c, a * .97); }`, { blend: 'mix', uniforms: ['gone'], samplers: ['wav'] }), m = mk(), s = this.flood = CreatePlane('flood', { width: 40, height: 24, sideOrientation: Mesh.DOUBLESIDE }, this.scene); m.setTexture('wav', noise()); s.material = m; s.parent = SIDE.page; s.isPickable = false; s.alwaysSelectAsActiveMesh = true; s.alphaIndex = 8; this.all.push(s) }
    this.flood.setEnabled(true); this.flood.material.setFloat('gone', clamp((f.end ?? 0) / 1.2, 0, 1)); if (f.end != null) { if ((f.end += dt) >= 1.2) this.flood.setEnabled(false); return }
    f.x = Math.max(f.x + INK * dt, H.x - 8.5); this.flood.position.set(f.x - 17.6, 8, 1.3); G.quake = Math.max(G.quake, clamp(.3 - (H.x - f.x) * .02, 0, .3) * G.save.shake)
    G.each(H => { if (H.x >= f.x + .2) return; H.inv = 0; H.hurt(16, null, 'the ink'); H.kx = 12; H.vz = -8; H.inv = 1.2; f.x -= 6.5; G.fx.sparksAt(H.x, 1, H.z, 16, [.05, .04, .08], 7, .14, { shard: true }) }); if (H.x > f.x1) { f.end = 0; G.sound.play('power'); gain(G, 12); G.each(H => H.heal(10)); G.hud.toast('You outran it', '12 glass, and a little light.') }
  }
  // lights, flames and glass
  draw (F, near) {
    const G = this.G, e = G.eye, t = G.t, on = q => Math.abs(q.x - e.x) < 18, lamp = (x, y, z, k, c, seed) => near.push({ l: { f: [x, y, z], k, seed, c }, d: Math.hypot(x - e.x, z - e.z) + 2 })
    for (const l of this.posts) if (Math.abs(l.f[0] - e.x) < 18) { F.one(F.halos, ...l.f, 1.1, l.c, .5); F.one(F.orbs, ...l.f, .1, [1, .8, .5], 1); near.push({ l, d: Math.hypot(l.f[0] - e.x, l.f[2] - e.z) + 1 }) }
    for (const c of this.candles) if (on(c)) { const w = c === this.lit ? 1 : .55; F.one(F.flames, c.x, 1.15, c.z, .3 * w + .1, [1, .5, .16], w, { f: (t * 26 + c.x) % 36 }); F.one(F.halos, c.x, 1.1, c.z, 1.3 * w, GOLD, .5 * w); lamp(c.x, 1.2, c.z, w * .6, GOLD, c.x) }
    for (const h of this.lights) if (on(h)) { const w = h.off > 0 ? .1 : 1, held = G.team.some(H => H.rope === h), u = held ? 1 - h.t / 6 : 1; h.m?.position.set(h.x + (held ? Math.sin(t * 9) * .05 : 0), h.h + 1.15, -.2); F.one(F.halos, h.x, 1, h.z, 1.7 * w * (.5 + .5 * u), u < .35 ? RED : GOLD, .8 * w); F.one(F.orbs, h.x, 1, h.z, .16 * w, GOLD, 1); lamp(h.x, 1, h.z, w * u, GOLD, h.x) }
    for (const g of this.panes) if (on(g)) { const a = t * 2 + g.x; F.one(F.sparks, g.x, 1 + .1 * Math.sin(a), g.z, .2, [.5, .9, .9], 1, { f: 1, turn: .3 * Math.sin(a), tall: 1.5 }); F.one(F.halos, g.x, 1, g.z, .6, [.5, .95, .9], .4) }
    if (this.lock >= 0) { const H = this.halls[this.lock]; for (const x of [H.x0, H.x1]) if (Math.abs(x - e.x) < 18) F.one(F.halos, x, 1, H.c[2] - 1, .5, RED, .5, { vy: 1, long: 14, f: 1 }) }
  }
  // one chandelier for all the lights of the hook. shape: what main.js loaded
  furnish (G) { const X = G.shapes.lustre; for (const h of X ? this.lights : []) { h.m = G.prop('lustre', { x: h.x, y: 0, z: h.z - 1.2 }, 1.5, h.x) } const S = new Stones(.4); for (const h of this.lights) { lay(S, cyl(.03, .03, 12, 5, false), at(h.x, h.h + 7.9, .6)); lay(S, torus(.24, .04, 16, 5), at(h.x, h.h, .8)) } this.upright(S, 'chains', this.iron, false) }
  // where the eye looks: ahead of you, and never past the end of the place where you fight
  gaze (H, far, wide) {
    const hh = Math.tan(.37) * far, hw = hh * wide; let x = H.x + clamp(H.vx * .35, -2, 2); if (this.lock >= 0) { const K = this.halls[this.lock]; x = K.r + 1.5 > hw ? clamp(x, K.x0 - 1.5 + hw, K.x1 + 1.5 - hw) : K.c[0] } const h = -H.z - FEET; return { x: this.wide > hw * 2 ? clamp(x, hw, this.wide - hw) : this.wide / 2, z: -Math.max(this.hook ? h + .8 : h + 1.3, 5.9) }
  }
}
