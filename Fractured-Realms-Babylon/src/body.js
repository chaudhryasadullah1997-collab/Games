// Something with a body that stands somewhere: the hero, every monster.
import { TransformNode } from '@babylonjs/core/Meshes/transformNode.js'
import { Color3 } from '@babylonjs/core/Maths/math.color.js'
import { Rig } from './rig.js'
import { SIDE, ease, turn } from './math.js'

const INK = new Color3(.012, .012, .022)
// the middle of a handle, how big it is held, and how far its point is (for the ribbon behind it)
const HOLD = { blade: [-.01, 1.12, .84], cutters: [.01, 1.1, .5], needle: [.05, 1.1, .6], prism: [.05, 1.1, .4], rapier: [.01, 1.08, .86], staff: [0, .86, .74], kiln: [0, 1.05, .23], spear: [0, 1.08, .9], anchor: [0, 1, .78], maul: [0, 1.05, .7], scythe: [0, 1, .7], censer: [0, .92, 1], pavise: [0, 1.15, .27], brush: [0, 1, .98], greatpane: [0, 1, 1.05], clapper: [0, 1, .88], fork: [0, 1.05, .88] }
export const dirTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z)
export class Body {
  // s: what was loaded for it (its model, bones, movements, picture)
  constructor (G, kind, s, size, grip) {
    this.G = G; this.kind = kind; this.size = size; this.x = this.y = this.z = 0; this.vx = this.vz = 0; this.kx = this.kz = 0; this.lift = 0; this.vy = 0; this.face = 0; this.yaw = 0; this.look = { flash: [1, 1, 1, 0], gone: 0, glow: 0 }
    const I = s.box.instantiateModelsToScene(n => n, false, { doNotInstantiate: true }); this.root = new TransformNode(kind, G.scene); this.nodes = {}; this.meshes = []
    for (const r of I.rootNodes) { r.parent = this.root; for (const n of [r, ...r.getDescendants(false)]) { this.nodes[n.name] = n; if (n.getTotalVertices?.() > 0) this.meshes.push(n) } }
    for (const a of I.animationGroups) a.dispose(); this.root.scaling.setAll(size); this.high = 1; for (const m of this.meshes) this.dress(m, s.mat)
    if (s.moves) this.rig = new Rig(this.nodes, s.moves.own, s.moves.clips, grip); else { const m = this.meshes[0], b = m.getBoundingInfo().boundingBox, lo = b.minimum.y; this.high = (b.maximum.y - lo) * m.scaling.y; m.position.y -= m.position.y + lo * m.scaling.y } // a stiff one stands on its lowest point
    G.casters.push(...this.meshes); G.mirrored.push(...this.meshes); this.show(false)
  }
  dress (m, mat) { m.material = mat; m.look = this.look; m.receiveShadows = true; m.isPickable = false; m.alwaysSelectAsActiveMesh = false; if (mat.ghost) return; m.renderOutline = !!this.G.inked; m.outlineColor = INK; m.outlineWidth = .0055 / Math.sqrt(this.size / 2) }
  arm (s, name, both) {
    const [mid, k, tip] = HOLD[name] ?? [0, 1.08, .8]; this.tip = tip; this.held = []; for (const hand of both ? ['weapon', 'weapon2'] : ['weapon']) {
      const n = s.box.instantiateModelsToScene(x => x, false, { doNotInstantiate: true }), o = new TransformNode('held', this.G.scene); o.parent = this.nodes[hand]; o.position.x = -mid * k; o.scaling.setAll(k); this.held.push(o)
      for (const r of n.rootNodes) { r.parent = o; for (const m of [r, ...r.getDescendants(false)]) { if (m.name === 'spin' || m.name === 'glass') this[m.name] = m; if (m.getTotalVertices?.() > 0) { this.dress(m, s.mat); m.outlineWidth *= .7; this.meshes.push(m); this.G.casters.push(m); this.G.mirrored.push(m) } } } }
  }
  get mid () { return this.high * this.size / 2 } // from its feet to its middle: seen from the side, x and z are where its middle is
  bare (on) { for (const h of this.held ?? []) h.setEnabled(!on) } // the weapon is out of the hand
  show (on) { this.on = on; this.root.setEnabled(on) }
  at (p) { this.x = p.x; this.y = p.y ?? this.y; this.z = p.z; return this }
  blink (r, g, b, a) { const f = this.look.flash; f[0] = r; f[1] = g; f[2] = b; f[3] = a }
  place (dt) { this.yaw += turn(this.yaw, this.face) * ease(dt, this.quick ?? 14); if (SIDE.on) { const s = Math.sin(this.face); if (Math.abs(s) > .15) this.way = Math.sign(s); this.shown = (this.shown ?? 0) + ((this.way ?? 1) * 1.2 - (this.shown ?? 0)) * ease(dt, 16); this.root.parent = SIDE.page; this.root.position.set(this.x, this.lift - this.z - this.mid, 0) } else { this.shown = this.yaw; if (this.root.parent) this.root.parent = null; this.root.position.set(this.x, this.y + this.lift, this.z) } this.root.rotation.y = this.shown; const ink = this.G.inked && !(this.look.gone > 0); if (ink !== this.ink) { this.ink = ink; for (const m of this.meshes) if (m.outlineColor === INK) m.renderOutline = ink } const f = this.look.flash; if (f[3] > 0) f[3] = Math.max(0, f[3] - dt * 7) }
  dispose () { const G = this.G, D = new Set(this.meshes); G.casters = G.casters.filter(m => !D.has(m)); G.mirrored = G.mirrored.filter(m => !D.has(m)); this.trail?.dispose(); this.root.dispose() }
}
