// Stones for the ruins: simple solids, glued together into one body for each hall, so that a whole hall is three things to draw.
import { Mesh } from '@babylonjs/core/Meshes/mesh.js'
import { VertexData } from '@babylonjs/core/Meshes/mesh.vertexData.js'
import { add, sub, mul, cross, norm, qrot, TAU, clamp } from './math.js'

export const ID = { p: [0, 0, 0], q: [0, 0, 0, 1], s: [1, 1, 1] }
export const at = (x, y, z, q = ID.q, s = ID.s) => ({ p: [x, y, z], q, s: typeof s === 'number' ? [s, s, s] : s })
export class Stones {
  constructor (size = .26) { this.v = []; this.n = []; this.uv = []; this.i = []; this.size = size }
  // L: corners, N: which way each looks, T: where it stands
  put (L, N, T = ID) {
    for (let i = 0; i < L.length; i++) {
      const v = L[i], n = N[i], w = add(T.p, qrot(T.q, [v[0] * T.s[0], v[1] * T.s[1], v[2] * T.s[2]])), m = norm(qrot(T.q, [n[0] / T.s[0], n[1] / T.s[1], n[2] / T.s[2]])), a = Math.abs(m[0]), b = Math.abs(m[1]), c = Math.abs(m[2]), k = this.size
      this.i.push(this.v.length / 3); this.v.push(w[0], w[1], w[2]); this.n.push(m[0], m[1], m[2]); this.uv.push(...(b > a && b > c ? [w[0] * k, w[2] * k] : a > c ? [w[2] * k, -w[1] * k] : [w[0] * k, -w[1] * k]))
    }
  }
  tris (L, T) { const N = []; for (let i = 0; i < L.length; i += 3) { const n = norm(cross(sub(L[i + 1], L[i]), sub(L[i + 2], L[i]))); N.push(n, n, n) } this.put(L, N, T) }
  mesh (name, scene, mat) {
    if (!this.v.length) return null
    const m = new Mesh(name, scene), d = new VertexData(); d.positions = this.v; d.normals = this.n; d.uvs = this.uv; d.indices = this.i; d.applyToMesh(m); m.material = mat; m.freezeWorldMatrix(); m.isPickable = false; m.doNotSyncBoundingInfo = true; this.v = this.n = this.uv = this.i = null; return m
  }
}
export const quad = (p, q, r, t) => [p, q, r, p, r, t]
export function box (x, y, z) {
  const a = x / 2, b = y / 2, c = z / 2, P = (i, j, k) => [i * a, j * b, k * c]
  return [...quad(P(-1, -1, 1), P(1, -1, 1), P(1, 1, 1), P(-1, 1, 1)), ...quad(P(1, -1, -1), P(-1, -1, -1), P(-1, 1, -1), P(1, 1, -1)), ...quad(P(1, -1, 1), P(1, -1, -1), P(1, 1, -1), P(1, 1, 1)), ...quad(P(-1, -1, -1), P(-1, -1, 1), P(-1, 1, 1), P(-1, 1, -1)), ...quad(P(-1, 1, 1), P(1, 1, 1), P(1, 1, -1), P(-1, 1, -1)), ...quad(P(-1, -1, -1), P(1, -1, -1), P(1, -1, 1), P(-1, -1, 1))]
}
export const cyl = (r0, r1, h, n = 12, cap = true) => { // r0 below, r1 above; round to the eye: see roundPut
  const L = [], N = []; for (let i = 0; i < n; i++) { const a = TAU * i / n, b = TAU * (i + 1) / n, s = (r0 - r1) / h, A = [Math.cos(a), Math.sin(a)], C = [Math.cos(b), Math.sin(b)], na = norm([A[0], s, A[1]]), nb = norm([C[0], s, C[1]]), y = h / 2
    L.push([A[0] * r0, -y, A[1] * r0], [A[0] * r1, y, A[1] * r1], [C[0] * r1, y, C[1] * r1], [A[0] * r0, -y, A[1] * r0], [C[0] * r1, y, C[1] * r1], [C[0] * r0, -y, C[1] * r0]); N.push(na, na, nb, na, nb, nb)
    if (cap && r1 > .001) { L.push([0, y, 0], [C[0] * r1, y, C[1] * r1], [A[0] * r1, y, A[1] * r1]); N.push([0, 1, 0], [0, 1, 0], [0, 1, 0]) } }
  return { L, N }
}
export const ring = (r0, r1, h, n = 72) => { const L = [], y = h / 2; for (let i = 0; i < n; i++) { const a = TAU * i / n, b = TAU * (i + 1) / n, P = (r, t, z) => [Math.cos(t) * r, z, Math.sin(t) * r]; L.push(...quad(P(r0, a, y), P(r0, b, y), P(r1, b, y), P(r1, a, y)), ...quad(P(r1, a, y), P(r1, b, y), P(r1, b, -y), P(r1, a, -y))) } return L }
export const arch = (w, h, n = 9) => { const L = [[-w, 0]], R = w * 2; for (let i = 0; i <= n; i++) { const a = Math.PI - Math.PI / 3 * i / n; L.push([w + Math.cos(a) * R, h + Math.sin(a) * R]) } for (let i = n - 1; i >= 0; i--) { const a = Math.PI / 3 * i / n; L.push([-w + Math.cos(a) * R, h + Math.sin(a) * R]) } L.push([w, 0]); return L }
// a moulding that follows an arch, t wide
export function frame (w, h, t, z0, z1, n = 9) { const a = arch(w, h, n), b = arch(w + t, h, n), L = [], P = (p, z) => [p[0], p[1], z]; for (let i = 0; i < a.length - 1; i++) L.push(...quad(P(a[i], z1), P(a[i + 1], z1), P(b[i + 1], z1), P(b[i], z1)), ...quad(P(a[i], z0), P(a[i + 1], z0), P(a[i + 1], z1), P(a[i], z1)), ...quad(P(b[i], z1), P(b[i + 1], z1), P(b[i + 1], z0), P(b[i], z0))); return L }
// a wall W wide with an arch cut out. top(x): how high it still stands
export function wall (W, w, h, base, thick, top) {
  const L = [], H = W / 2, X = [], under = x => Math.abs(x) >= w ? 0 : base + h + Math.sqrt(Math.max(0, 4 * w * w - (Math.abs(x) + w) ** 2))
  for (let i = 0; i <= 22; i++) X.push(-H + W * i / 22); X.push(-w, w, -w - .001, w + .001); X.sort((a, b) => a - b); const Q = (...p) => L.push(...quad(...p))
  for (let i = 0; i < X.length - 1; i++) {
    const a = X[i], b = X[i + 1]; if (b - a < .0005) continue; const ta = top(a), tb = top(b); let ya = 0, yb = 0
    if (Math.abs((a + b) / 2) < w) { ya = under(clamp(a, -w + .001, w - .001)); yb = under(clamp(b, -w + .001, w - .001)); if (base > 0) { Q([a, 0, 0], [b, 0, 0], [b, base, 0], [a, base, 0]); Q([a, base, 0], [b, base, 0], [b, base, -thick], [a, base, -thick]) } }
    const A = Math.max(ta, ya), C = Math.max(tb, yb); if (ta > ya + .05 || tb > yb + .05) { Q([a, ya, 0], [b, yb, 0], [b, C, 0], [a, A, 0]); Q([a, A, 0], [b, C, 0], [b, C, -thick], [a, A, -thick]) }
  }
  for (const x of [-H, H]) { const t = top(x), s = Math.sign(x); Q([x, 0, s < 0 ? -thick : 0], [x, 0, s < 0 ? 0 : -thick], [x, t, s < 0 ? 0 : -thick], [x, t, s < 0 ? -thick : 0]) }
  return L
}
export const torus = (R, r, n = 20, m = 5) => { const L = [], N = [], P = (i, j) => { const a = TAU * i / n, b = TAU * j / m; return [[(R + r * Math.cos(b)) * Math.cos(a), (R + r * Math.cos(b)) * Math.sin(a), r * Math.sin(b)], [Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a), Math.sin(b)]] }; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) for (const q of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const [p, k] = P(i + q[0], j + q[1]); L.push(p); N.push(k) } return { L, N } }
export function rock (R) { const P = {}, L = box(1, .7, .8); return L.map(v => { const k = v.join(); return P[k] ??= [v[0] * (.55 + R() * .6), v[1] * (.5 + R() * .6), v[2] * (.55 + R() * .6)] }) }
// put any of the above
export const lay = (S, X, T) => X.L ? S.put(X.L, X.N, T) : S.tris(X, T)
