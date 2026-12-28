// Playing together: two to four people on one screen, each on a controller, or two on one keyboard.
// G.hero is always "the one it is about right now": while a hero, its shots or a monster that is after it have their turn, G.hero is that hero.
import { HEROES, WEAPONS, SPELLS, REALMS } from './data.js'
import { file } from './files.js'
import { owned } from './keep.js'
import { SIDE, clamp, dist } from './math.js'

export const TINT = [[1, .72, .34], [.4, .78, 1], [.6, 1, .5], [1, .48, .74]], FAR = 11.5
// what belongs to one player and not to the game
const OWN = ['dressed', 'gear', 'bag', 'facets', 'taken', 'twin', 'cape', 'nth', 'sip', 'slainN', 'tossT', 'overT', 'near_']
export function pockets (G) { G.team = []; G.packs = [{}, {}, {}, {}]; for (const k of OWN) Object.defineProperty(G, k, { get () { return this.packs[this.me?.seat ?? 0][k] }, set (v) { this.packs[this.me?.seat ?? 0][k] = v } }) }
export const up = G => G.team.filter(h => !h.dead)
// whom a monster is after: the nearest one that stands. It changes its mind only for somebody who is clearly nearer
export function goal (G, f) {
  if (G.team.length < 2) return G.team[0]; const L = up(G).filter(h => !(h.hidden > 0)); if (!L.length) return up(G)[0] ?? G.team[0]
  if (!L.includes(f.after_) || f.state === 'go') f.after_ = L.reduce((a, b) => dist(b, f) + (b === f.after_ ? -2 : 0) < dist(a, f) + (a === f.after_ ? -2 : 0) ? b : a); return f.after_
}
// after everybody has moved: nobody runs off the picture, and whoever stands beside one who fell helps them up
export function hold (G, dt) {
  const T = G.team, L = up(G); if (T.length < 2 || !L.length) return
  if (!SIDE.on) { const c = middle(L); for (const h of L) { const d = dist(h, c), k = FAR / T.length ** .2; if (d > k) { h.x = c.x + (h.x - c.x) * k / d; h.z = c.z + (h.z - c.z) * k / d; const p = G.realm.fit(h, .32); h.x = p.x; h.z = p.z } } } else for (const h of L) { const o = L.reduce((a, b) => b.x > a.x ? b : a); h.apart = o !== h && (Math.abs(o.x - h.x) > 13 || Math.abs(o.z - h.z) > 9) && o.foot > 0 ? (h.apart ?? 0) + dt : 0; if (h.apart > .8) { h.at(o); h.vx = h.vz = 0; h.safe = o.safe; h.rope = h.prey = null; h.apart = 0; G.fx.ring(h, 1.6, TINT[h.seat], .5) } }
  for (const h of T) if (h.dead) { const near = G.state === 'play' && L.some(o => dist(o, h) < 1.9); h.help = clamp((h.help ?? 0) + (near ? dt / 2.2 : -dt * .3), 0, 1); if (h.help >= 1) rise(G, h, .4) }
}
export function rise (G, h, k) { h.dead = false; h.help = 0; h.hp = Math.max(1, Math.round(h.mhp * k)); h.rig.acts = []; h.inv = 1.6; h.atk = null; h.charge = -1; h.vx = h.vz = h.kx = h.kz = 0; G.fx.ring(h, 2.6, TINT[h.seat], .5); G.sound.play('mend'); G.hud.number(h, 'Up again', 'perfect') }
export const middle = L => ({ x: L.reduce((s, h) => s + h.x, 0) / L.length, y: L.reduce((s, h) => s + h.y, 0) / L.length, z: L.reduce((s, h) => s + h.z, 0) / L.length, vx: L.reduce((s, h) => s + h.vx, 0) / L.length, vz: L.reduce((s, h) => s + h.vz, 0) / L.length })
// everyone beside the first
export function gather (G) { const [a, ...L] = G.team; L.forEach((h, i) => { const p = G.realm.fit({ x: a.x + (i % 2 ? -1.3 : 1.3) * (1 + (i >> 1)), y: a.y, z: a.z }, .4, Math.max(0, G.k)); h.at({ ...p, y: p.y || a.y }); h.face = h.yaw = a.face; h.safe = { x: h.x, z: h.z }; h.vx = h.vz = h.foot = h.jumps = h.jumpB = h.flung = h.ropeCd = 0; h.rope = h.prey = null; h.diving = false }) }
// a ring in your colour under your feet, and the light you carry
export function draw (G, F, near) {
  if (G.team.length < 2) return; for (const h of G.team) { const c = TINT[h.seat], y = SIDE.on ? .15 : h.y + .12; F.one(F.halos, h.x, y, h.z, h.dead ? 1.5 : .85, c, h.dead ? .45 + .3 * Math.sin(G.t * 5) : .6); const [my, mz] = SIDE.on ? [1.2, h.z - 1.9] : [h.y + 2.75, h.z]; F.one(F.sparks, h.x, my, mz, .17, c, 1, { f: 1, turn: .785 }); F.one(F.halos, h.x, my, mz, .45, c, .5); if (h.dead) for (let i = 0; i < 14 * h.help; i++) { const a = i / 14 * 6.283; F.one(F.orbs, h.x + Math.sin(a) * .8, h.y + 1.1, h.z + Math.cos(a) * .8, .09, c, 1) } if (h !== G.hero && !h.dead) near.push({ l: { f: [h.x, h.y + 1.7, h.z + .3], k: .55, seed: h.seat, c: [1, .72, .42] }, d: -2 }) }
}
export function alone (G) { for (const h of G.team.splice(1)) { G.packs[h.seat].twin?.dispose(); G.packs[h.seat].cape?.dispose(); G.packs[h.seat] = {}; h.dispose() } G.me = G.team[0]; if (G.me) G.me.dev = undefined }

// ---- the table where you sit down together ----
const $ = id => document.getElementById(id), KEYS = Object.keys(HEROES), NAMES = { k1: 'Keyboard, left', k2: 'Keyboard, arrows' }
export class Table {
  constructor (G) { this.G = G; this.L = []; this.go = 0; $('crewGo').onclick = () => this.start(); $('crewNo').onclick = () => this.leave() }
  open () { this.L = []; this.go = 0; this.note = ''; this.G.input.who(); this.G.hud.open('crew'); document.activeElement?.blur?.(); this.show() }
  leave () { this.L = []; this.G.hud.title() }
  tick (dt) {
    const I = { x: 0, y: 0, press: {}, down: () => false }; if (this.busy) return I; for (const [dev, p] of Object.entries(this.G.input.who())) if (Object.keys(p).length) { this.press(dev, p); if (this.G.hud.sheet !== 'crew') return I } const all = this.L.length > 1 && this.L.every(s => s.ready); this.go = all ? this.go + dt : 0; if (this.go > 1) this.start(); return I
  }
  press (dev, p) {
    const G = this.G, S = G.save, s = this.L.find(q => q.dev === dev), i = this.L.indexOf(s); this.note = ''; G.sound.play('ui')
    if (!s) { if (p.back && !this.L.length) this.leave(); else if (p.ok && this.L.length < 4) { const cls = KEYS[(KEYS.indexOf(S.hero) + this.L.length * 3) % KEYS.length]; this.L.push(this.suit({ dev, row: 0 }, cls)) } this.show(); return }
    if (p.back) s.ready ? s.ready = false : this.L.splice(i, 1); else if (p.ok) { s.ready = true; if (this.L.length < 2) this.note = 'One more player is needed.' } else if (!s.ready) {
      if (p.up || p.down) s.row = (s.row + (p.down ? 1 : 2)) % 3; const d = p.right ? 1 : p.left ? -1 : 0, next = (A, v) => A[(A.indexOf(v) + d + A.length) % A.length]
      if (d) { if (s.row === 0) this.suit(s, next(KEYS, s.cls)); else if (s.row === 1) s.weapon = next(this.arms(s.cls), s.weapon); else s.spell = next(Object.keys(SPELLS), s.spell) }
    } this.show()
  }
  arms (cls) { return HEROES[cls].arms.filter(w => owned(this.G.save, w)) }
  suit (s, cls) { const S = this.G.save, A = this.arms(cls); return Object.assign(s, { cls, weapon: A.includes(S.arms[cls]) ? S.arms[cls] : A[0], spell: S.spells[cls] ?? HEROES[cls].s }) }
  show () {
    const G = this.G, el = (t, c, v) => { const e = document.createElement(t); if (c) e.className = c; if (v) e.textContent = v; return e }, join = G.input.pads().length ? 'Press A on a controller, or Enter or Space on the keyboard' : 'Press Space, or Enter for the arrows. Controllers: press any button first'
    $('crewIn').replaceChildren(...[0, 1, 2, 3].map(i => { const s = this.L[i], d = el('div', s ? s.ready ? 'on ready' : 'on' : ''); d.style.setProperty('--c', `rgb(${TINT[i].map(v => v * 255 | 0)})`); d.append(el('small', '', `Player ${i + 1}${s ? `, ${NAMES[s.dev] ?? 'controller ' + (+s.dev.slice(1) + 1)}` : ''}`)); if (!s) { d.append(el('p', '', i === this.L.length ? join : '')); return d } const im = new Image(); im.src = file(`p-${s.cls}.webp`); im.alt = ''; d.append(im, ...[HEROES[s.cls].n, WEAPONS[s.weapon].n, SPELLS[s.spell].n].map((n, k) => el(k ? 'p' : 'h3', !s.ready && s.row === k ? 'at' : '', n)), el('b', '', s.ready ? 'Ready' : `Ready? ${s.dev === 'k2' ? 'Enter' : s.dev === 'k1' ? 'Space' : 'A'}`)); return d }))
    $('crewT').textContent = this.note || (this.L.length > 1 && this.L.every(s => s.ready) ? 'Here we go' : `You begin in ${REALMS[G.save.realm].n}, on ${G.save.mode}. Left and right change, up and down go to the next line.`); $('crewGo').disabled = this.L.length < 2
  }
  // everyone gets dressed, and in you go
  async start () {
    const G = this.G, L = this.L; if (this.busy || L.length < 2) return; this.busy = true; $('crewGo').disabled = true; $('crewT').textContent = 'Getting dressed'
    try { alone(G); for (let i = 0; i < L.length; i++) { await G.wear(L[i].cls, L[i].weapon, i); const h = G.team[i]; h.dev = L[i].dev; h.spell = L[i].spell } this.L = []; G.hud.close(); G.sound.hush(); await G.begin() } catch (e) { $('crewT').textContent = e.message; $('crewGo').disabled = false } finally { this.busy = false }
  }
}
// everyone but the first has a card with their light. shortcut: their special and spell show no waiting time, give the card two more bars when somebody misses it
export function cards (G) {
  const box = $('crewH'), L = G.team.slice(1); if (box.children.length !== L.length) box.replaceChildren(...L.map(h => { const d = document.createElement('div'), im = new Image(); im.alt = ''; d.style.setProperty('--c', `rgb(${TINT[h.seat].map(v => v * 255 | 0)})`); d.append(im, document.createElement('i'), document.createElement('i'), document.createElement('span')); return d }))
  L.forEach((h, i) => { const [im, a, b, t] = box.children[i].children, v = [h.cls, Math.round(h.hp / h.mhp * 100), Math.round(h.big), h.flasks, h.dead].join(); if (box.children[i].of === v) return; box.children[i].of = v; const src = file(`p-${h.cls}.webp`); if (im.of !== src) im.src = im.of = src; a.style.setProperty('--v', h.hp / h.mhp); b.style.setProperty('--v', h.big / 100); t.textContent = h.dead ? 'Stand beside them' : `${Math.ceil(h.hp)}, ${h.flasks} flask${h.flasks === 1 ? '' : 's'}` })
}
