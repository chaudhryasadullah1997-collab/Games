// Small sums on plain arrays: a quaternion is [x, y, z, w], a vector [x, y, z]. Right-handed, y up, z towards you.
export const TAU = Math.PI * 2
// a realm seen from the side. on: we are in one. page: whatever is upright hangs on it. flat: something that stands at x, z with its feet y above the floor
export const SIDE = { on: 0, page: null, flat (o, x, y, z, d = 0) { if (SIDE.on) { o.parent = SIDE.page; o.position.set(x, y - z - 1, d) } else o.position.set(x, y, z) } }
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v
export const lerp = (a, b, k) => a + (b - a) * k
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
export const ease = (dt, k) => 1 - Math.exp(-dt * k)
export const turn = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d } // the short way from a to b
export const rand = (a, b) => a + Math.random() * (b - a)
export const pick = L => L[Math.random() * L.length | 0]
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const seeded = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k]
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const len = a => Math.hypot(a[0], a[1], a[2])
export const norm = a => mul(a, 1 / (len(a) || 1))
export const qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]
export const qinv = q => [-q[0], -q[1], -q[2], q[3]]
export const qrot = (q, v) => { const t = mul(cross(q, v), 2); return add(add(v, mul(t, q[3])), cross(q, t)) }
export const qaxis = (a, r) => { const s = Math.sin(r / 2); return [a[0] * s, a[1] * s, a[2] * s, Math.cos(r / 2)] }
export const qyaw = r => [0, Math.sin(r / 2), 0, Math.cos(r / 2)]
export const qmix = (a, b, k) => { const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -k : k, i = 1 - k, x = a[0] * i + b[0] * s, y = a[1] * i + b[1] * s, z = a[2] * i + b[2] * s, w = a[3] * i + b[3] * s, l = 1 / (Math.hypot(x, y, z, w) || 1); return [x * l, y * l, z * l, w * l] }
// from three upright columns to a quaternion
export const qcols = (x, y, z) => {
  const t = x[0] + y[1] + z[2]; let s
  if (t > 0) { s = Math.sqrt(t + 1) * 2; return [(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4] }
  if (x[0] > y[1] && x[0] > z[2]) { s = Math.sqrt(1 + x[0] - y[1] - z[2]) * 2; return [s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s] }
  if (y[1] > z[2]) { s = Math.sqrt(1 + y[1] - x[0] - z[2]) * 2; return [(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s] }
  s = Math.sqrt(1 + z[2] - x[0] - y[1]) * 2; return [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s]
}
