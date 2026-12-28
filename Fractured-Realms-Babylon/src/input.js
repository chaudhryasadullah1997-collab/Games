// Keyboard and mouse, any controller, or fingers. The last one you touched is the one that counts. Every button can be changed in the settings.
export const ACTIONS = { hit: 'Strike', special: 'Special', dash: 'Dash', spell: 'Spell', big: 'Big move', flask: 'Drink', use: 'Use, take', swap: 'Next weapon', toss: 'Throw the spare', bag: 'What you carry', map: 'Map', menu: 'Pause', up: 'Run up', down: 'Run down', left: 'Run left', right: 'Run right' }
const KEYS = { hit: ['Mouse0', 'KeyJ'], special: ['Mouse2', 'KeyK'], dash: ['Space', 'ShiftLeft'], spell: ['KeyE'], big: ['KeyR'], flask: ['KeyQ'], use: ['KeyF'], swap: ['KeyG'], toss: ['KeyT'], bag: ['Tab', 'KeyC'], map: ['KeyM'], menu: ['Escape', 'KeyP'], up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'] }
const PADS = { hit: [2, 7], special: [3], dash: [0, 6], spell: [1], big: [5], flask: [12], use: [4], swap: [15], toss: [14], bag: [8], map: [11], menu: [9] }
// two on one keyboard: the second one has the arrows and the right side of it
const SECOND = { ArrowUp: ['up'], ArrowDown: ['down'], ArrowLeft: ['left'], ArrowRight: ['right'], KeyJ: ['hit'], KeyK: ['special'], KeyL: ['dash'], KeyU: ['spell'], KeyO: ['big'], KeyP: ['flask'], KeyI: ['use'], KeyN: ['swap'], Comma: ['toss'], KeyM: [] }
const TABLE = { k1: { Space: 'ok', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right', KeyQ: 'back', Escape: 'back' }, k2: { Enter: 'ok', ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Backspace: 'back' } }
// what always works in a menu, however the buttons were changed
const FIXED = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Enter: 'ok', Escape: 'menu', Digit1: 'one', Digit2: 'two', Digit3: 'three', Digit4: 'four', Digit5: 'five' }
const SHAPES = [['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'Left stick', 'Right stick', 'D-pad up', 'D-pad down', 'D-pad left', 'D-pad right'], ['Cross', 'Circle', 'Square', 'Triangle', 'L1', 'R1', 'L2', 'R2', 'Create', 'Options', 'L3', 'R3', 'D-pad up', 'D-pad down', 'D-pad left', 'D-pad right']]
const WORDS = { Mouse0: 'Left mouse', Mouse1: 'Middle mouse', Mouse2: 'Right mouse', Space: 'Space', ArrowUp: 'Up', ArrowDown: 'Down', ArrowLeft: 'Left', ArrowRight: 'Right', Escape: 'Esc' }
export class Input {
  constructor (canvas, save) {
    this.save = save; this.k = {}; this.press = {}; this.mode = matchMedia('(pointer: coarse)').matches ? 'touch' : 'keys'; this.mouse = { x: innerWidth / 2, y: innerHeight / 2 }; this.stick = { x: 0, y: 0 }; this.pad_ = {}; this.raw = {}; this.codes = []; this.held = {}; this.zoom = 0; this.map()
    addEventListener('keydown', e => { if (/INPUT|SELECT/.test(e.target.tagName)) return; this.raw[e.code] = true; if (!e.repeat) this.codes.push(e.code); if (this.ear?.kind === 'keys') { e.preventDefault(); this.heard(e.code); return } const L = this.acts(e.code); if (!L.length || e.ctrlKey || e.metaKey) return; if (!L.includes('ok') && !(e.code === 'Space' && e.target.tagName === 'BUTTON')) e.preventDefault(); if (!e.repeat) for (const a of L) { this.k[a] = true; this.hit(a) } this.set('keys') })
    addEventListener('keyup', e => { this.raw[e.code] = false; for (const a of this.acts(e.code)) this.k[a] = false }); addEventListener('blur', () => { this.k = {}; this.raw = {}; this.held = {}; this.stick = { x: 0, y: 0 } })
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 2) this.set('keys'); this.mouse = { x: e.clientX, y: e.clientY } } })
    canvas.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; this.set('keys'); this.raw['Mouse' + e.button] = true; this.codes.push('Mouse' + e.button); const a = this.K['Mouse' + e.button]; if (a) { this.k[a] = true; this.hit(a) } }); addEventListener('pointerup', e => { if (e.pointerType === 'mouse') this.raw['Mouse' + e.button] = false; const a = e.pointerType === 'mouse' && this.K['Mouse' + e.button]; if (a) this.k[a] = false }); addEventListener('contextmenu', e => e.preventDefault())
    addEventListener('pointerdown', e => { if (this.ear?.kind === 'keys' && e.pointerType === 'mouse' && performance.now() - this.ear.t > 200) { e.preventDefault(); e.stopPropagation(); this.heard('Mouse' + e.button) } }, true); canvas.addEventListener('wheel', e => { this.zoom += Math.sign(e.deltaY) }, { passive: true })
    document.body.dataset.mode = this.mode; this.touch()
  }
  // from your buttons to what they do
  map () { const S = this.save, own = (all, mine = {}) => { const used = new Set(Object.values(mine)), R = {}; for (const a in all) for (const c of mine[a] != null ? [mine[a]] : all[a]) if (mine[a] != null || !used.has(c)) R[c] = a; return R }; this.rev = (this.rev ?? 0) + 1; this.K = own(KEYS, S.keys); this.P = own(PADS, S.pads) }
  // flat: seen from the side, Space and up jump, and Shift dashes. shortcut: the jump button can't be changed yet, give it a line of its own in the settings when somebody asks
  acts (code) { const a = this.K[code], L = [a, FIXED[code]]; if (this.flat) { if (code === 'Space') L[0] = 'jump'; else if (code === 'ShiftLeft') L[0] = 'dash'; if (a === 'up') L.push('jump') } return [...new Set(L.filter(Boolean))] }
  // listens for the new button of an action
  listen (kind, a, f) { this.ear = { kind, a, f, t: performance.now() } }
  heard (code) { const { kind, a, f } = this.ear, S = this.save; this.ear = null; if (code !== 'Escape') { const M = S[kind] ??= {}; for (const q in M) if (M[q] === code) delete M[q]; M[a] = code; this.map() } this.press = {}; f() }
  label (a, mode = this.mode) { if (mode === 'touch') return ACTIONS[a] ?? ''; if (a === 'jump' || a === 'dash' && this.flat) { if (mode !== 'pad') return a === 'jump' ? 'Space' : 'Shift'; const ps = this.save.names === 2 || !this.save.names && /054c|playstation|dual|wireless controller/i.test(this.live?.id ?? ''); return SHAPES[+ps][a === 'jump' ? 0 : 6] } const pad = mode === 'pad', M = pad ? this.P : this.K, c = Object.keys(M).filter(c => M[c] === a), first = (pad ? PADS : KEYS)[a]?.map(String).find(q => c.includes(q)) ?? c[0]; if (first == null) return 'None'; if (pad) { const ps = this.save.names === 2 || (!this.save.names && /054c|playstation|dualsense|dualshock|wireless controller/i.test(this.live?.id ?? '')); return SHAPES[+ps][first] ?? 'Button ' + first } return WORDS[first] ?? first.replace(/^(Key|Digit)/, '') }
  hit (a) { this.press[a] = true }
  set (m) { if (this.mode !== m) { this.mode = m; document.body.dataset.mode = m; this.onmode?.(m) } }
  touch () { // the left thumb runs, wherever it lands; the right thumb has the buttons
    const zone = document.getElementById('zone'), knob = document.getElementById('knob'); let id = null, o = null; const move = e => { let x = e.clientX - o.x, y = e.clientY - o.y; const l = Math.hypot(x, y), m = 52; if (l > m) { o.x += x * (1 - m / l); o.y += y * (1 - m / l); x *= m / l; y *= m / l } this.stick = { x: x / m, y: y / m }; knob.style.transform = `translate(${o.x}px,${o.y}px)`; knob.firstElementChild.style.transform = `translate(${x}px,${y}px)` }
    zone.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || id !== null) return; this.set('touch'); id = e.pointerId; o = { x: e.clientX, y: e.clientY }; zone.setPointerCapture(id); knob.hidden = false; move(e) }); zone.addEventListener('pointermove', e => { if (e.pointerId === id) move(e) })
    for (const n of ['pointerup', 'pointercancel']) zone.addEventListener(n, e => { if (e.pointerId === id) { id = null; this.stick = { x: 0, y: 0 }; knob.hidden = true } })
    for (const b of document.querySelectorAll('#pads [data-a]')) { b.addEventListener('pointerdown', e => { e.preventDefault(); this.set('touch'); this.held[b.dataset.a] = true; this.hit(b.dataset.a); b.classList.add('on') }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, () => { this.held[b.dataset.a] = false; b.classList.remove('on') }) }
  }
  // the controllers that are there. shortcut: the four that the browser itself knows, a fifth needs another way in
  pads () { try { return [...navigator.getGamepads?.() ?? []].filter(q => q?.connected && q.buttons.length > 9) } catch { return [] } }
  // what one controller says: sticks, what was pressed just now, what is held
  pad (g) {
    const W = this.pad_[g.index] ??= { was: [], sx: 0, sy: 0 }, p = {}, h = {}, now = g.buttons.map(b => b.pressed), D = this.save.dead ?? .18, dead = v => Math.abs(v) < D ? 0 : Math.sign(v) * (Math.abs(v) - D) / (1 - D), x = dead(g.axes[0]), y = dead(g.axes[1]); let any = !!(x || y)
    now.forEach((d, i) => { const a = this.flat && i === 0 ? 'jump' : this.flat && i === 6 ? 'dash' : this.P[i]; if (d && !W.was[i]) { any = true; if (this.ear?.kind === 'pads') { this.heard(i); return } if (a) p[a] = true; const q = [['ok'], ['back'], , , ['tabL'], ['tabR'], , , , , , , ['up'], ['down'], ['left1'], ['right1']][i]; if (q) p[q[0]] = true } if (d && a) h[a] = true })
    if (Math.abs(x) > .5 && Math.abs(W.sx) <= .5) p[x < 0 ? 'left1' : 'right1'] = true; if (Math.abs(y) > .5 && Math.abs(W.sy) <= .5) p[y < 0 ? 'up' : 'down'] = true; Object.assign(W, { was: now, sx: x, sy: y }); return { x, y, ax: dead(g.axes[2]), ay: dead(g.axes[3]), press: p, h, any }
  }
  // what you want, this picture. x and y: where to run, y down the screen
  read () {
    let x = 0, y = 0, ax = 0, ay = 0, h = {}; const p = this.press; this.press = {}; this.codes = []
    if (this.k.left) x--; if (this.k.right) x++; if (this.k.up) y--; if (this.k.down) y++
    const [g] = this.pads(); if (g) { this.live = g; const q = this.pad(g); Object.assign(p, q.press); h = q.h; if (q.any) this.set('pad'); if (this.mode === 'pad') ({ x, y, ax, ay } = q) }
    if (this.mode === 'touch') { x = this.stick.x; y = this.stick.y }
    const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l } const down = a => !!(this.k[a] || this.held[a] || h[a]); return { x, y, ax, ay, press: p, down }
  }
  // together: what each of them wants. of: only this one may press in the menus now
  crew (team, of) {
    const codes = this.codes, two = team.some(h => h.dev === 'k2'), pads = this.pads(), press = {}; this.codes = []; this.press = {}
    const all = team.map(({ dev }) => {
      if (dev[0] === 'p') { const g = pads.find(q => q.index === +dev.slice(1)); return g ? this.pad(g) : { x: 0, y: 0, ax: 0, ay: 0, press: {}, h: {}, lost: true } }
      const acts = c => dev === 'k2' ? this.flat && c === 'ArrowUp' ? ['up', 'jump'] : SECOND[c] ?? [] : two && SECOND[c] ? [] : c === 'KeyV' ? ['hit'] : c === 'KeyB' ? ['special'] : this.acts(c).filter(a => a !== 'menu' || c === 'Escape'), q = { press: {}, h: {}, ax: 0, ay: 0 }
      for (const c of codes) for (const a of acts(c)) q.press[a] = true; for (const c in this.raw) if (this.raw[c]) for (const a of acts(c)) q.h[a] = true; q.x = !!q.h.right - !!q.h.left; q.y = !!q.h.down - !!q.h.up; delete q.press.ok; return q
    }); let from = null, pad = false
    all.forEach((q, i) => { const l = Math.hypot(q.x, q.y); if (l > 1) { q.x /= l; q.y /= l } q.down = a => !!q.h[a]; if (of && of !== team[i]) return; if (q.press.bag) from = team[i]; pad ||= !!q.press.ok; for (const a in q.press) if (a !== 'spell' && a !== 'use') press[a] = true; if (q.lost && !this.gone) press.menu = this.gone = true }); if (!all.some(q => q.lost)) this.gone = false
    if (codes.includes('Escape')) press.menu = true; return { all, press, from, pad }
  }
  // who presses what at the table where you sit down together
  who () { const O = {}; for (const [d, T] of Object.entries(TABLE)) { O[d] = {}; for (const c of this.codes) if (T[c]) O[d][T[c]] = true } this.codes = []; this.press = {}; for (const g of this.pads()) { const { press: p } = this.pad(g); O['p' + g.index] = Object.fromEntries(Object.entries({ ok: p.ok, back: p.back, up: p.up, down: p.down, left: p.left1, right: p.right1 }).filter(q => q[1])) } return O }
  // dev: whose controller, when you play together
  rumble (strong, weak, ms, dev) { const k = this.save.rumble ?? .8; if (!k || dev?.[0] === 'k') return; if (dev || this.mode === 'pad') (dev ? this.pads().find(g => 'p' + g.index === dev) : this.live)?.vibrationActuator?.playEffect?.('dual-rumble', { strongMagnitude: strong * k, weakMagnitude: weak * k, duration: ms })?.catch?.(() => {}); else if (this.mode === 'touch') { try { navigator.vibrate?.(Math.min(40, ms * .3 * k)) } catch { } } }
}
