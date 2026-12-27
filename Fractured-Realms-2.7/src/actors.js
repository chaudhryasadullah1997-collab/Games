// The hero and everyone who wants the light out.
import { TransformNode } from '@babylonjs/core/Meshes/transformNode.js'
import { Color3 } from '@babylonjs/core/Maths/math.color.js'
import { Rig, blow, carry, fromGroup, ownOf, hipOf } from './rig.js'
import { Trail } from './fx.js'
import { TAU, clamp, ease, turn, dist, rand, pick, smooth, lerp } from './math.js'

const INK = new Color3(.012, .012, .022), HANDLE = { blade: -.01, spear: 0, anchor: 0 }
export const dirTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z)

// ---- the moves of each body, made once ----
export function movesOf (kind, stock, film) {
  const own = ownOf(stock.nodes, film), g = stock.clips, S = (n, h, d, o) => blow(film, own, n, h, d, o)
  if (g?.idle) {
    const w = { hero: 'blade', knight: 'blade', halberd: 'spear' }[kind], P = w === 'spear' ? { point: 1, two: -.24 } : {}, C = { idle: carry(fromGroup(g.idle, true), own, w, true), walk: carry(fromGroup(g.walk, true), own, w), run: carry(fromGroup(g.run, true), own, w), hit: fromGroup(g.hit), death: fromGroup(g.death), dash: fromGroup(g.dash), cheer: fromGroup(g.cheer), cast: fromGroup(g.cast) }; own.hip = hipOf(C.idle)
    if (kind === 'hero') Object.assign(C, { atk0: S('Sword_Regular_A', .1, .34), atk1: S('Sword_Regular_B', .1, .36), atk2: S('Sword_Regular_C', .2, .6), rush: S('Sword_Dash', .08, .38), spin: S('Sword_Light_C', .14, .5, { turn: 1 }), throw: S('OverhandThrow', .16, .4), big: S('Sword_GroundPound', .45, .9) })
    if (kind === 'knight') Object.assign(C, { a: S('Sword_Regular_A', .3, .6), b: S('Sword_Regular_B', .3, .6), c: S('Sword_Heavy_D', .4, .9) })
    if (kind === 'halberd') Object.assign(C, { a: S('Sword_Dash', .4, .8, P), b: S('Sword_Heavy_C', .4, .9, { two: -.24 }), c: S('Sword_Heavy_D', .4, .9, { two: -.24 }) })
    return { own, clips: C }
  }
  if (kind === 'snuffer') { const two = { two: -.16 }, C = { idle: carry(S('Zombie_Idle_Loop', 0, 0, { claws: 1 }), own, 'anchor', true), walk: carry(S('Zombie_Walk_Fwd_Loop', 0, 0, { claws: 1 }), own, 'anchor'), hit: S('Hit_Chest', .1, .3), sweep0: S('Sword_Heavy_A', .5, 1.1, two), sweep1: S('Sword_Heavy_B', .5, 1.1, two), smash: S('Sword_Heavy_D', .5, 1.1, two), spin: S('Sword_Heavy_C', .5, 1.1, { ...two, turn: 1 }), leap: S('Sword_GroundPound', .5, 1.1, two), breath: S('Zombie_Bite', .6, 3) }; C.run = C.walk; return { own, clips: C } }
  const c = { claws: 1 }; return { own, clips: { idle: S('Zombie_Idle_Loop', 0, 0, c), walk: S('Zombie_Walk_Fwd_Loop', 0, 0, c), run: S('Zombie_Run_Fwd_Loop', 0, 0, c), hit: S('Hit_Chest', .1, .3, c), a: S('Zombie_Scratch', .35, .7, c), b: S('Zombie_Scratch', .35, .7, { ...c, mirror: 1 }), c: S('Zombie_Bite', .4, .8, c) } }
}

// something with a body that stands somewhere
class Body {
  constructor (G, kind, size) {
    this.G = G; this.kind = kind; this.size = size; this.x = this.y = this.z = 0; this.vx = this.vz = 0; this.kx = this.kz = 0; this.lift = 0; this.vy = 0; this.face = 0; this.yaw = 0; this.look = { flash: [1, 1, 1, 0], gone: 0, glow: 0 }
    const s = G.stock[kind], I = s.box.instantiateModelsToScene(n => n, false, { doNotInstantiate: true }); this.root = new TransformNode(kind, G.scene); this.nodes = {}; this.meshes = []
    for (const r of I.rootNodes) { r.parent = this.root; for (const n of [r, ...r.getDescendants(false)]) { this.nodes[n.name] = n; if (n.getTotalVertices?.() > 0) this.meshes.push(n) } }
    this.groups = I.animationGroups; for (const a of this.groups) a.dispose(); this.root.scaling.setAll(size)
    for (const m of this.meshes) this.dress(m, s.mat)
    if (s.moves) { this.rig = new Rig(this.nodes, s.moves.own, s.moves.clips, {}) }
    G.casters.push(...this.meshes); G.mirrored.push(...this.meshes); this.show(false)
  }
  dress (m, mat) { m.material = mat; m.look = this.look; m.receiveShadows = true; m.isPickable = false; m.alwaysSelectAsActiveMesh = false; if (this.G.ink && this.kind !== 'jelly') { m.renderOutline = true; m.outlineColor = INK; m.outlineWidth = .0055 / Math.sqrt(this.size / 2) } }
  arm (name, scale = 1) { const s = this.G.stock[name], n = s.box.instantiateModelsToScene(x => x, false, { doNotInstantiate: true }), o = new TransformNode('held', this.G.scene); o.parent = this.nodes.weapon; o.position.x = -HANDLE[name] * scale; o.scaling.setAll(scale); this.held = o; for (const r of n.rootNodes) { r.parent = o; for (const m of [r, ...r.getDescendants(false)]) if (m.getTotalVertices?.() > 0) { this.dress(m, s.mat); m.outlineWidth *= .7; this.meshes.push(m); this.G.casters.push(m); this.G.mirrored.push(m) } } }
  show (on) { this.on = on; this.root.setEnabled(on) }
  at (p) { this.x = p.x; this.y = p.y ?? this.y; this.z = p.z; return this }
  blink (r, g, b, a) { const f = this.look.flash; f[0] = r; f[1] = g; f[2] = b; f[3] = a }
  place (dt) { this.yaw += turn(this.yaw, this.face) * ease(dt, this.quick ?? 14); this.root.position.set(this.x, this.y + this.lift, this.z); this.root.rotation.y = this.yaw; const ink = this.G.inked && !(this.look.gone > 0); if (ink !== this.ink) { this.ink = ink; for (const m of this.meshes) if (m.outlineColor === INK) m.renderOutline = ink } const f = this.look.flash; if (f[3] > 0) f[3] = Math.max(0, f[3] - dt * 7) }
}

export class Hero extends Body {
  constructor (G) {
    super(G, 'hero', 2); this.arm('blade', 1.12); this.trail = new Trail(G.fx, [1, .6, .24], .12, .84); this.quick = 24; this.reset()
  }
  reset () { this.up = { dmg: 1, speed: 1, area: 1, cd: 1, leech: 0, crit: .08, dash: 2, hp: 0, fire: 0, frost: 0, storm: 0, burst: 0 }; this.mhp = 120; this.hp = 120; this.flasks = 2; this.big = 0; this.fresh() }
  fresh () { this.atk = null; this.dashT = 0; this.dashes = this.up.dash; this.dashCd = 0; this.inv = 0; this.scd = 0; this.ecd = 0; this.bufHit = this.bufDash = 0; this.combo = 0; this.comboT = 0; this.dead = false; this.fightT = 0; this.stepT = 0; this.hits = 0; this.edge = 0; this.look.gone = 0; this.drink = 0; this.vx = this.vz = this.kx = this.kz = 0; this.rig.acts = [] }
  // who the next blow is for. Near you it is whoever is nearest, wherever you run; further away, whoever you push towards
  aim (I, far = 4.6) {
    const G = this.G; let want = this.face, free = true, mouse = false; if (I.ax || I.ay) { want = Math.atan2(I.ax, I.ay); free = false } else if (G.input.mode === 'keys' && !G.input.k.hitKey) { want = dirTo(this, G.pointer); mouse = true; free = false } else if (I.x || I.y) want = Math.atan2(I.x, I.y)
    let best = null, bs = 9; for (const e of G.foes) { if (!e.live()) continue; const d = dist(e, this) - e.r; if (d > far) continue; const a = Math.abs(turn(want, dirTo(this, e))); if (!free && a > (mouse ? .75 : .6)) continue; const s = d / far + (free ? (d < 1.9 ? a * .12 : a * .75) : a); if (free && d > 2.4 && a > 1.25) continue; if (s < bs) { bs = s; best = e } }
    return { dir: best ? dirTo(this, best) : want, foe: best }
  }
  tick (dt, I) {
    const G = this.G, R = G.realm, U = this.up; for (const k of ['inv', 'scd', 'ecd', 'bufHit', 'bufDash', 'comboT', 'fightT', 'drink']) this[k] = Math.max(0, this[k] - dt)
    if (this.dead) { this.rig.update(dt, 0, 0); this.place(dt); this.trail.tick(dt, this.nodes.weapon, { x: this.x, y: this.y + 1.2, z: this.z }); return }
    if (this.dashes < U.dash && (this.dashCd += dt) > .75) { this.dashCd = 0; this.dashes++ }
    if (I.press.hit || (I.down('hit') && this.bufHit <= 0 && !this.atk)) this.bufHit = .22; if (I.press.dash) this.bufDash = .16
    const going = Math.hypot(I.x, I.y), run = 5.1 * U.speed * (G.fight ? 1 : 1.25), A = this.atk
    // you always run where you push, also in the middle of a blow
    const slow = A ? (A.big ? (A.t < A.h + .1 ? .5 : .8) : .78) : this.drink > 0 ? .55 : 1, k = ease(dt, going ? 16 : 18); this.vx += (I.x * run * slow - this.vx) * k; this.vz += (I.y * run * slow - this.vz) * k
    if (this.bufDash > 0 && this.dashes > 0 && this.dashT <= .02) this.dash(going > .1 ? Math.atan2(I.x, I.y) : this.face)
    if (this.dashT > 0) { this.dashT -= dt; const s = 17 * (.45 + Math.max(0, this.dashT) / .19) * dt; this.x += Math.sin(this.dashD) * s; this.z += Math.cos(this.dashD) * s; this.ghostT = (this.ghostT ?? 0) - dt; if (this.ghostT <= 0) { this.ghostT = .03; G.fx.puff(this.x, this.y + .7, this.z, 1, [.95, .55, .25], .5, .4, .22) } if (U.fireTrail) G.burn(this) } else { this.x += (this.vx + this.kx) * dt; this.z += (this.vz + this.kz) * dt }
    const f = Math.exp(-8 * dt); this.kx *= f; this.kz *= f
    if (A) {
      if (A.foe && A.foe.live() && A.t < A.h) { A.dir += turn(A.dir, dirTo(this, A.foe)) * ease(dt, 18); const gap = dist(A.foe, this) - A.foe.r - A.reach * .55, against = going > .2 && Math.abs(turn(Math.atan2(I.x, I.y), A.dir)) > 1.2; if (gap > 0 && !against) { const s = Math.min(gap, gap * dt / Math.max(A.h - A.t, dt), 13 * dt); this.x += Math.sin(A.dir) * s; this.z += Math.cos(A.dir) * s } }
      this.face = A.dir; A.t += dt * A.rate; if (!A.done && A.t >= A.h) { A.done = true; A.hit() } if (!A.trail && A.t > A.h - .07) { A.trail = true; this.trail.on = A.ribbon ?? .2 } if (A.t >= A.d) { this.atk = null; this.comboT = .55 }
    }
    const P = R.fit(this, .32); this.x = P.x; this.z = P.z; this.y += (P.y - this.y) * ease(dt, 20)
    const open = !this.atk || (this.atk.done && this.atk.t > this.atk.d * .62)
    if (this.bufHit > 0 && open && this.dashT <= .03) this.strike(I)
    if (I.press.special && this.scd <= 0 && open) this.spin(I)
    if (I.press.spell && this.ecd <= 0 && this.dashT <= 0) this.cast(I)
    if (I.press.big && this.big >= 100) this.daybreak()
    if (I.press.flask && this.flasks > 0 && this.hp < this.mhp && this.drink <= 0) { this.flasks--; this.drink = .5; this.heal(this.mhp * .42); G.sound.play('mend'); G.fx.ring(this, 2, [.6, 1, .7]); G.fx.sparksAt(this.x, this.y + 1, this.z, 14, [.6, 1, .7], 3, .1, { up: 1.2, grav: -2 }) }
    // where it looks: at whoever it fights for a moment longer, else where it runs
    const sp = this.dashT > 0 ? 7 : Math.hypot(this.vx, this.vz); if (!this.atk) { const near = this.fightT > 0 && this.mark?.live() && dist(this.mark, this) < 5.5; if (this.dashT > 0) this.face = this.dashD; else if (near) this.face = dirTo(this, this.mark); else if (sp > .6) this.face += turn(this.face, Math.atan2(this.vx, this.vz)) * ease(dt, 18) }
    this.rig.update(dt * (this.dashT > 0 ? .4 : 1), sp, turn(this.yaw, Math.atan2(this.vx, this.vz)) * (sp > .3 ? 1 : 0)); this.place(dt); this.trail.tick(dt, this.nodes.weapon, { x: this.x, y: this.y + 1.2, z: this.z })
    if (sp > 1 && this.dashT <= 0 && (this.stepT += dt * sp) > 1.45) { this.stepT = 0; G.sound.play('step', { v: .35 }); if (R.wet(this.x, this.z)) { R.ripple(this); G.fx.sparksAt(this.x, this.y + .1, this.z, 4, [.35, .65, .65], 2, .06) } }
  }
  dash (d) { const G = this.G; this.bufDash = 0; this.dashes--; this.dashT = .19; this.dashD = d; this.inv = Math.max(this.inv, .27); this.dashAt = G.t; this.perfect = false; this.atk = null; this.rig.act('dash', { whole: true, speed: 1.3 }); G.sound.play('dash', { v: .7 }); G.fx.puff(this.x, this.y + .2, this.z, 4, [.35, .5, .52], .5, 2, .35); G.realm.ripple(this, 1.3); this.after = G.t + .42 }
  begin (name, o) { this.atk = { t: 0, rate: 1, done: false, ...o }; this.fightT = 1.1; if (o.foe) this.mark = o.foe; this.rig.act(name, { whole: o.whole }) }
  power () { let k = this.up.dmg; if (this.G.inLight(this)) k *= 1.2; if (this.edge > 0) { this.edge--; k *= 2 } return k }
  strike (I) {
    const G = this.G, U = this.up, q = this.aim(I); this.bufHit = 0; const rush = G.t < (this.after ?? 0); this.after = 0
    if (rush) { this.begin('rush', { h: .08, d: .36, dir: q.dir, foe: q.foe, reach: 2.9, big: true, ribbon: .22, hit: () => { const w = this.power(); this.kx += Math.sin(this.face) * 5; this.kz += Math.cos(this.face) * 5; G.sound.play('swing', { rate: .85 }); G.fx.slash(this, this.face, { r: 3.1 * U.area, wide: 1.6, t: .22 }); G.arc(this, this.face, 3.1 * U.area, .8, 38 * w, { kn: 7, po: 2.4, heavy: true }) } }); this.combo = 0; return }
    const i = this.comboT > 0 || this.atk ? this.combo : 0; this.combo = (i + 1) % 3; const [h, d, r, a, dm, kn, po] = [[.10, .33, 2.25, 1.25, 24, 2.6, 1.2], [.10, .35, 2.25, 1.25, 24, 2.6, 1.2], [.19, .56, 2.75, 1.55, 50, 7.5, 2.9]][i], big = i === 2
    this.begin('atk' + i, { h, d, dir: q.dir, foe: q.foe, reach: r, big, hit: () => { const w = this.power(); G.sound.play(big ? 'heavy' : 'swing', { v: .8 }); G.fx.slash(this, this.face, { r: (r + .25) * U.area, wide: a * 2.1, flip: i !== 1, t: big ? .32 : .22, tilt: big ? 0 : (i ? -.18 : .18), y: big ? .9 : 1.05 }); G.arc(this, this.face, r * U.area, a, dm * w, { kn, po, heavy: big }); if (big) { G.shake(.12); G.realm.ripple({ x: this.x + Math.sin(this.face) * 1.6, z: this.z + Math.cos(this.face) * 1.6 }, 1.4) } } })
  }
  spin (I) { const G = this.G, q = this.aim(I); this.scd = 3.2 * this.up.cd; this.scdM = this.scd; this.begin('spin', { h: .15, d: .46, dir: q.dir, foe: q.foe, reach: 2.6, big: true, whole: true, ribbon: .34, hit: () => { const r = 3.2 * this.up.area, w = this.power(); G.sound.play('heavy', { rate: 1.1 }); G.fx.slash(this, this.face, { r, wide: 6.1, t: .36, inn: .4 }); G.fx.ring(this, r + .2, [1, .7, .35], .35); G.arc(this, 0, r, 9, 44 * w, { kn: 9, po: 3.2, heavy: true, up: 4.5 }); G.shake(.2); G.realm.wave(this, [1, .6, .3], .8); this.inv = Math.max(this.inv, .15) } }) }
  cast (I) { // a lantern's fire, thrown. It lights every lamp it bursts near
    const G = this.G, q = this.aim(I, 13); this.ecd = 4.6 * this.up.cd; this.ecdM = this.ecd; this.begin('throw', { h: .16, d: .36, dir: q.dir, foe: q.foe, reach: 30, ribbon: 0, hit: () => { G.sound.play('fire'); const d = this.atk?.dir ?? this.face; G.shot({ x: this.x + Math.sin(d) * .8, y: this.y + 1.2, z: this.z + Math.cos(d) * .8, d, v: 15, r: .3, life: .95, mine: true, c: [1, .5, .16], fire: true, end: p => G.blast(p, 2.7 * this.up.area, 52 * this.up.dmg, { kn: 6, po: 3, burn: 3, c: [1, .46, .14] }) }) } })
  }
  daybreak () { const G = this.G; this.big = 0; this.inv = 1.1; this.begin('big', { h: .45, d: .85, dir: this.face, foe: null, reach: 0, big: true, whole: true, hit: () => { this.heal(25); G.sound.play('bell'); G.sound.play('boom'); G.shake(.7); G.flashScreen(.5); for (const l of G.hall().lamps) if (l.lock <= 0) G.light(l, true, false); G.fx.flash(this.x, this.y + 2.5, this.z, [1, .8, .5], 26, 6, .9); for (let i = 0; i < 3; i++) G.fx.wait(i * .22, () => { G.fx.ring(this, 9.5, [1, .82, .48], .55); G.sound.play('slam', { rate: 1.3 }); G.clearShots(this, 10); G.arc(this, 0, 9.5, 9, 55 * this.up.dmg, { kn: 6, po: 4, heavy: true }) }); G.realm.wave(this, [1, .75, .4], 2.4) } }) }
  heal (n) { const w = this.hp; this.hp = Math.min(this.mhp, this.hp + n); if (this.hp - w >= 2) this.G.hud.number(this, '+' + Math.round(this.hp - w), 'mend') }
  hurt (dm, from, by) {
    const G = this.G; if (this.dead || G.state !== 'play') return false
    if (this.inv > 0) { if (G.t - (this.dashAt ?? -9) < .26 && !this.perfect) { this.perfect = true; this.edge = 1; this.dashes = this.up.dash; this.big = Math.min(100, this.big + 8); G.slowmo(.3, .42); G.hud.number(this, 'Perfect dodge', 'perfect'); G.sound.play('parry', { v: .8 }); G.fx.ring(this, 2.6, [.6, .95, 1], .4); G.fx.glint(this.x, this.y + 1.3, this.z, 1.4, [.6, .95, 1]) } return false }
    dm = Math.round(dm * G.mode.hurt); this.hp -= dm; this.inv = .55; this.by = by; const d = from ? dirTo(from, this) : this.face + Math.PI; this.kx += Math.sin(d) * 6; this.kz += Math.cos(d) * 6; this.blink(1, .25, .15, .9); if (!this.atk?.big) { this.atk = null; this.rig.act('hit', { speed: 1.2 }) } G.hud.number(this, dm, 'hurt'); G.hud.pain(); G.sound.play('hurt'); G.shake(.38); G.stop(.06); G.input.rumble(.7, .5, 160); G.fx.sparksAt(this.x, this.y + 1.1, this.z, 10, [1, .3, .15], 5, .09)
    if (this.hp <= 0) { this.hp = 0; this.dead = true; this.atk = null; this.rig.act('death', { whole: true, hold: true }); G.fell() } return true
  }
}

// ---- monsters. hp, speed, how thick, how much it takes to break its stance ----
export const KINDS = {
  knight: { n: 'Rusted Knight', size: 2.1, hp: 135, sp: 2.7, r: .42, po: 7, iron: 1, c: [.9, .45, .2], arm: 'blade', dm: 13 },
  halberd: { n: 'Halberdier', size: 2.25, hp: 190, sp: 2.4, r: .45, po: 9, iron: 1, c: [.9, .5, .25], arm: 'spear', dm: 17 },
  wickless: { n: 'Wickless', size: 2.35, hp: 115, sp: 3.1, r: .4, po: 6, c: [.6, .8, .85], dm: 13 },
  lampeater: { n: 'Lamp-eater', size: 1.55, hp: 82, sp: 3.9, r: .5, po: 5, c: [.95, .5, .15], dm: 12, stiff: 1 },
  jelly: { n: 'Drowned Light', size: 1.7, hp: 50, sp: 1.8, r: .42, po: 3, c: [.35, 1, .92], dm: 9, stiff: 1, fly: .9 },
  snuffer: { n: 'The Snuffer', size: 4.3, hp: 8200, sp: 2.3, r: 1.0, po: 64, c: [.5, .85, .88], arm: 'anchor', dm: 18, boss: 1 }
}
export class Foe extends Body {
  constructor (G, kind) { const K = KINDS[kind]; super(G, kind, K.size); this.K = K; this.r = K.r; this.warns = []; if (K.arm) { this.arm(K.arm, K.arm === 'anchor' ? 1 : 1.08); this.trail = new Trail(G.fx, K.boss ? [.5, .95, 1] : [1, .4, .22], .12, K.arm === 'spear' ? .9 : .78) } this.quick = 9; this.gait = [0, 0, 0, kind === 'jelly' ? 1 : 0]; this.look.gait = this.gait }
  live () { return this.on && !this.dead && this.state !== 'born' }
  born (p, tough = 1) { this.at(p); this.dead = false; this.show(true); this.mhp = this.hp = this.K.hp * tough * this.G.mode.hp; this.po = 0; this.state = 'born'; this.st = this.K.boss ? .1 : .75; this.cd = rand(.5, 1.5); this.vx = this.vz = this.kx = this.kz = 0; this.vy = 0; this.lift = this.K.fly ?? 0; this.look.gone = .95; this.look.flash[3] = 0; this.look.glow = 0; this.warns = []; this.token = false; this.burnT = 0; this.cold = 0; this.stunT = 0; this.side = pick([-1, 1]); this.sideT = 0; this.T = rand(0, 9); this.hand = 0; this.face = this.yaw = dirTo(this, this.G.hero); this.elite = false; if (this.rig) this.rig.acts = []; const c = this.K.c; if (!this.K.boss) { this.G.fx.ring(this, 1.5, c, .6); this.G.fx.puff(this.x, this.y + .3, this.z, 5, [.10, .22, .23], .9, 1.2, .6); this.G.realm.ripple(this, 1.5) } return this }
  drop () { for (const w of this.warns) w.done(); this.warns = []; this.token = false }
  // it draws back for t seconds while the floor warns, then strikes. name: which of its movements
  wind (name, t, f, { rest = .7, warn = null } = {}) { t *= this.G.mode.wait; this.state = 'wind'; this.st = this.wt = t; this.fn = f; this.after = rest; this.glinted = false; if (warn) this.warns.push(warn); if (this.rig && name) { const c = this.rig.clips[name]; this.rig.act(name, { speed: c.strike / t, whole: true }) } }
  tick (dt) {
    const G = this.G, H = G.hero, K = this.K; this.T += dt
    if (this.dead) { this.look.gone = Math.min(1, this.look.gone + dt * 1.5); this.x += this.kx * dt; this.z += this.kz * dt; this.kx *= Math.exp(-5 * dt); this.kz *= Math.exp(-5 * dt); this.rig?.update(dt * .5, 0, 0); this.root.rotation.x = -Math.min(1.2, this.look.gone * 1.9) * (K.fly ? 0 : 1); this.place(dt); this.trail?.tick(dt, this.nodes.weapon, { x: this.x, y: this.y + 1.3, z: this.z }); if (this.look.gone >= 1) this.show(false); return }
    this.root.rotation.x = 0
    if (this.state === 'born') { this.st -= dt; this.look.gone = Math.max(0, this.st / .75); if (this.st <= 0) { this.state = 'go'; this.look.gone = 0 } }
    if (this.burnT > 0) { this.burnT -= dt; this.burnN = (this.burnN ?? 0) + dt; if (this.burnN > .5) { this.burnN = 0; G.hit(this, 5 * H.up.dmg, { dot: true }); if (this.dead) return } }
    if (this.cold > 0) this.cold -= dt; const slow = this.cold > 0 ? .62 : 1
    if (this.stunT > 0) { this.stunT -= dt; if (this.stunT <= 0) { this.state = 'go'; this.cd = Math.max(this.cd, .4); this.ring?.done(); this.ring = null } } else if (this.state === 'go' && G.state === 'play') { this.cd -= dt * slow; H.dead ? this.idle() : this.think(dt, dist(this, H), slow) } else if (this.state === 'wind') {
      this.st -= dt * slow; const u = 1 - this.st / this.wt; for (const w of this.warns) w.set(u); this.vx = this.vz = 0; if (!this.glinted && this.st < .24) { this.glinted = true; G.fx.glint(this.x + Math.sin(this.face) * .4, this.y + this.size * .72 + this.lift, this.z + Math.cos(this.face) * .4, K.boss ? 1.5 : .8, [1, .75, .6]); if (this.trail) this.trail.on = .42 }
      if (this.st <= 0) { for (const w of this.warns) w.done(); this.warns = []; this.state = 'rest'; this.st = this.after; this.fn() }
    } else if (this.state === 'rest') { this.st -= dt; this.vx *= Math.exp(-6 * dt); this.vz *= Math.exp(-6 * dt); if (this.st <= 0) { this.state = 'go'; this.token = false } } else if (this.state === 'dash') { this.st -= dt; this.dashing?.(dt); if (this.st <= 0) { this.state = 'rest'; this.st = this.after; this.vx = this.vz = 0 } }
    if (this.hop) { const h = this.hop; h.t += dt / h.m; const u = Math.min(1, h.t); this.x = lerp(h.a.x, h.b.x, u); this.z = lerp(h.a.z, h.b.z, u); this.lift = Math.sin(u * Math.PI) * h.h; if (u >= 1) { this.hop = null; this.lift = 0; h.f() } } else {
      if (!K.fly && (this.lift > 0 || this.vy > 0)) { this.vy -= 22 * dt; this.lift += this.vy * dt; if (this.lift <= 0) { this.lift = 0; this.vy = 0; G.realm.ripple(this, 1.4); G.fx.puff(this.x, this.y + .1, this.z, 3, [.2, .3, .3], .5, 1.4, .4) } } if (K.fly) this.lift = K.fly + .15 * Math.sin(this.T * 2.2)
      this.x += (this.vx + this.kx) * dt; this.z += (this.vz + this.kz) * dt
    }
    const q = Math.exp(-(K.boss ? 10 : 7) * dt); this.kx *= q; this.kz *= q; for (const e of G.foes) if (e !== this && e.live() && !this.hop) { const dx = this.x - e.x, dz = this.z - e.z, d = Math.hypot(dx, dz), m = this.r + e.r + .12; if (d < m && d > .001 && !K.boss) { const k = (m - d) * .5 / d; this.x += dx * k; this.z += dz * k } }
    const P = G.realm.fit(this, this.r, G.realm.lock < 0 ? -1 : G.realm.lock); if (!this.hop) { this.x = P.x; this.z = P.z } this.y += (P.y - this.y) * ease(dt, 14)
    if (K.boss && !this.hop) { const dx = H.x - this.x, dz = H.z - this.z, d = Math.hypot(dx, dz), m = this.r + .35; if (d < m && d > .01 && H.dashT <= 0) { H.x = this.x + dx / d * m; H.z = this.z + dz / d * m } }
    const sp = Math.hypot(this.vx, this.vz); if (this.rig) this.rig.update(dt * slow, this.state === 'go' ? sp : 0, turn(this.yaw, Math.atan2(this.vx, this.vz)) * (sp > .2 ? 1 : 0), this.size); else { this.gait[0] += dt * (4 + sp * 3.4); this.gait[1] += (clamp(sp / 2, 0, 1) - this.gait[1]) * ease(dt, 9); const w = this.state === 'wind' ? -1 : this.state === 'dash' ? 1.2 : 0; this.gait[2] += (w - this.gait[2]) * ease(dt, 12) }
    this.place(dt); this.trail?.tick(dt, this.nodes.weapon, { x: this.x, y: this.y + this.size * .6, z: this.z })
  }
  idle () { this.vx = this.vz = 0 }
  go (dt, a, sp, slow) { const k = ease(dt, 8); this.vx += (Math.sin(a) * sp * slow - this.vx) * k; this.vz += (Math.cos(a) * sp * slow - this.vz) * k }
  // near you it goes round you, and waits for its turn
  think (dt, d, slow) {
    const G = this.G, H = G.hero, a = dirTo(this, H), K = this.K; this.face = a; if ((this.sideT -= dt) < 0) { this.sideT = rand(1.2, 3); this.side = pick([-1, 1, 1, 0]) * this.side || 1 }
    if (this.kind === 'jelly') { const want = 6.2; this.go(dt, a + (d < want - 1 ? Math.PI : d < want + 1.4 ? this.side * 1.5 : 0), K.sp, slow); if (this.cd <= 0 && d < 11 && G.turnFor(this, true)) this.shoot(); return }
    if (this.kind === 'lampeater') { if (this.eat(dt, slow)) return; if (this.cd <= 0 && d < 5.4 && d > 1.4 && G.turnFor(this)) { this.pounce(); return } }
    const reach = { knight: 2.3, halberd: 3.6, wickless: 2.3, lampeater: 4 }[this.kind], hold = reach + 1.1; if (this.cd <= 0 && d < reach + .5 && G.turnFor(this)) { this[this.kind](d); return }
    const eager = this.cd < .5 && G.free(this); if (d > (eager ? reach : hold) + .3) this.go(dt, a, K.sp * (d > 6 ? 1.35 : 1), slow); else if (d < reach - .5 && !eager) this.go(dt, a + Math.PI, K.sp * .6, slow); else this.go(dt, a + this.side * 1.57, K.sp * .5, slow)
  }
  // a straight blow: long and narrow
  stab (name, t, len, w, dm, o = {}) { const G = this.G, a = this.face = dirTo(this, G.hero); this.wind(name, t, () => { this.kx += Math.sin(a) * (o.step ?? 4); this.kz += Math.cos(a) * (o.step ?? 4); G.sound.play('swing', { p: this, rate: .8 }); if (this.kind === 'halberd') G.fx.slash({ x: this.x + Math.sin(a) * len * .4, y: this.y, z: this.z + Math.cos(a) * len * .4 }, a, { r: len * .6, wide: .5, col: this.K.c, t: .16, inn: 0 }); else G.fx.slash(this, a, { r: len, wide: 1.8, col: this.K.c, flip: this.hand % 2, t: .2 }); if (G.onStrip(this, a, len, w)) G.hero.hurt(dm, this, this.K.n); o.then?.() }, { rest: o.rest ?? .7, warn: G.fx.warn('strip', this, { r: len, dir: a, wide: w }) }) }
  fan (name, t, len, w, dm, o = {}) { const G = this.G, a = this.face = dirTo(this, G.hero); this.wind(name, t, () => { G.sound.play('swing', { p: this, rate: .7 }); G.fx.slash(this, a, { r: len, wide: w * 2.1, col: this.K.c, flip: this.hand % 2, t: .26, y: this.size * .42 }); if (G.onFan(this, a, len, w)) G.hero.hurt(dm, this, this.K.n); o.then?.() }, { rest: o.rest ?? .8, warn: G.fx.warn('fan', this, { r: len, dir: a, wide: w }) }) }
  knight () { this.cd = rand(.9, 1.9); this.hand++; const two = Math.random() < .45; this.stab('a', .62, 2.7, .75, this.K.dm, { rest: two ? .01 : .75, then: two ? () => { this.hand++; this.stab('b', .42, 2.7, .75, this.K.dm, { rest: .9 }) } : null }); this.G.sound.play('growl', { p: this, v: .4 }) }
  halberd (d) { this.cd = rand(1.2, 2.2); d < 2.4 ? this.fan('b', .85, 3.3, 1.5, this.K.dm, { rest: 1 }) : this.stab('a', .72, 4.4, .5, this.K.dm, { rest: 1, step: 5 }); this.G.sound.play('growl', { p: this, v: .4, rate: .8 }) }
  wickless () { this.cd = rand(1, 1.9); this.hand++; this.fan('a', .55, 2.6, .8, this.K.dm, { rest: .01, then: () => { this.hand++; this.fan('b', .38, 2.8, .8, this.K.dm, { rest: .9 }) } }); this.G.sound.play('growl', { p: this, v: .5, rate: 1.1 }) }
  lampeater () { this.pounce() }
  pounce () { const G = this.G, a = this.face = dirTo(this, G.hero), len = 5.6; this.cd = rand(2, 3.2); G.sound.play('growl', { p: this, v: .5, rate: 1.3 }); this.wind(null, .55, () => { this.state = 'dash'; this.st = .36; this.after = .9; this.vx = Math.sin(a) * len / .36; this.vz = Math.cos(a) * len / .36; let hit = false; G.sound.play('dash', { p: this, rate: .8 }); this.dashing = () => { if (!hit && dist(this, G.hero) < this.r + .62) { hit = G.hero.hurt(this.K.dm, this, this.K.n) || G.hero.inv > 0 } } }, { warn: G.fx.warn('strip', this, { r: len, dir: a, wide: .55 }) }) }
  // it is after the light: a burning lamp near it matters more than you
  eat (dt, slow) { const G = this.G; if (!this.prey || !this.prey.on || this.prey.lock > 0) { this.prey = null; if (this.cd > .2 && Math.random() < dt * .8) this.prey = G.hall().lamps.filter(l => l.on && l.lock <= 0 && dist(l.p, this) < 14).sort((a, b) => dist(a.p, this) - dist(b.p, this))[0]; if (!this.prey) return false } const l = this.prey, d = dist(l.p, this); this.face = dirTo(this, l.p); if (d > 1.3) { this.chew = 0; this.go(dt, this.face, this.K.sp, slow); return true } this.vx = this.vz = 0; if ((this.chew += dt) > 1.1) { G.light(l, false); this.prey = null; this.cd = .8; this.hp = Math.min(this.mhp, this.hp + 15) } return true }
  shoot () { const G = this.G, many = Math.random() < .4; this.cd = rand(2.2, 3.6); this.wind(null, .7, () => { G.sound.play('shot', { p: this, v: .6 }); const a = dirTo(this, G.hero), n = many ? 9 : 3; for (let i = 0; i < n; i++) G.shot({ x: this.x, y: this.y + 1.1, z: this.z, d: many ? a + i * TAU / 9 : a + (i - 1) * .24, v: many ? 4.4 : 6.6, r: .24, life: 3, dm: this.K.dm, c: [.3, 1, .9], by: this.K.n }) }, { rest: .5 }) ; this.look.glow = .4 }
}

// ---- the Snuffer. It is not after you. It is after the light ----
export class Snuffer extends Foe {
  constructor (G) { super(G, 'snuffer'); this.quick = 6 }
  born (p) { super.born(p); this.stage = 1; this.order = []; this.gape = 0; this.cd = 1.2; this.tired = 0; return this }
  think (dt, d, slow) {
    const G = this.G, H = G.hero, a = dirTo(this, H); this.face = a
    const want = this.hp < this.mhp * .33 ? 3 : this.hp < this.mhp * .66 ? 2 : 1; if (want > this.stage) { this.stage = want; this.rage(); return }
    if (d > 3.4) this.go(dt, a, this.K.sp * (1 + .18 * this.stage), slow); else this.go(dt, a + 1.57 * this.side, this.K.sp * .35, slow)
    if (this.cd > 0) return; if (!this.order.length) this.order = this.stage === 1 ? ['row', 'leap', 'row', 'drip'] : this.stage === 2 ? ['leap', 'row', 'inhale', 'row', 'tide', 'drip'] : ['tide', 'row', 'leap', 'row', 'inhale', 'drip', 'row']
    const m = this.order.shift(); if (m === 'row' && d > 5.2) { this.order.unshift('row'); this.leap(1); return } this[m]()
  }
  rage () { const G = this.G; this.drop(); G.sound.play('roar_drowned', { v: 1 }); G.shake(.8); G.fx.ring(this, 9, [.45, .95, .95], .7); G.realm.wave(this, [.4, .9, .9], 2.4); G.hud.toast(this.stage === 2 ? 'The water rises' : 'It will not leave without the light', ''); const h = G.hero, d = dist(this, h); if (d < 7) { const a = dirTo(this, h); h.kx += Math.sin(a) * 14; h.kz += Math.cos(a) * 14 } for (let i = 0; i < this.stage; i++) G.fx.wait(.5 + i * .3, () => { if (!this.dead) G.spawn(this.stage === 2 ? 'jelly' : pick(['lampeater', 'jelly'])) }); this.wind('breath', .9, () => {}, { rest: .3 }); this.cd = .8 }
  // blows in a row. After the last it stands open
  row () { const S = [[['sweep', .8, 4.8, 1.2], ['sweep', .5, 4.8, 1.2], ['smash', 1.05, 3.2, 2.7]], [['spin', .95, 4.6], ['smash', .6, 3.2, 2.5], ['sweep', 1.0, 5, 1.3]], [['smash', .8, 3, 2.4], ['sweep', .45, 4.8, 1.3], ['sweep', .45, 4.8, 1.3], ['spin', .9, 4.8]]]; const L = [...S[(this.n = (this.n ?? -1) + 1) % (this.stage + 0 > 2 ? 3 : 2)]]; if (this.stage > 1) L.unshift(['sweep', .7, 4.8, 1.2]); this.next(L) }
  next (L) {
    const G = this.G, H = G.hero, [what, t, len, w] = L.shift(), last = !L.length, a = this.face = dirTo(this, { x: H.x + H.vx * .16, z: H.z + H.vz * .16 }), step = clamp(dist(this, H) - len * .55, 0, 4.4); this.yaw += turn(this.yaw, a) * .6; this.kx = Math.sin(a) * step * 5; this.kz = Math.cos(a) * step * 5; this.hand++
    const p = G.realm.fit({ x: this.x + Math.sin(a) * step * .5, z: this.z + Math.cos(a) * step * .5 }, this.r), c = { x: p.x + Math.sin(a) * len * .8, y: p.y, z: p.z + Math.cos(a) * len * .8 }, dm = this.K.dm, col = [.55, .95, 1]
    const warn = what === 'sweep' ? G.fx.warn('fan', p, { r: len, dir: a, wide: w }) : what === 'smash' ? G.fx.warn('circle', c, { r: w }) : G.fx.warn('circle', p, { r: len }); G.sound.play('growl', { p: this, rate: .65, v: .8 })
    this.wind(what === 'sweep' ? 'sweep' + this.hand % 2 : what, t * (this.stage > 2 ? .9 : 1), () => {
      this.x = p.x; this.z = p.z; this.kx = this.kz = 0; G.shake(.25); const y = this.size * .24
      if (what === 'sweep') { G.sound.play('heavy', { p: this, rate: .7 }); G.fx.slash(p, a, { r: len + .3, wide: w * 2.2, col, flip: this.hand % 2 === 0, t: .34, y }); if (G.onFan(p, a, len, w)) H.hurt(dm, this, this.K.n) }
      if (what === 'smash') { G.sound.play('slam', { p: this }); G.shake(.55); G.realm.wave(c, col, 1.8); G.fx.ring(c, w + .8, col, .4); G.fx.sparksAt(c.x, c.y + .2, c.z, 20, [.3, .34, .34], 8, .14, { shard: true, life: .8 }); G.fx.puff(c.x, c.y + .3, c.z, 6, [.16, .28, .28], 1.2, 3, .55); if (dist(c, H) < w + .3) H.hurt(dm * 1.3, c, this.K.n) }
      if (what === 'spin') { G.sound.play('heavy', { p: this, rate: .6 }); G.fx.slash(p, a, { r: len + .2, wide: 6.2, col, t: .42, y, inn: .4 }); if (dist(p, H) < len + .3) H.hurt(dm, this, this.K.n) }
      if (last) this.open(); else { this.state = 'link'; G.fx.wait(.16, () => { if (this.state === 'link') this.next(L) }) }
    }, { rest: .2, warn })
  }
  open () { const G = this.G; this.state = 'rest'; this.stunT = 1.9 * G.mode.wait; this.cd = 1.1; this.ring?.done(); this.ring = G.fx.warn('gold', this, { r: this.r + 1.9, col: [1, .74, .3] }); const t = this.stunT, r = this.ring; G.fx.run(t, v => { if (this.ring === r) r.set(1 - v) }); G.hud.number(this, 'Open', 'open'); G.sound.play('bell', { v: .35, rate: 1.5 }); this.rig.act('hit', { speed: .4 }) }
  leap (n = this.stage + 1) {
    const G = this.G, H = G.hero, lamp = n === 1 ? G.hall().lamps.filter(l => l.on && l.lock <= 0 && dist(l.p, H) < 9)[0] : null, p = G.realm.fit(lamp ? { x: lamp.p.x, z: lamp.p.z + .6 } : { x: H.x + H.vx * .35, z: H.z + H.vz * .35 }, 1), w = G.fx.warn('circle', p, { r: 2.5 }); this.face = dirTo(this, p); this.wind('leap', .5, () => {
      this.state = 'air'; G.sound.play('dash', { p: this, rate: .6 }); G.fx.run(.46, v => w.set(.45 + v * .55), () => w.done()); this.hop = { a: { x: this.x, z: this.z }, b: p, t: 0, m: .46, h: 5, f: () => { G.sound.play('slam', { p: this }); G.shake(.6); G.realm.wave(p, [.4, .85, .85], 1.8); G.fx.ring(p, 3.2, [.5, .95, .95], .4); G.fx.sparksAt(p.x, p.y + .2, p.z, 16, [.3, .36, .36], 8, .13, { shard: true }); G.fx.puff(p.x, p.y + .2, p.z, 6, [.16, .28, .28], 1.1, 3.4, .5); if (dist(p, H) < 2.7) H.hurt(this.K.dm * 1.2, p, this.K.n); for (const l of G.hall().lamps) if (dist(l.p, p) < 2.8 && l.lock <= 0) G.light(l, false); if (n > 1) { this.state = 'link'; G.fx.wait(.28, () => { if (this.state === 'link') this.leap(n - 1) }) } else if (this.stage > 1 || lamp) this.open(); else { this.state = 'rest'; this.st = .9; this.cd = 1 } } }
    }, { rest: .1 }); this.warns.push(w)
  }
  drip () { const G = this.G; this.cd = 1.7; this.wind('breath', .55, () => { const a0 = rand(0, TAU), n = this.stage > 1 ? 9 : 7; for (let i = 0; i < n; i++) for (let j = 1; j < 6; j++) { const a = a0 + i * TAU / n + j * .27, p = { x: this.x + Math.sin(a) * j * 2.3, z: this.z + Math.cos(a) * j * 2.3 }, q = G.realm.fit(p, .1); if (dist(p, q) < .7) G.fx.wait(j * .2, () => { if (this.dead) return; const w = G.fx.warn('circle', q, { r: 1.05 }); G.fx.run(.75, v => w.set(v), () => { w.done(); G.fx.boom(q.x, q.y + .5, q.z, 1.05, [.35, .95, .95], .5); G.sound.play('boom', { p: q, v: .3, rate: 1.4 }); if (dist(q, G.hero) < 1.15) G.hero.hurt(this.K.dm * .8, q, this.K.n) }) }) } }, { rest: 1.2 }) }
  tide () { const G = this.G; this.cd = 1.4; const n = this.stage; this.wind('breath', .7, () => { G.sound.play('power', { rate: .7 }); for (let i = 0; i < n; i++) G.fx.wait(i * 1.25, () => { if (!this.dead) G.tide(i % 2 === 0, this.K.dm) }) }, { rest: n * 1.1 }) }
  // it draws in the light. Only a lamp or two stay: stand beside one
  inhale () { const G = this.G, L = [...G.hall().lamps].sort(() => Math.random() - .5), keep = this.stage > 2 ? 1 : 2; L.sort((a, b) => dist(a.p, this) > 7 ? -1 : 1); L.forEach((l, i) => { G.light(l, i < keep, false); l.lock = 4 }); this.cd = 1.5; G.hud.toast('It draws in the light', 'Stand beside a burning lamp'); G.sound.play('power', { rate: .6 }); G.gloom = 1; const rings = L.slice(0, keep).map(l => { const w = G.fx.warn('gold', l.p, { r: 2.9, col: [1, .74, .3] }); w.set(1); return w }); this.wind('breath', 3, () => { G.gloom = 0; rings.forEach(r => r.done()); G.sound.play('bell'); G.shake(.7); G.fx.ring(this, 18, [.45, .95, .95], .6); G.realm.wave(this, [.4, .9, .9], 2.5); if (!L.some(l => l.on && dist(l.p, G.hero) < 3)) { G.hero.inv = 0; G.hero.hurt(this.K.dm * 2.1, this, this.K.n) } G.fx.wait(.7, () => L.forEach(l => { l.lock = 0; G.light(l, true, false) })); this.open() }, { rest: 1 }); this.clean = () => { G.gloom = 0; rings.forEach(r => r.done()) } }
}
