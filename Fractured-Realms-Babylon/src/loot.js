// What you find on the way: better weapons, facets, chests, the fountain, the hourglass. And everything they do.
import { dirTo } from './body.js'
import { BOONS, CURSES, HEROES, SPELLS, WEAPONS } from './data.js'
import { FACETS, MODS, NAMED } from './words.js'
import { TAU, dist, pick, rand } from './math.js'

export const QUAL = [['', [.86, .92, .9]], ['Fine', [.45, .78, 1]], ['Masterwork', [1, .8, .38]], ['Named', [1, .42, .3]]], SLOTS = { hit: 'Strike', special: 'Special', spell: 'Spell' }, RARE = ['fire', 'bleed', 'frost', 'storm', 'burst', 'echo', 'whirl', 'thread', 'ward', 'mirror', 'run', 'reap', 'thorns', 'venom', 'chain', 'twice', 'moon', 'ink', 'crown', 'coin']
const shuffle = L => L.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]), FIRE = [1, .46, .14], INK = [.6, .4, 1]
// w: which weapon. r: how well it is made. m: what it is better at
export const plain = w => ({ w, r: 0, m: {} })
export function make (w, r) { const far = ['gun', 'bow'].includes(WEAPONS[w].k) && w !== 'bell', K = shuffle(Object.keys(MODS).filter(k => !(far && k === 'reach'))), m = {}; for (const k of K.slice(0, [0, 1, 3, 2][r])) m[k] = MODS[k][1] < 1 ? Math.round(rand(MODS[k][1], MODS[k][2]) * 100) / 100 : Math.round(rand(MODS[k][1], MODS[k][2])); return { w, r, m } }
export function rarity (G, good = 0) { const x = Math.random() + .04 * G.has('luck') + .06 * G.run.n; return x > 1.02 - .16 * good ? 3 : x > .84 - .3 * good ? 2 : x > .4 - .4 * good ? 1 : 0 }
export const nameOf = g => g.r === 3 ? NAMED[g.w].n : `${QUAL[g.r][0]} ${WEAPONS[g.w].n}`.trim()
export const wordsOf = g => [...Object.entries(g.m).map(([k, v]) => MODS[k][0].replace('%d', Math.round(v * (MODS[k][1] < 1 ? 100 : 1))).replace('%%', '%')), ...(g.r === 3 ? [NAMED[g.w].t] : [])]
// what it adds to you while you hold it. s: 1 on, -1 off
export function weigh (G, g, s) { const U = G.hero.up, m = g.m; U.dmg *= (1 + (m.dmg ?? 0) + .08 * (G.save.forge?.[g.w] ?? 0)) ** s; U.crit += s * (m.crit ?? 0); U.area *= (1 + (m.reach ?? 0)) ** s; U.cd *= (1 - (m.cd ?? 0)) ** s; U.leech += s * (m.leech ?? 0) }
export function wield (G, g) { weigh(G, G.gear, -1); G.gear = g; G.hero.grasp(g.w); weigh(G, g, 1); G.save.arms[G.hero.cls] = g.w; G.hud.dressed() }
// two spares go along. Changing over in a fight makes the next blow count double, once in five seconds
export function swap (G) { if (!G.bag.length || G.hero.atk?.big || G.hero.dead) return; const g = G.bag.shift(); G.bag.push(G.gear); wield(G, g); G.sound.play('swing', { v: .7, rate: 1.3 }); if (G.fight && G.t > (G.overT ?? 0)) { G.overT = G.t + 5; G.hero.edge++; G.hud.number(G.hero, 'Handover', 'perfect') } }
// throw a spare: it hits like a big blow, and lies where it lands until you fetch it
export function toss (G, I) {
  const H = G.hero; if (!G.bag.length || G.t < (G.tossT ?? 0) || H.dead) return; G.tossT = G.t + 4; const g = G.bag.pop(), q = H.aim(I, 10), W = WEAPONS[g.w], dm = 42 * (1 + (g.m.dmg ?? 0)) * (1 + .25 * g.r) * H.power(); H.face = q.dir; H.rig.act('throw', { speed: 1.4 }); G.sound.play('dash', { v: .6, rate: .8 }); G.fx.src = 'hit'
  G.shot({ x: H.x, y: H.y + 1.1, z: H.z, d: q.dir, v: 17, r: .55, life: 9.5 / 17, dm, mine: true, kind: 'disc', pierce: true, heavy: true, kn: 5, po: 3, c: W.c, soft: true, end: s => drop(G, G.realm.fit({ x: s.x, z: s.z }, .5, G.k), g, true) }); G.fx.src = null; G.hud.dressed()
}

// ---- things that lie about: { x, y, z, r: how near, n: name, t: words, act: what the button does, i or img: picture, c: colour, f: what happens } ----
export function put (G, s) { for (let i = 0; i < 9 && G.spots.some(q => dist(q, s) < 1.7); i++) { const a = i * 2.4, q = G.realm.fit(G.realm.flat ? { x: s.x + (i + 1) * 1.8 * (i % 2 ? -1 : 1), z: s.z } : { x: s.x + Math.cos(a) * 1.8, z: s.z + Math.sin(a) * 1.8 }, .5, G.k); s.x = q.x; s.z = q.z; s.y = q.y } s.r ??= 1.9; s.t0 = G.t; G.spots.push(s); return s }
export function gone (G, s) { G.spots = G.spots.filter(q => q !== s); s.o?.dispose() }
export function drop (G, p, g, mine) {
  const c = QUAL[g.r][1], now = G.gear, s = put(G, { ...p, n: nameOf(g), t: WEAPONS[g.w].t, more: wordsOf(g), img: 'w-' + g.w, c, gear: g, act: mine ? 'Take it back' : 'Take it' })
  s.f = () => { gone(G, s); if (G.bag.length < 2) { G.bag.push(g); if (!mine) swap(G); else G.hud.dressed() } else { const old = G.gear; wield(G, g); drop(G, p, old, true) } G.sound.play('pickup'); G.hud.teach('bag', 'You carry two weapons more', 'Change over in the middle of a fight, or throw a spare one.') }; if (!mine) { G.sound.play('pickup', { p, rate: .8 }); G.fx.ring(p, 1.6, c, .5) } return s
}
export const weapon = (G, p, good = 0) => drop(G, p, make(pick(HEROES[G.hero.cls].arms), Math.max(1, rarity(G, good))))
export function facet (G, p, k = pick(Object.keys(FACETS).filter(f => !Object.values(G.facets).includes(f)))) { const F = FACETS[k], s = put(G, { ...p, n: F.n, t: 'A facet. Set it in your strike, your special or your spell.', act: 'Set it', i: F.i, c: F.c }); s.f = () => { G.state = 'choose'; G.hud.cards(`Where do you set ${F.n}?`, Object.entries(SLOTS).map(([q, n]) => ({ i: F.i, n, t: q === 'hit' ? F.t : F.s, small: G.facets[q] ? `Instead of ${FACETS[G.facets[q]].n}` : '', f: () => { G.facets[q] = k; gone(G, s); G.state = 'play'; G.sound.play('power'); G.hud.dressed() } })), () => { G.state = 'play' }) }; G.fx.ring(p, 1.6, F.c, .5); return s }
export function gain (G, n, p = G.hero) { n = Math.round(n * (1 + (G.gear.m.glass ?? 0)) * (1 + .2 * (G.run.vows?.length ?? 0)) * G.hero.up.glass); G.glass += n; G.save.glass = (G.save.glass ?? 0) + n; G.fx.sparksAt(p.x, p.y + 1, p.z, 12, [.7, .95, 1], 5, .1, { shard: true }); G.hud.number(p, `+${n} glass`, 'mend') }
// a chest. One in three is cold to the touch: better inside, and a curse with it
export function chest (G, p) {
  const cold = Math.random() < .34 - .07 * G.has('luck') && !G.taken.key, s = put(G, { ...p, r: 2, n: cold ? 'A cold chest' : 'A chest', t: cold ? 'Something good lies in it. Something else holds the lid shut.' : 'Nobody has been here before you.', act: cold ? 'Open it, curse and all' : 'Open it', c: cold ? [1, .3, .25] : [1, .8, .4], low: 1 }); s.o = G.prop('chest', s, .95, rand(-.5, .5))
  s.f = () => { gone(G, s); G.sound.play('shatter', { p: s, rate: .7 }); G.sound.play('pickup'); G.fx.sparksAt(s.x, s.y + .6, s.z, 24, s.c, 7, .13, { shard: true }); const x = Math.random(); if (x < .4 || cold) weapon(G, s, cold ? .8 : .15); else if (x < .58) facet(G, s); else if (x < .74) { G.hero.flasks++; G.hud.toast('A full flask', '') } else { gain(G, rand(14, 26), s); G.hero.heal(20) } if (cold) { const C = Object.keys(CURSES).filter(c => !G.hero.curse[c]); if (C.length) { const c = pick(C); G.bane(c, true); G.sound.play('growl', { rate: .6 }); G.hud.toast(CURSES[c].n, `A curse: ${CURSES[c].t}.`) } } }; return s
}
export function fountain (G, p) { const gold = Math.random() < .25, s = put(G, { ...p, r: 2.6, n: gold ? 'The golden fountain' : 'A fountain', t: gold ? 'Fills your light, and makes room for 20 more.' : 'Fills your light and your flasks.', act: 'Drink', c: gold ? [1, .8, .35] : [.4, .95, .9], low: 1 }); s.o = G.prop('fountain', s, 1.9, 0); G.realm.halls[G.k].blocks.push(s.block = { x: s.x, z: s.z, r: .9 }); s.f = () => { const o = s.o; s.o = null; gone(G, s); s.o = o; const H = G.hero; if (gold) H.mhp += 20; H.heal(999); H.flasks = Math.max(H.flasks, 3); G.sound.play('mend'); G.fx.ring(H, 3, s.c, .6) }; return s }
// stay alive for a minute, or stop twelve of them. If you fall in it, the run is over
export function dare (G, p) {
  const s = put(G, { ...p, r: 2, n: 'The hourglass', t: 'Turn it, and they come for a whole minute. Stay alive or stop twelve of them, and choose from the best there is. Fall, and there is no second try.', act: 'Turn it', i: 7, c: [1, .75, .35] })
  s.f = () => { gone(G, s); G.dareT = 60; G.dareN = 12; G.dareAt = 1; G.fight = true; G.waveN = 99; G.due = 0; G.realm.lock = G.k; for (const q of G.spots) q.off = true; G.sound.play('bell', { rate: .5 }); G.sound.music('music_battle'); G.hud.toast('Sixty seconds', 'Stay alive.') }
}
export function daring (G, dt) { // true while it runs
  if (!(G.dareT > 0)) return false; G.dareT -= dt; if ((G.dareAt -= dt) <= 0 && G.foes.length < 5) { G.dareAt = 1.6; G.spawn(pick(G.R.waves[G.k].flat())) }
  if (G.dareT <= 0 || G.dareN <= 0) { G.dareT = 0; for (const f of [...G.foes]) G.kill(f, { self: true }); G.fight = false; G.realm.lock = -1; for (const q of G.spots) q.off = false; G.sound.music(G.song = G.tune()); G.sound.play('bell'); G.hero.heal(G.hero.mhp * .3); G.fx.wait(1, () => { G.state = 'choose'; G.hud.cards('The sand has run out. Choose one', rare(G)) }) } return true
}
export const rare = (G, n = 3) => shuffle(RARE.filter(k => !G.taken[k])).slice(0, n).map(k => ({ i: BOONS[k].i, n: BOONS[k].n, t: BOONS[k].t, f: () => { G.take(k); if (k === 'mirror') G.reflect(); G.sound.play('power'); G.state = 'play' } }))
export const spells = G => shuffle(Object.keys(SPELLS).filter(k => k !== G.hero.spell)).slice(0, 3).map(k => ({ i: SPELLS[k].i, n: SPELLS[k].n, t: SPELLS[k].t, f: () => { G.hero.spell = k; if (k === 'reflect') G.reflect(); G.sound.play('power'); G.state = 'play'; G.hud.play() } }))
// what stands in a hall that is won
export function furnish (G) {
  const H = G.hall(), k = G.k, a = k ? G.realm.dir(k, k - 1) : Math.PI / 2, at = (da, u) => G.realm.fit(G.realm.flat ? { x: H.c[0] - H.r * (da > 0 ? .2 : .55), z: H.c[2] } : { x: H.c[0] + Math.cos(a + da) * H.r * u, z: H.c[2] + Math.sin(a + da) * H.r * u }, 1, k), x = Math.random()
  if (k === 2) fountain(G, at(1.2, .5)); if (k === 0 || k === 3 || x < .3) chest(G, at(-1.1, .55)); else if (x < .65) dare(G, at(-1.1, .55))
}
export function spill (G, e) { const p = { x: e.x, y: e.y, z: e.z }; if (e.K.boss) { weapon(G, p, 1); gain(G, 25 + 20 * G.run.n, e) } else { Math.random() < .55 ? weapon(G, p, .3) : facet(G, p); gain(G, 6, e) } }

// ---- what a blow of yours does besides. src: strike, special or spell ----
export function harder (G, src) { const f = G.facets[src]; return f === 'heavy' ? (src === 'hit' ? 1.35 : 1.7) : f === 'quick' ? (src === 'hit' ? .94 : .85) : 1 }
export const pace = G => (1 + (G.gear.m.quick ?? 0)) * ({ heavy: .88, quick: 1.18 }[G.facets.hit] ?? 1)
export const wait = (G, src) => ({ heavy: 1.33, quick: .6 }[G.facets[src]] ?? 1)
const bolt = (G, e, n, dm) => { const c = [.6, .85, 1]; G.sound.play('bell', { v: .3, rate: 2 }); for (const f of G.others(e, 6.5, n)) { G.fx.beam({ x: e.x, y: e.y + 1.2, z: e.z }, { x: f.x, y: f.y + 1.2, z: f.z }, .13, c, .2); G.hit(f, dm * G.hero.up.dmg, { jump: true, soft: true, po: 1, dir: dirTo(e, f) }) } }, light = e => { e.burnT = Math.max(e.burnT, 2.5) }
export function struck (G, e, src, dm, o) {
  const H = G.hero, hit = src === 'hit', f = G.facets[src]; if (hit) G.nth = (G.nth ?? 0) + 1; const n = hit ? G.nth : (G.fx.count = (G.fx.count ?? 0) + 1)
  switch (f) {
    case 'twice': G.fx.wait(hit ? .14 : .5, () => { if (e.live()) { G.fx.glint(e.x, e.y + 1, e.z, .9, FACETS.twice.c); G.hit(e, dm * (hit ? .35 : .55), { jump: true, soft: true, small: true, dir: o.dir }) } }); break
    case 'hungry': H.hp = Math.min(H.mhp, H.hp + (hit ? .4 : 2)); break
    case 'ember': if (!hit || n % 3 === 0) light(e); break
    case 'frost': if (!hit || n % 2 === 0) G.chill(e, hit ? 1 : 3); break
    case 'storm': if (hit ? n % 8 === 0 : n % 6 < 2) bolt(G, e, 3, 20); break
    case 'hook': if (!e.K.boss) { const a = dirTo(e, H), v = hit ? 3 : 12; e.kx = Math.sin(a) * v; e.kz = Math.cos(a) * v } break
    case 'ribbon': H.fill(hit ? 1.2 : 4)
  }
  if (!hit) return; const m = G.gear.m; if (Math.random() < (m.fire ?? 0)) light(e); if (Math.random() < (m.frost ?? 0)) G.chill(e, 1); if (Math.random() < (m.storm ?? 0)) bolt(G, e, 2, 18); if (G.gear.r === 3) { const N = NAMED[G.gear.w]; if (N.on === 'hit' && n % N.k === 0) wonder(G, e); if (N.on === 'climb') { H.climb = Math.min(15, (H.climb ?? 0) + 1) } }
}
export function slain (G, e) { if (G.gear.r === 3 && NAMED[G.gear.w].on === 'kill' && (G.slainN = (G.slainN ?? 0) + 1) % NAMED[G.gear.w].k === 0) wonder(G, e); G.sip = (G.sip ?? 0) + (e.K.small ? .4 : 1) * (1 + (G.gear.m.sip ?? 0)); if (G.sip >= 14) { G.sip = 0; if (G.hero.flasks < 3) { G.hero.flasks++; G.hud.number(G.hero, 'Flask full', 'mend') } } }
export function cracked (G, e) { if (G.gear.r === 3 && NAMED[G.gear.w].on === 'crack') wonder(G, e) }
// the rule of a named weapon. What it does never sets it off again
export function wonder (G, e) {
  const H = G.hero, w = G.gear.w, c = WEAPONS[w].c, p = { x: e.x, y: e.y, z: e.z }, u = H.up.dmg, F = G.fx, src = F.src, o = { jump: true, soft: true, c }, bang = (r, dm, q = {}) => F.wait(.04, () => G.blast(p, r, dm * u, { ...o, ...q })), circ = (r, dm, q = {}) => F.wait(.08, () => { G.sound.play('bell', { p, v: .5, rate: 1.4 }); G.ring(p, r, 9, dm * u, { c, kn: 2, po: 1, ...q }) }), many = (n, wide, q) => { for (let i = 0; i < n; i++) { const d = wide ? i * TAU / n : H.face + (i - (n - 1) / 2) * .4; G.shot({ x: p.x + Math.sin(d) * .8, y: p.y + 1, z: p.z + Math.cos(d) * .8, d, v: 13, r: .2, life: .9, mine: true, kind: 'arrow', pierce: true, c, kn: 1, po: .7, soft: true, jump: true, ...q, dm: q.dm * u }) } }, lamps = () => { for (const l of G.hall().lamps) if (dist(l.p, p) < 5) G.touch(l, H.face) }; F.src = null; F.glint(p.x, p.y + 1, p.z, 2, QUAL[3][1])
  ;({
    blade: () => { bang(2.7, 30, { kn: 2, stun: .8 }); lamps() }, rapier: () => { for (let i = 0; i < 9; i++) F.wait(.05 + i * .06, () => G.fall({ x: p.x + rand(-2.4, 2.4), y: p.y, z: p.z + rand(-2.4, 2.4) }, .85, 22 * u, [.75, .85, 1], .22, o)) }, cutters: () => { H.hidden = 1.6; H.triple = 1 }, kiln: () => G.fire(p, 3), spear: () => G.shot({ x: p.x, y: p.y + 1, z: p.z, d: H.face, v: 11, r: .6, life: .8, dm: 34 * u, kind: 'wave', mine: true, pierce: true, c: [.5, .8, 1], kn: 4, po: 1.5, soft: true, jump: true }),
    scythe: () => H.heal(H.hp < H.mhp * .3 ? 8 : 4), maul: () => circ(5, 26, { stun: 1 }), anchor: () => G.pull(p, 5.5, 9), crossbow: () => G.fall(p, 1.5, 58 * u, [.75, .85, 1], .3, o), staff: () => bang(2, 34, { burn: 2, kn: 3 }), needle: () => { for (const f of G.others(e, 8, 4)) { F.beam({ ...p, y: p.y + 1 }, { x: f.x, y: f.y + 1, z: f.z }, .1, c, .25); G.hit(f, 24 * u, o); light(f) } }, bell: () => circ(3.4, 16), prism: () => { for (let i = 0; i < 6; i++) G.beam(p, i * TAU / 6, 5.4, 14 * u, c, o) },
    pole: () => { bang(2.4, 26, { stun: 1, burn: 2 }); G.fire(p, 3); lamps() }, censer: () => { for (let i = 0; i < 3; i++) G.fire({ x: p.x + Math.cos(i * 2.1) * .8, z: p.z + Math.sin(i * 2.1) * .8 }, 5) }, candles: () => circ(3.5, 22, { burn: 2 }), shards: () => many(6, true, { dm: 14 }), owl: () => many(1, false, { dm: 34, home: 1, pierce: false }), greatpane: () => many(3, false, { dm: 22 }), pavise: () => F.wait(.04, () => G.blast(H, 3.1, 22 * u, { ...o, kn: 8, stun: .8 })), shears: () => { H.dashes = Math.min(H.up.dash, H.dashes + 1); H.scd *= .75 },
    whip: () => { for (const f of G.others(e, 5, 2)) { F.beam({ ...p, y: p.y + 1 }, { x: f.x, y: f.y + 1, z: f.z }, .07, c, .3); G.draw(f, p, 1.4) } }, clapper: () => { if (!e.K.boss) e.vy = 9 }, fork: () => circ(3, 18), brush: () => { bang(2.4, 24); for (let i = 0; i < 3; i++) G.fire({ x: p.x + Math.cos(i * 2.1), z: p.z + Math.sin(i * 2.1) }, 3.4, { c: INK }) }, drafts: () => many(4, true, { v: 7, dm: 16, kind: 'paper', home: 1, life: 1.8, pierce: false }), wheel: () => { e.po = Math.max(e.po, e.K.po - .1) }, telescope: () => G.fall(p, 1.8, 62 * u, c, .4, o), blowpipe: () => F.wait(.35, () => G.blast(p, 1.7, 26 * u, { ...o, burn: 2 }))
  })[w]?.(); F.src = src
}
export const clean = G => { for (const s of G.spots) s.o?.dispose(); G.spots = [] }
