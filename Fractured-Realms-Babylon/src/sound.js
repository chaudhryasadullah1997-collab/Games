// Sounds near and far, and music that changes with the fight.
import { bytes } from './files.js'
const SETS = { boom: 2, dash: 2, die: 1, fell: 2, finish: 2, fire: 1, growl: 3, heavy: 2, hit: 4, hurt: 2, mend: 1, parry: 1, pickup: 1, power: 1, shatter: 2, shot: 1, slam: 2, step: 4, swing: 4, ui: 1, bell: 1, crit: 1, bow: 1, laser: 1, whoof: 1 }
export class Sound {
  constructor () { this.buf = {}; this.vol = { fx: .8, music: .5, vo: .9 }; this.last = {}; this.ear = { x: 0, z: 0 } }
  wake () { // only a press may start sound
    if (this.c) { this.c.resume?.(); return } try { this.c = new AudioContext() } catch { return }
    const c = this.c; this.out = c.createDynamicsCompressor(); this.out.connect(c.destination); this.fx = c.createGain(); this.mu = c.createGain(); this.fx.connect(this.out); this.mu.connect(this.out); this.mouth = c.createGain(); this.mouth.connect(this.out); this.level(); for (const n of Object.keys(this.raw ?? {})) this.decode(n)
  }
  level () { if (this.c) { this.fx.gain.value = this.vol.fx; this.mu.gain.value = this.vol.music * .55; this.mouth.gain.value = this.vol.vo * 1.25 } }
  names () { return [...Object.entries(SETS).flatMap(([n, k]) => Array.from({ length: k }, (_, i) => n + i)), 'tick', 'needle', 'music_walk', 'music_battle'] }
  forget (folder) { for (const L of [this.buf, this.raw ?? {}]) for (const n in L) if (n.startsWith(folder + '/') && n !== this.now) delete L[n] }
  async load (name) { try { (this.raw ??= {})[name] = await bytes(name + '.mp3'); if (this.c) await this.decode(name) } catch (e) { console.warn('sound', name, e.message) } }
  async decode (n) { const r = this.raw[n]; if (!r) return; delete this.raw[n]; try { this.buf[n] = await this.c.decodeAudioData(r); if (this.want === n) { this.want = null; this.music(n) } } catch { } }
  play (name, { p = null, v = 1, rate = 1, gap = .035 } = {}) {
    const c = this.c; if (!c || c.state !== 'running') return; const k = SETS[name], b = this.buf[k ? name + (Math.random() * k | 0) : name]; if (!b || c.currentTime - (this.last[name] ?? -9) < gap) return; this.last[name] = c.currentTime
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = rate * (k ? .94 + Math.random() * .12 : 1); let q = v, pan = 0; if (p) { const d = Math.hypot(p.x - this.ear.x, p.z - this.ear.z); q *= 1 / (1 + (d / 9) ** 2); pan = Math.max(-.7, Math.min(.7, (p.x - this.ear.x) / 14)) } if (q < .02) return
    g.gain.value = q; s.connect(g); if (pan && c.createStereoPanner) { const n = c.createStereoPanner(); n.pan.value = pan; g.connect(n); n.connect(this.fx) } else g.connect(this.fx); s.start()
  }
  // somebody speaks. One voice at a time, and the music steps back for it. Tells how long it takes
  async say (name) {
    this.hush(); const c = this.c, me = this.word = {}; if (!c || c.state !== 'running' || !this.vol.vo) return 0; try { const b = this.buf[name] ?? await c.decodeAudioData(await bytes(name + '.mp3')); if (this.word !== me) return 0; const s = me.s = c.createBufferSource(), g = this.mu.gain, v = this.vol.music * .55, t = c.currentTime; s.buffer = b; s.connect(this.mouth); s.start(); g.setTargetAtTime(v * .35, t, .15); s.onended = () => { if (this.word === me) { this.word = null; g.setTargetAtTime(this.vol.music * .55, c.currentTime, .5) } }; return b.duration } catch { return 0 }
  }
  hush () { const w = this.word; this.word = null; try { w?.s?.stop() } catch { } if (w?.s) this.mu.gain.setTargetAtTime(this.vol.music * .55, this.c.currentTime, .3) }
  music (name) { const c = this.c; if (this.now === name || !name) return; if (!c || !this.buf[name]) { this.want = name; return } this.want = null; const t = c.currentTime; if (this.song) { const o = this.song; o.g.gain.setTargetAtTime(0, t, .5); o.s.stop(t + 3) } const s = c.createBufferSource(), g = c.createGain(); s.buffer = this.buf[name]; s.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(1, t, .7); s.connect(g); g.connect(this.mu); s.start(); this.song = { s, g }; this.now = name }
}
