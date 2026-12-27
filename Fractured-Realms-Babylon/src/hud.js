// Everything that is words, bars and buttons. Plain HTML over the picture.
import { Vector3, Matrix } from '@babylonjs/core/Maths/math.vector.js'
import { bytes, file } from './files.js'
import { HEROES, WEAPONS, SPELLS, BOONS, CURSES, REALMS, ORDER } from './data.js'
const $ = id => document.getElementById(id), KEYS = { keys: { hit: 'Left mouse', special: 'Right mouse', dash: 'Space', spell: 'E', big: 'R', flask: 'Q' }, pad: { hit: 'X', special: 'Y', dash: 'A', spell: 'B', big: 'RB', flask: 'D-pad up' } }
const time = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
export class Hud {
  constructor (G) {
    this.G = G; this.stopped = false; this.nums = []; const box = $('nums'); for (let i = 0; i < 26; i++) { const e = document.createElement('b'); box.append(e); this.nums.push({ e, t: 9, m: 1 }) } this.tip = 0
    for (const b of document.querySelectorAll('#modes button')) b.onclick = () => { G.sound.play('ui'); this.pickMode(b.dataset.m) }; $('go').onclick = () => this.pick(); $('on').onclick = async () => { const o = G.save.run; if (!o) return; this.busy(true); try { await G.wear(o.cls, o.weapon) } catch (e) { this.busy(false, e.message); return } this.busy(false); this.close(); G.begin(o) }; $('back').onclick = () => { G.state = 'title'; this.title() }; $('play').onclick = () => { if (this.waiting) return; this.close(); G.begin() }; $('enter').onclick = () => { const f = this.ready; this.ready = null; f?.() }
    $('menuB').onclick = () => this.menu(true); $('resume').onclick = () => this.menu(false); $('leave').onclick = () => { this.menu(false); this.home() }; $('again').onclick = () => { this.close(); G.again() }; $('anew').onclick = () => { this.home(); this.pick() }
    for (const b of document.querySelectorAll('#fine button')) b.onclick = () => { G.save.fine = b.dataset.f; G.keep(); G.fine(b.dataset.f) }
    for (const k of ['fx', 'music']) $(k).oninput = e => { G.save[k] = +e.target.value; G.sound.vol[k] = +e.target.value; G.sound.level(); G.keep() }; $('fpsC').onchange = e => { G.save.fps = e.target.checked; G.keep(); $('fps').hidden = !G.save.fps }; $('stillC').onchange = e => { G.save.still = e.target.checked; G.keep() }
    addEventListener('mousemove', () => { this.byKey = false })
  }
  // once the common things are there
  dress () {
    for (const [f, n] of [['Grenze Gotisch', 'grenze'], ['Alegreya Sans', 'a5'], ['Alegreya Sans', 'a8']]) bytes(n + '.ttf').then(b => new FontFace(f, b, { weight: n === 'a8' ? '800' : n === 'a5' ? '500' : '400 700' }).load()).then(x => document.fonts.add(x)).catch(() => {})
    $('logo').src = file('logo.webp')
    const put = (box, L, f) => { $(box).append(...L.map(k => { const b = document.createElement('button'); b.dataset.v = k; f(b, k); return b })) }, img = (n, alt) => { const i = new Image(); i.src = file(n + '.webp'); i.alt = alt; return i }
    put('heroes', Object.keys(HEROES), (b, k) => { b.append(img('p-' + k, HEROES[k].n)); b.title = HEROES[k].n; b.onclick = () => this.wear(k) }); put('spells', Object.keys(SPELLS), (b, k) => { b.append(img('i' + SPELLS[k].i, SPELLS[k].n)); b.title = SPELLS[k].n; b.onclick = () => { const G = this.G; G.save.spells[G.save.hero] = k; G.hero.spell = k; G.keep(); G.sound.play('ui'); this.show() } })
    put('realms', ORDER, (b, k) => { const s = document.createElement('span'); s.textContent = REALMS[k].n; b.append(img('r-' + k, ''), s); b.onclick = () => { this.G.save.realm = k; this.G.keep(); this.G.sound.play('ui'); this.show() } })
  }
  home () { const G = this.G; G.porch(); G.state = 'title'; G.song = G.tune(); G.sound.music(G.song); this.title() }
  // ---- who, with what, where ----
  pick () { this.G.state = 'pick'; this.open('pick'); this.show(); if (this.G.input.mode !== 'touch') $('play').focus({ preventScroll: true }) }
  async wear (cls, weapon) {
    const G = this.G; if (this.waiting) return; this.busy(true); G.sound.play('ui'); try { await G.wear(cls, weapon); G.save.hero = cls; G.save.arms[cls] = G.hero.weapon; G.keep(); this.busy(false); if (weapon) G.hero.rig.act('atk0'); else { G.hero.rig.act('cheer', { whole: true }); G.sound.play(`h-${cls}/voice`, { v: .8 }) } } catch (e) { this.busy(false, e.message) } this.show()
  }
  busy (on, why = '') { this.waiting = on; $('pick').classList.toggle('busy', on); $('why').textContent = on ? 'One moment' : why }
  show () {
    const G = this.G, s = G.save, H = HEROES[s.hero], W = WEAPONS[G.hero.weapon], S = SPELLS[G.hero.spell], set = (id, v) => { $(id).textContent = v }, on = (box, v) => { for (const b of $(box).children) b.setAttribute('aria-pressed', b.dataset.v === v) }; if ($('arms').dataset.of !== s.hero) { $('arms').dataset.of = s.hero; $('arms').replaceChildren(...H.arms.map(k => { const b = document.createElement('button'), t = document.createElement('b'), u = document.createElement('span'); b.className = 'plain'; b.dataset.v = k; t.textContent = WEAPONS[k].n; u.textContent = WEAPONS[k].way; b.append(t, u); b.onclick = () => this.wear(s.hero, k); return b })) }
    on('heroes', s.hero); on('arms', G.hero.weapon); on('spells', G.hero.spell); on('realms', s.realm); set('hName', H.n); set('hText', H.d); set('hTrait', `${H.tr}. ${H.tt}`); set('wText', `${W.t} ${W.sp}: ${W.spt}`); set('sText', `${S.n}. ${S.t}`); set('uText', `${H.ul}. ${H.ut}`)
  }
  // between two realms: where you are going, and how it works there
  travel (id, n) { const R = REALMS[id]; $('hud').hidden = true; $('tPic').src = file(`r-${id}.webp`); $('tName').textContent = R.n; $('tN').textContent = `Realm ${n + 1} of ${ORDER.length}`; $('tText').textContent = R.s; $('tHow').textContent = R.how; $('enter').disabled = true; $('enter').textContent = 'On the way'; $('enter').onclick = () => { const f = this.ready; this.ready = null; f?.() }; this.load(0); this.open('travel') }
  arrived (f) { this.ready = f; this.load(1); $('enter').disabled = false; $('enter').textContent = 'Go in'; if (this.G.input.mode !== 'touch') $('enter').focus() }
  lostWay (why, f) { $('tHow').textContent = why; $('enter').disabled = false; $('enter').textContent = 'Try again'; $('enter').onclick = f }
  load (k) { const w = Math.min(100, k * 100) + '%'; $('bar').style.width = w; $('tBar').style.width = w }
  pickMode (m) { this.G.save.mode = m; for (const b of document.querySelectorAll('#modes button')) b.setAttribute('aria-pressed', b.dataset.m === m) }
  open (id) { for (const e of document.querySelectorAll('.sheet')) e.hidden = e.id !== id; this.sheet = id; this.at = 0; if (this.G.input?.mode !== 'touch' && id) this.focus(0) }
  close () { this.open(null); document.activeElement?.blur?.() }
  list () { return this.sheet ? [...$(this.sheet).querySelectorAll('button:not([disabled])')].filter(b => b.offsetParent) : [] }
  focus (d) { const L = this.list(); if (!L.length) return; let i = L.indexOf(document.activeElement); i = i < 0 ? (this.sheet === 'title' ? L.findIndex(b => b.id === (this.G.save.run ? 'on' : 'go')) : 0) : (i + d + L.length) % L.length; L[i].focus({ preventScroll: true, focusVisible: true }); L[i].scrollIntoView({ block: 'nearest' }) }
  // to the row above or below, whatever is nearest there
  row (d) {
    const a = document.activeElement, L = this.list(); if (!L.includes(a)) return this.focus(0); const q = a.getBoundingClientRect(), mid = r => [(r.left + r.right) / 2, (r.top + r.bottom) / 2], [x, y] = mid(q); let to = null, best = 1e9
    for (const b of L) { const [u, v] = mid(b.getBoundingClientRect()), far = (v - y) * d, w = far * 4 + Math.abs(u - x); if (b !== a && far > q.height * .5 && w < best) { best = w; to = b } } if (to) { to.focus({ preventScroll: true, focusVisible: true }); to.scrollIntoView({ block: 'nearest' }) }
  }
  title () { const s = this.G.save; $('load').hidden = true; $('hud').hidden = true; this.pickMode(s.mode); const o = s.run; $('on').hidden = !o; if (o) $('on').textContent = `Go on: ${HEROES[o.cls].n}, realm ${o.n + 1}`; $('go').className = o ? 'plain' : 'go'; $('best').textContent = s.best ? `Best time ${time(s.best)}` : ''; $('fx').value = s.fx; $('music').value = s.music; $('fpsC').checked = s.fps; $('stillC').checked = !!s.still; $('fps').hidden = !s.fps; this.open('title') }
  play () { const G = this.G, H = G.hero, W = H.w, D = G.R; $('face').src = file(`p-${H.cls}.webp`); for (const [k, n] of [['special', W.sp], ['spell', SPELLS[H.spell].n], ['big', H.H.ul]]) for (const q of ['c-', 't-']) $(q + k).textContent = n; for (const e of document.querySelectorAll('.hitN')) e.textContent = W.k === 'melee' ? 'Strike' : W.k === 'gun' ? 'Shoot' : 'Hold'; document.body.dataset.thing = D.thing; $('bossH').style.background = `linear-gradient(#fff9,#0000),rgb(${D.c.map(v => v * 230 | 0)})`
    this.close(); $('hud').hidden = false; $('bossB').hidden = true; this.stopped = false; this.shown = {} }
  menu (on) { if (on && this.G.state !== 'play') return; this.stopped = on; on ? this.open('menu') : this.close(); this.G.input.press = {} }
  setFine (t) { $('fineN').textContent = t; const f = this.G.save.fine; for (const b of document.querySelectorAll('#fine button')) b.setAttribute('aria-pressed', b.dataset.f === f) }
  toast (a, b, t = 3) { const e = $('toast'); e.innerHTML = ''; const h = document.createElement('h2'); h.textContent = a; e.append(h); if (b) { const p = document.createElement('p'); p.textContent = b; e.append(p) } e.classList.add('on'); this.tip = t }
  boss (n, q) { $('bossN').textContent = n; $('bossB').hidden = false; this.toast(n, q, 5) }
  choose (L) { this.tip = 0; $('toast').classList.remove('on')
    const G = this.G; G.state = 'choose'; $('chooseT').textContent = Object.keys(G.hero.curse).length ? `Choose one. On you: ${Object.keys(G.hero.curse).map(c => CURSES[c].n).join(', ')}` : 'Choose one'; $('cards').replaceChildren(...L.map(({ k, curse }) => { const B = BOONS[k], b = document.createElement('button'), i = new Image(), put = (t, v, c) => { const e = document.createElement(t); e.textContent = v; if (c) e.className = c; b.append(e) }; i.src = file(`i${B.i}.webp`); i.alt = ''; b.append(i); put('h3', B.n + (curse ? ', twice' : '')); put('p', B.t); if (curse) { b.className = 'pact'; put('em', `But ${CURSES[curse].t}.`) } if (G.taken[k]) put('small', `You have ${G.taken[k]}`); b.onclick = () => { if (this.wait > 0) return; G.sound.play('pickup'); this.close(); G.chosen(k, curse) }; return b })); this.wait = .45; this.open('choose')
  }
  end (won, best) { const G = this.G, H = G.hero; $('endT').textContent = won ? 'The window is whole again' : 'Your light went out'; $('endS').textContent = won ? `“${G.R.by}”` : H.by ? `${H.by[0].toUpperCase() + H.by.slice(1)} was the last thing you saw.` : ''; $('endN').textContent = `${time(G.took)}, ${G.kills} monsters${won && best ? ', your best time' : ''}`; $('again').hidden = won; $('again').textContent = G.k === 3 ? `Try ${G.R.bn} again` : `Try ${G.realm.halls[G.k].name} again`; $('anew').textContent = won ? 'Play again' : 'Start over'; this.wait = .5; this.open('end') }
  number (who, v, kind) { let o = this.nums[0]; for (const n of this.nums) if (n.t / n.m > o.t / o.m) o = n; o.x = who.x + (Math.random() - .5) * .7; o.y = who.y + (who.lift ?? 0) + (who.size ?? 2) * .85; o.z = who.z; o.t = 0; o.m = kind === 'open' || kind === 'perfect' ? 1 : .7; o.e.textContent = v; o.e.className = kind; o.dx = (Math.random() - .5) * 46 }
  pain () { const e = $('pain'); e.classList.remove('on'); void e.offsetWidth; e.classList.add('on') }
  flash (k) { const e = $('white'); e.style.transition = 'none'; e.style.opacity = k; void e.offsetWidth; e.style.transition = 'opacity .7s'; e.style.opacity = 0 }
  fps (f, slow) { if (!$('fps').hidden) $('fps').textContent = `${Math.round(f)} pictures a second, slowest ${Math.round(slow)} ms, ${$('fineN').textContent}, ${this.G.engine.getRenderWidth()} x ${this.G.engine.getRenderHeight()}` }
  tick (dt, I) {
    if (this.wait > 0) this.wait -= dt; const p = I.press; if (p.menu && (this.G.state === 'play')) { this.menu(!this.stopped); p.menu = false }
    if (this.sheet) { if (p.left1 || p.left && !['menu', 'pick'].includes(this.sheet)) this.focus(-1); if (p.right1 || p.right && !['menu', 'pick'].includes(this.sheet)) this.focus(1); if (this.G.input.mode === 'pad' && (p.up || p.down)) this.row(p.up ? -1 : 1); const n = p.one ? 0 : p.two ? 1 : p.three ? 2 : p.four ? 3 : p.five ? 4 : -1; if (this.sheet === 'choose' && !(this.wait > 0)) { if (n >= 0) this.list()[n]?.click(); } if (p.ok && this.G.input.mode === 'pad' && !(this.wait > 0)) { const b = document.activeElement; this.list().includes(b) ? b.click() : this.focus(0) } I.press = {} }
    if (this.tip > 0 && (this.tip -= dt) <= 0) $('toast').classList.remove('on')
  }
  put (id, v, f) { if (this.shown?.[id] !== v) { (this.shown ??= {})[id] = v; f($(id), v) } }
  after (dt) {
    const G = this.G, H = G.hero, E = G.engine, w = innerWidth, h = innerHeight, M = G.scene.getTransformMatrix(), V = this.V ??= new Vector3(), O = this.O ??= new Vector3(), I = this.I ??= Matrix.Identity(), P = this.P ??= { x: 0, y: 0, width: 1, height: 1, toGlobal: () => P }
    for (const n of this.nums) { if (n.t > n.m) { if (n.on) { n.on = false; n.e.style.opacity = 0 } continue } n.t += this.stopped ? 0 : dt; const u = n.t / n.m; V.set(n.x, n.y, n.z); Vector3.TransformCoordinatesToRef(V, M, O); const x = (O.x * .5 + .5) * w + n.dx * u, y = (.5 - O.y * .5) * h - 46 * (1 - (1 - u) ** 2), s = 1 + .5 * Math.max(0, 1 - u * 6); n.on = true; n.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) scale(${s.toFixed(2)})`; n.e.style.opacity = u > .65 ? (1 - u) / .35 : 1 }
    if ($('hud').hidden) return
    this.put('hp', Math.round(H.hp / H.mhp * 200), (e, v) => { e.style.transform = `scaleX(${v / 200})` }); this.put('hpN', `${Math.ceil(H.hp)} / ${H.mhp}`, (e, v) => { e.textContent = v }); this.put('bigF', Math.round(H.big), (e, v) => { e.style.transform = `scaleX(${v / 100})`; e.parentNode.classList.toggle('full', v >= 100) }); this.put('flask', H.flasks, (e, v) => { for (const n of document.querySelectorAll('.flN')) n.textContent = v }); this.put('dots', H.dashes + '/' + H.up.dash, (e, v) => { const [a, b] = v.split('/'); e.innerHTML = Array.from({ length: +b }, (_, i) => `<i class="${i < a ? 'on' : ''}"></i>`).join('') })
    for (const [k, v, m] of [['special', H.scd, H.scdM], ['spell', H.ecd, H.ecdM], ['big', 100 - H.big, 100]]) { const q = Math.round((v > 0 ? v / (m || 1) : 0) * 40); for (const id of ['c-' + k, 't-' + k]) this.put(id, q, (e, z) => { e.style.setProperty('--cd', z / 40); e.classList.toggle('ready', z === 0) }) }
    const B = G.boss; if (B.on) this.put('bossH', Math.max(0, Math.round(B.hp / B.mhp * 300)), (e, v) => { e.style.transform = `scaleX(${v / 300})` }); const left = G.fight && G.k < 3 ? `Wave ${G.waveN} of ${G.waves().length}` : !G.fight && G.state === 'play' && G.won >= 0 ? 'Follow the stairs' : ''; this.put('goal', left, (e, v) => { e.textContent = v }); const lit = G.hall?.()?.lamps; if (lit) this.put('lamps', lit.map(l => l.on ? 1 : 0).join(''), (e, v) => { e.innerHTML = [...v].map(c => `<i class="${c === '1' ? 'on' : ''}"></i>`).join('') }); this.put('inL', G.inLight(H), (e, v) => { e.hidden = !v }); if (G.realm.id === 'quiet') this.put('col', Math.round(G.colour * 20), (e, v) => { e.style.width = v * 5 + '%' }); this.put('bane', Object.keys(H.curse).map(c => CURSES[c].n).join(', '), (e, v) => { e.textContent = v })
    this.put('keysR', G.input.mode, (e, m) => { const K = KEYS[m] ?? KEYS.keys; for (const b of e.querySelectorAll('[data-k]')) b.textContent = K[b.dataset.k] })
  }
}
