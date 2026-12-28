// Everyone who wants the light out: what they are, how they move about, how they strike. The four bosses are in bosses.js.
import { Body, dirTo } from './body.js'
import { Trail } from './fx.js'
import { way } from './extra.js'
import { SIDE, TAU, clamp, ease, turn, dist, rand, pick, lerp } from './math.js'

// from: where its files lie. size: its longest side in metres. hp, sp: speed, r: how thick, po: how much breaks its stance, dm: how hard it hits.
// iron: a blow does not stop it. far: it keeps away and shoots. still: it stays put. bend: 0 four legs, 1 jelly, 2 wings; without it a stiff body only leans. kn: how easily it is thrown
export const KINDS = {
  knight: { n: 'Rusted Knight', block: 1, from: 'knight', size: 2.1, hp: 135, sp: 2.7, r: .42, po: 7, iron: 1, c: [.9, .45, .2], arm: 'blade', dm: 13, reach: 2.3 },
  halberd: { n: 'Halberdier', block: 1, from: 'knight', size: 2.25, hp: 190, sp: 2.4, r: .45, po: 9, iron: 1, c: [.9, .5, .25], arm: 'spear', dm: 17, reach: 3.6 },
  wickless: { n: 'Wickless', from: 'r-drowned', size: 2.35, hp: 115, sp: 3.1, r: .4, po: 6, c: [.6, .8, .85], dm: 13, reach: 2.3, grim: .7 },
  lampeater: { n: 'Lamp-eater', from: 'r-drowned', size: 1.55, hp: 82, sp: 3.9, r: .5, po: 5, c: [.95, .5, .15], dm: 12, reach: 5, bend: 0, glow: .35 },
  jelly: { n: 'Drowned Light', from: 'r-drowned', size: 1.7, hp: 50, sp: 1.8, r: .42, po: 3, c: [.35, 1, .92], dm: 9, fly: .9, far: 6.2, bend: 1, ghost: 1 },
  mite: { n: 'Pane-mite', from: 'r-drowned', file: 'spider', size: 1.15, hp: 26, sp: 4.3, r: .4, po: 2, c: [.5, .85, .8], dm: 7, reach: 3.2, bend: 0, small: 1 },
  ant: { n: 'Coal Ant', from: 'r-forge', size: 1.75, hp: 98, sp: 3.5, r: .55, po: 5, c: [1, .45, .15], dm: 12, reach: 2.2, bend: 0, glow: .2, tint: [.62, .2, .12] },
  spark: { n: 'Live Spark', from: 'r-forge', size: .95, hp: 24, sp: 4.5, r: .35, po: 2, c: [1, .6, .2], dm: 12, reach: 1.5, bend: 2, fly: .5, glow: .9, small: 1 },
  cinder: { n: 'Cinder Knight', block: 1, from: 'knight', file: 'knight', size: 2.2, hp: 145, sp: 2.9, r: .44, po: 8, iron: 1, c: [1, .4, .1], arm: 'blade', dm: 14, reach: 2.4, tint: [1.5, .62, .42], glow: .25 },
  ram: { n: 'Furnace Ram', from: 'r-forge', size: 2.6, hp: 225, sp: 2.7, r: .7, po: 10, iron: 1, c: [1, .5, .2], dm: 18, reach: 7.5, bend: 0, glow: .25, kn: .6 },
  listener: { n: 'Listener', from: 'r-quiet', size: 2.35, hp: 105, sp: 3.6, r: .38, po: 5, c: [.9, .88, .85], dm: 12, reach: 2.3 },
  gazer: { n: 'Gazer', from: 'r-quiet', size: 2.45, hp: 92, sp: 2.3, r: .4, po: 5, c: [1, .16, .12], dm: 10, far: 7 },
  goat: { n: 'Grave Goat', from: 'r-quiet', size: 2.3, hp: 185, sp: 3, r: .6, po: 9, iron: 1, c: [.85, .85, .9], dm: 16, reach: 7, bend: 0, kn: .7 },
  metronome: { n: 'Metronome', from: 'r-quiet', size: 2.3, hp: 165, sp: 0, r: .6, po: 8, c: [.95, .9, .8], dm: 11, still: 1, kn: .3, far: 99 },
  comet: { n: 'Lost Comet', from: 'r-space', size: 1.2, hp: 28, sp: 4.6, r: .4, po: 2, c: [.5, .8, 1], dm: 8, reach: 3.4, bend: 0, glow: .5, small: 1 },
  voidjelly: { n: 'Void Lantern', from: 'r-space', size: 1.9, hp: 62, sp: 1.9, r: .45, po: 3, c: [.72, .5, 1], dm: 9, fly: .9, far: 6.4, bend: 1, glow: .45 },
  starmoth: { n: 'Star Moth', from: 'r-space', size: 1.9, hp: 80, sp: 3.4, r: .45, po: 4, c: [1, .75, .4], dm: 11, fly: .9, far: 5, bend: 2, glow: .35 },
  pull: { n: 'Pulling Eye', from: 'r-space', size: 1.95, hp: 160, sp: 1.7, r: .65, po: 8, c: [1, .5, .2], dm: 18, reach: 6, fly: .7, glow: .3 },
  nest: { n: 'Black Nest', from: 'guest', size: 2.6, hp: 520, sp: 0, r: .8, po: 22, c: [1, .6, .2], still: 1, kn: 0, guest: 1, bend: 1, glow: .1 },
  thief: { n: 'The Glass Thief', from: 'guest', size: 2, hp: 380, sp: 4.6, r: .4, po: 14, c: [.6, .95, .9], glow: .2, guest: 1, kn: .3 },
  scarecrow: { n: 'The Scarecrow', from: 'guest', size: 3, hp: 1e7, sp: 3, r: .5, po: 1e6, c: [1, .78, .4], dm: 12, guest: 1, stone: 1, kn: 0, reach: 3 },
  keeper: { n: 'The Lighthouse Keeper', from: 'guest', size: 5, hp: 1e7, sp: 0, r: .9, po: 1e6, c: [.65, .9, 1], dm: 11, guest: 1, stone: 1, still: 1, kn: 0 },
  sentry: { n: 'Dial Sentry', from: 'r-space', size: 2.6, hp: 175, sp: 0, r: .6, po: 8, c: [1, .75, .3], dm: 11, still: 1, kn: .3, glow: .2, far: 99 },
  guard: { n: 'Brass Guard', block: 1, from: 'r-clock', size: 2.2, hp: 130, sp: 2.8, r: .43, po: 8, iron: 1, c: [1, .72, .3], arm: 'blade', dm: 14, reach: 2.4, glow: .1 },
  pike: { n: 'Hour Pike', block: 1, from: 'r-clock', size: 2.35, hp: 175, sp: 2.5, r: .45, po: 9, iron: 1, c: [1, .72, .3], arm: 'spear', dm: 16, reach: 3.7, glow: .1 },
  cog: { n: 'Loose Cog', from: 'r-clock', file: 'beetle', size: 1, hp: 26, sp: 4.6, r: .36, po: 2, c: [1, .8, .35], dm: 7, reach: 3.3, bend: 0, small: 1, glow: .15 },
  beetle: { n: 'Wound Beetle', from: 'r-clock', size: 2.4, hp: 220, sp: 2.6, r: .65, po: 11, iron: 1, c: [1, .75, .3], dm: 17, reach: 7.5, bend: 0, glow: .12, kn: .6 },
  panther: { n: 'Pendulum Panther', from: 'r-clock', size: 2.5, hp: 115, sp: 3.9, r: .5, po: 6, c: [1, .7, .3], dm: 13, reach: 6.4, bend: 0, glow: .12 },
  owlet: { n: 'Clock Owl', from: 'r-clock', size: 1.7, hp: 66, sp: 2.4, r: .42, po: 4, c: [.5, .8, 1], dm: 10, fly: 1, far: 6.6, bend: 2, glow: .22 },
  crumbling: { n: 'Crumbling', from: 'r-kitchen', file: 'amberant', size: .95, hp: 24, sp: 4.4, r: .34, po: 2, c: [.95, .7, .4], dm: 6, reach: 3, bend: 0, small: 1, tint: [1.15, .8, .5] },
  amberant: { n: 'Amber Ant', from: 'r-kitchen', size: 2, hp: 96, sp: 3.5, r: .52, po: 6, c: [1, .66, .24], dm: 12, reach: 5.4, bend: 0 },
  sting: { n: 'Pin Wasp', from: 'r-kitchen', size: 1.6, hp: 62, sp: 3.8, r: .4, po: 4, c: [1, .8, .3], dm: 13, fly: .8, reach: 6.4, bend: 2 },
  weaver: { n: 'The Weaver', from: 'r-kitchen', size: 3, hp: 250, sp: 2.2, r: .8, po: 12, iron: 1, c: [.85, .8, .75], dm: 16, reach: 8, bend: 0, kn: .5 },
  folded: { n: 'Folded Hound', from: 'r-library', size: 2, hp: 72, sp: 4, r: .46, po: 5, c: [1, .92, .72], dm: 12, reach: 4.6, bend: 0, paper: 1 },
  inkpot: { n: 'Spilt Ink', from: 'r-library', size: 1.15, hp: 40, sp: 3, r: .42, po: 3, c: [.45, .35, .9], dm: 9, far: 5.6, bend: 1, small: 1 },
  bookmaw: { n: 'Bookmaw', from: 'r-library', size: 2.5, hp: 240, sp: 2.5, r: .72, po: 11, iron: 1, c: [1, .7, .4], dm: 15, reach: 5.4, bend: 0, paper: 1, kn: .6 },
  censor: { n: 'The Censor', from: 'r-library', size: 2.5, hp: 110, sp: 2.3, r: .42, po: 6, c: [1, .3, .15], dm: 11, far: 7 },
  blot: { n: 'Ink Blot', from: 'r-arena', size: 1.1, hp: 28, sp: 4, r: .38, po: 2, c: [.05, .045, .06], dm: 7, reach: 3, bend: 1, small: 1 },
  bigblot: { n: 'Great Blot', from: 'r-arena', file: 'blot', size: 2.3, hp: 215, sp: 2.2, r: .75, po: 11, iron: 1, c: [.05, .045, .06], dm: 14, reach: 6, bend: 1, kn: .5 },
  scribble: { n: 'Scribbled Wolf', from: 'r-arena', size: 2.2, hp: 92, sp: 4.6, r: .48, po: 5, c: [.05, .045, .06], dm: 12, reach: 6, bend: 0 },
  papercrane: { n: 'Paper Crane', from: 'r-arena', size: 1.7, hp: 58, sp: 2.8, r: .42, po: 4, c: [.95, .95, .92], dm: 11, fly: 1.2, reach: 7, bend: 2, tint: [1.4, 1.5, 1.7], paper: 1 },
  compass: { n: 'The Compass', block: 1, from: 'r-arena', size: 2.9, hp: 190, sp: 2.4, r: .48, po: 9, iron: 1, c: [1, .72, .25], dm: 15, reach: 3.6 },
  stray: { n: 'Stray', from: 'r-city', size: 1.7, hp: 40, sp: 4.5, r: .4, po: 3, c: [1, .75, .4], dm: 8, reach: 3.6, bend: 0, small: 1, glow: .2 },
  walker: { n: 'Night Walker', from: 'r-city', size: 2.6, hp: 120, sp: 2.5, r: .45, po: 7, c: [.9, .9, 1], dm: 15, reach: 2.6, glow: .12 },
  runner: { n: 'Courier', from: 'r-city', size: 2.3, hp: 100, sp: 3.9, r: .42, po: 6, c: [.4, .95, .85], dm: 13, reach: 6, glow: .15 },
  buzz: { n: 'Sign Moth', from: 'r-city', size: 1.4, hp: 58, sp: 3, r: .4, po: 3, c: [.4, .9, 1], dm: 10, fly: 1, far: 6, bend: 2, glow: .35 },
  imp: { n: 'Ink Imp', from: 'r-page', size: 1.6, hp: 100, sp: 4, r: .4, po: 4, c: [.5, .4, .8], dm: 12, reach: 5, glow: .35 },
  bat: { n: 'Ink Bat', from: 'r-page', size: 1.4, hp: 56, sp: 3.6, r: .42, po: 3, c: [.5, .4, .8], dm: 11, glow: .35, fly: 1, reach: 6, bend: 2, small: 1 },
  crane: { n: 'Folded Crane', from: 'r-page', size: 1.9, hp: 106, sp: 2.8, r: .46, po: 5, c: [1, .92, .72], dm: 12, fly: 1, far: 6.4, bend: 2, paper: 1 },
  moth: { n: 'Wick Moth', from: 'r-fall', size: 1.7, hp: 72, sp: 3.2, r: .46, po: 4, c: [1, .66, .34], dm: 11, fly: 1, reach: 6, bend: 2, glow: .2 },
  wasp: { n: 'Lantern Wasp', from: 'r-fall', size: 1.6, hp: 96, sp: 3.6, r: .42, po: 5, c: [1, .7, .3], dm: 13, fly: 1, reach: 7.5, bend: 2, glow: .3 },
  crow: { n: 'Candle Cage', from: 'r-fall', size: 2, hp: 126, sp: 2.4, r: .46, po: 6, c: [1, .72, .35], dm: 12, fly: 1, far: 6.4, glow: .4 }
}
export const ELITE = { Swift: [.5, 1, .8], Shielded: [.6, .75, 1], Volatile: [1, .4, .15], Many: [.8, .6, 1], Stormbound: [.55, .75, 1], Warding: [1, .9, .55], Grasping: [1, .3, .4] }

export class Foe extends Body {
  constructor (G, kind, K = KINDS[kind]) {
    const s = G.stock[K.file ?? kind]; super(G, kind, K.mat ? { ...s, mat: K.mat } : s, K.size); this.K = this.K0 = K; this.r = K.r; this.warns = []; if (K.tint) this.look.tint = K.tint; if (K.arm) { this.arm(G.stock[K.arm], K.arm, K.pair); this.trail = new Trail(G.fx, K.boss ? [.5, .95, 1] : [1, .4, .22], .12, K.arm === 'spear' ? .9 : .78) } this.quick = 9; this.gait = [0, 0, 0, K.bend ?? 3]; this.look.gait = this.gait; this.lean = this.leanTo = this.twist = 0
  }
  live () { return this.on && !this.dead && this.state !== 'born' }
  born (p, tough = 1, elite, { lead = false, small = false } = {}) {
    // lead: one who leads the others. Bigger, harder, with two powers, and it always leaves something behind
    const G = this.G, k0 = this.K0, big = lead ? 1.3 : small ? .75 : 1; this.lead = lead; this.odd = Math.random() < .5; this.powers = new Set(lead ? Object.keys(ELITE).sort(() => Math.random() - .5).slice(0, 2) : elite ? [elite] : []); if (lead) tough *= 2.6; if (small) tough *= .4; if (this.powers.size && !lead) tough *= 1.3; this.K = lead ? { ...k0, po: k0.po * 2, dm: k0.dm * 1.15, kn: (k0.kn ?? 1) * .5, iron: 1 } : k0; this.size = k0.size * big; this.r = k0.r * big; this.root.scaling.setAll(this.size); this.stormT = 2.5; this.graspT = 3
    const K = this.K; this.at(p); this.sink = 0; if (SIDE.on) { this.y = 1 - this.mid; this.z += this.y - (K.fly ? rand(1.4, 3.4) : 0) } this.dead = this.over = false; this.show(true); this.mhp = this.hp = K.hp * tough * G.mode.hp; this.po = 0; this.state = 'born'; this.st = K.boss ? .1 : .75; this.cd = rand(.5, 1.5); for (const k of ['vx', 'vz', 'kx', 'kz', 'vy', 'burnT', 'cold', 'stunT', 'floatT', 'iceT', 'chillN', 'stuck', 'dazed', 'bleedT', 'venomT', 'dotT', 'thrown', 'hand', 'sideT', 'seared', 'lean', 'leanTo', 'twist', 'blockT', 'freeT', 'heldT']) this[k] = 0; this.blocks = G.mode.turns; this.horn = rand(7, 12)
    this.lift = SIDE.on ? 0 : K.fly ?? 0; this.look.gone = .95; this.look.flash[3] = 0; this.look.glow = K.glow ?? 0; this.warns = []; this.token = false; this.side = pick([-1, 1]); this.T = rand(0, 9); this.face = this.yaw = dirTo(this, G.hero); if (this.rig) this.rig.acts = []; this.root.rotation.x = this.root.rotation.z = 0
    const w = [...this.powers]; this.fast = (w.includes('Swift') ? 1.35 : 1) * (G.task?.tw === 'swift' ? 1.25 : 1) * G.mode.fast; this.shield = w.includes('Shielded') ? this.mhp * .45 : 0; this.hue = w.length ? ELITE[w[0]] : null; if (w.length) G.hud.number(this, (lead ? 'Leader: ' : '') + w.join(', '), 'open')
    if (!K.boss) { G.fx.ring(this, 1.5, K.c, .6); G.fx.puff(this.x, this.y + .3, this.z, 5, G.realm.dust, .9, 1.2, .6); G.realm.ripple(this, 1.5) } return this
  }
  // the leader calls, and they all come at once. Break its stance before the ring is full
  rally () { const G = this.G, w = G.fx.warn('gold', this, { r: 5.5, col: [1, .7, .3] }); this.horn = 11; G.sound.play('growl', { p: this, rate: 1.25 }); G.hud.number(this, 'To me!', 'open'); G.hud.teach('horn', 'It calls the others', 'Break its stance or stun it before the ring is full, or be ready to dash.'); this.wind(this.rig ? 'breath' : null, 1.1, () => { G.rallyT = G.t + 1.8; G.sound.play('bell', { p: this, rate: .7 }); for (const e of G.foes) if (e !== this && e.live() && dist(e, this) < 11) { e.cd = rand(0, .5); G.fx.ring(e, 1, [1, .7, .3], .4) } }, { warn: w, rest: 1 }) }
  // it holds its weapon before it. true: the blow does not get through
  guards (o) {
    const G = this.G; if (!this.K.block || this.stunT > 0 || this.state !== 'go' || Math.abs(turn(this.yaw, (o.dir ?? 0) + Math.PI)) > 1.1) return false; if (G.t > this.blockT) this.blocks = G.mode.turns; if (this.blocks <= 0) return false
    this.blockT = G.t + 5; const p = { x: this.x + Math.sin(this.yaw) * .6, y: this.y + 1.2, z: this.z + Math.cos(this.yaw) * .6 }; if (o.heavy) { this.blocks = 0; G.sound.play('shatter', { p: this, v: .6 }); G.fx.sparksAt(p.x, p.y, p.z, 14, [1, .8, .45], 7, .12, { shard: true }); G.hud.number(this, 'Guard broken', 'open'); G.stun(this, 1); return false }
    if (--this.blocks <= 0) this.cd = 0; G.sound.play('parry', { p: this, v: .7 }); G.fx.sparksAt(p.x, p.y, p.z, 10, [1, .85, .5], 7, .1); G.fx.glint(p.x, p.y, p.z, 1.1, [1, .9, .6], .16); G.hud.number(this, 'Blocked', 'dot'); G.hud.teach('guard', 'It blocks', 'Come from behind, or break its guard with a heavy blow.'); return true
  }
  drop () { for (const w of this.warns) w.done(); this.warns = []; this.token = false; this.hop = null; this.leanTo = 0; this.clean?.(); this.clean = null }
  // it draws back for t seconds while the floor warns, then strikes. name: which of its movements
  wind (name, t, f, { rest = .7, warn = null } = {}) { t *= this.G.mode.wait / this.fast; this.state = 'wind'; this.st = this.wt = t; this.fn = f; this.after = rest; this.glinted = false; this.leanTo = -.22; if (warn) this.warns.push(warn); const c = this.rig?.clips[name]; if (c) this.rig.act(name, { speed: c.strike / t, whole: true }) }
  // fire, poison and wounds. true if it died of them
  aches (dt) {
    const G = this.G, H = G.hero; if (!(this.burnT > 0 || this.venomT > 0 || this.bleedT > 0)) return false; this.burnT -= dt; this.venomT -= dt; this.bleedT -= dt; if (this.bleedT > 0) this.bled = (this.bled ?? 0) + Math.hypot(this.vx + this.kx, this.vz + this.kz) * dt * 4
    if ((this.dotT += dt) < .5) return false; this.dotT = 0; let d = 0; if (this.burnT > 0) d += 5 * H.up.dmg; if (this.venomT > 0) d += this.mhp * (this.K.boss ? .0025 : .03) + 2; if (this.bled > 1) { d += Math.min(25, this.bled); this.bled = 0 } if (d) G.hit(this, d, { dot: true }); return this.dead
  }
  tick (dt) {
    const X0 = this.x, Z0 = this.z, G = this.G, H = G.hero, K = this.K, flat = G.realm.flat; this.T += dt
    if (this.dead) { this.look.gone = Math.min(1, this.look.gone + dt * (this.over ? .7 : 1.5)); this.x += this.kx * dt; this.z += this.kz * dt; const f = Math.exp(-(this.over ? 1 : 5) * dt); this.kx *= f; this.kz *= f; if (this.over) { this.vy -= 16 * dt; this.lift += this.vy * dt; this.root.rotation.x -= dt * 3 } else this.root.rotation.x = -Math.min(1.2, this.look.gone * 1.9) * (K.fly ? 0 : 1); this.rig?.update(dt * .5, 0, 0); this.place(dt); this.trail?.tick(dt, this.nodes.weapon, { x: this.x, y: this.y + 1.3, z: this.z }); if (this.look.gone >= 1) this.show(false); return }
    if (this.state === 'born') { this.st -= dt; this.look.gone = Math.max(0, this.st / .75); if (this.st <= 0) { this.state = 'go'; this.look.gone = 0 } }
    if (this.aches(dt)) return; if (this.powers.size && this.stunT <= 0 && this.state !== 'born' && G.state === 'play' && !H.dead) this.power(dt)
    for (const k of ['cold', 'dazed', 'thrown', 'seared', 'floatT']) if (this[k] > 0) this[k] -= dt; if (this.iceT > 0) { this.iceT -= dt; this.blink(.45, .8, 1, .4) }
    const slow = (this.cold > 0 ? .62 : 1) * (H.cls === 'seamstress' ? Math.max(.5, 1 - this.stuck * .06) : 1) * this.fast
    if (this.stunT > 0) { this.stunT -= dt; this.vx = this.vz = 0; if (this.stunT <= 0) { this.state = 'go'; this.cd = Math.max(this.cd, .4); this.ring?.done(); this.ring = null } } else if (this.state === 'go' && G.state === 'play') { this.cd -= dt * slow; H.dead || this.dazed > 0 || H.hidden > 0 || G.rule?.holds?.(this) ? this.idle() : this.think(dt, dist(this, H), slow) } else if (this.state === 'wind') {
      this.st -= dt * Math.min(1, slow); const u = 1 - this.st / this.wt; for (const w of this.warns) w.set(u); this.vx = this.vz = 0; this.winding?.(dt); if (!this.glinted && this.st < .24) { this.glinted = true; G.fx.glint(this.x + Math.sin(this.face) * .4, this.y + this.size * .72 * (this.rig ? 1 : .8) + this.lift, this.z + Math.cos(this.face) * .4, K.boss ? 1.5 : .8, [1, .75, .6]); if (this.trail) this.trail.on = .42 }
      if (this.st <= 0) { for (const w of this.warns) w.done(); this.warns = []; this.winding = null; this.state = 'rest'; this.st = this.after; this.leanTo = 0; this.lean = Math.max(this.lean, .5); this.fn() }
    } else if (this.state === 'rest') { this.st -= dt; this.vx *= Math.exp(-6 * dt); this.vz *= Math.exp(-6 * dt); if (this.st <= 0) { this.state = 'go'; this.token = false } } else if (this.state === 'dash') { this.st -= dt; this.dashing?.(dt); if (this.st <= 0) { this.state = 'rest'; this.st = this.after; this.vx = this.vz = 0; this.landed?.(); this.landed = null } }
    if (this.hop) { const h = this.hop; h.t += dt / h.m; const u = Math.min(1, h.t); const low = flat ? 0 : K.fly ?? 0; this.x = lerp(h.a.x, h.b.x, u); this.z = lerp(h.a.z, h.b.z + (flat && !K.fly ? this.y : 0), u) - (flat ? Math.sin(u * Math.PI) * h.h : 0); this.lift = low + (flat ? 0 : Math.sin(u * Math.PI) * h.h); if (u >= 1) { this.hop = null; this.lift = low; this.sink = 0; h.f() } } else {
      const low = K.fly && !flat ? K.fly + .15 * Math.sin(this.T * 2.2) : 0; if (this.floatT > 0) { this.vy = 0; this.lift += (1.7 + .15 * Math.sin(this.T * 3) - this.lift) * ease(dt, 6) } else if (this.lift > low + .02 || this.vy > 0) { this.vy -= 22 * dt; this.lift += this.vy * dt; if (this.lift <= low) { this.lift = low; this.vy = 0; G.realm.ripple(this, 1.4); G.fx.puff(this.x, this.y + .1, this.z, 3, G.realm.dust, .5, 1.4, .4) } } else this.lift = low
      this.x += (this.vx + this.kx) * dt; this.z += (this.vz + this.kz) * dt
    }
    const speed = Math.hypot(this.kx, this.kz), q = Math.exp(-(K.boss ? 10 : 7) * dt); this.kx *= q; this.kz *= q; for (const e of G.foes) if (e !== this && e.live() && !this.hop) { const dx = this.x - e.x, dz = this.z - e.z, d = Math.hypot(dx, dz), m = this.r + e.r + .12; if (d < m && d > .001 && !K.boss) { const k = (m - d) * .5 / d; this.x += dx * k; this.z += dz * k } }
    if (flat) { if (!this.hop) { G.realm.walk(this, X0, Z0, dt); if (this.dead || !K.boss && speed > 4 && G.thrown(this, speed, this)) return } } else if (!this.hop) {
      const P = G.realm.fit(this, this.r, G.realm.lock)
      if (!K.boss && speed > 4 && G.thrown(this, speed, P)) return
      this.x = P.x; this.z = P.z; this.y += (P.y - this.y) * ease(dt, 14)
    } else this.y += (G.realm.fit(this, this.r, G.realm.lock).y - this.y) * ease(dt, 14)
    if (K.boss && !this.hop && !flat) G.each(H => { const dx = H.x - this.x, dz = H.z - this.z, d = Math.hypot(dx, dz), m = this.r + .35; if (d < m && d > .01 && H.dashT <= 0) { H.x = this.x + dx / d * m; H.z = this.z + dz / d * m } })
    const sp = Math.hypot(this.vx, this.vz); if (this.rig) this.rig.update(dt * Math.min(1.2, slow) * (this.iceT > 0 ? 0 : 1), this.state === 'go' ? sp : 0, turn(this.yaw, Math.atan2(this.vx, this.vz)) * (sp > .2 ? 1 : 0), this.size); else { const g = this.gait; g[0] += dt * (4 + sp * 3.4); g[1] += (clamp(sp / 2, 0, 1) - g[1]) * ease(dt, 9); const w = this.state === 'wind' ? -1 : this.state === 'dash' ? 1.2 : 0; g[2] += (w - g[2]) * ease(dt, 12) }
    this.place(dt); if (!this.rig) { this.lean += (this.leanTo - this.lean) * ease(dt, this.leanTo ? 5 : 7); this.twist *= Math.exp(-5 * dt); const k = K.bend === 0 ? .35 : 1; this.root.rotation.set(this.lean * k, this.shown + this.twist, K.still ? Math.sin(this.T * 3) * .06 : Math.sin(this.gait[0]) * .05 * this.gait[1]) } this.trail?.tick(dt, this.nodes.weapon, { x: this.x, y: this.y + this.size * .6, z: this.z })
  }
  // the two powers that act by themselves: lightning out of the sky, and a thread that drags you near
  power (dt) {
    const G = this.G, H = G.hero, d = dist(this, H); if (this.powers.has('Stormbound') && (this.stormT -= dt) < 0) { this.stormT = 3.6; if (d < 14) for (let i = 0; i < 3; i++) G.lob(null, { x: H.x + (i ? rand(-2.6, 2.6) : 0), z: H.z + (i ? rand(-2.6, 2.6) : 0) }, 1.2, 10, { t: 1 + i * .16, by: 'lightning', c: ELITE.Stormbound, sky: 1, quiet: 1 }) }
    if (this.powers.has('Grasping') && (this.graspT -= dt) < 0) { this.graspT = 5; if (d < 9 && d > 2.5) { const a = dirTo(H, this), p = { x: this.x, y: this.y + 1.2, z: this.z }; G.sound.play('growl', { p: this, rate: 1.5 }); G.fx.run(.5, u => { G.fx.beam(p, { x: H.x, y: H.y + 1.1, z: H.z }, .05 + .08 * u, ELITE.Grasping, .05) }, () => { if (this.live() && H.dashT <= 0 && H.inv <= 0) { H.kx += Math.sin(a) * 15; H.kz += Math.cos(a) * 15 } }) } }
  }
  idle () { this.vx = this.vz = 0 }
  go (dt, a, sp, slow) {
    if (SIDE.on) { const k = ease(dt, 8); this.vx += (Math.sin(a) * sp * slow - this.vx) * k; this.vz = this.K.fly ? this.vz + (Math.cos(a) * sp * slow - this.vz) * k : 0; return }
    // something stands between you two: round it, when it wants to come nearer
    if ((this.wayT = (this.wayT ?? 0) - dt) < 0) { this.wayT = .25; this.detour = way(this.G, this, this.G.hero, this.r) } if (this.detour && sp > 0) { const b = dirTo(this, this.detour); if (Math.abs(turn(a, dirTo(this, this.G.hero))) < .9) a = b }
    const k = ease(dt, 8); this.vx += (Math.sin(a) * sp * slow - this.vx) * k; this.vz += (Math.cos(a) * sp * slow - this.vz) * k
  }
  // near you it goes round you, and waits for its turn
  think (dt, d, slow) {
    if (this.G.task?.leads(this, dt, slow) || this.K.guest) return
    const G = this.G, H = G.hero, a = dirTo(this, H), K = this.K, act = ACTS[this.kind]; this.face = a; if (this.lead && !K.guest && this.cd <= 0 && (this.horn -= dt) < 0 && G.foes.length > 2) { this.rally(); return } if ((this.sideT -= dt) < 0) { this.sideT = rand(1.2, 3); this.side = pick([-1, 1, 1, 0]) * this.side || 1 }
    if (K.still) { if (this.cd <= 0 && d < 14 && G.turnFor(this)) act(this, d, G); return }
    if (K.far) { const want = K.far; this.go(dt, a + (d < want - 1 ? Math.PI : d < want + 1.4 ? this.side * 1.5 : 0), K.sp, slow); if (this.cd <= 0 && d < want + 5 && G.turnFor(this)) act(this, d, G); return }
    if (this.kind === 'lampeater' && this.eat(dt, slow)) return
    const reach = K.reach, hold = Math.min(reach, 4.4) + 1.1; if (this.cd <= 0 && d < reach + .5 && (reach < 4 || d > 1.2) && G.turnFor(this)) { act(this, d, G); return }
    const eager = this.cd < .5 && G.free(this), near = Math.min(reach, 5); if (d > (eager ? near : hold) + .3) this.go(dt, a, K.sp * (d > 6 ? 1.35 : 1), slow); else if (d < near - .5 && !eager) this.go(dt, a + Math.PI, K.sp * .6, slow); else this.go(dt, a + this.side * 1.57, K.sp * .5, slow)
  }
  growl (rate = 1, v = .45) { this.G.sound.play('growl', { p: this, v, rate }) }
  // a straight blow: long and narrow
  stab (name, t, len, w, dm, o = {}) { const G = this.G, a = this.face = dirTo(this, G.hero); this.wind(name, t, () => { this.kx += Math.sin(a) * (o.step ?? 4); this.kz += Math.cos(a) * (o.step ?? 4); G.sound.play('swing', { p: this, rate: .8 }); if (this.kind === 'halberd') G.fx.beam({ x: this.x + Math.sin(a) * .6, y: this.y + 1.2, z: this.z + Math.cos(a) * .6 }, { x: this.x + Math.sin(a) * len, y: this.y + 1, z: this.z + Math.cos(a) * len }, .3, this.K.c, .2); else G.fx.slash(this, a, { r: len, wide: 1.8, col: this.K.c, flip: this.hand % 2, t: .2 }); G.each(H => G.onStrip(this, a, len, w) && H.hurt(dm, this, this.K.n)); o.then?.() }, { rest: o.rest ?? .7, warn: G.fx.warn('strip', this, { r: len, dir: a, wide: w }) }) }
  fan (name, t, len, w, dm, o = {}) { const G = this.G, a = this.face = dirTo(this, G.hero); this.wind(name, t, () => { G.sound.play('swing', { p: this, rate: .7 }); G.fx.slash(this, a, { r: len, wide: w * 2.1, col: this.K.c, flip: this.hand % 2, t: .26, y: this.size * .42 }); G.each(H => G.onFan(this, a, len, w) && H.hurt(dm, this, this.K.n)); o.then?.() }, { rest: o.rest ?? .8, warn: G.fx.warn('fan', this, { r: len, dir: a, wide: w }) }) }
  // it throws itself at you in a straight line
  leapAt (t, len, m, o = {}) { const G = this.G, a = this.face = dirTo(this, G.hero); this.wind(o.name, t, () => { this.state = 'dash'; this.st = m; this.after = o.rest ?? .9; this.landed = o.then; this.vx = Math.sin(a) * len / m; this.vz = Math.cos(a) * len / m; let hit = false; G.sound.play('dash', { p: this, rate: .8 }); this.dashing = () => { if (!hit) hit = G.each(H => dist(this, H) < this.r + .62 && (H.hurt(this.K.dm, this, this.K.n) || H.inv > 0)) } }, { warn: G.fx.warn('strip', this, { r: len, dir: a, wide: this.r + .12 }) }) }
  shots (n, spread, v, o = {}) { const G = this.G, a = o.dir ?? dirTo(this, G.hero); G.sound.play('shot', { p: this, v: .6 }); for (let i = 0; i < n; i++) G.shot({ x: this.x, y: this.y + 1.1, z: this.z, d: spread ? a + (i - (n - 1) / 2) * spread : a + i * TAU / n, v, r: .24, life: 3, dm: this.K.dm, c: this.K.c, by: this.K.n }) }
  // it is after the light: a burning lamp near it matters more than you
  eat (dt, slow) { const G = this.G; if (!this.prey || !this.prey.on || this.prey.lock > 0) { this.prey = null; if (this.cd > .2 && Math.random() < dt * .8) this.prey = G.hall().lamps.filter(l => l.on && l.lock <= 0 && dist(l.p, this) < 14).sort((a, b) => dist(a.p, this) - dist(b.p, this))[0]; if (!this.prey) return false } const l = this.prey, d = dist(l.p, this); this.face = dirTo(this, l.p); if (d > 1.3) { this.chew = 0; this.go(dt, this.face, this.K.sp, slow); return true } this.vx = this.vz = 0; if ((this.chew += dt) > 1.1) { G.light(l, false); this.prey = null; this.cd = .8; this.hp = Math.min(this.mhp, this.hp + 15) } return true }
}
const sword = (e, d, G, burn) => { e.cd = rand(.9, 1.9); e.hand++; const two = Math.random() < .45, fire = burn ? () => G.fire({ x: e.x + Math.sin(e.face) * 1.8, y: e.y, z: e.z + Math.cos(e.face) * 1.8 }, 2.6, { foe: e.K }) : null; e.stab('a', .62, 2.7, .75, e.K.dm, { rest: two ? .01 : .75, then: () => { fire?.(); if (two) { e.hand++; e.stab('b', .42, 2.7, .75, e.K.dm, { rest: .9, then: fire }) } } }); e.growl() }
const claws = (e, d, G) => { e.cd = rand(1, 1.9); e.hand++; e.fan('a', .55, 2.6, .8, e.K.dm, { rest: .01, then: () => { e.hand++; e.fan('b', .38, 2.8, .8, e.K.dm, { rest: .9 }) } }); e.growl(1.1) }
const drift = (e, d, G) => { const many = Math.random() < .4; e.cd = rand(2.2, 3.6); e.wind(null, .7, () => many ? e.shots(9, 0, 4.4) : e.shots(3, .24, 6.6), { rest: .5 }) }
// it stands and calls: rings that run over the floor. Dash through them
const shout = (e, d, G) => { e.cd = rand(1.7, 2.4); e.wind(null, .8, () => { G.sound.play('bell', { p: e, v: .5, rate: 1.4 }); e.twist = .6; for (const i of [0, 1]) G.fx.wait(i * .5, () => { if (e.live()) G.ring(e, 9, 5.6, e.K.dm, { by: e.K.n, c: e.K.c }) }) }, { rest: .6 }) }
const dart = (t, len) => e => { e.cd = rand(1.4, 2.6); e.leapAt(t, len, .26, { rest: .6 }); e.growl(1.6, .25) }
const ACTS = {
  knight: sword, cinder: (e, d, G) => sword(e, d, G, true), halberd: (e, d, G) => { e.cd = rand(1.2, 2.2); d < 2.4 ? e.fan('b', .85, 3.3, 1.5, e.K.dm, { rest: 1 }) : e.stab('a', .72, 4.4, .5, e.K.dm, { rest: 1, step: 5 }); e.growl(.8) }, wickless: claws, jelly: drift, voidjelly: drift,
  lampeater: e => { e.cd = rand(2, 3.2); e.leapAt(.55, 5.6, .36); e.growl(1.3) }, mite: dart(.42, 3.4), comet: dart(.4, 4),
  listener: (e, d, G) => { if (d > 1.9 && Math.random() < .4) { e.cd = rand(1.6, 2.6); e.leapAt(.5, 4.8, .32, { name: 'c' }); e.growl(1.2) } else claws(e, d, G) },
  gazer: (e, d, G) => { const m = pick([0, 1, 2]); e.cd = rand(2, 3.2); if (m === 0) e.wind('throw', .7, () => e.shots(5, .22, 6.4)); else if (m === 1) { let i = 0; e.wind('cast', .7, () => { const go = () => { if (!e.live() || e.state === 'stun') return; e.shots(2, 0, 4.6, { dir: i * .42 }); if (++i < 9) G.fx.wait(.09, go) }; go() }, { rest: 1.1 }) } else e.wind('throw', .5, () => { for (let i = 0; i < 3; i++) G.fx.wait(i * .22, () => { if (e.live()) e.shots(1, 1, 9) }) }, { rest: .9 }); e.growl(.7) },
  goat: (e, d, G) => { e.cd = rand(1.8, 3); if (d < 2.8) { e.wind(null, .8, () => { G.sound.play('slam', { p: e }); G.shake(.3); G.ring(e, 6, 6.5, e.K.dm, { by: e.K.n, c: e.K.c }); G.each(H => dist(e, H) < 2.2 && H.hurt(e.K.dm, e, e.K.n)) }, { rest: 1.1, warn: G.fx.warn('circle', e, { r: 2.2 }) }); return } e.leapAt(.8, 9, .62, { rest: 1.2 }); e.growl(.7) },
  ram: (e, d, G) => { e.cd = rand(1.8, 3); e.leapAt(.85, 9, .6, { rest: 1.25, then: () => { G.sound.play('slam', { p: e, v: .6 }); for (let i = -1; i < 2; i++) G.fire({ x: e.x + Math.cos(e.face) * i * 1.2, y: e.y, z: e.z - Math.sin(e.face) * i * 1.2 }, 2.6, { foe: e.K }) } }); e.growl(.6) },
  ant: (e, d, G) => { e.cd = rand(1.1, 2.1); if (d < 2.4 || Math.random() < .55) { e.stab(null, .5, 2.4, .7, e.K.dm, { step: 6 }); e.growl(1.3) } else e.wind(null, .55, () => { G.sound.play('shot', { p: e }); G.lob(e, { x: G.hero.x + G.hero.vx * .5, z: G.hero.z + G.hero.vz * .5 }, 1.25, e.K.dm, { t: .85, by: e.K.n, c: e.K.c, floor: 3, foe: e.K }) }) },
  spark: (e, d, G) => { e.wind(null, .6, () => { G.fx.boom(e.x, e.y + .6, e.z, 1.7, e.K.c, .5); G.sound.play('boom', { p: e, v: .6, rate: 1.3 }); G.each(H => dist(e, H) < 1.95 && H.hurt(e.K.dm, e, e.K.n)); G.kill(e, { self: true }) }, { warn: G.fx.warn('circle', e, { r: 1.7 }) }) },
  metronome: shout, sentry: shout,
  guard: sword, pike: (e, d, G) => ACTS.halberd(e, d, G), cog: dart(.42, 3.6), crumbling: dart(.4, 3.2), blot: dart(.45, 3.2), stray: dart(.42, 4), beetle: (e, d, G) => ACTS.goat(e, d, G), walker: (e, d, G) => { e.cd = rand(1.2, 2.2); e.hand++; e.fan(e.hand % 2 ? 'a' : 'b', .8, 3, .9, e.K.dm, { rest: .9 }); e.growl(.6) },
  // two leaps, the second one round your side
  panther: e => { e.cd = rand(2, 3); e.leapAt(.55, 6.6, .38, { rest: .05, then: () => { if (e.live()) e.leapAt(.34, 5, .3, { rest: .9 }) } }); e.growl(1.1) },
  owlet: (e, d, G) => { e.cd = rand(2.2, 3.4); e.wind(null, .7, () => { e.shots(5, .3, 7); G.sound.play('tick', { p: e, rate: .8 }) }, { rest: .6 }) },
  amberant: (e, d, G) => { e.cd = rand(1.4, 2.4); d < 2.4 ? e.stab(null, .5, 2.6, .7, e.K.dm, { step: 6 }) : e.leapAt(.6, 6.5, .45, { rest: .8 }); e.growl(1.2) },
  // it stabs, and then its needle is stuck in the floor
  sting: (e, d, G) => { e.cd = rand(1.8, 2.8); e.leapAt(.6, 7, .32, { rest: 1.5, then: () => { e.lift = .1; G.fx.sparksAt(e.x, e.y + .2, e.z, 8, [1, .85, .6], 4, .1); G.sound.play('parry', { p: e, v: .5 }) } }); e.growl(1.8, .3) },
  // a thread that pulls you to it, and then all its legs
  weaver: (e, d, G) => { e.cd = rand(2.2, 3.4); const stomp = () => { const w = G.fx.warn('circle', e, { r: 3 }); e.wind(null, .75, () => { G.sound.play('slam', { p: e }); G.shake(.4); G.fx.ring(e, 3, e.K.c, .3); G.fx.puff(e.x, e.y + .2, e.z, 8, G.realm.dust, 1.1, 3.5, .5); G.each(H => dist(e, H) < 3.2 && H.hurt(e.K.dm, e, e.K.n)) }, { rest: 1.2, warn: w }) }; if (d < 3.2) { stomp(); return } const a = e.face = dirTo(e, G.hero); e.wind(null, .65, () => { const p = { x: e.x, y: e.y + 1.4, z: e.z }, H = G.hero; G.fx.beam(p, { x: e.x + Math.sin(a) * 9, y: e.y + 1, z: e.z + Math.cos(a) * 9 }, .16, [.95, .95, 1], .4); if (G.onStrip(e, a, 9, .5) && H.dashT <= 0 && H.inv <= 0) { G.hud.number(H, 'Caught', 'dot'); H.kx += Math.sin(a + Math.PI) * d * 5; H.kz += Math.cos(a + Math.PI) * d * 5 } stomp() }, { rest: .01, warn: G.fx.warn('strip', e, { r: 9, dir: a, wide: .5 }) }); e.growl(.7) },
  folded: (e, d, G) => { e.cd = rand(1.4, 2.4); if (Math.random() < .5) e.stab(null, .5, 4.4, .45, e.K.dm, { step: 7, rest: .7 }); else e.leapAt(.5, 5.6, .34, { rest: .8 }); e.growl(1.4) },
  inkpot: (e, d, G) => { e.cd = rand(2.2, 3.2); e.wind(null, .6, () => G.lob(e, { x: G.hero.x + G.hero.vx * .5, z: G.hero.z + G.hero.vz * .5 }, 1.3, e.K.dm, { t: .9, by: e.K.n, c: e.K.c }), { rest: .6 }) },
  // it jumps and falls open, bites three times, or lets its pages fly
  bookmaw: (e, d, G) => { e.cd = rand(2, 3); const m = Math.random(); if (d > 3.4 || m < .3) { const p = G.realm.fit({ x: G.hero.x, z: G.hero.z }, e.r, G.realm.lock), w = G.fx.warn('circle', p, { r: 2.2 }); e.wind(null, .7, () => { const w2 = G.fx.warn('circle', p, { r: 2.2 }); w2.set(1); e.clean = () => w2.done(); e.hop = { a: { x: e.x, z: e.z }, b: p, t: 0, m: .42, h: 3, f: () => { w2.done(); G.sound.play('slam', { p: e }); G.shake(.3); G.fx.ring(p, 2.4, e.K.c, .3); e.shots(8, 0, 5.4); G.each(H => dist(p, H) < 2.3 && H.hurt(e.K.dm, p, e.K.n)) } } }, { rest: 1.3, warn: w }) } else if (m < .55) e.wind(null, .7, () => e.shots(7, .2, 7), { rest: .8 }); else { let n = 0; const bite = () => e.stab(null, n ? .36 : .6, 2.8, .9, e.K.dm, { step: 5, rest: ++n < 3 ? .02 : 1.2, then: () => { if (n < 3 && e.live()) bite() } }); bite() } e.growl(.6) },
  censor: (e, d, G) => { e.cd = rand(2.2, 3.4); if (Math.random() < .5) e.wind('throw', .7, () => { for (let i = 0; i < 3; i++) G.fx.wait(i * .2, () => { if (e.live()) G.lob(e, { x: G.hero.x + rand(-1.6, 1.6), z: G.hero.z + rand(-1.6, 1.6) }, 1.1, e.K.dm, { t: .8, by: e.K.n, quiet: 1 }) }) }, { rest: .9 }); else e.wind('cast', .8, () => e.shots(5, .22, 7.5), { rest: .8 }); e.growl(.8) },
  bigblot: (e, d, G) => { e.cd = rand(2, 3.2); const p = G.realm.fit({ x: G.hero.x + G.hero.vx * .3, z: G.hero.z + G.hero.vz * .3 }, e.r, G.realm.lock), w = G.fx.warn('circle', p, { r: 2.1 }); e.wind(null, .75, () => { const w2 = G.fx.warn('circle', p, { r: 2.1 }); w2.set(1); e.clean = () => w2.done(); e.hop = { a: { x: e.x, z: e.z }, b: p, t: 0, m: .5, h: 3.4, f: () => { w2.done(); G.sound.play('slam', { p: e, rate: .8 }); G.shake(.35); G.rule?.blot?.(p, 1.6); G.each(H => dist(p, H) < 2.2 && H.hurt(e.K.dm, p, e.K.n)); G.ring(p, 6.5, 6, e.K.dm * .8, { by: e.K.n, c: [.5, .3, .9] }) } } }, { rest: 1.3, warn: w }) },
  // straight across the paper, and back again
  scribble: e => { e.cd = rand(1.9, 2.8); e.leapAt(.5, 8, .42, { rest: .05, then: () => { if (e.live()) e.leapAt(.36, 8, .42, { rest: .9 }) } }); e.growl(1.3) },
  papercrane: (e, d, G) => { e.cd = rand(2, 3); e.leapAt(.6, 8, .44, { rest: 1 }); G.sound.play('shot', { p: e, v: .4, rate: 1.4 }) },
  compass: (e, d, G) => { e.cd = rand(1.8, 2.8); if (Math.random() < .5) e.stab('a', .6, 4, .55, e.K.dm, { step: 6, rest: .9 }); else e.wind('b', .85, () => { e.twist = 5; G.sound.play('heavy', { p: e, rate: 1.2 }); G.fx.slash(e, e.face, { r: 3.4, wide: 6.2, col: e.K.c, t: .35 }); G.each(H => dist(e, H) < 3.6 && H.hurt(e.K.dm, e, e.K.n)) }, { rest: 1.1, warn: G.fx.warn('circle', e, { r: 3.4 }) }); e.growl(.9) },
  runner: (e, d, G) => { e.cd = rand(1.5, 2.5); if (d > 2.6) e.leapAt(.45, 6.6, .34, { name: 'c', rest: .6 }); else claws(e, d, G); e.growl(1.2) },
  buzz: (e, d, G) => { e.cd = rand(2, 3.2); e.wind(null, .55, () => { for (let i = 0; i < 3; i++) G.fx.wait(i * .16, () => { if (e.live()) e.shots(2, .3, 7.6) }) }, { rest: .7 }) },
  starmoth: (e, d, G) => { e.cd = rand(1.8, 2.8); if (d < 6.5 && Math.random() < .5) e.leapAt(.5, 6, .4, { rest: .7 }); else e.wind(null, .6, () => e.shots(5, .2, 6.8), { rest: .6 }) },
  imp: (e, d, G) => { if (d < 2.2) { claws(e, d, G); return } e.cd = rand(1.4, 2.4); e.leapAt(.5, 5.6, .4, { name: 'c', rest: .7 }); e.growl(1.5, .35) },
  bat: dart(.45, 6.5), moth: (e, d, G) => { e.cd = rand(1.8, 2.8); e.leapAt(.55, 6.4, .42, { rest: .5, then: () => G.fire(G.realm.fit(e, .3), 2.4, { foe: e.K }) }); e.growl(1.5, .25) },
  crane: (e, d, G) => { e.cd = rand(2, 3.2); e.wind(null, .65, () => { G.sound.play('shot', { p: e, v: .5, rate: 1.3 }); const a = dirTo(e, G.hero); for (let i = -1; i < 2; i++) G.shot({ x: e.x, z: e.z, d: a + i * .24, v: 7, r: .25, life: 3, dm: e.K.dm, c: e.K.c, kind: 'paper', by: e.K.n }) }, { rest: .6 }) },
  // straight at you like a pin, and then it needs a moment
  wasp: (e, d, G) => { e.cd = rand(1.8, 2.8); e.leapAt(.6, 8, .34, { rest: 1.3 }); e.growl(1.8, .3) },
  // it tips over, and the wax falls on whoever stands below
  crow: (e, d, G) => { e.cd = rand(2.2, 3.2); if (Math.random() < .5) e.wind(null, .7, () => { for (let i = 0; i < 3; i++) G.fx.wait(i * .22, () => { if (e.live()) G.lob(e, { x: G.hero.x + rand(-1.4, 1.4), z: G.hero.z }, 1.1, e.K.dm, { t: .8, by: 'the hot wax', c: e.K.c, quiet: 1, floor: i ? 0 : 2 }) }) }, { rest: .7 }); else e.wind(null, .6, () => { for (let i = 0; i < 8; i++) G.shot({ x: e.x, z: e.z, d: i * TAU / 8, v: 5, r: .24, life: 3, dm: e.K.dm, c: e.K.c, kind: 'candle', by: e.K.n }) }, { rest: .7 }) },
  // the eye drags you in, then bursts. Dash out
  pull: (e, d, G) => { e.cd = rand(2.6, 3.8); G.sound.play('power', { p: e, rate: .7, v: .7 }); const w = G.fx.warn('circle', e, { r: 3.4 }); e.wind(null, 1.7, () => { G.fx.boom(e.x, e.y + .8, e.z, 3, e.K.c, .6); G.sound.play('boom', { p: e }); G.shake(.4); G.each(H => dist(e, H) < 3.6 && H.hurt(e.K.dm, e, e.K.n)) }, { rest: 1.3, warn: w }); e.winding = dt => { G.each(H => { const q = dist(e, H); if (q < 9 && q > .6 && H.dashT <= 0) { const a = dirTo(H, e), k = 3.3 * dt; H.x += Math.sin(a) * k; H.z += Math.cos(a) * k } }); if (Math.random() < .5) { const b = rand(0, TAU); G.fx.beam({ x: e.x + Math.sin(b) * 3.4, y: e.y + .5, z: e.z + Math.cos(b) * 3.4 }, { x: e.x + Math.sin(b) * 1.6, y: e.y + 1, z: e.z + Math.cos(b) * 1.6 }, .06, e.K.c, .16) } } }
}
