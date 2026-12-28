// The two keepers you see from the side: the First Draft and the Chandelier.
import { dirTo } from './body.js'
import { B, Boss } from './bosses.js'
import { clamp, dist, ease, pick, rand } from './math.js'

export const FLAT = {
  draft: { K: { ...B, n: 'The First Draft', from: 'r-page', size: 4, sp: 3.2, r: .8, c: [.95, .85, .65], hp: 7200, paper: 1 }, col: [1, .3, .2], helps: ['imp', 'bat'],
    rows: [[['stab', .6, 5, .8], ['stab', .42, 5, .8], ['smash', 1, 2.4, 2.3]], [['smash', .7, 2.4, 2.1], ['stab', .95, 6, .9]], [['sweep', .5, 4.4, 1.2], ['stab', .42, 5.6, .8], ['stab', .4, 5.6, .8], ['smash', .9, 2.4, 2.4]]], order: [['row', 'planes', 'row', 'leap'], ['lines', 'row', 'planes', 'leap', 'row'], ['rise', 'row', 'lines', 'leap', 'planes', 'row']] },
  chandelier: { K: { ...B, n: 'The Chandelier', from: 'r-fall', size: 4.2, sp: 4.2, r: 1.15, c: [1, .7, .3], fly: 1, glow: .25, hp: 6200 }, col: [1, .66, .28], helps: ['moth', 'wasp'],
    rows: [], order: [['swoop', 'candles', 'crash'], ['swoop', 'swoop', 'candles', 'crash'], ['rise', 'swoop', 'crash', 'candles', 'swoop', 'crash']] }
}
class Seen extends Boss {
  get floor () { return -this.G.hall().c[2] - 2.5 } // how high the ground lies here
  get by () { return this.K.n }
  // the floor turns red, and then it is no longer a floor
  rise () {
    const G = this.G, K = G.hall(), h = this.floor, w = G.fx.warn('strip', { x: K.x0, z: -h - .3 }, { r: K.r * 2, dir: Math.PI / 2, wide: .55 }), wax = this.kind === 'chandelier', c = wax ? [1, .5, .15] : [.35, .22, .6]; this.cd = 1.1; this.growl(.6, .9); this.wind('cast', 1.25, () => {
      G.sound.play(wax ? 'fire' : 'slam', { rate: .7 }); G.shake(.4); let hit = false; G.fx.run(.7, () => { const H = G.hero; for (let i = 0; i < 2; i++) { const x = clamp(H.x + rand(-9, 9), K.x0, K.x1); wax ? G.fx.blaze(x, rand(.2, .9), -h - 1, 1, [1, .46, .14], .3) : G.fx.puff(x, rand(.1, .7), -h - 1, 1, [.06, .04, .1], .9, 1, .8) } if (!hit && !this.dead) hit = G.each(H => -H.z - 1 < h + .75 && (H.hurt(this.K.dm, null, wax ? 'the burning wax' : 'the rising ink') || H.inv > 0)) }); G.fx.beam({ x: K.x0, y: 0, z: -h - 1 }, { x: K.x1, y: 0, z: -h - 1 }, .6, c, .6)
    }, { rest: .6, warn: w })
  }
}
export class Draft extends Seen {
  planes () { const G = this.G, H = G.hero; this.cd = .9; this.wind('cast', .65, () => { for (let k = 0; k < 1 + this.stage; k++) G.fx.wait(k * .34, () => { if (this.dead) return; const a = dirTo(this, H), n = 3 + (k + this.stage) % 2; G.sound.play('shot', { p: this, v: .6 }); for (let i = 0; i < n; i++) G.shot({ x: this.x, z: this.z, d: a + (i - (n - 1) / 2) * .26, v: 7.4, r: .26, life: 3, dm: this.K.dm * .7, c: [1, .92, .74], kind: 'paper', by: this.by }) }) }, { rest: .7 }) }
  // she strikes out what she does not like: from one side to the other, or where you stand
  lines () { const G = this.G, H = G.hero, K = G.hall(), s = pick([-1, 1]), n = 4 + this.stage; this.cd = 1.2; G.hud.teach('lines', 'It strikes you out', 'Stay between the red lines, or dash through one as it falls.'); this.wind('cast', .5, () => { for (let i = 0; i < n; i++) G.fx.wait(i * .24, () => { if (!this.dead) G.lane({ x: clamp(H.x + (i % 2 ? H.vx * .5 : s * (n / 2 - i) * 2.6), K.x0, K.x1), z: -15 }, 0, 15 - this.floor, .62, this.K.dm, { t: .95, c: [1, .14, .1], by: this.by }) }) }, { rest: .5 + n * .1 }) }
}
export class Chandelier extends Seen {
  think (dt, d, slow) {
    const G = this.G, H = G.hero, want = this.hp < this.mhp * .33 ? 3 : this.hp < this.mhp * .66 ? 2 : 1; this.face = dirTo(this, H); if (want > this.stage) { this.stage = want; this.rage(); return }
    const x = H.x + this.side * 4.4, z = -this.floor - 6.4 + Math.sin(this.T * 1.3) * .7, k = ease(dt, 3), v = this.K.sp * slow * (1 + .15 * this.stage), a = Math.atan2(x - this.x, z - this.z), q = Math.min(1, Math.hypot(x - this.x, z - this.z)); this.vx += (Math.sin(a) * v * q - this.vx) * k; this.vz += (Math.cos(a) * v * q - this.vz) * k
    if (this.stage > 1 && (this.passT -= dt) < 0) { this.passT = 2.6 - this.stage * .4; G.lob(null, { x: H.x + H.vx * .4, z: H.z }, 1.1, this.K.dm * .7, { t: 1, by: 'the hot wax', c: [1, .6, .25], sky: 1, quiet: 1 }) }
    if (this.cd > 0) return; if (!this.order.length) this.order = [...this.D.order[this.stage - 1]]; this[this.order.shift()]()
  }
  swoop () { const H = this.G.hero; this.cd = .7; this.growl(.7, .8); this.leapAt(.75, dist(this, H) + 4.5, .52, { rest: .45, then: () => { this.side *= -1 } }) }
  candles () { const G = this.G; this.cd = .9; this.wind(null, .7, () => { for (let k = 0; k < this.stage; k++) G.fx.wait(k * .4, () => { if (this.dead) return; G.sound.play('fire', { p: this, v: .5 }); for (let i = 0; i < 10; i++) G.shot({ x: this.x, z: this.z, d: (i + k * .5) * Math.PI / 5, v: 5, r: .26, life: 3.2, dm: this.K.dm * .7, c: [1, .6, .22], kind: 'candle', by: this.by }) }) }, { rest: .5 }) }
  // it hangs above you, and then the chain breaks
  crash () {
    const G = this.G, H = G.hero, top = -this.floor - 8; this.cd = 1; this.state = 'air'; this.hopTo({ x: H.x + H.vx * .4, z: top }, .5, 0, () => {
      const f = G.realm.fit({ x: this.x, z: H.z }, 1), to = { x: f.x, z: f.z + 1 - this.mid }, w = G.fx.warn('strip', { x: f.x, z: top }, { r: f.z + 1 - top, dir: 0, wide: 1.7 }); G.sound.play('needle', { p: this, rate: .6 }); this.wind(null, .7, () => { this.hopTo(to, .22, 0, () => { G.sound.play('slam', { p: this }); G.sound.play('shatter', { p: this }); G.shake(.8); G.fx.ring({ x: to.x, z: f.z }, 3.4, this.D.col, .4); G.fx.sparksAt(to.x, .2, f.z, 24, [1, .7, .3], 9, .15, { shard: true, life: .8 }); for (const s of [-1, 1]) G.fire({ x: to.x + s * 1.8, z: f.z }, 3.4, { foe: { n: 'the burning wax' } }); G.each(H => Math.abs(H.x - to.x) < 2.1 && Math.abs(H.z - f.z) < 2.4 && H.hurt(this.K.dm * 1.3, { x: to.x, z: f.z }, this.by)); this.open() }) }, { rest: 9, warn: w })
    })
  }
}
export const MADE = { draft: Draft, chandelier: Chandelier }
