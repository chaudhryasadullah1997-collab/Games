// The one you play: how it runs, looks, dashes and takes a blow. What its weapons do is in arms.js.
import { Body, dirTo } from './body.js'
import { Vector3 } from '@babylonjs/core/Maths/math.vector.js'
import { Trail } from './fx.js'
import { HEROES, WEAPONS, SPELLS, U } from './data.js'
import { GRIP, heroMoves } from './moves.js'
import { Rig } from './rig.js'
import { pace, wait } from './loot.js'
import { outfit, skill } from './keep.js'
import { strike, gun, release, special, spell, bigMove } from './arms.js'
import { clamp, dist, ease, turn } from './math.js'

export class Hero extends Body {
  constructor (G, cls, weapon, stock, held) {
    super(G, 'hero', stock, 2, GRIP[weapon]); this.cls = cls; this.H = HEROES[cls]; this.weapon = weapon; this.w = WEAPONS[weapon]; this.spell = this.H.s; this.moves = stock.moves.n; this.arm(held, weapon, GRIP[weapon]?.pair); this.trail = new Trail(G.fx, this.w.c, this.tip * .15, this.tip); this.quick = 24; this.reset()
  }
  reset () { const O = outfit(this.G.save, this.H, this.G.run?.vows); this.up = O.up; this.rule = O.rule; this.most = O.most; this.revive = O.revive; this.curse = {}; this.mhp = this.hp = O.mhp; this.flasks = O.flasks; this.big = 0; this.fresh() }
  get flasks () { return this.wine } set flasks (n) { this.wine = Math.min(n, this.most) }
  // the big move fills
  fill (n) { this.big = Math.min(100, this.big + n * this.up.fuse) }
  fresh () { this.atk = null; this.charge = -1; this.dashT = 0; this.dashes = this.up.dash; this.dashCd = 0; this.inv = 0; this.scd = this.ecd = 0; this.bufHit = this.bufDash = 0; this.combo = this.comboT = 0; this.dead = false; this.fightT = this.stepT = this.hits = this.blows = this.edge = this.triple = 0; this.look.gone = 0; this.drink = this.guardT = this.turnT = this.hidden = this.ghosts = this.stillT = this.farT = this.chain = this.chainT = this.twinT = 0; this.stuckT = this.climb = this.again2 = 0; this.wardT = 10; this.lances = []; this.vx = this.vz = this.kx = this.kz = 0; this.rig.acts = []; this.bare(false) }
  // another weapon in the hand. What was held once is kept, so that changing over costs nothing
  grasp (weapon) {
    const G = this.G, K = this.kept ??= {}, s = G.heroes[this.cls]; if (weapon === this.weapon) return; this.bare(false); K[this.weapon] = { held: this.held, tip: this.tip, spin: this.spin, glass: this.glass, moves: this.moves, rig: this.rig }; for (const h of this.held) h.setEnabled(false); this.weapon = weapon; this.w = WEAPONS[weapon]; this.lv = null
    if (K[weapon]) Object.assign(this, K[weapon]); else { this.spin = this.glass = undefined; const m = heroMoves(s, G.film, weapon, s.film); this.arm(s.arms[weapon], weapon, GRIP[weapon]?.pair); this.rig = new Rig(this.nodes, m.own, m.clips, GRIP[weapon]); this.moves = m.n; G.lists() }
    for (const h of this.held) h.setEnabled(true); this.trail.dispose(); this.trail = new Trail(G.fx, this.w.c, this.tip * .15, this.tip); this.atk = null; this.charge = -1; this.combo = 0; this.climb = 0
  }
  get mouse () { return !this.G.many && this.G.input.mode === 'keys' } // together there is one mouse and nobody aims with it
  has (k) { return this.G.taken?.[k] }
  // who the next blow is for. Near you it is whoever is nearest, wherever you run; further away, whoever you push towards
  aim (I, far = Math.max(4.6, (this.reach ?? 0) + 1.6)) {
    const G = this.G; let want = this.face, free = true, mouse = false; if (I.ax || I.ay) { want = Math.atan2(I.ax, I.ay); free = false } else if (this.mouse) { want = dirTo(this, G.pointer); mouse = true; free = false } else if (I.x || I.y) want = Math.atan2(I.x, I.y)
    let best = null, bs = 9; for (const e of G.save.aim ? G.foes : []) { if (!e.live()) continue; const d = dist(e, this) - e.r; if (d > far) continue; const a = Math.abs(turn(want, dirTo(this, e))); if (!free && a > (mouse ? .75 : .6)) continue; const s = d / far + (free ? (d < 1.9 ? a * .12 : a * (far > 8 ? .3 : .75)) : a); if (free && far < 8 && d > 2.4 && a > 1.25) continue; if (s < bs) { bs = s; best = e } }
    return { dir: best ? dirTo(this, best) : want, foe: best }
  }
  // the place that a thrown thing should come down
  spot (q, far = 7.5) { const G = this.G; if (this.mouse && !q.foe) { const p = G.pointer, d = Math.min(far, dist(p, this)), a = dirTo(this, p); return G.realm.fit({ x: this.x + Math.sin(a) * d, z: this.z + Math.cos(a) * d }, .2, G.k) } if (q.foe && dist(q.foe, this) < far + 3) return { x: q.foe.x, y: q.foe.y, z: q.foe.z }; return G.realm.fit({ x: this.x + Math.sin(q.dir) * 4.5, z: this.z + Math.cos(q.dir) * 4.5 }, .2, G.k) }
  tick (dt, I) {
    const X0 = this.x, Z0 = this.z, G = this.G, R = G.realm, P0 = this.up, W = this.w; for (const k of ['stuckT', 'inv', 'scd', 'ecd', 'bufHit', 'bufDash', 'comboT', 'fightT', 'drink', 'guardT', 'turnT', 'hidden', 'chainT', 'twinT', 'wardT']) this[k] = Math.max(0, this[k] - dt); if (this.chainT <= 0) this.chain = 0
    const nodeAt = { x: this.x, y: this.y + 1.2, z: this.z }; if (this.dead) { this.rig.update(dt, 0, 0); this.place(dt); this.trail.tick(dt, this.nodes.weapon, nodeAt); return }
    if (this.dashes < P0.dash && (this.dashCd += dt) > .75) { this.dashCd = 0; this.dashes++ }
    if (this.curse.thirst && G.fight && this.hp > this.mhp * .3) this.hp -= dt * 1.1
    const holds = W.k === 'maul' || W.k === 'bow', open = !this.atk || (this.atk.done && this.atk.t > this.atk.d * (this.atk.full ? 1 : .62))
    if (I.press.hit || (I.down('hit') && this.bufHit <= 0 && !this.atk)) this.bufHit = .22; if (I.press.dash) this.bufDash = .16
    const going = Math.hypot(I.x, I.y), run = 5.1 * this.H.sp * P0.speed * (G.fight ? 1 + .1 * G.colour : 1.25), A = this.atk
    // you always run where you push, also in the middle of a blow
    const slow = this.stuckT > 0 ? 0 : this.charge >= 0 ? .62 : A ? (A.big ? (A.t < A.h + .1 ? .5 : .8) : .78) : this.drink > 0 ? .55 : 1, k = ease(dt, going ? 16 : 18); if (R.flat) R.run(this, dt, I, slow); else this.vx += (I.x * run * slow - this.vx) * k; if (!R.flat) this.vz += (I.y * run * slow - this.vz) * k
    if (this.bufDash > 0 && this.dashes > 0 && this.dashT <= .02 && this.stuckT <= 0) this.dash(going > .1 ? Math.atan2(I.x, I.y) : this.face)
    if (this.dashT > 0) { this.dashT -= dt; const s = 17 * (.45 + Math.max(0, this.dashT) / .19) * dt; this.x += Math.sin(this.dashD) * s; this.z += Math.cos(this.dashD) * s; this.ghostT = (this.ghostT ?? 0) - dt; if (this.ghostT <= 0) { this.ghostT = .03; G.fx.puff(this.x, this.y + .7, this.z, 1, W.c, .5, .4, .22); if (this.has('flame')) G.fire(this, 2.4) } if (this.cls === 'cutter' || this.rule.dancer) for (const e of [...G.foes]) if (e.live() && dist(e, this) < e.r + .5) { if (this.cls === 'cutter' && !e.K.boss) { e.face = e.yaw = this.dashD; e.dazed = .7 } if (this.rule.dancer && !this.cutBy.has(e)) { this.cutBy.add(e); G.hit(e, 20 * this.power(false), { dir: this.dashD, po: 1, soft: true, jump: true }) } } } else { this.x += (this.vx + this.kx) * dt; this.z += (this.vz + this.kz) * dt }
    const f = Math.exp(-8 * dt); this.kx *= f; this.kz *= f
    if (A) {
      if (A.foe && A.foe.live() && A.t < A.h && A.reach) { A.dir += turn(A.dir, dirTo(this, A.foe)) * ease(dt, 18); const gap = dist(A.foe, this) - A.foe.r - A.reach * .55, against = going > .2 && Math.abs(turn(Math.atan2(I.x, I.y), A.dir)) > 1.2; if (gap > 0 && !against) { const s = Math.min(gap, gap * dt / Math.max(A.h - A.t, dt), 13 * dt); this.x += Math.sin(A.dir) * s; this.z += Math.cos(A.dir) * s } }
      this.face = A.dir; A.t += dt * A.rate; if (!A.done && A.t >= A.h) { A.done = true; G.fx.src = A.src; A.hit?.(); G.fx.src = null } if (!A.trail && A.t > A.h - .07) { A.trail = true; if (!G.fx.dots && (W.k === 'melee' || W.k === 'maul')) this.trail.on = A.ribbon ?? .2 } if (A.t >= A.d) { this.atk = null; this.comboT = .55 }
    }
    if (R.flat) { this.y = 0; R.land(this, X0, Z0, dt) } else { const P = R.fit(this, .32); this.x = P.x; this.z = P.z; this.y += (P.y - this.y) * ease(dt, 20) }
    if (holds) this.hold(dt, I, open); else if (this.bufHit > 0 && open && this.dashT <= .03) { this.bufHit = 0; W.k === 'gun' ? gun(this, I) : strike(this, I) }
    const lv = this.lv ??= skill(G.save, this.weapon); if (this.again2 > 0) this.again2 -= dt; if (I.press.special && !R.hook && this.scd <= 0 && open) { G.fx.src = 'special'; special(this, I); this.scd *= wait(G, 'special'); if (lv > 2 && this.again2 <= 0) { this.again2 = this.scd; this.scd = .45 } this.scdM = this.scd; G.fx.src = null; if (lv > 1) this.follow = G.t + 4; if (this.rule.echo) this.ecd *= .3 }
    if (I.press.spell && this.ecd <= 0 && this.dashT <= 0) { G.fx.src = 'spell'; spell(this, I); this.ecd *= wait(G, 'spell'); this.ecdM = this.ecd; G.fx.src = null }
    if (I.press.big && this.big >= 100) bigMove(this, I)
    if (I.press.flask && G.task?.tw === 'dry') G.hud.number(this, 'Not in here', 'dot'); else if (I.press.flask && this.flasks > 0 && this.hp < this.mhp && this.drink <= 0) { this.flasks--; this.drink = .5; G.smell?.(this); this.heal(this.mhp * (.42 + this.up.sip)); G.sound.play('mend'); G.fx.ring(this, 2, [.6, 1, .7]); G.fx.sparksAt(this.x, this.y + 1, this.z, 14, [.6, 1, .7], 3, .1, { up: 1.2, grav: -2 }) }
    // where it looks: at whoever it fights for a moment longer, else where it runs
    const sp = this.dashT > 0 ? 7 : R.flat ? Math.abs(this.vx) : Math.hypot(this.vx, this.vz), up = R.flat && this.foot <= 0; this.stillT = sp > 1 ? 0 : this.stillT + dt; this.farT = sp > 2 ? Math.min(2, this.farT + dt) : Math.max(0, this.farT - dt * 3); if (!this.atk && this.charge < 0) { const near = this.fightT > 0 && this.mark?.live() && dist(this.mark, this) < (W.k === 'gun' ? 13 : 5.5); if (this.dashT > 0) this.face = this.dashD; else if (near) this.face = dirTo(this, this.mark); else if (R.flat) { if (Math.abs(this.vx) > .6) this.face = Math.sign(this.vx) * Math.PI / 2 } else if (sp > .6) this.face += turn(this.face, Math.atan2(this.vx, this.vz)) * ease(dt, 18) }
    this.rig.update(dt * (this.dashT > 0 ? .4 : up ? .3 : 1), up ? 6 : sp, R.flat ? (this.vx * Math.sin(this.face) < -.3 ? Math.PI : 0) : turn(this.yaw, Math.atan2(this.vx, this.vz)) * (sp > .3 ? 1 : 0)); this.place(dt); this.trail.tick(dt, this.nodes.weapon, { x: this.x, y: this.y + 1.2, z: this.z }); if (this.spin) this.spin.rotate(Z, -dt * (this.atk ? 24 : 4), 0)
    if (sp > 1 && !up && this.dashT <= 0 && (this.stepT += dt * sp) > 1.45) { this.stepT = 0; G.sound.play('step', { v: .35 }); if (R.wet(this.x, this.z)) { R.ripple(this); G.fx.sparksAt(this.x, this.y + .1, this.z, 4, [.35, .65, .65], 2, .06) } }
    this.beside(dt)
  }
  // the maul and the bow: hold, wait for the flash, let go
  hold (dt, I, open) {
    const G = this.G, W = this.w; if (this.charge < 0) { if (this.bufHit > 0 && open && this.dashT <= .03) { this.bufHit = 0; this.charge = 0; this.flashed = false; W.k === 'bow' ? this.rig.act('draw', { speed: .5 / W.hold }) : this.rig.act('atk0', { speed: .3 / W.hold, stop: .3 }) } return }
    const q = this.aim(I, W.k === 'bow' ? 14 : 5); this.face += turn(this.face, q.dir) * ease(dt, 20); this.mark = q.foe ?? this.mark; this.fightT = 1; this.charge = Math.min(1.4, this.charge + dt / W.hold * pace(G)); if (this.charge >= 1 && !this.flashed) { this.flashed = true; G.sound.play('tick'); G.fx.glint(this.x + Math.sin(this.face) * .6, this.y + 1.4, this.z + Math.cos(this.face) * .6, 1.2, [1, 1, 1]) }
    if (!I.down('hit') && this.charge > .12) { const c = this.charge; this.charge = -1; G.fx.src = 'hit'; release(this, q, Math.min(1, Math.max(.2, c)), c >= .95 && c < 1.3); G.fx.src = null }
  }
  dash (d) {
    const G = this.G; this.bufDash = 0; this.dashes--; this.dashT = .19; this.dashD = d; this.inv = Math.max(this.inv, .27); this.dashAt = G.t; this.cutBy = new Set(); this.perfect = false; this.atk = null; this.charge = -1; this.rig.act('dash', { whole: true, speed: 1.3 }); G.sound.play('dash', { v: .7 }); G.fx.puff(this.x, this.y + .2, this.z, 4, [.35, .5, .52], .5, 2, .35); G.realm.ripple(this, 1.3); this.after = G.t + .42; if (this.has('moon')) this.edge = Math.max(this.edge, 1)
  }
  begin (name, o) { const src = this.G.fx.src ?? 'hit', q = src === 'hit' ? pace(this.G) : 1; this.atk = { t: 0, rate: q, src, done: false, ...o }; this.charge = -1; this.fightT = 1.1; if (o.foe) this.mark = o.foe; this.reach = o.reach; if (name) this.rig.act(name, { whole: o.whole, speed: (o.speed ?? 1) * q }) }
  // how hard everything is right now
  power (first = true) {
    const G = this.G; let k = this.up.dmg * (this.curse.rust ? .8 : 1) * (1 + Math.min(.64, this.chain * .08)); if (G.inLight(this)) k *= this.cls === 'lamplighter' ? 1.35 : 1.2; k *= 1 + G.colour * (G.realm.id === 'quiet' ? .5 : .25); if (!first) return k
    if (this.edge > 0) { this.edge--; k *= 2 } if (this.follow > G.t && G.fx.src === 'hit') { this.follow = 0; k *= 2 } if (this.lv > 0 && G.t < this.after && G.fx.src === 'hit') k *= 1.6; if (this.triple) { this.triple = 0; this.hidden = 0; k *= 3 } if (this.has('run') && this.farT > .7) { this.farT = 0; k *= 1.7 } if (this.cls === 'watcher' && this.stillT > 1) { this.stillT = 0; k *= 1.6 } return k
  }
  // glass spears and your reflection go along with you
  beside (dt) {
    const G = this.G, L = this.lances; for (let i = L.length - 1; i >= 0; i--) { const s = L[i], a = G.t * 2.2 + i * 2.1; s.t -= dt; s.x += (this.x + Math.cos(a) * 1.1 - s.x) * ease(dt, 12); s.y = this.y + 1.7 + Math.sin(G.t * 3 + i) * .1; s.z += (this.z + Math.sin(a) * 1.1 - s.z) * ease(dt, 12); const e = s.t < 0 && G.near(s, 9); if (e) { G.shot({ x: s.x, y: s.y, z: s.z, d: dirTo(s, e), v: 17, r: .3, life: 1, dm: 42 * this.power(false), mine: true, kind: 'arrow', c: [.7, .95, 1], po: 2, kn: 3, pierce: true, soft: true }); G.sound.play('bow'); L.splice(i, 1) } else if (s.t < -6) L.splice(i, 1) }
    const T = G.twin; if (!T) return; const on = this.twinT > 0; if (T.on !== on) { T.show(on); if (on) T.at({ x: this.x, y: this.y, z: this.z }) } if (on) { const a = G.t * .9, x = this.x + Math.sin(a) * 2.1, z = this.z + Math.cos(a) * 2.1, q = G.realm.fit({ x, z }, .4), vx = (q.x - T.x) / Math.max(dt, .001), vz = (q.z - T.z) / Math.max(dt, .001); T.x += (q.x - T.x) * ease(dt, 8); T.z += (q.z - T.z) * ease(dt, 8); T.y = q.y; const e = G.near(T, 6); T.face = e ? dirTo(T, e) : this.face; T.look.gone = this.twinT < .5 ? 1 - this.twinT * 2 : 0; T.rig.update(dt, Math.min(5, Math.hypot(vx, vz) * .3), turn(T.yaw, Math.atan2(vx, vz))); T.place(dt) }
  }
  heal (n) { const w = this.hp; if (this.curse.dim) n *= .5; this.hp = Math.min(this.mhp, this.hp + n); if (this.hp - w >= 2) this.G.hud.number(this, '+' + Math.round(this.hp - w), 'mend') }
  hurt (dm, from, by) { return this.G.as(this, () => this.wound(dm, from, by)) }
  wound (dm, from, by) {
    const G = this.G; if (this.dead || G.state !== 'play') return false
    if (this.inv > 0) { if (G.t - (this.dashAt ?? -9) < .26 && !this.perfect) this.dodged(from); return false }
    const d0 = from ? dirTo(this, from) : 0; if (this.turnT > 0 && from) { this.turnT = 0; this.inv = .4; G.sound.play('parry'); G.stop(.09); G.shake(.3); G.fx.glint(this.x + Math.sin(d0) * .8, this.y + 1.2, this.z + Math.cos(d0) * .8, 1.8, [1, .9, .6]); G.hud.number(this, 'Turned', 'perfect'); if (from.live?.()) { from.drop(); G.stun(from, 1.4); G.hit(from, 30 * this.power(false), { po: 4, dir: d0, heavy: true }) } this.fill(10); return false }
    if (this.has('ward') && this.wardT <= 0) { this.wardT = 10; this.inv = .5; G.sound.play('parry', { v: .7 }); G.fx.ring(this, 2, [.7, .75, .9], .4); G.hud.number(this, 'Warded', 'perfect'); return false }
    dm *= G.mode.hurt * (1 + .18 * (G.run?.n ?? 0)) * this.up.take; if (G.k === G.end && G.run.vows?.includes('grudge')) dm *= 1.25; G.colour *= .6; if (this.curse.brittle) dm *= 1.33; if (G.task?.tw === 'brittle') dm *= 1.4; this.climb = 0; if (this.cls === 'leadsmith') dm *= .85; if (this.w.guard && from && Math.abs(turn(this.face, d0)) < 1.1) { dm *= this.w.guard; G.sound.play('parry', { v: .6, rate: .8 }) } dm = Math.max(1, Math.round(dm)); this.hp -= dm; this.inv = .55; this.by = by; const d = from ? d0 + Math.PI : this.face + Math.PI; this.kx += Math.sin(d) * 6; this.kz += Math.cos(d) * 6; this.blink(1, .25, .15, .9); if (!this.atk?.big && !this.w.guard) { this.atk = null; this.charge = -1; this.rig.act('hit', { speed: 1.2 }) } G.hud.number(this, dm, 'hurt'); G.hud.pain(); G.sound.play('hurt'); G.shake(.38); G.stop(.06); G.input.rumble(.7, .5, 160, this.dev); G.fx.sparksAt(this.x, this.y + 1.1, this.z, 10, [1, .3, .15], 5, .09)
    if (this.has('thorns')) G.arc(this, 0, 2.8, 9, 30 * this.power(false), { kn: 4, po: 1.5, soft: true })
    if (this.hp <= 0 && ((this.rule.pour && G.poured !== G.run.n) || this.revive > 0)) { if (this.rule.pour && G.poured !== G.run.n) G.poured = G.run.n; else this.revive--; this.hp = Math.round(this.mhp / 2); this.inv = 2.2; G.hud.number(this, 'Poured again', 'perfect'); G.sound.play('power'); G.fx.ring(this, 5, [1, .8, .45], .6); G.arc(this, 0, 4.5, 9, 40 * this.power(false), { soft: true, kn: 9, po: 4 }); return true }
    if (this.hp <= 0) { this.hp = 0; this.dead = true; this.atk = null; this.rig.act('death', { whole: true, hold: true }); G.fell() } return true
  }
  // out of a blow at the last moment. Every realm has its own answer to it
  dodged (from) {
    const G = this.G; this.perfect = true; this.edge = Math.max(1, this.edge); this.dashes = this.up.dash; this.fill(8); G.slowmo(.3, .42); G.hud.number(this, 'Perfect dodge', 'perfect'); G.sound.play('parry', { v: .8 }); G.fx.ring(this, 2.6, [.6, .95, 1], .4); G.fx.glint(this.x, this.y + 1.3, this.z, 1.4, [.6, .95, 1]); G.gift(this); if (this.has('mirror')) { const e = from?.live?.() ? from : G.near(this, 6); if (e) { this.twinT = Math.max(this.twinT, 1.2); G.fx.wait(.12, () => { if (e.live()) { G.fx.slash(e, dirTo(this, e), { r: 2, wide: 4, col: [.5, .9, .9] }); G.hit(e, 60 * this.power(false), { heavy: true, po: 4, kn: 4, dir: dirTo(this, e) }) } }) } }
  }
}
const Z = new Vector3(0, 0, 1)
