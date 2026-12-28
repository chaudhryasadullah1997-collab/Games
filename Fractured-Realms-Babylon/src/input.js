// Keyboard and mouse, any controller, or fingers. The last one you touched is the one that counts.
export class Input {
  constructor (canvas, pad) {
    this.k = {}; this.press = {}; this.mode = matchMedia('(pointer: coarse)').matches ? 'touch' : 'keys'; this.mouse = { x: innerWidth / 2, y: innerHeight / 2 }; this.stick = { x: 0, y: 0 }; this.was = []; this.pad = pad; this.held = {}
    const K = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', Space: 'dash', KeyE: 'spell', KeyR: 'big', KeyQ: 'flask', KeyJ: 'hit', KeyK: 'special', KeyF: 'use', KeyG: 'swap', KeyT: 'toss', Enter: 'ok', Escape: 'menu', Digit1: 'one', Digit2: 'two', Digit3: 'three', Digit4: 'four', Digit5: 'five' }
    addEventListener('keydown', e => { const a = K[e.code]; if (!a || /INPUT|SELECT/.test(e.target.tagName)) return; if (a !== 'ok' && !(a === 'dash' && e.target.tagName === 'BUTTON')) e.preventDefault(); if (!e.repeat) { this.k[a] = true; this.hit(a) } this.set('keys') })
    addEventListener('keyup', e => { const a = K[e.code]; if (a) this.k[a] = false }); addEventListener('blur', () => { this.k = {}; this.held = {}; this.stick = { x: 0, y: 0 } })
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 2) this.set('keys'); this.mouse = { x: e.clientX, y: e.clientY } } })
    canvas.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; this.set('keys'); const a = e.button === 2 ? 'special' : 'hit'; this.k[a] = true; this.hit(a) }); addEventListener('pointerup', e => { if (e.pointerType === 'mouse') this.k[e.button === 2 ? 'special' : 'hit'] = false }); addEventListener('contextmenu', e => e.preventDefault())
    document.body.dataset.mode = this.mode; this.touch()
  }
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
      const M = { 0: 'dash', 1: 'spell', 2: 'hit', 3: 'special', 5: 'big', 7: 'hit', 6: 'dash', 12: 'flask', 9: 'menu', 14: 'left1', 15: 'right1', 4: 'use' }, now = g.buttons.map(b => b.pressed), dead = v => Math.abs(v) < .18 ? 0 : v, sx = dead(g.axes[0]), sy = dead(g.axes[1]); let any = sx || sy
      now.forEach((d, i) => { if (d && !this.was[i]) { any = true; if (M[i]) p[M[i]] = true; if (i === 0) p.ok = true; if (i === 14) p.toss = true; if (i === 15) p.swap = true; if (i === 12) p.up = true; if (i === 13) p.down = true } if (d && M[i]) h[M[i]] = true }); if (Math.abs(sx) > .6 && Math.abs(this.sx ?? 0) <= .6) p[sx < 0 ? 'left1' : 'right1'] = true; this.sx = sx; if (Math.abs(sy) > .6 && Math.abs(this.sy ?? 0) <= .6) p[sy < 0 ? 'up' : 'down'] = true; this.sy = sy; this.was = now; if (any) this.set('pad')
      if (this.mode === 'pad') { x = sx; y = sy; ax = dead(g.axes[2]); ay = dead(g.axes[3]) } this.live = g
    }
    if (this.mode === 'touch') { x = this.stick.x; y = this.stick.y }
    const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l } const down = a => !!(this.k[a] || this.held[a] || h[a]); return { x, y, ax, ay, press: p, down }
  }
  rumble (strong, weak, ms) { if (this.mode === 'pad') this.live?.vibrationActuator?.playEffect?.('dual-rumble', { strongMagnitude: strong, weakMagnitude: weak, duration: ms })?.catch?.(() => {}); else if (this.mode === 'touch') { try { navigator.vibrate?.(Math.min(40, ms * .3)) } catch { } } }
}
