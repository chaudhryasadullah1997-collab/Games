// The coat on your back: a small net of points that hangs from the shoulders and is left behind by every step. From 2.6, done once more in plain numbers.
import { Mesh } from '@babylonjs/core/Meshes/mesh.js'
import { VertexData } from '@babylonjs/core/Meshes/mesh.vertexData.js'
import { paint } from './art.js'
import { SIDE } from './math.js'

let cloth // one paint for every coat
const W = 7, H = 8, GAP = .142, N = W * H
export class Cape {
  constructor (hero, C) {
    this.h = hero; this.p = new Float32Array(N * 3); this.q = new Float32Array(N * 3); this.n = new Float32Array(N * 3); this.t = 0; this.set = false; const m = this.m = new Mesh('cape', hero.G.scene), d = new VertexData(), I = [], K = []
    for (let j = 0; j < H - 1; j++) for (let i = 0; i < W - 1; i++) { const a = j * W + i; I.push(a, a + 1, a + W + 1, a, a + W + 1, a + W) } for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const edge = j === H - 1 || i === 0 || i === W - 1, fold = .8 + .3 * (i % 2), c = edge ? C.rim : C.col.map(v => v * .62 * fold * (1.15 - j * .05)); K.push(...c.map(v => Math.min(1.6, v * (edge ? .32 : 1))), 1) }
    d.positions = this.p; d.normals = this.n; d.indices = I; d.colors = K; d.applyToMesh(m, true); m.material = cloth ??= paint('cape', 'char', { color: [255, 255, 255], cull: false }); m.look = hero.look; m.receiveShadows = true; m.isPickable = false; m.alwaysSelectAsActiveMesh = true; m.useVertexColors = true
  }
  dispose () { this.m.dispose() }
  show (on) { this.m.setEnabled(on); if (!on) this.set = false }
  tick (dt) {
    const { p, q, h } = this, c = Math.sin(h.yaw), e = Math.cos(h.yaw), at = h.nodes.chest?.getAbsolutePosition(); if (!at || !(dt > 0)) return; const flat = SIDE.on, top = flat ? { x: at.x, y: -at.z, z: at.y } : at, hz = flat ? top.z : h.z, low = flat ? -h.z - 1 : h.y; if (flat !== !!this.m.parent) { this.m.parent = flat ? SIDE.page : null; this.set = false } dt = Math.min(dt, .033); this.t += dt
    const pin = i => { const x = (i / (W - 1) - .5) * 2, a = x * .27, z = -.17 + Math.abs(x) * .1; return [top.x + e * a + c * z, top.y + .3 - Math.abs(x) * .05, top.z - c * a + e * z] }, s0 = pin(0); if (!this.set || Math.hypot(p[0] - s0[0], p[2] - s0[2]) > 3) { this.set = true; for (let k = 0; k < N; k++) { const s = pin(k % W); p.set([s[0], s[1] - (k / W | 0) * GAP, s[2]], k * 3) } q.set(p) }
    for (let k = W; k < N; k++) { const i = k * 3, w = 1.6 + Math.sin(this.t * 2.1 + k % W) * 1.1, u = Math.sin(this.t * 1.7 + (k / W | 0) * .8) * .8, A = [-c * w + e * u, -11, -e * w - c * u]; for (let o = 0; o < 3; o++) { const v = (p[i + o] - q[i + o]) * .93; q[i + o] = p[i + o]; p[i + o] += v + A[o] * dt * dt } }
    for (let k = 0; k < W; k++) { p.set(pin(k), k * 3); q.set(pin(k), k * 3) }
    const pull = (a, b, l, fix, only) => { a *= 3; b *= 3; const x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2], d = Math.hypot(x, y, z) || .001; if (only && d < l) return; const f = (d - l) / d * (fix ? 1 : .5); p[b] -= x * f; p[b + 1] -= y * f; p[b + 2] -= z * f; if (!fix) { p[a] += x * f; p[a + 1] += y * f; p[a + 2] += z * f } }
    for (let n = 0; n < 4; n++) for (let k = W; k < N; k++) { pull(k - W, k, GAP, k < 2 * W, k < 2 * W); if (k % W) pull(k - 1, k, .09 + (k / W | 0) * .014) }
    // not through the body, not through the floor, never longer than it is cut
    for (let k = W; k < N; k++) { const i = k * 3, s = (p[i] - h.x) * -c + (p[i + 2] - hz) * -e, need = .2 + .012 * (k / W | 0); if (s < need) { p[i] -= c * (need - s); p[i + 2] -= e * (need - s) } p[i + 1] = Math.max(p[i + 1], low + .06) } for (let k = W; k < N; k++) pull(k - W, k, GAP * 1.12, true, true)
    VertexData.ComputeNormals(p, this.m.getIndices(), this.n); this.m.updateVerticesData('position', p); this.m.updateVerticesData('normal', this.n)
  }
}
