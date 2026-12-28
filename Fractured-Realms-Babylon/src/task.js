// What a hall asks of you, and the frames in which you choose it.
import { dirTo } from './body.js'
import { TASKS, TWIST, PAY } from './words.js'
import { chest, facet, gain, rare, spells, weapon, put, gone } from './loot.js'
import { TAU, clamp, dist, pick, rand, turn, lerp } from './math.js'

const EASY = ['hunt', 'thief', 'ambush'], ONLY = { chimes: 'clock', nuts: 'kitchen', spell: 'library', colour: 'arena' }, SOFT = ['glass', 'wine', 'heart', 'facet'], GOLD = [1, .78, .35], COLD = [.65, .9, 1], REACH = 2.1, HALF = .15, mix = L => [...L].sort(() => Math.random() - .5)
const KINDS = ['nests', 'vigil', 'lamps', 'dark', 'hunter', 'keeper', 'duel'], LINES = { nests: 'nest', thief: 'thief', hunter: 'scarecrow', keeper: 'keeper' }
// which two hang before the gate: an easy one, and a hard one that pays better
export function draw (G) {
  const n = G.run.n, fresh = k => !G.did.includes(k), side = G.realm.flat, own = Object.keys(ONLY).filter(k => ONLY[k] === G.realm.id && fresh(k)), hard = mix([...own, ...KINDS].filter(k => fresh(k) && !(k === 'hunter' && !n) && !(k === 'lamps' && G.R.thing !== 'lamp') && !(side && !['nests', 'duel', 'vigil'].includes(k)))), soft = mix(EASY.filter(k => fresh(k) && !(side && k === 'thief'))), P = mix(Object.keys(PAY).filter(k => !SOFT.includes(k))), T = mix(Object.keys(TWIST)), E = mix(SOFT); if (!hard.length) hard.push('duel', 'dark'); if (G.hero.flasks < 1 || G.hero.hp < G.hero.mhp * .5) E.unshift('wine')
  const L = [{ k: soft[0] ?? 'hunt', pay: E[0] }, { k: hard[0], pay: P[0], tw: Math.random() < .25 + .15 * n ? T[0] : '' }]; if (G.has('choice')) L.push({ k: hard[1] ?? 'duel', pay: P[1], tw: T[1] }); return L
}
export function ways (G) {
  const L = draw(G), H = G.hall(), a = G.realm.dir(G.k, G.k + 1), all = []; L.forEach((q, i) => {
    const K = TASKS[q.k], r = H.r * .78, p = G.realm.fit(G.realm.flat ? { x: H.c[0] + H.r * (.05 + i * .4), z: H.c[2] } : { x: H.c[0] + Math.cos(a + (i - (L.length - 1) / 2) * 4.6 / r) * r, z: H.c[2] + Math.sin(a + (i - (L.length - 1) / 2) * 4.6 / r) * r }, .9, G.k), c = SOFT.includes(q.pay) ? [.5, .95, .9] : [1, .6, .3]
    const s = put(G, { ...p, r: 2.1, n: K.n, t: K.t, i: K.i, c, big: 1, way: q, act: 'Choose this way', more: [`Reward: ${PAY[q.pay][0]}`], warn: TWIST[q.tw] ?? '', payI: PAY[q.pay][1] }); s.o = G.hang(i, s); G.fx.ring(s, 1.8, c, .5); all.push(s)
    s.f = () => { G.way = q; for (const o of all) { if (o !== s) G.fx.sparksAt(o.x, o.y + 1.2, o.z, 22, [.7, .85, .9], 5, .13, { shard: true }); G.spots = G.spots.filter(x => x !== o); o.o.setEnabled(false) } G.sound.play('power'); G.sound.play('shatter'); G.fx.ring(s, 3, c, .5); G.openWay(K.n, TWIST[q.tw] ?? 'The gate is open.') }
  }); G.hud.teach('ways', 'Choose your way', 'Two pictures hang before the gate. Each one says what the next hall asks of you, and what it pays.')
}
export class Task {
  constructor (G, q) {
    this.G = G; this.k = q.k; this.tw = q.tw; this.pay = q.pay; const H = this.H = G.hall(), k = this.k, R = G.realm; this.ok = true; this.over = false; this.t = 0; this.s = 1.5; this.n = 0; this.hp = 100; this.L = []; this.warns = []; this.c = R.fit({ x: H.c[0], z: H.c[2] }, 1, G.k); this.pool = [...new Set((G.R.waves[G.k] ?? G.R.waves[0]).flat())]; G.did.push(k); G.hud.toast(TASKS[k].n, TASKS[k].t, 6); if (G.did.length > 5) G.did.shift()
    const at = (a, u) => R.fit({ x: H.c[0] + Math.cos(a) * H.r * u, z: H.c[2] + Math.sin(a) * H.r * u }, 1.2, G.k), a0 = rand(0, TAU), guest = (n, p) => { const f = G.spawn(n, null, { at: p }); if (f) this.L.push(f) }
    if (k === 'nests') { this.s = 3; for (let i = 0; i < 3; i++) guest('nest', at(a0 + i * TAU / 3, .55)) }
    if (k === 'vigil') { this.t = 50; H.blocks.push(this.block = { x: this.c.x, z: this.c.z, r: .6 }) }
    if (k === 'lamps' || k === 'dark') for (const l of H.lamps) { G.light(l, false); l.on = false; l.lock = k === 'lamps' ? 1.2 : 999 }
    if (k === 'dark') this.ring = G.fx.warn('ring', this.c, { r: 5.6, col: GOLD })
    if (k === 'ambush') { const p = { ...this.c }; this.bait = put(G, { ...p, r: 2, n: 'A chest', t: 'Nobody near it. Nobody at all.', act: 'Open it', c: GOLD, low: 1 }); this.bait.o = G.prop('chest', p, .95, 0); this.bait.f = () => { gone(G, this.bait); this.bait = null; G.fx.sparksAt(p.x, p.y + .6, p.z, 26, GOLD, 7, .13, { shard: true }); G.sound.play('shatter'); this.circle(1) } }
    if (k === 'hunter') { this.t = 45; guest('scarecrow', at(R.dir(G.k, G.k + 1), .7)); G.sound.play('growl', { rate: .5 }) }
    if (k === 'keeper') { guest('keeper', this.c); this.turn = 0; this.s = 3; this.off = [0]; this.beams = [G.fx.warn('fan', this.c, { r: H.r, wide: HALF, col: [.3, .55, .75] })]; this.chains = [0, 1, 2].map(i => { const p = at(a0 + i * TAU / 3, .66); return { p, v: 0, w: G.fx.warn('gold', p, { r: REACH, col: GOLD }) } }); G.sound.play('bell', { rate: .5 }) }
    if (k === 'thief') this.t = 45
    if (ONLY[k]) { G.rule.tick(0); G.rule.job() }
  }
  get holds () { return !!TASKS[this.k].holds && !this.over }
  end () { if (ONLY[this.k]) this.G.rule?.hush(); for (const w of [this.ring, ...(this.beams ?? []), ...(this.chains ?? []).map(q => q.w)]) w?.done(); this.ring = null; this.beams = this.chains = null; if (this.bait) { gone(this.G, this.bait); this.bait = null } if (this.block) { const B = this.H.blocks, i = B.indexOf(this.block); if (i >= 0) B.splice(i, 1); this.block = null } if (this.k === 'dark') { for (const l of this.H.lamps) { l.lock = 0; l.on = true } this.G.gloom = 0 } }
  win () { const G = this.G; this.over = true; G.due = 0; for (const f of [...G.foes]) G.kill(f, { self: true }); G.shake(.5); this.end(); G.cleared() }
  // they keep coming
  feed (dt, every, most) { const G = this.G; this.s -= dt * (this.tw === 'many' ? 1.5 : 1); if (this.s > 0 || G.foes.filter(f => !f.K.guest).length >= most) return; this.s = every; const q = this.k === 'nests' && this.L.length ? pick(this.L) : null; if (q) q.blink(1, .8, .4, .6); this.n++; G.spawn(pick(this.pool), null, { at: q && G.realm.fit({ x: q.x + rand(-2, 2), z: q.z + rand(-2, 2) }, .6, G.k), lead: this.n === 6 }) }
  circle (n) { const G = this.G, H = G.hero, m = 3 + n + (this.tw === 'many' ? 2 : 0), a0 = rand(0, TAU), p = { x: H.x, y: H.y, z: H.z }; this.t = n; this.s = 2.4; G.sound.play('growl', { rate: .6 }); G.slowmo(.35, .5); G.shake(.4); G.hud.toast(['It was bait', 'They stand behind you too', 'The last circle'][n - 1], ['They are all round you. Two more circles.', 'One more circle.', 'One of them leads.'][n - 1]); G.fx.ring(p, 5.4, [1, .3, .2], .7); for (let i = 0; i < m; i++) G.fx.wait(.25 + i * .07, () => { if (!this.over) G.spawn(pick(this.pool), null, { at: G.realm.fit({ x: p.x + Math.cos(a0 + i * TAU / m) * 5.4, z: p.z + Math.sin(a0 + i * TAU / m) * 5.4 }, .6, G.k), lead: n === 3 && !i }) }) }
  shines (p, more = 0) { const a = dirTo(this.c, p); return this.s0 <= 0 && dist(p, this.c) > 1 && this.off.some(o => Math.abs(turn(a, this.turn + o)) < HALF * .85 + more) }
  tick (dt) {
    if (this.over) return; const G = this.G, H = G.hero, hall = this.H; this.L = this.L.filter(f => f.on && !f.dead); switch (this.k) {
      case 'nests': this.feed(dt, 2.6, 6); if (!this.L.length) this.win(); break
      case 'ambush': if (!this.t) return; this.s -= dt; if (this.s > 0 || G.foes.length > (this.t < 3 ? 1 : 0)) return; this.t < 3 ? this.circle(this.t + 1) : this.win(); break
      case 'hunter': this.t -= dt; this.feed(dt, 3, 4); if (this.t <= 0) { G.hud.number(this.L[0] ?? H, 'It falls apart', 'open'); this.win() } break
      case 'vigil': this.t -= dt; this.feed(dt, 2.2, 6); if (this.hp <= 0) { this.ok = false; this.over = true; G.sound.play('shatter'); G.shake(.4); G.hud.toast('The flame is out', 'No reward. Get out of there alive.'); this.end(); G.waveN = 99 } else if (this.t <= 0) this.win(); break
      case 'lamps': this.feed(dt, 2.6, 6); this.t += dt; if (this.t > 2 && hall.lamps.every(l => l.on)) { this.win(); return } if (this.t < 60 && this.t % 7 < dt) { const l = hall.lamps.find(l => l.on && dist(l.p, H) > 7 && G.foes.some(f => f.live() && dist(f, l.p) < 3.5)); if (l) { G.light(l, false); G.hud.number(l.p, 'Out', 'dot') } } break
      case 'dark': this.t += dt; this.c = { x: hall.c[0] + Math.sin(this.t * .23) * hall.r * .5, y: hall.c[1], z: hall.c[2] + Math.cos(this.t * .31) * hall.r * .5 }; G.gloom = Math.max(G.gloom, .8); G.fx.shape(this.ring, 'ring', this.c, { r: 5.6, col: GOLD }); this.ring.set(.25); if ((this.s -= dt) <= 0) { this.s = .8; G.each(H => { if (H.dashT > 0 || dist(H, this.c) <= 5.8) return; H.by = 'the dark'; H.hp = Math.max(1, H.hp - 4 * G.mode.hurt); G.hud.pain(); G.fx.puff(H.x, H.y + 1, H.z, 4, [.2, .12, .4], .6, 1, .5) }) } break
      case 'thief': if (this.t === 45) { this.t -= dt; G.fx.wait(3, () => { if (this.over || G.task !== this) return; const f = G.spawn('thief', null, {}); if (f) this.L.push(f); this.seen = true; G.hud.toast('There it goes', 'Open that sack before it gets away.') }) } if (!this.seen) return; if (!this.L.length) { this.over = true; G.hud.number(H, 'The sack is open', 'open'); return } this.t -= dt; if (this.t <= 0) { const f = this.L[0]; this.ok = false; this.over = true; G.fx.puff(f.x, f.y + 1, f.z, 9, [.5, .7, .8], 1, 2, .7); f.drop(); f.dead = true; f.show(false); G.foes = G.foes.filter(e => e !== f); G.hud.toast('It got away', 'And your reward with it.') } break
      case 'keeper': this.guard(dt); break
      case 'chimes': case 'nuts': case 'spell': case 'colour': this.feed(dt, 2.6, 5); if (G.rule.goals.every(g => g.rung)) this.win(); break
    }
  }
  guard (dt) { // his light goes round and burns whoever it finds, his own too
    const G = this.G, H = G.hero, f = this.L[0], left = this.chains.filter(q => !q.rung); this.s0 = (this.s0 ?? 3) - dt; if (this.s0 <= 0) { this.turn += dt * [1.1, .85, .6][left.length - 1]; this.feed(dt, 3.2, 4); this.burnT = (this.burnT ?? 0) - dt; if (this.burnT <= 0) { this.burnT = .25; G.each(H => H.dashT <= 0 && this.shines(H) && H.hurt(11, this.c, 'the light')); for (const e of [...G.foes]) if (!e.K.guest && e.live() && this.shines(e)) { G.hit(e, 16, { soft: true, jump: true, kn: 1 }); e.burnT = 2 } } }
    if (f) f.face = f.yaw = this.turn; this.beams.forEach((w, i) => { G.fx.shape(w, 'fan', this.c, { r: this.H.r, wide: HALF, dir: this.turn + this.off[i], col: [.3, .55, .75] }); w.set(this.s0 <= 0 ? 1 : .3); if (this.s0 <= 0) { const d = this.turn + this.off[i]; G.fx.beam({ x: this.c.x, y: this.c.y + 3.6, z: this.c.z }, { x: this.c.x + Math.sin(d) * this.H.r * .8, y: this.c.y + .4, z: this.c.z + Math.cos(d) * this.H.r * .8 }, .5, [.35, .6, .8], .03) } })
    for (const q of left) { q.v = clamp(q.v + dt * (G.team.some(H => !H.dead && dist(H, q.p) < REACH) ? 1 / 3 : -.12), 0, 1); q.w.set(q.v); if (q.v < 1) continue; q.rung = true; q.w.done(); G.sound.play('bell', { p: q.p, rate: .7 }); G.sound.play('shatter', { p: q.p }); G.fx.ring(q.p, 3, GOLD, .6); G.shake(.5); if (left.length === 3) G.hud.toast('A chain lets go', 'He turns faster now.'); else if (left.length === 2) { G.hud.toast('The last chain', 'Two lights now.'); this.off.push(Math.PI); this.beams.push(G.fx.warn('fan', this.c, { r: this.H.r, wide: HALF, col: COLD })) } else { G.hud.number(f ?? H, 'Dark at last', 'open'); this.win() } return }
  }
  // what a monster does instead of its own mind. true: that is all it does
  leads (f, dt, slow) {
    const G = this.G, H = G.hero; if (f.kind === 'nest' || f.kind === 'keeper') return true; if (this.over) return false
    if (f.kind === 'thief') { const hall = this.H, o = { x: f.x - hall.c[0], z: f.z - hall.c[2] }, l = Math.hypot(o.x, o.z), u = this.t % 6; let a = dirTo(H, f); if (l > hall.r * .7) { const w = Math.atan2(o.x, o.z), s = Math.sign(turn(w, a)) || 1; a = w + s * 1.85 } if (u < 1.5) f.go(dt, a, 0, slow); else if (dist(f, H) < 9 || u > 5) { f.go(dt, a, f.K.sp, slow); f.face = a } else f.go(dt, a, 0, slow); return true }
    if (f.kind === 'scarecrow') { this.stalk(f, dt, slow); return true }
    if (this.k === 'vigil' && f.odd && !f.lead) { const d = dist(f, this.c); f.face = dirTo(f, this.c); if (d > 1.7 + f.r) { f.go(dt, f.face, f.K.sp || 1, slow); return true } f.vx = f.vz = 0; this.hp -= dt * 4; if (Math.random() < dt * 4) G.fx.beam({ x: this.c.x, y: this.c.y + 2.2, z: this.c.z }, { x: f.x, y: f.y + 1.2, z: f.z }, .07, [1, .6, .2], .3); return true } return false
  }
  trample (f, p, far) { const G = this.G; for (const e of [...G.foes]) if (e !== f && !e.K.guest && e.live() && dist(e, p) < far + e.r) { this.t -= 2; G.hud.number(e, 'Trampled', 'open'); G.hit(e, e.mhp * .7, { soft: true, jump: true, kn: 7, po: 9, dir: dirTo(f, e) }) } }
  stalk (f, dt, slow) { // it walks at you, faster and faster, and jumps when you run
    const G = this.G, H = G.hero, d = dist(f, H); f.face = dirTo(f, H); if (f.cd <= 0 && d < 3) { f.cd = 1.5; f.hand++; f.stab(f.hand % 2 ? 'a' : 'b', .62, 3.9, 1, f.K.dm, { rest: .5, then: () => this.trample(f, { x: f.x + Math.sin(f.face) * 2, z: f.z + Math.cos(f.face) * 2 }, 2) }); f.growl(.7) } else if (f.cd <= 0 && d > 5.5) { f.cd = 3; const p = G.realm.fit({ x: H.x + H.vx * .4, z: H.z + H.vz * .4 }, f.r, G.k), w = G.fx.warn('circle', p, { r: 2.5 }); f.growl(.5); f.wind('b', .5, () => { const w2 = G.fx.warn('circle', p, { r: 2.5 }); f.clean = () => w2.done(); f.state = 'dash'; f.st = .55; f.after = .6; f.dashing = () => w2.set(1 - f.st / .55); f.hop = { a: { x: f.x, z: f.z }, b: p, t: 0, m: .52, h: 5.3, f: () => { w2.done(); G.fx.boom(p.x, p.y + .5, p.z, 2.5, GOLD, .5); G.sound.play('slam', { p }); G.shake(.4); G.each(H => dist(p, H) < 2.65 && H.hurt(f.K.dm * 1.2, p, f.K.n)); this.trample(f, p, 2.6) } } }, { warn: w, rest: .6 }) } else f.go(dt, f.face, lerp(3.3, 1.9, clamp(this.t / 45, 0, 1)), slow)
  }
  draw (F) { if (this.over) return; const c = this.c, G = this.G; if (ONLY[this.k]) for (const g of G.rule.goals) if (!g.rung) F.one(F.halos, g.x, g.y + (this.k === 'colour' ? .4 : 1.6), g.z, 1.5, this.k === 'colour' ? [[1, .2, .15], [.25, .5, 1], [1, .7, .2]][g.hue] : GOLD, .34); if (this.k === 'vigil') { const k = .35 + this.hp / 130; F.one(F.flames, c.x, c.y + 1.3 * k + .3, c.z, 1.5 * k, [1, .5, .16], 1, { f: (G.t * 26) % 36 }); F.one(F.halos, c.x, c.y + 1.2, c.z, 3.4 * k, [1, .5, .18], .6) } if (this.k === 'dark') F.one(F.halos, c.x, c.y + 5, c.z, 1.6, [1, .8, .5], .35, { vy: 1, long: 4, f: 1 }); for (const q of this.chains ?? []) if (!q.rung) F.one(F.halos, q.p.x, q.p.y + 2.5, q.p.z, .5, GOLD, .6, { vy: 1, long: 6, f: 1 }); for (const f of this.L) if (f.kind === 'nest' || f.kind === 'thief') F.one(F.halos, f.x, f.y + 1, f.z, 1.6, f.K.c, .35) }
  get lamp () { return this.k === 'vigil' ? { f: [this.c.x, this.c.y + 2.4, this.c.z], k: 1.4 * Math.max(0, this.hp) / 100, seed: 1, c: [1, .6, .25] } : this.k === 'dark' ? { f: [this.c.x, this.c.y + 3.4, this.c.z], k: 1.5, seed: 1, c: [1, .85, .6] } : null }
  get got () { return this.G.rule?.goals.filter(g => g.rung).length ?? 0 }
  words () { if (this.over) return ''; const G = this.G; const t = Math.ceil(Math.max(0, this.t)); return { nests: `Nests left: ${this.L.length}`, ambush: this.t ? `Circle ${this.t} of 3` : 'Open the chest', hunter: `It falls apart in ${t}`, keeper: `Chains ${this.chains?.filter(q => q.rung).length} of 3`, vigil: `Flame ${Math.max(0, Math.round(this.hp))}%, ${t} seconds`, lamps: `Lamps ${this.H.lamps.filter(l => l.on).length} of ${this.H.lamps.length}`, thief: this.seen ? `It gets away in ${t}` : '', dark: 'Stay in the light', chimes: `Bells ${this.got} of 3`, nuts: `Nuts cracked ${this.got} of 3`, colour: `Panes ${this.got} of 3`, spell: G.rule?.word && [...G.rule.word].map((c, i) => i < this.got ? c : '_').join(' ') }[this.k] ?? '' }
  // where it has to be done
  marks () { if (this.over) return []; if (ONLY[this.k]) return this.k === 'spell' ? [] : this.G.rule.goals.filter(g => !g.rung); return { nests: this.L, thief: this.L, ambush: this.bait ? [this.bait] : [], keeper: this.chains?.filter(q => !q.rung).map(q => q.p), vigil: [this.c], dark: [this.c], lamps: this.H.lamps.filter(l => !l.on).map(l => l.p) }[this.k] ?? [] }
  reward () {
    if (!this.ok || !this.pay) return false; const G = this.G, H = G.hero, p = G.realm.fit({ x: H.x + 1.5, z: H.z }, .5, G.k), q = G.realm.fit({ x: H.x - 1.5, z: H.z }, .5, G.k); G.sound.play('power'); G.fx.ring(H, 2.5, GOLD, .6)
    switch (this.pay) {
      case 'glass': gain(G, 40, H); break; case 'wine': G.each(H => { H.flasks = Math.max(3, H.flasks); H.heal(999) }); G.hud.toast('Everything is full again', ''); break; case 'heart': G.each(H => { H.mhp += 15; H.heal(15) }); G.hud.toast('15 more light', ''); break; case 'edge': G.each(H => { H.up.dmg *= 1.12 }); G.hud.toast('Sharper', 'You hurt 12% more, for the rest of this run.'); break
      case 'facet': facet(G, p); break; case 'facets': facet(G, p); facet(G, q); break; case 'arm': G.each(() => { weapon(G, p, .75) }); break
      case 'light': G.turns('A rare light. Choose one', rare); return true; case 'spell': G.turns('A new spell. It takes the place of yours', spells, true); return true
    } return false
  }
}
export { chest, LINES as GUESTS }
