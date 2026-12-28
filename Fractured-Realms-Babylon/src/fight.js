// The rules of a fight: what a blow does, what flies, burns, rings and falls. Both sides use the same few things.
import { dirTo } from './body.js'
import { WEAPONS, BOONS, CURSES } from './data.js'
import * as Loot from './loot.js'
import { struck as keg } from './traps.js'
import * as Extra from './extra.js'
import { SIDE, TAU, clamp, dist, ease, pick, rand, turn } from './math.js'

const FIRE = [1, .46, .14], INK = [.6, .4, 1], WAIT = { brazier: 6, bell: 9, crystal: 8, hourglass: 9, pot: 13 }
export class Fight {
  nothing () { this.shots = []; this.rings = []; this.fires = []; this.tides = []; this.rim = null; this.frozen = 0; this.gloom = 0; this.ventT = 3; this.task = null; this.dareT = 0 }
  // ---- our blows ----
  // everyone within r, and no further aside than a from where it goes. Blows from the hand itself also wake what stands about
  arc (p, dir, r, a, dm, o = {}) {
    let n = 0; const from = { x: p.x, z: p.z }; for (const e of [...this.foes]) { if (!e.live()) continue; const d = dist(e, from) - e.r; if (d > r || (d > .35 && Math.abs(turn(dir, dirTo(from, e))) > a)) continue; this.hit(e, dm, { ...o, dir: dirTo(from, e) }); n++ }
    if (!o.soft) { for (const l of this.hall().lamps) if (dist(l.p, from) < r + .5 && (a > 3 || Math.abs(turn(dir, dirTo(from, l.p))) < a + .3)) this.touch(l, dir); keg(this, from, r); this.rule?.struck?.(from, r, dir, a); if (n) this.felt(o) } else if (r > 1.4) keg(this, from, r * .8); return n
  }
  line (p, a, len, w, dm, o = {}) { const L = []; for (const e of [...this.foes]) if (e.live() && this.inStrip(e, p, a, len, w + e.r)) { this.hit(e, dm, { ...o, dir: a }); L.push(e) } if (!o.soft) { for (const l of this.hall().lamps) if (this.inStrip(l.p, p, a, len, w + .4)) this.touch(l, a); for (const q of this.kegs) if (q.on && this.inStrip(q, p, a, len, w + .4)) keg(this, q, .1); this.rule?.struck?.({ x: p.x + Math.sin(a) * len * .5, z: p.z + Math.cos(a) * len * .5 }, len * .5, a, 9) } if (L.length && !o.soft) this.felt(o); return L }
  beam (H, d, len, dm, c, o = {}) { const at = k => ({ x: H.x + Math.sin(d) * k, y: H.y + 1.15, z: H.z + Math.cos(d) * k }), w = o.wide ?? .16; this.fx.beam(at(.6), at(len), w * 1.6, c, o.heavy ? .3 : .12); this.fx.beam(at(.6), at(len), w * .5, [1, 1, 1], o.heavy ? .22 : .09); this.line(H, d, len, w + .15, dm, o) }
  felt (o) { this.stop(o.heavy ? .085 : o.small ? .012 : .045); this.shake(o.heavy ? .3 : o.small ? .04 : .14); this.input.rumble(o.heavy ? .6 : .2, .35, o.heavy ? 120 : 60, this.hero.dev) }
  blast (p, r, dm, o = {}) { const H = this.hero, c = o.c ?? [1, .5, .2]; dm *= H.cls === 'kindler' ? 1.25 : H.cls === 'leadsmith' ? 1.4 : 1; this.fx.boom(p.x, (p.y ?? 0) + .8, p.z, r, c); this.fx.ring(p, r + .3, c, .35); this.sound.play('boom', { p }); this.shake(.2); this.realm.ripple(p, 2); Extra.shove(p, r * 1.7, Math.min(1.4, .5 + dm / 60)); if (dm > 34) Extra.crumble(this, p, 3); return this.arc(p, 0, r, 9, dm, { heavy: true, ...o }) }
  // it comes down from above: first a circle, then the blow
  fall (p, r, dm, c, t, o = {}) { const w = this.fx.warn('ring', p, { r, col: c }), y = p.y ?? 0; this.fx.run(t, u => { w.set(.75 - u * .7); const k = 1 - u, q = { x: p.x + k * 2.5, y: y + .5 + k * 9, z: p.z - k * 2 }; this.fx.beam({ x: q.x + .5, y: q.y + 1.9, z: q.z - .4 }, q, o.big ? .9 : .28, c, .07) }, () => { w.done(); if (r > 2.2) Extra.play(this, 'burst', { ...p, y: y + .4 }, r * .55); this.blast(p, r, dm, { ...o, c }); o.end?.(p) }) }
  // a ring that grows. mine: it hurts them. by: it hurts you, unless you dash through it
  ring (p, R, v, dm, o = {}) { const w = this.fx.take(this.fx.warns), q = { x: p.x, y: p.y ?? 0, z: p.z }; this.fx.shape(w, 'sound', q, { r: .3, col: o.c }); if (!o.by && o.weapon) this.arc(p, 0, .5, 9, 0, { ghost: true }); this.rings.push({ who: this.me, src: this.fx.src, ...o, ...q, w, r: .4, R, v, dm, seen: new Set() }) }
  shot (s) { if (this.shots.length < 90) this.shots.push({ who: this.me, t: 0, y: 1, src: this.fx.src, ...s, ...(SIDE.on && { y: 1 }) }) }
  clearShots (p, r) { this.shots = this.shots.filter(s => s.mine || dist(s, p) > r); for (const w of this.rings) if (w.by && dist(w, p) < r) w.r = w.R }
  // the floor burns there for t seconds. foe: it burns you
  fire (p, t, o = {}) { const q = this.realm.fit(p, .1, this.k); if (dist(q, p) > .8) return; const L = this.fires, near = L.find(f => !!f.foe === !!o.foe && dist(f, q) < .5); if (near) { near.t = Math.max(near.t, t); return } if (L.length > 17) L.shift(); L.push({ who: this.me, x: q.x, y: q.y, z: q.z, t, m: t, c: o.c ?? FIRE, ink: o.c === INK || o.c?.[2] === 1, dm: o.dm ?? 6 * this.hero.up.dmg, foe: o.foe, n: 0, s: rand(0, 9) }) }
  well (p, t, end) { this.sound.play('power', { rate: .8 }); this.fx.ring(p, 4.5, this.hero.w.c, t); this.fx.run(t, (_, dt) => { for (const e of this.foes) if (e.live() && dist(e, p) < 5.2) { const a = dirTo(e, p), k = Math.min(dist(e, p), (e.K.boss ? .6 : 7.5) * dt); e.x += Math.sin(a) * k; e.z += Math.cos(a) * k } if (Math.random() < .5) { const b = rand(0, TAU); this.fx.beam({ x: p.x + Math.sin(b) * 4, y: p.y + .4, z: p.z + Math.cos(b) * 4 }, { x: p.x + Math.sin(b) * 2, y: p.y + .9, z: p.z + Math.cos(b) * 2 }, .07, this.hero.w.c, .15) } }, end) }
  pull (p, r, v) { for (const e of this.foes) if (e.live() && dist(e, p) < r) { const a = dirTo(e, p), k = Math.min(v, Math.max(0, dist(e, p) - 1.4) * 7) * (e.K.boss ? .15 : 1); e.kx += Math.sin(a) * k; e.kz += Math.cos(a) * k } }
  draw (e, p, v) { const a = dirTo(e, p), k = Math.max(0, dist(e, p)) * 7; e.kx = Math.sin(a) * Math.min(k, v * 9); e.kz = Math.cos(a) * Math.min(k, v * 9); this.stun(e, .4) }
  flow (n) { this.colour = Math.min(1, this.colour + n * (this.hero.rule.echo ? .5 : 1)) }
  stun (e, t) { if (!e.live()) return; if (e.K.boss) { if (t > .5) e.po += 3; return } if (this.t < e.freeT) return; if (e.stunT > 0 && this.t - e.heldT > 2.4) { e.stunT = Math.min(e.stunT, .1); e.freeT = this.t + 2; e.cd = 0; this.hud.number(e, 'Breaks free', 'dot'); return } if (this.hero.cls === 'bellringer') t *= 1.5; if (e.stunT <= 0) { e.heldT = this.t; e.drop(); e.state = 'stun'; this.fx.glint(e.x, e.y + e.size + .2, e.z, .8, [1, .9, .5], .3) } e.stunT = Math.max(e.stunT, t) }
  float (e, t) { e.floatT = t; if (e.K.boss) { e.po += 8; return } this.stun(e, t) }
  chill (e, n = 1) { if (!e.live() || e.iceT > 0) return; e.cold = 2.2; e.chillN += n; if (e.chillN < 8) return; e.chillN = 0; e.iceT = e.K.boss ? .7 : 1.7; if (!e.K.boss) this.stun(e, e.iceT); this.sound.play('shatter', { p: e, v: .5, rate: 1.4 }); this.hud.number(e, 'Frozen', 'perfect') }
  near (p, r) { let b = null, d = r; for (const e of this.foes) if (e.live() && dist(e, p) < d) { d = dist(e, p); b = e } return b }

  hit (e, dm, o = {}) {
    if (!e.live() || o.ghost) return; if (!o.jump && !o.dot && this.fx.src === 'hit' && e.guards?.(o)) { dm *= .2; o = { ...o, po: .3, kn: 0, stun: 0, small: true } } const H = this.hero, U = H.up, K = e.K, T = this.taken, src = o.jump || o.dot ? null : this.fx.src; if (K.stone) { e.blink(1, 1, 1, .3); if (Math.random() < .3) this.hud.number(e, 'Feels nothing', 'dot'); return } if (src) { dm *= Loot.harder(this, src); if (H.climb && src === 'hit') dm *= 1 + H.climb * .05; const k = this.facets[src] === 'fault' ? (src === 'hit' ? 1.5 : 2) : 1, m = src === 'hit' ? this.gear.m.po ?? 0 : 0; if (k > 1 || m) o = { ...o, po: (o.po ?? 1) * k * (1 + m) } } if (this.task?.tw === 'brittle') dm *= 1.4; if (this.foes.some(f => f !== e && f.powers?.has('Warding') && f.live() && dist(f, e) < 5)) dm *= .5; if (o.back && Math.abs(turn(e.yaw, o.dir ?? 0)) < 1.15) { dm *= o.back; o.crit ??= true }
    if (o.dot) dm *= U.dot; const crit = !o.dot && !H.rule.drop && (o.crit || Math.random() < U.crit); if (crit) dm *= 2; if (e.stunT > 0) dm *= 1.5; if (o.snip && !K.boss && e.hp < e.mhp * o.snip) dm = Math.max(dm, e.hp + 1); if (T.reap && !o.dot && !K.boss && e.hp - dm < e.mhp / 6) dm = Math.max(dm, e.hp)
    dm = Math.max(1, Math.round(dm * rand(.93, 1.07))); if (e.shield > 0) { const s = Math.min(e.shield, dm); e.shield -= s; dm -= s; if (e.shield <= 0) { this.sound.play('shatter', { p: e }); this.fx.sparksAt(e.x, e.y + 1.2, e.z, 14, [.6, .8, 1], 7, .13, { shard: true }) } } e.hp -= dm; if (e.K.boss && e.stage < 3) e.hp = Math.max(e.hp, e.mhp * [.6, .27][e.stage - 1]); this.hits++
    const c = { x: e.x, y: e.y + e.lift + e.size * .55, z: e.z }; this.hud.number(e, dm, o.dot ? 'dot' : crit ? 'crit' : o.heavy ? 'heavy' : o.small ? 'small' : ''); if (o.dot) { if (e.hp <= 0) this.kill(e, o); return }
    e.blink(1, .92, .8, K.boss ? .16 : o.small ? .25 : .5); const d = o.dir ?? 0, kn = (o.kn ?? 0) * U.kn * (K.boss ? .12 : e.state === 'wind' ? .55 : 1) * (K.kn ?? 1); e.kx += Math.sin(d) * kn; e.kz += Math.cos(d) * kn
    this.fx.sparksAt(c.x - Math.sin(d) * e.r * .6, c.y, c.z - Math.cos(d) * e.r * .6, o.heavy ? 15 : o.small ? 3 : 8, crit ? [1, .95, .6] : [1, .66, .3], o.heavy ? 9 : 6, .1, { dir: d, up: .5 }); if (!o.small) this.fx.glint(c.x - Math.sin(d) * e.r, c.y, c.z - Math.cos(d) * e.r, o.heavy ? 1.1 : .7, [1, .85, .6], .14); this.sound.play('hit', { p: e, v: o.heavy ? 1 : o.small ? .4 : .8, rate: o.heavy ? .8 : 1 }); if (crit) this.sound.play('crit', { p: e, v: .5 }); if (o.heavy) this.sound.play('finish', { p: e, v: .35 })
    H.fill((o.heavy ? 5 : o.small ? .7 : 2.6) * (this.inLight(H) ? 1.3 : 1)); this.flow(o.heavy ? .045 : o.small ? .008 : .025)
    if (o.burn || T.fire || (this.rule?.burns && src)) { e.burnT = Math.max(e.burnT, +o.burn || 2.5); if (e.chillN > 0 && !o.jump) { e.chillN = 0; e.cold = 0; this.fx.puff(e.x, e.y + 1, e.z, 4, [.7, .75, .78], .9, 1.5, .5); this.fx.wait(0, () => this.arc(e, 0, 1.8, 9, 16 * U.dmg, { soft: true, jump: true, po: 1 })) } } if (T.frost && !o.small) this.chill(e, 1); if (T.bleed) e.bleedT = 4
    if (src) Loot.struck(this, e, src, dm, o); const n = ++H.hits; if (T.storm && !o.jump && n % 6 === 0) { this.sound.play('bell', { v: .4, rate: 2 }); this.others(e, 6, 3).forEach(f => { this.fx.beam(c, { x: f.x, y: f.y + 1.2, z: f.z }, .13, [.6, .85, 1], .2); this.fx.glint(f.x, f.y + 1.2, f.z, 1.3, [.6, .85, 1]); this.hit(f, 24 * U.dmg, { jump: true, po: 1, dir: dirTo(e, f) }) }) }
    if (T.thread && !o.jump) this.others(e, 7, 2).forEach(f => { this.fx.beam(c, { x: f.x, y: f.y + 1, z: f.z }, .05, [1, .25, .3], .16); this.hit(f, dm * .33, { jump: true, small: true, dir: dirTo(e, f) }) })
    if (H.cls === 'glassblower' && !o.jump && n % 6 === 0) this.fx.wait(.03, () => { this.fx.boom(H.x, H.y + .8, H.z, 1.9, FIRE, .4); this.arc(H, 0, 2.3, 9, 22 * U.dmg, { soft: true, jump: true, burn: 2, kn: 2, po: 1 }) })
    if (e.hp <= 0) { this.kill(e, o); return }
    e.po += (o.po ?? 1) * U.po; if (e.stunT <= 0 && e.po >= K.po && !e.hop) { this.crack(e, o); return }
    if (!K.boss && (o.heavy || e.state !== 'wind') && e.stunT <= 0 && !o.small) { if (o.heavy && !(K.iron && e.state === 'wind')) { e.drop(); e.state = 'rest'; e.st = .45; e.cd = Math.max(e.cd, .5); if (o.up && !K.fly) e.vy = o.up } if (e.rig && e.state !== 'wind') e.rig.act('hit', { speed: 1.1, whole: true }); else e.lean = -.3 } if (o.stun) this.stun(e, o.stun)
  }
  others (e, r, n) { return this.foes.filter(f => f !== e && f.live() && dist(f, e) < r).sort((a, b) => dist(a, e) - dist(b, e)).slice(0, n) }
  // its stance breaks: it stands open, and everything hurts it half as much again
  crack (e, o = {}) { const K = e.K; e.po = 0; Loot.cracked(this, e); e.drop(); e.state = 'stun'; e.stunT = Math.max(e.stunT, K.boss ? 2.4 : 1.5); e.ring?.done(); const r = e.ring = this.fx.warn('gold', e, { r: e.r + (K.boss ? 1.9 : .8), col: [1, .74, .3] }), t = e.stunT; this.fx.run(t, v => { if (e.ring === r) { r.set(1 - v); r.m.position.x = e.x; r.m.position.z = e.z } }); this.sound.play('shatter', { p: e, v: .7 }); this.hud.number(e, 'Broken', 'open'); this.fx.sparksAt(e.x, e.y + e.lift + e.size * .55, e.z, 12, K.c, 7, .13, { shard: true }); e.rig?.act('hit', { speed: .5, whole: true }); e.lean = -.4; if (o.up && !K.boss) e.vy = o.up }
  kill (e, o = {}) {
    if (e.dead) return; const K = e.K, H = this.hero, U = H.up, T = this.taken, d = o.dir ?? 0, p = { x: e.x, y: e.y, z: e.z }, burning = e.burnT > 0; e.dead = true; e.drop(); e.ring?.done(); e.ring = null; this.foes = this.foes.filter(f => f !== e); this.kills++; this.rule?.fell?.(e); if (!o.self) this.save.used[H.weapon] = (this.save.used[H.weapon] ?? 0) + 1; if (this.dareT > 0) this.dareN--; e.over = !!o.over; if (!o.over) { e.kx += Math.sin(d) * (K.boss ? 0 : 5); e.kz += Math.cos(d) * (K.boss ? 0 : 5) }
    const y = e.y + e.lift + e.size * .5; this.fx.sparksAt(e.x, y, e.z, K.boss ? 60 : K.small ? 10 : 18, K.c, K.boss ? 12 : 8, K.boss ? .22 : .15, { shard: true, life: .9 }); this.fx.sparksAt(e.x, y, e.z, 12, [1, .6, .25], 6, .1); this.fx.flash(e.x, y, e.z, [1, .7, .4], 6, 3, .3); if (!K.ghost && !e.over && !(K.small)) Extra.crumble(this, p, K.boss ? 14 : 4, 'stone', d); this.sound.play('fell', { p: e }); this.sound.play('shatter', { p: e, v: .5 }); this.realm.wave(e, [1, .62, .3], K.boss ? 2.5 : .8)
    if (U.leech) H.heal(U.leech); if (H.w.life) H.heal(5); if (H.cls === 'lensgrinder') { H.scd = Math.max(0, H.scd - 1); H.ecd = Math.max(0, H.ecd - 1) } if (T.chain) { H.chain++; H.chainT = 4; H.edge = Math.max(H.edge, 0) } if (T.ink) this.fire(p, 4, { c: INK, dm: 7 * U.dmg })
    if (H.cls === 'kindler' && burning) this.others(e, 4, 3).forEach(f => { f.burnT = Math.max(f.burnT, 3); this.fx.beam({ ...p, y: p.y + 1 }, { x: f.x, y: f.y + 1, z: f.z }, .15, FIRE, .25) })
    if (T.burst && !K.boss && !o.self) this.fx.wait(.12, () => this.blast(p, 2.6, 26 * U.dmg, { kn: 5, po: 2, soft: true })); if (!o.self) Loot.slain(this, e); if (e.lead || K.boss) Loot.spill(this, e); if (e.powers.has('Many') && !o.over) for (const s of [-1, 1]) this.fx.wait(.25, () => { if (this.fight) this.spawn(e.kind, null, { at: this.realm.fit({ x: p.x + s, z: p.z }, .5, this.k), small: 1 }) }); if (e.powers.has('Volatile')) this.lob(null, p, 2.6, 15, { t: .8, by: 'a volatile monster', c: [1, .4, .15], still: 1 })
    if (K.boss) { this.slowmo(.18, 1.6); this.shake(1); this.flashScreen(.8); this.sound.play('boom'); this.sound.play('die'); for (const f of [...this.foes]) this.kill(f, { self: true }); this.clearShots(H, 99); for (const w of this.rings) w.r = w.R; for (const f of this.fires) if (f.foe) f.t = 0; this.rim = null; this.gloom = 0; for (const l of this.hall().lamps) { l.lock = 0; this.light(l, true, false) } for (let i = 0; i < 6; i++) this.fx.wait(i * .16, () => this.fx.boom(e.x + rand(-1.5, 1.5), e.y + rand(.6, 3.4), e.z + rand(-1.5, 1.5), 1.6, K.c)) }
  }

  // ---- what they do to you ----
  inStrip (q, p, a, len, w) { const dx = q.x - p.x, dz = q.z - p.z, u = dx * Math.sin(a) + dz * Math.cos(a), v = Math.abs(dx * Math.cos(a) - dz * Math.sin(a)); return u > -.4 && u < len + .3 && v < w }
  onStrip (e, a, len, w) { return this.inStrip(this.hero, e, a, len, w + .28) }
  onFan (p, a, len, w) { const h = this.hero, d = dist(p, h); return d < len + .3 && (d < .7 || Math.abs(turn(a, dirTo(p, h))) < w + .12) }
  free (e) { return e.token || this.foes.filter(f => f.token).length < this.mode.turns }
  turnFor (e) { if (e.token) return true; const far = !!e.K.far, n = this.foes.filter(f => f.token && !!f.K.far === far).length; if (n >= (far ? 1 : this.mode.turns) + (this.t < this.rallyT ? 3 : 0)) return false; e.token = true; return true }
  // something comes down on a place after t seconds. from: thrown by someone. floor: and it burns there. sky: a star. bell: and it rings
  lob (from, to, r, dm, o = {}) {
    const p = o.still ? { x: to.x, y: to.y, z: to.z } : this.realm.fit(to, .1, this.k), w = this.fx.warn('circle', p, { r }), t = o.t ?? .9, a = from && { x: from.x, y: from.y + 1.6, z: from.z }, c = o.c ?? FIRE
    this.fx.run(t, u => { w.set(u); if (a) this.fx.blaze(a.x + (p.x - a.x) * u, a.y + (p.y - a.y) * u + Math.sin(u * Math.PI) * 4.5, a.z + (p.z - a.z) * u, .5, c, .05); else if (o.sky && u > .5) { const k = (1 - u) * 16; this.fx.beam({ x: p.x + k * .4, y: p.y + k + 1.6, z: p.z - k * .3 }, { x: p.x + k * .34, y: p.y + k, z: p.z - k * .25 }, .3, c, .05) } }, () => { w.done(); this.fx.boom(p.x, p.y + .5, p.z, r, c, .5); this.sound.play(o.bell ? 'bell' : 'boom', { p, v: o.quiet ? .3 : .5, rate: 1.3 }); this.each(H => dist(p, H) < r + .15 && H.hurt(dm, p, o.by)); if (o.friendly) this.arc(p, 0, r, 9, 45, { soft: true, burn: 3, kn: 4, po: 3 }); if (o.floor) this.fire(p, o.floor, { foe: { n: o.by } }) })
  }
  lane (p, a, len, w, dm, o) { const s = this.fx.warn('strip', p, { r: len, dir: a, wide: w }); this.fx.run(o.t, u => s.set(u), () => { s.done(); const q = k => ({ x: p.x + Math.sin(a) * k, y: (p.y ?? 0) + .8, z: p.z + Math.cos(a) * k }); this.fx.beam(q(0), q(len), w * 1.3, o.c, .3); this.fx.beam(q(0), q(len), w * .4, [1, 1, 1], .2); this.sound.play(o.fire ? 'fire' : 'slam', { v: .5, gap: .1 }); if (o.fire) for (let i = 1; i < 5; i++) { const b = q(len * i / 5); this.fx.blaze(b.x, b.y, b.z, 1.1, FIRE, .45) } this.each(H => this.onStrip(p, a, len, w) && H.hurt(dm, null, o.by)) }) }
  tide (left, dm) { // a wall of water from one side to the other
    const H = this.hall(), o = this.fx.take(this.fx.tides); o.m.material.setVector4('col', { x: .14, y: .55, z: .56, w: 1 }); this.tides.push({ o, x: H.c[0] + (left ? -1 : 1) * (H.r + 1), v: left ? 1 : -1, dm, t: 0, H, seen: new Set() }); this.sound.play('slam', { rate: .6 })
  }
  // the floor shrinks to k of the hall. moves: what is left drifts about
  shrink (k, moves) { const H = this.hall(); this.rim ??= { x: H.c[0], z: H.c[2], r: H.r, t: 0, n: 0 }; this.rim.to = H.r * k; this.rim.moves = moves; this.sound.play('slam', { rate: .5 }) }

  // ---- what stands about in a hall ----
  inLight (p) { return this.hall().lamps.some(l => l.on && dist(l.p, p) < 4) }
  thrown (e, v, P) { // it flies. Over the edge, against the rail, or against a brazier?
    if (this.hero.rule.drop && Math.hypot(P.x - e.x, P.z - e.z) > .15 && !(e.burstT > this.t)) { e.burstT = this.t + 1.5; this.hero.heal(4); const p = { x: e.x, y: e.y, z: e.z }; this.fx.wait(0, () => this.blast(p, 2.4, 38 * this.hero.up.dmg, { soft: true, jump: true, po: 3, kn: 3 })) }
    if (this.R.ground === 1 && Math.hypot(P.x - e.x, P.z - e.z) > .3) { this.hud.number(e, 'Over the edge', 'open'); this.kill(e, { over: true }); return true }
    if (this.R.thing === 'brazier' && e.seared <= 0) for (const l of this.hall().lamps) if (l.on && dist(l.p, e) < e.r + .85) { e.seared = 2; e.burnT = 5; this.sound.play('fire', { p: e }); this.fx.boom(l.p.x, l.p.y + 1.2, l.p.z, 1.4, FIRE, .5); this.hit(e, 34 * this.hero.up.dmg, { heavy: true, po: 4, kn: 0, dir: e.yaw }); return e.dead } return false
  }
  touch (l, dir, force) {
    const kind = this.R.thing; if (l.lock > 0) return; if (kind === 'lamp') { this.light(l, true, !force); return } if (!l.on) return; l.on = false; l.lock = WAIT[kind]; const p = { x: l.p.x, y: l.p.y, z: l.p.z }, w = this.hero.up.dmg, k = this.hero.cls === 'lamplighter' ? 1.35 : 1; this.fx.flash(...l.f, this.R.light, 11, 4, .45); const w8 = this.rule?.touch?.(l, dir); if (w8) { l.lock = w8; return }
    if (kind === 'brazier') { this.sound.play('fire', { p }); for (let i = 0; i < 4; i++) { const a = dir + (i - 1.5) * .45; this.fire({ x: p.x + Math.sin(a) * 1.9, z: p.z + Math.cos(a) * 1.9 }, 4) } this.fx.sparksAt(...l.f, 22, [1, .6, .2], 8, .12, { dir }); this.arc({ x: p.x + Math.sin(dir), z: p.z + Math.cos(dir) }, 0, 2.6, 9, 24 * w * k, { soft: true, burn: 4, kn: 4, po: 2 }) }
    if (kind === 'bell') { this.sound.play('bell', { p }); this.flow(.15); this.ring(p, 8.5, 11, 20 * w * k, { c: [1, .95, .86], kn: 2, po: 2, stun: 1.5 }); this.shake(.2) }
    if (kind === 'crystal') { this.sound.play('shatter', { p }); this.sound.play('power', { p, rate: 1.5 }); this.fx.ring(p, 5.4, [.5, .8, 1], .5); this.fx.sparksAt(...l.f, 18, [.5, .8, 1], 8, .14, { shard: true }); for (const e of [...this.foes]) if (e.live() && dist(e, p) < 5.4) { this.hit(e, 18 * w * k, { soft: true, po: 2, dir: dirTo(p, e) }); if (e.live()) this.float(e, 1.6) } }
  }
  light (l, on, struck = true) {
    if (l.on === on) return; l.on = on; const p = { x: l.p.x, y: l.p.y, z: l.p.z }; if (!on) { this.sound.play('tick', { p, v: .8 }); this.fx.puff(...l.f, 4, [.12, .16, .17], .4, .6, .6); return } this.sound.play('fire', { p, v: .5, rate: 1.4 }); this.fx.sparksAt(...l.f, 10, this.R.light, 3, .08); if (!struck) return
    this.fx.flash(l.f[0], l.f[1], l.f[2], [1, .7, .35], 11, 4, .45); this.fx.ring(p, 4.2, [1, .74, .36], .45); this.hero.heal(4); for (const e of [...this.foes]) if (e.live() && dist(e, p) < 4.4 && !e.K.boss) { this.stun(e, 1.1); this.hit(e, 8, { kn: 3, po: 1, dir: dirTo(p, e) }) } else if (e.K.boss && dist(e, p) < 5) this.hit(e, 40, { po: 5, dir: dirTo(p, e) })
  }
  // out of a blow at the last moment: each realm answers in its own way
  gift (H) {
    const w = H.up.dmg, c = this.R.c; this.flow(.2); if (this.rule?.gift?.(H)) return; switch (this.realm.id) {
      case 'drowned': this.realm.wave(H, [.4, .9, .9], 1.6); this.arc(H, 0, 3.6, 9, 20 * w, { soft: true, kn: 8, po: 2 }); break
      case 'forge': this.ring(H, 5, 10, 22 * w, { c: FIRE, burn: 3, kn: 2, po: 1 }); break
      case 'quiet': this.sound.play('bell', { v: .5, rate: 1.3 }); for (const e of [...this.foes]) if (e.live() && dist(e, H) < 5) this.stun(e, 1.1); break
      case 'space': { const p = { x: H.x, y: H.y, z: H.z }; this.fx.ring(p, 4.5, c, .5); this.pull(p, 6, 8); this.fx.wait(.45, () => this.blast(p, 2.4, 26 * w, { soft: true, kn: 9, po: 2, c })) }
    }
  }

  // ---- everything that moves by itself ----
  world (dt) {
    const H = this.hero, R = this.realm, hall = this.hall(); this.colour = Math.max(0, this.colour - dt * (this.realm.id === 'quiet' || this.bleak ? .035 : this.fight ? .05 : .02))
    const pace = this.rule?.pace ?? 1; for (const s of this.shots) this.as(s.who, () => { const H = this.hero
      if (!s.mine && this.frozen > 0) return; const all = dt; if (!s.mine) dt *= pace; s.t += dt; if (s.home) { const e = this.near(s, 9); if (e) s.d += clamp(turn(s.d, dirTo(s, e)), -7 * dt, 7 * dt) } if (s.turn && s.t > s.turn) { if (!s.back1) { s.back1 = true; s.seen = null } s.d = dirTo(s, H); s.v = Math.max(s.v, 15); if (dist(s, H) < .7) { s.dead = true; s.end?.(); dt = all; return } }
      s.x += Math.sin(s.d) * s.v * dt; s.z += Math.cos(s.d) * s.v * dt; dt = all; if (R.flat && s.t > .05 && !s.turn && R.solid(s)) s.dead = true; const g = R.height(s.x, s.z); if (g != null) s.y += (g + 1.05 - s.y) * ease(dt, 4); else if (this.fight && !s.turn && dist(s, { x: hall.c[0], z: hall.c[2] }) > hall.r + 5) s.dead = true
      if (!s.mine) { if (s.t > s.life) s.dead = true; else if (this.each(H => dist(s, H) < s.r + .3 && H.hurt(s.dm, s, s.by))) s.dead = true; return }
      if (s.kind === 'fire' && Math.random() < .5) this.fx.sparksAt(s.x, s.y, s.z, 1, [1, .55, .2], 1.5, .09, { grav: 1 }); if (s.every && (s.n = (s.n ?? 0) + dt) > s.every) { s.n = 0; s.seen = null }
      this.fx.src = s.src; for (const e of this.foes) { if (!e.live() || s.seen?.has(e) || dist(e, s) > e.r + s.r + .15) continue; (s.seen ??= new Set()).add(e); if (s.R) { s.dead = true; break } const o = { ...s, dir: s.d, crit: s.crit, heavy: s.heavy ?? s.dm > 30, burn: s.burn, back: s.back }; if (s.stick) e.stuck = Math.min(14, e.stuck + 1); this.hit(e, s.dm, o); if (!s.soft) this.felt({ small: true }); if (!s.pierce) { s.dead = true; break } }
      if (!s.turn && s.t > s.life) s.dead = true; if (s.turn && s.t > 3) s.dead = true
      if (s.dead) { if (s.R) this.blast({ x: s.x, y: s.y - 1, z: s.z }, s.R * H.up.area, s.dm, { kn: s.kn, po: s.po, burn: s.burn, c: s.c, heavy: s.dm > 34 }); if (s.floor) this.fire(s, s.floor); s.end?.(s) } this.fx.src = null
    }); this.shots = this.shots.filter(s => !s.dead)
    for (const w of this.rings) {
      w.r += w.v * dt; const u = w.r / w.R; w.w.m.scaling.set(w.r, 1, w.r); w.w.set(u); if (u >= 1) { w.w.done(); w.end = true; continue }
      if (w.by) this.each(H => { if (!w.seen.has(H) && Math.abs(dist(w, H) - w.r) < .34 && (H.inv > 0 ? (H.hurt(1, w, w.by), true) : H.hurt(w.dm, w, w.by))) w.seen.add(H) }); else this.as(w.who, () => { this.fx.src = w.src; for (const e of [...this.foes]) if (e.live() && !w.seen.has(e) && dist(w, e) - e.r < w.r) { w.seen.add(e); this.hit(e, w.dm, { kn: w.kn, po: w.po, burn: w.burn, stun: w.stun, dir: dirTo(w, e) }) } this.fx.src = null })
    } this.rings = this.rings.filter(w => !w.end)
    for (const f of this.fires) { f.t -= dt; if ((f.n += dt) > .4) { f.n = 0; if (f.foe) { this.each(H => dist(f, H) < .85 && H.inv <= 0 && H.hurt(7, f, f.foe.n ?? 'the burning floor')) } else this.as(f.who, () => { for (const e of [...this.foes]) if (e.live() && !(e.K.fly > .6) && dist(e, f) < 1 + e.r) { this.hit(e, f.dm, { dot: true }); if (!f.ink && e.live()) e.burnT = Math.max(e.burnT, 1) } }) } } this.fires = this.fires.filter(f => f.t > 0)
    for (const w of this.tides) { w.t += dt; const { H: K } = w; w.x += w.v * 7.6 * dt; const u = clamp((w.x - K.c[0]) / K.r, -1, 1), half = Math.sqrt(1 - u * u) * K.r; w.o.m.position.set(w.x, K.c[1] + 1.05, K.c[2]); w.o.m.rotation.set(0, Math.PI / 2, 0); w.o.m.scaling.set(Math.max(.1, half), 1.25, 1); w.o.m.material.setFloat('p', Math.min(1, w.t * 3) * (Math.abs(u) > .97 ? .3 : 1)); if (Math.random() < .7) this.fx.puff(w.x, K.c[1] + .3, K.c[2] + rand(-half, half), 1, [.3, .55, .55], .8, 1, .4); this.each(H => { if (!w.seen.has(H) && Math.abs(H.x - w.x) < .5) { if (H.inv > 0) H.hurt(1); else if (H.hurt(w.dm, { x: w.x - w.v, z: H.z }, 'the tide')) w.seen.add(H) } }); if (Math.abs(w.x - K.c[0]) > K.r + 1.2) { w.end = true; this.fx.give(w.o) } } this.tides = this.tides.filter(w => !w.end)
    const q = this.rim; if (q) { q.t += dt; if (this.R.ground === 1 && q.t > 1.6) this.each(H => { if (dist(q, H) > q.r) { const a = dirTo(H, q); H.x += Math.sin(a) * 3.5 * dt; H.z += Math.cos(a) * 3.5 * dt } }); q.r += (q.to - q.r) * ease(dt, 1.1); if (q.moves) { const a = q.t * .28; q.x += (hall.c[0] + Math.cos(a) * hall.r * .3 - q.x) * ease(dt, .8); q.z += (hall.c[2] + Math.sin(a * 1.3) * hall.r * .3 - q.z) * ease(dt, .8) } if (q.t > 1.6 && (q.n -= dt) <= 0 && this.each(H => dist(q, H) > q.r + .2 && (H.hurt(9, null, this.R.ground === 1 ? 'the dark between the stars' : 'the burning floor'), true))) q.n = .7 }
    this.rule?.tick(dt)
    // the furnace breathes through its floor, at friend and foe
    if (this.realm.id === 'forge' && this.fight && this.k < this.end && (this.ventT -= dt) < 0) { this.ventT = rand(3, 4.6); const L = [{ x: H.x + H.vx * .7, z: H.z + H.vz * .7 }], e = pick(this.foes.filter(f => f.live())); if (e) L.push({ x: e.x + rand(-1, 1), z: e.z + rand(-1, 1) }); for (const p of L) this.lob(null, p, 1.5, 12, { t: 1.2, by: 'the breath of the furnace', friendly: 1 }) }
  }
  // ---- what you choose after a hall ----
  offer () {
    const T = this.taken, H = this.hero, n = 3 + this.has('choice') + (H.cls === 'inkwright' ? 1 : 0) + (T.coin ? 1 : 0), L = Object.keys(BOONS).filter(k => !(BOONS[k].one <= (T[k] ?? 0)) && !(k === 'key' && !Object.keys(H.curse).length)).sort(() => Math.random() - .5).slice(0, n).map(k => ({ k }))
    // a pact: twice as much of something, and a curse with it
    const C = Object.keys(CURSES).filter(c => !H.curse[c]); if (this.won > 0 && C.length && Math.random() < .3) { const o = L.find(q => !BOONS[q.k].one || BOONS[q.k].one > (T[q.k] ?? 0) + 1); if (o) o.curse = pick(C) } return L
  }
  take (k, curse) {
    const H = this.hero, U = H.up; this.taken[k] = (this.taken[k] ?? 0) + 1; ({ dmg: () => { U.dmg *= 1.2 }, speed: () => { U.speed *= 1.12 }, area: () => { U.area *= 1.18 }, cd: () => { U.cd *= .8 }, leech: () => { U.leech += 3 }, crit: () => { U.crit += .15 }, dash: () => { U.dash++ }, hp: () => { H.mhp += 30; H.hp = H.mhp }, crown: () => { U.dmg *= 1.6; H.mhp = Math.max(30, H.mhp - 30); H.hp = Math.min(H.hp, H.mhp) }, key: () => { const c = pick(Object.keys(H.curse)); if (c) this.bane(c, false) }, flask: () => { H.flasks += 2 } })[k]?.()
    if (curse) { this.take(k); this.bane(curse, true) }
  }
  bane (c, on) { const H = this.hero, U = H.up; if (on) H.curse[c] = 1; else delete H.curse[c]; if (c === 'heavy') U.speed *= on ? .85 : 1 / .85; if (c === 'clumsy') U.dash = Math.max(1, U.dash + (on ? -1 : 1)) }
}
