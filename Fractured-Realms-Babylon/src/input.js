// Keyboard and mouse, any controller, or fingers. The last one you touched is the one that counts. Every button can be changed in the settings.
export const ACTIONS = { hit: 'Strike', special: 'Special', dash: 'Dash', spell: 'Spell', big: 'Big move', flask: 'Drink', use: 'Use, take', swap: 'Next weapon', toss: 'Throw the spare', bag: 'What you carry', map: 'Map', menu: 'Pause', up: 'Run up', down: 'Run down', left: 'Run left', right: 'Run right' }
const KEYS = { hit: ['Mouse0', 'KeyJ'], special: ['Mouse2', 'KeyK'], dash: ['Space', 'ShiftLeft'], spell: ['KeyE'], big: ['KeyR'], flask: ['KeyQ'], use: ['KeyF'], swap: ['KeyG'], toss: ['KeyT'], bag: ['Tab', 'KeyC'], map: ['KeyM'], menu: ['Escape', 'KeyP'], up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'] }
const PADS = { hit: [2, 7], special: [3], dash: [0, 6], spell: [1], big: [5], flask: [12], use: [4], swap: [15], toss: [14], bag: [8], map: [11], menu: [9] }
// what always works in a menu, however the buttons were changed
const FIXED = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Enter: 'ok', Escape: 'menu', Digit1: 'one', Digit2: 'two', Digit3: 'three', Digit4: 'four', Digit5: 'five' }
const SHAPES = [['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'Left stick', 'Right stick', 'D-pad up', 'D-pad down', 'D-pad left', 'D-pad right'], ['Cross', 'Circle', 'Square', 'Triangle', 'L1', 'R1', 'L2', 'R2', 'Create', 'Options', 'L3', 'R3', 'D-pad up', 'D-pad down', 'D-pad left', 'D-pad right']]
const WORDS = { Mouse0: 'Left mouse', Mouse1: 'Middle mouse', Mouse2: 'Right mouse', Space: 'Space', ArrowUp: 'Up', ArrowDown: 'Down', ArrowLeft: 'Left', ArrowRight: 'Right', Escape: 'Esc' }
export class Input {
  constructor (canvas, save) {
    this.save = save; this.k = {}; this.press = {}; this.mode = matchMedia('(pointer: coarse)').matches ? 'touch' : 'keys'; this.mouse = { x: innerWidth / 2, y: innerHeight / 2 }; this.stick = { x: 0, y: 0 }; this.was = []; this.held = {}; this.zoom = 0; this.map()
    addEventListener('keydown', e => { if (/INPUT|SELECT/.test(e.target.tagName)) return; if (this.ear?.kind === 'keys') { e.preventDefault(); this.heard(e.code); return } const L = this.acts(e.code); if (!L.length || e.ctrlKey || e.metaKey) return; if (!L.includes('ok') && !(e.code === 'Space' && e.target.tagName === 'BUTTON')) e.preventDefault(); if (!e.repeat) for (const a of L) { this.k[a] = true; this.hit(a) } this.set('keys') })
    addEventListener('keyup', e => { for (const a of this.acts(e.code)) this.k[a] = false }); addEventListener('blur', () => { this.k = {}; this.held = {}; this.stick = { x: 0, y: 0 } })
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 2) this.set('keys'); this.mouse = { x: e.clientX, y: e.clientY } } })
    canvas.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; this.set('keys'); const a = this.K['Mouse' + e.button]; if (a) { this.k[a] = true; this.hit(a) } }); addEventListener('pointerup', e => { const a = e.pointerType === 'mouse' && this.K['Mouse' + e.button]; if (a) this.k[a] = false }); addEventListener('contextmenu', e => e.preventDefault())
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
  // what you want, this picture. x and y: where to run, y down the screen
  read () {
    let x = 0, y = 0, ax = 0, ay = 0; const h = {}, p = this.press; this.press = {}
    if (this.k.left) x--; if (this.k.right) x++; if (this.k.up) y--; if (this.k.down) y++
    let g = null; try { for (const q of navigator.getGamepads?.() ?? []) if (q?.connected && q.buttons.length > 9) { g = q; break } } catch { }
    if (g) {
      this.live = g; const now = g.buttons.map(b => b.pressed), D = this.save.dead ?? .18, dead = v => Math.abs(v) < D ? 0 : Math.sign(v) * (Math.abs(v) - D) / (1 - D), sx = dead(g.axes[0]), sy = dead(g.axes[1]); let any = sx || sy
      now.forEach((d, i) => { const a = this.flat && i === 0 ? 'jump' : this.flat && i === 6 ? 'dash' : this.P[i]; if (d && !this.was[i]) { any = true; if (this.ear?.kind === 'pads') { this.heard(i); now[i] = true; return } if (a) p[a] = true; if (i === 0) p.ok = true; if (i === 1) p.back = true; if (i === 14) p.left1 = true; if (i === 15) p.right1 = true; if (i === 12) p.up = true; if (i === 13) p.down = true; if (i === 4) p.tabL = true; if (i === 5) p.tabR = true } if (d && a) h[a] = true }); if (Math.abs(sx) > .5 && Math.abs(this.sx ?? 0) <= .5) p[sx < 0 ? 'left1' : 'right1'] = true; this.sx = sx; if (Math.abs(sy) > .5 && Math.abs(this.sy ?? 0) <= .5) p[sy < 0 ? 'up' : 'down'] = true; this.sy = sy; this.was = now; if (any) this.set('pad')
      if (this.mode === 'pad') { x = sx; y = sy; ax = dead(g.axes[2]); ay = dead(g.axes[3]) }
    }
    if (this.mode === 'touch') { x = this.stick.x; y = this.stick.y }
    const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l } const down = a => !!(this.k[a] || this.held[a] || h[a]); return { x, y, ax, ay, press: p, down }
  }
  rumble (strong, weak, ms) { const k = this.save.rumble ?? .8; if (!k) return; if (this.mode === 'pad') this.live?.vibrationActuator?.playEffect?.('dual-rumble', { strongMagnitude: strong * k, weakMagnitude: weak * k, duration: ms })?.catch?.(() => {}); else if (this.mode === 'touch') { try { navigator.vibrate?.(Math.min(40, ms * .3 * k)) } catch { } } }
}
