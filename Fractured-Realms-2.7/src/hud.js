// Everything that is words, bars and buttons. Plain HTML over the picture.
import { Vector3, Matrix } from '@babylonjs/core/Maths/math.vector.js'
import { bytes, file } from './files.js'
export const BOONS = {
  dmg: { n: 'Brighter Flame', t: 'Everything you do hurts 20% more.', i: 35 }, speed: { n: 'Light Shoes', t: 'You run 12% faster.', i: 33 }, area: { n: 'Wide Pane', t: 'Blows and rings reach 18% further.', i: 19 }, cd: { n: 'Quick Wick', t: 'Spin and lantern come back 20% sooner.', i: 7 }, leech: { n: 'Warm Glass', t: 'Every kill gives back 4 light.', i: 5 }, crit: { n: 'Keen Edge', t: '15% more chance of a double hit.', i: 8 }, dash: { n: 'Second Wind', t: 'One more dash.', i: 10 }, hp: { n: 'Thick Glass', t: '30 more light, and all of it filled up.', i: 32 },
  fire: { n: 'Lit Weapon', t: 'Your blade sets things on fire.', i: 0, once: 1 }, frost: { n: 'Cold Hands', t: 'Every hit chills: monsters move and strike slower.', i: 2, once: 1 }, storm: { n: 'Storm Bell', t: 'Every sixth hit rings, and lightning jumps to three others.', i: 3, once: 1 }, burst: { n: 'Loud Dead', t: 'The dead burst and hurt everyone near them.', i: 4, once: 1 } }
const $ = id => document.getElementById(id), KEYS = { keys: { hit: 'Left mouse', special: 'Right mouse', dash: 'Space', spell: 'E', big: 'R', flask: 'Q' }, pad: { hit: 'X', special: 'Y', dash: 'A', spell: 'B', big: 'RB', flask: 'D-pad up' } }
const time = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
export class Hud {
  constructor (G) {
    this.G = G; this.stopped = false; this.nums = []; const box = $('nums'); for (let i = 0; i < 26; i++) { const e = document.createElement('b'); box.append(e); this.nums.push({ e, t: 9, m: 1 }) } this.tip = 0
    for (const [f, n] of [['Grenze Gotisch', 'grenze'], ['Alegreya Sans', 'a5'], ['Alegreya Sans', 'a8']]) bytes(n + '.ttf').then(b => new FontFace(f, b, { weight: n === 'a8' ? '800' : n === 'a5' ? '500' : '400 700' }).load()).then(x => document.fonts.add(x)).catch(() => {})
    for (const [q, n] of [['#logo', 'logo'], ['#face', 'face']]) document.querySelector(q).src = file(n + '.webp')
    for (const b of document.querySelectorAll('#modes button')) b.onclick = () => { G.sound.play('ui'); this.pickMode(b.dataset.m) }; $('go').onclick = () => { this.close(); G.begin(G.save.mode) }
    $('menuB').onclick = () => this.menu(true); $('resume').onclick = () => this.menu(false); $('leave').onclick = () => { this.menu(false); G.clear(); G.state = 'title'; G.fight = false; G.realm.lock = -1; G.hero.fresh(); G.hero.hp = G.hero.mhp; G.hero.at({ x: 0, y: G.realm.height(0, 5), z: 5 }); G.song = 'music_walk'; G.sound.music(G.song); this.title() }; $('again').onclick = () => { this.close(); G.again() }; $('anew').onclick = () => { this.close(); G.begin(G.save.mode) }
    for (const b of document.querySelectorAll('#fine button')) b.onclick = () => { G.save.fine = b.dataset.f; G.keep(); G.fine(b.dataset.f) }
    for (const k of ['fx', 'music']) $(k).oninput = e => { G.save[k] = +e.target.value; G.sound.vol[k] = +e.target.value; G.sound.level(); G.keep() }; $('fpsC').onchange = e => { G.save.fps = e.target.checked; G.keep(); $('fps').hidden = !G.save.fps }; $('stillC').onchange = e => { G.save.still = e.target.checked; G.keep() }
    addEventListener('mousemove', () => { this.byKey = false })
  }
  load (k) { $('bar').style.width = Math.min(100, k * 100) + '%' }
  pickMode (m) { this.G.save.mode = m; for (const b of document.querySelectorAll('#modes button')) b.setAttribute('aria-pressed', b.dataset.m === m) }
  open (id) { for (const e of document.querySelectorAll('.sheet')) e.hidden = e.id !== id; this.sheet = id; this.at = 0; if (this.G.input?.mode !== 'touch' && id) this.focus(0) }
  close () { this.open(null); document.activeElement?.blur?.() }
  list () { return this.sheet ? [...$(this.sheet).querySelectorAll('button:not([disabled])')].filter(b => b.offsetParent) : [] }
  focus (d) { const L = this.list(); if (!L.length) return; let i = L.indexOf(document.activeElement); i = i < 0 ? (this.sheet === 'title' ? L.findIndex(b => b.id === 'go') : 0) : (i + d + L.length) % L.length; L[i].focus({ preventScroll: true, focusVisible: true }) }
  title () { const s = this.G.save; $('load').hidden = true; $('hud').hidden = true; this.pickMode(s.mode); $('best').textContent = s.best ? `Best time ${time(s.best)}` : ''; $('fx').value = s.fx; $('music').value = s.music; $('fpsC').checked = s.fps; $('stillC').checked = !!s.still; $('fps').hidden = !s.fps; this.open('title') }
  play () { this.close(); $('hud').hidden = false; $('bossB').hidden = true; this.stopped = false; this.shown = {} }
  menu (on) { if (on && this.G.state !== 'play') return; this.stopped = on; on ? this.open('menu') : this.close(); this.G.input.press = {} }
  setFine (t) { $('fineN').textContent = t; const f = this.G.save.fine; for (const b of document.querySelectorAll('#fine button')) b.setAttribute('aria-pressed', b.dataset.f === f) }
  toast (a, b, t = 3) { const e = $('toast'); e.innerHTML = ''; const h = document.createElement('h2'); h.textContent = a; e.append(h); if (b) { const p = document.createElement('p'); p.textContent = b; e.append(p) } e.classList.add('on'); this.tip = t }
  boss (n, q) { $('bossN').textContent = n; $('bossB').hidden = false; this.toast(n, q, 5) }
  choose (L) {
    const G = this.G; G.state = 'choose'; const box = $('cards'); box.innerHTML = ''; for (const k of L) { const B = BOONS[k], b = document.createElement('button'), i = new Image(), h = document.createElement('h3'), p = document.createElement('p'); i.src = file(`i${B.i}.webp`); i.alt = ''; h.textContent = B.n; p.textContent = B.t; b.append(i, h, p); if (G.taken[k]) { const s = document.createElement('small'); s.textContent = `You have ${G.taken[k]}`; b.append(s) } b.onclick = () => { G.sound.play('pickup'); this.close(); G.take(k) }; box.append(b) } this.wait = .45; this.open('choose')
  }
  end (won, best) { const G = this.G; $('endT').textContent = won ? 'The harbour lamp burns again' : 'Your light went out'; $('endS').textContent = won ? '“The harbour keeper put the lamp out an hour early, to save the oil. Eleven boats were still at sea. They could hear the bells.”' : G.hero.by ? `${G.hero.by[0].toUpperCase() + G.hero.by.slice(1)} was the last thing you saw.` : ''; $('endN').textContent = `${time(G.took)}, ${G.kills} monsters${won && best ? ', your best time' : ''}`; $('again').hidden = won; $('again').textContent = `Try ${['the first court', 'the second court', 'the third court', 'the Snuffer'][G.k]} again`; $('anew').textContent = won ? 'Play again' : 'Start over'; this.wait = .5; this.open('end') }
  number (who, v, kind) { let o = this.nums[0]; for (const n of this.nums) if (n.t / n.m > o.t / o.m) o = n; o.x = who.x + (Math.random() - .5) * .7; o.y = who.y + (who.lift ?? 0) + (who.size ?? 2) * .85; o.z = who.z; o.t = 0; o.m = kind === 'open' || kind === 'perfect' ? 1 : .7; o.e.textContent = v; o.e.className = kind; o.dx = (Math.random() - .5) * 46 }
  pain () { const e = $('pain'); e.classList.remove('on'); void e.offsetWidth; e.classList.add('on') }
  flash (k) { const e = $('white'); e.style.transition = 'none'; e.style.opacity = k; void e.offsetWidth; e.style.transition = 'opacity .7s'; e.style.opacity = 0 }
  fps (f, slow) { if (!$('fps').hidden) $('fps').textContent = `${Math.round(f)} pictures a second, slowest ${Math.round(slow)} ms, ${$('fineN').textContent}, ${this.G.engine.getRenderWidth()} x ${this.G.engine.getRenderHeight()}` }
  tick (dt, I) {
    if (this.wait > 0) this.wait -= dt; const p = I.press; if (p.menu && (this.G.state === 'play')) { this.menu(!this.stopped); p.menu = false }
    if (this.sheet) { if (p.left1 || p.left && this.sheet !== 'menu') this.focus(-1); if (p.right1 || p.right) this.focus(1); if (this.G.input.mode === 'pad' && (p.up || p.down)) this.focus(p.up ? -1 : 1); const n = p.one ? 0 : p.two ? 1 : p.three ? 2 : -1; if (this.sheet === 'choose' && !(this.wait > 0)) { if (n >= 0) this.list()[n]?.click(); } if (p.ok && this.G.input.mode === 'pad' && !(this.wait > 0)) { const b = document.activeElement; this.list().includes(b) ? b.click() : this.focus(0) } I.press = {} }
    if (this.tip > 0 && (this.tip -= dt) <= 0) $('toast').classList.remove('on')
  }
  put (id, v, f) { if (this.shown?.[id] !== v) { (this.shown ??= {})[id] = v; f($(id), v) } }
  after (dt) {
    const G = this.G, H = G.hero, E = G.engine, w = innerWidth, h = innerHeight, M = G.scene.getTransformMatrix(), V = this.V ??= new Vector3(), O = this.O ??= new Vector3(), I = this.I ??= Matrix.Identity(), P = this.P ??= { x: 0, y: 0, width: 1, height: 1, toGlobal: () => P }
    for (const n of this.nums) { if (n.t > n.m) { if (n.on) { n.on = false; n.e.style.opacity = 0 } continue } n.t += this.stopped ? 0 : dt; const u = n.t / n.m; V.set(n.x, n.y, n.z); Vector3.TransformCoordinatesToRef(V, M, O); const x = (O.x * .5 + .5) * w + n.dx * u, y = (.5 - O.y * .5) * h - 46 * (1 - (1 - u) ** 2), s = 1 + .5 * Math.max(0, 1 - u * 6); n.on = true; n.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) scale(${s.toFixed(2)})`; n.e.style.opacity = u > .65 ? (1 - u) / .35 : 1 }
    if ($('hud').hidden) return
    this.put('hp', Math.round(H.hp / H.mhp * 200), (e, v) => { e.style.transform = `scaleX(${v / 200})` }); this.put('hpN', `${Math.ceil(H.hp)} / ${H.mhp}`, (e, v) => { e.textContent = v }); this.put('bigF', Math.round(H.big), (e, v) => { e.style.transform = `scaleX(${v / 100})`; e.parentNode.classList.toggle('full', v >= 100) }); this.put('fl', H.flasks, (e, v) => { e.textContent = v }); this.put('dots', H.dashes + '/' + H.up.dash, (e, v) => { const [a, b] = v.split('/'); e.innerHTML = Array.from({ length: +b }, (_, i) => `<i class="${i < a ? 'on' : ''}"></i>`).join('') })
    for (const [k, v, m] of [['special', H.scd, H.scdM], ['spell', H.ecd, H.ecdM], ['big', 100 - H.big, 100]]) { const q = Math.round((v > 0 ? v / (m || 1) : 0) * 40); for (const id of ['c-' + k, 't-' + k]) this.put(id, q, (e, z) => { e.style.setProperty('--cd', z / 40); e.classList.toggle('ready', z === 0) }) }
    const B = G.boss; if (B.on) this.put('bossH', Math.max(0, Math.round(B.hp / B.mhp * 300)), (e, v) => { e.style.transform = `scaleX(${v / 300})` }); const left = G.fight && G.k < 3 ? `Wave ${G.waveN} of ${[3, 3, 4, 1][G.k]}` : !G.fight && G.state === 'play' && G.won >= 0 ? 'Go through the open gate' : ''; this.put('goal', left, (e, v) => { e.textContent = v }); const lit = G.hall?.()?.lamps; if (lit) this.put('lamps', lit.map(l => l.on ? 1 : 0).join(''), (e, v) => { e.innerHTML = [...v].map(c => `<i class="${c === '1' ? 'on' : ''}"></i>`).join('') }); this.put('inL', G.inLight(H), (e, v) => { e.hidden = !v })
    this.put('keysR', G.input.mode, (e, m) => { const K = KEYS[m] ?? KEYS.keys; for (const b of e.querySelectorAll('[data-k]')) b.textContent = K[b.dataset.k] })
  }
}
