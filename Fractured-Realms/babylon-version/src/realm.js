// The Drowned Cathedral: four round courts under the moon, half under water, stairs between them, ruins round about.
// Where you may walk is worked out here, with circles and strips. No physics engine.
import { Mesh } from '@babylonjs/core/Meshes/mesh.js'
import { VertexData } from '@babylonjs/core/Meshes/mesh.vertexData.js'
import { CreateSphere } from '@babylonjs/core/Meshes/Builders/sphereBuilder.js'
import { CreatePlane } from '@babylonjs/core/Meshes/Builders/planeBuilder.js'
import { paint, shader, tex, noise, sky } from './art.js'
import { Stones, at, box, cyl, ring, frame, wall, torus, rock, lay } from './shapes.js'
import { TAU, clamp, smooth, turn, lerp, seeded, qyaw, qmul, qaxis, qrot, add } from './math.js'

export const WIDE = 3.4, WATER = .13, WALL = Math.PI * 1.15
export const HALLS = [
  { c: [0, 0, 0], r: 14, n: 6, name: 'The Harbour Steps' }, { c: [15, 1.4, -41], r: 16, n: 7, name: 'The Dark Nave' },
  { c: [-9, 2.8, -83], r: 16, n: 6, name: 'The Choir Court' }, { c: [6, 4.2, -128], r: 19, n: 8, name: 'The Lamp Room' }]
export const ground = (x, z) => smooth(.15, .75, Math.sin(x * .43 + 1.3) * Math.cos(z * .39 - .6) + .55 * Math.sin(x * .9 - z * .71 + 2) + .3 * Math.sin(x * 1.9 + z * 1.3)) * .24
const on = (c, r, a, y = 0) => [c[0] + Math.cos(a) * r, c[1] + y, c[2] + Math.sin(a) * r]
const UP = [0, 1, 0]

export class Realm {
  constructor (scene, soft) {
    this.scene = scene; this.soft = soft; this.halls = HALLS.map((h, k) => ({ ...h, k, lamps: [], blocks: [] })); this.links = HALLS.slice(1).map((_, i) => ({ a: i, b: i + 1, open: false, up: 0 })); this.lock = -1; this.casters = []; this.still = []; this.rip = 0; this.t = 0
    this.stone = paint('stone', 'stone', { tex: 'block', nrm: 'block_n', bump: 1.1, tint: [.92, 1, .97], cull: false }); this.trim = paint('trim', 'stone', { tex: 'block', nrm: 'block_n', bump: .5, tint: [1.15, 1.2, 1.14] }); this.dark = paint('dark', 'stone', { tex: 'block', nrm: 'block_n', tint: [.5, .62, .62] }); this.iron = paint('iron', 'stone', { color: [92, 74, 58], tint: [.6, .6, .62] })
    this.floorM = paint('floor', 'floor', { tex: 'floor', nrm: 'floor_n', bump: 1.1, up: tex('up_nave') })
    for (const m of [this.stone, this.trim, this.dark]) { m.diffuseTexture.uScale = 1 }
    this.build(); this.sky(); this.sea()
  }
  dir (a, b) { const A = this.halls[a].c, C = this.halls[b].c; return Math.atan2(C[2] - A[2], C[0] - A[0]) }
  keep (m, shadow, mirror = shadow) { if (!m) return; m.receiveShadows = true; if (shadow) this.casters.push(m); if (mirror) this.still.push(m); m.alwaysSelectAsActiveMesh = false; return m }
  build () {
    const R = seeded(11), w = 1.8, h = 3.9, bay = 5.4, rocks = [rock(R), rock(R), rock(R)]
    for (const H of this.halls) {
      const { c, r, k } = H, S = new Stones(.26), T = new Stones(.3), D = new Stones(.26), I = new Stones(.3)
      this.floor(H); lay(T, ring(r - .05, r + 1, .3), at(c[0], c[1] + .12, c[2])); lay(T, ring(r - .05, r + 1.15, .5), at(c[0], c[1] - .3, c[2])); lay(D, cyl(r + 1, r + .8, 7, 56, false), at(c[0], c[1] - 3.8, c[2]))
      const gaps = this.links.flatMap(l => l.a === k ? [this.dir(k, l.b)] : l.b === k ? [this.dir(k, l.a)] : []), free = (a, m) => gaps.every(g => Math.abs(turn(a, g)) > m); H.free = free
      // the low rail, broken here and there
      const Q = r + .62, N = Math.floor(Q * TAU / 2.2), gm = (WIDE + .1) / Q, bal = frame(.17, .45, .06, -.08, .08, 3), post = (a, s, y = 1) => { const p = on(c, Q, a, .2); lay(T, box(.4, 1, .4), at(p[0], p[1] + .5 * s * y, p[2], qyaw(-a), [s, s * y, s])); lay(T, box(.52, .14, .52), at(p[0], p[1] + 1.05 * s * y, p[2], qyaw(-a), s)); lay(T, cyl(.2, .02, .6, 4), at(p[0], p[1] + 1.05 * s * y + .35 * s, p[2], qyaw(-a), s)) }
      for (let i = 0; i < N; i++) {
        const a = TAU * i / N, b = TAU * (i + 1) / N, mid = (a + b) / 2; if (free(a, gm)) post(a, 1, .78 + R() * .27)
        if (!(free(a, gm) && free(b, gm) && free(mid, gm))) continue
        if (R() < .3) { const p = on(c, Q + R() * .5 - .2, mid, .3); lay(D, rocks[i % 3], at(...p, qyaw(R() * TAU), .5 + R() * .3)); continue }
        lay(T, box(Q * TAU / N, .16, .34), at(...on(c, Q * Math.cos((b - a) / 2), mid, 1.08), qyaw(-mid + Math.PI / 2))); for (let j = 0; j < 5; j++) { const q = lerp(a, b, (j + .5) / 5); lay(T, bal, at(...on(c, Q, q, .25), qyaw(-q + Math.PI / 2))) }
      }
      for (const g of gaps) for (const s of [-1, 1]) post(g + s * (WIDE + .25) / Q, 1.6)
      // ruined walls on the far half; the near side stays open for the eye
      const M = Math.ceil(WALL * (r + 4.4) / bay), W = bay / (2 * Math.tan(WALL / M / 2)), used = [], lace = [frame(w / 3 - .07, h - .5, .09, -.09, .09, 5), torus(w * .33 + .06, .07, 18, 5), torus(w * .115 + .035, .035, 10, 4)]
      for (let i = 0; i < M; i++) {
        const a = -Math.PI / 2 - WALL / 2 + WALL * (i + .5) / M; if (!free(a, .34)) continue
        const q = qyaw(-a - Math.PI / 2), p = on(c, W, a, -.6), kind = (i * 7 + k * 3) % 5, f0 = R() * 9, hi = [11, 2.6, 9.4, 3.4, 9.6][kind], sl = [0, 1.4, 0, -1.2, .5][kind]; used.push(a)
        const top = kind === 1 || kind === 3 ? x => Math.max(1.2, hi + sl * x * 1.4 - 1.6 + Math.abs(Math.sin(x * 2.9 + f0))) : x => hi + sl * x + (sl ? Math.abs(Math.sin(x * 2.3 + f0)) * 1.1 + Math.abs(Math.sin(x * 5.1 + f0 * 2)) * .5 - .8 : 0)
        lay(S, wall(bay + .05, w, h, 1.7, .8, top), at(...p, q)); if (kind === 1 || kind === 3) continue
        const o = [p[0], p[1] + 1.7, p[2]]; lay(T, frame(w, h, .3, -.75, .2), at(...o, q)); lay(T, frame(w + .42, h, .16, 0, .34), at(...o, q)); if (kind === 4) continue
        const L = v => at(...add(o, qrot(q, v)), q); for (let j = -1; j < 2; j++) lay(T, lace[0], L([j * w / 1.5, 0, -.45])); lay(T, lace[1], L([0, h + w * .72, -.45])); for (let j = 0; j < 4; j++) { const e = Math.PI / 4 + j * Math.PI / 2; lay(T, lace[2], L([Math.cos(e) * w * .17, h + w * .72 + Math.sin(e) * w * .17, -.45])) }
      }
      H.walls = used; const cols = []; for (const a of used) for (const s of [-.5, .5]) { const g = a + s * WALL / M; if (cols.every(t => Math.abs(turn(t, g)) > .02)) cols.push(g) }
      const pillar = (p, y, q, s = 1) => { for (const [X, u] of [[box(1.5, .5, 1.5), .25], [cyl(.72, .6, .35, 14), .67], [cyl(.42, .42, y, 12), y / 2], [cyl(.45, .85, .7, 12), y - .35], [box(1.7, .35, 1.7), y + .15]]) lay(T, X, at(p[0], p[1] + u * s, p[2], q, s)); for (let j = 0; j < 4; j++) { const e = Math.PI / 4 + j * Math.PI / 2, o = qrot(q, [Math.cos(e) * .42 * s, 0, Math.sin(e) * .42 * s]); lay(T, cyl(.17, .17, y, 8), at(p[0] + o[0], p[1] + y / 2 * s, p[2] + o[2], q, s)) } }
      const spire = (p, y, q) => { for (const [X, x, u, z] of [[box(1.5, y, 1.5), 0, y / 2, 0], [box(1.75, .25, 1.75), 0, y, 0], [box(1.75, .2, 1.75), 0, y * .55, 0], [cyl(1, .03, 4.2, 4), 0, y + 2.2, 0], [cyl(.3, .02, 1.1, 4), .62, y + .6, .62], [cyl(.3, .02, 1.1, 4), -.62, y + .6, .62], [cyl(.3, .02, 1.1, 4), .62, y + .6, -.62], [cyl(.3, .02, 1.1, 4), -.62, y + .6, -.62]]) lay(S, X, at(...add(p, qrot(q, [x, u, z])), q)) }
      cols.forEach((a, i) => { const p = on(c, W / Math.cos(WALL / M / 2) - .35, a, -.6), q = qyaw(-a); i % 4 === 2 ? spire(p, 11.5, q) : pillar(p, i % 5 === 3 ? 3.4 : 9.5, q) }); H.statues = used.filter((_, i) => i % 2).map((a, i) => ({ p: on(c, W - 1.7, a + WALL / M / 2, -.5), a, i })); for (const s of H.statues) { const q = qyaw(-s.a - Math.PI / 2); lay(T, box(1.35, .3, 1.35), at(s.p[0], s.p[1] + .15, s.p[2], q)); lay(T, box(1.05, 1.1, 1.05), at(s.p[0], s.p[1] + .8, s.p[2], q)); lay(T, box(1.3, .22, 1.3), at(s.p[0], s.p[1] + 1.45, s.p[2], q)) }
      // fallen stones along the edge
      for (let i = 0; i < 30; i++) { const a = i % 3 ? -.4 + R() * (Math.PI + .8) : R() * TAU; if (free(a, .32)) lay(D, rocks[i % 3], at(...on(c, r + 1.5 + R() * 1.9, a, -.9 + R() * .7), qmul(qyaw(R() * TAU), qaxis([1, 0, 0], R() * .8 - .4)), .5 + R())) }
      for (let i = 0; i < 9; i++) { const a = R() * TAU; if (free(a, .32)) lay(D, rocks[i % 3], at(...on(c, r - .35, a, .1), qyaw(R() * TAU), .4 + R() * .5)) }
      // broken columns to fight around
      const n = [0, 4, 4, 0][k]; for (let i = 0; i < n; i++) { const a = this.dir(Math.max(0, k - 1), Math.max(1, k)) + Math.PI / 4 + i * Math.PI / 2, p = on(c, r * .46, a); p[1] += ground(p[0], p[2]) - .1; pillar(p, i % 2 ? 2.4 : 5.2, qyaw(-a), .9); H.blocks.push({ x: p[0], z: p[2], r: .78 }) }
      // the lamps, each on its crooked staff
      for (let i = 0; i < H.n; i++) { let a = TAU * (i + .5) / H.n + .3; if (!free(a, .3)) a += .35; const p = on(c, r * (i % 2 ? .78 : .62), a); p[1] = c[1] + ground(p[0], p[2]); if (H.blocks.some(b => Math.hypot(b.x - p[0], b.z - p[2]) < 2)) { p[0] += (c[0] - p[0]) * .3; p[2] += (c[2] - p[2]) * .3 } H.lamps.push(this.lamp(I, p, R() * TAU, H)) }
      this.keep(S.mesh('stone' + k, this.scene, this.stone), true); this.keep(T.mesh('trim' + k, this.scene, this.trim), true); this.keep(D.mesh('dark' + k, this.scene, this.dark), false); this.keep(I.mesh('iron' + k, this.scene, this.iron), true)
    }
    for (const L of this.links) this.stairs(L)
  }
  lamp (I, p, a, H) {
    const q = qyaw(a), P = v => add(p, qrot(q, v)), put = (X, v, e = q) => lay(I, X, at(...P(v), e)), c = [[0, 2.4], [.05, 2.7], [.22, 2.86], [.42, 2.82], [.52, 2.64]]; put(cyl(.5, .32, .3, 10), [0, .1, 0]); put(cyl(.07, .055, 2.3, 7), [0, 1.3, 0])
    for (let i = 0; i < 4; i++) { const u = c[i], v = c[i + 1], d = Math.hypot(v[0] - u[0], v[1] - u[1]); put(cyl(.05, .045, d + .05, 6), [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2, 0], qmul(q, qaxis([0, 0, 1], Math.atan2(v[1] - u[1], v[0] - u[0]) - Math.PI / 2))) }
    put(cyl(.05, .2, .16, 6), [.52, 1.9, 0]); put(cyl(.2, .05, .16, 6), [.52, 2.46, 0]); put(cyl(.19, .17, .06, 6), [.52, 1.98, 0]); for (let i = 0; i < 6; i++) { const e = i * TAU / 6; put(cyl(.014, .014, .44, 4), [.52 + Math.cos(e) * .165, 2.2, Math.sin(e) * .165]) }
    return { p: { x: p[0], y: p[1], z: p[2] }, f: P([.52, 2.16, 0]), on: true, k: 1, lock: 0, hall: H.k, seed: Math.random() * 9 }
  }
  floor (H) {
    const { c, r } = H, rings = Math.floor(r * 2.4), seg = 112, V = [], N = [], U = [], D = [], I = [], g = (x, z) => ground(x, z)
    for (let i = 0; i <= rings; i++) for (let j = 0; j <= seg; j++) { const a = TAU * j / seg, x = c[0] + Math.cos(a) * r * i / rings, z = c[2] + Math.sin(a) * r * i / rings, y = g(x, z), e = .15, n = y > WATER ? [(g(x - e, z) - g(x + e, z)) / (2 * e), 1, (g(x, z - e) - g(x, z + e)) / (2 * e)] : [0, 1, 0]; V.push(x, c[1] + Math.max(y, WATER), z); N.push(...n); U.push(x * .11, z * .11); D.push(clamp((WATER - y) * 6, -1, 1)) }
    for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; I.push(a, a + 1, b + 1, a, b + 1, b) }
    const m = new Mesh('floor' + H.k, this.scene), d = new VertexData(); d.positions = V; d.normals = N; d.uvs = U; d.indices = I; d.applyToMesh(m); m.setVerticesData('deepW', D, false, 1); m.material = this.floorM; m.receiveShadows = true; m.freezeWorldMatrix(); m.hall = H.k; m.mid = [c[0], c[2]]; m.isPickable = false; H.mesh = m
  }
  stairs (L) {
    const A = this.halls[L.a], C = this.halls[L.b], a = this.dir(L.a, L.b), p = on(A.c, A.r + .4, a, .2), q = on(C.c, C.r + .4, a + Math.PI, .2), n = 16, d = [(q[0] - p[0]) / n, (q[1] - p[1]) / n, (q[2] - p[2]) / n], ln = Math.hypot(d[0], d[2]), b = qyaw(-a), S = new Stones(.26), T = new Stones(.3), I = new Stones(.3), full = ln * n
    for (let i = 0; i < n; i++) lay(S, box(ln + .04, .6, WIDE * 2 + .5), at(p[0] + d[0] * (i + .5), p[1] + d[1] * (i + 1) - .3, p[2] + d[2] * (i + .5), b))
    const tilt = qmul(b, qaxis([0, 0, 1], Math.atan2(q[1] - p[1], full))), mid = [0, 1, 2].map(i => (p[i] + q[i]) / 2), long = Math.hypot(full, q[1] - p[1])
    for (const s of [-1, 1]) { const side = qrot(b, [0, 0, s * (WIDE + .42)]); lay(T, box(long, .18, .34), at(mid[0] + side[0], mid[1] + .95, mid[2] + side[2], tilt)); lay(S, box(long, .9, .5), at(mid[0] + side[0], mid[1] - .15, mid[2] + side[2], tilt)); for (let i = 0; i < 11; i++) { const u = (i + .5) / 11; lay(T, frame(.2, .42, .06, -.08, .08, 3), at(p[0] + (q[0] - p[0]) * u + side[0], p[1] + (q[1] - p[1]) * u + .2, p[2] + (q[2] - p[2]) * u + side[2], b)) } }
    for (const u of [.3, .7]) lay(S, box(1.6, 12, 3.6), at(p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u - 6.6, p[2] + (q[2] - p[2]) * u, b))
    this.keep(S.mesh('steps', this.scene, this.stone), false); this.keep(T.mesh('rail', this.scene, this.trim), false)
    for (let i = 0; i < 17; i++) { lay(I, cyl(.05, .05, 2.9, 5), at((i - 8) * .42, 1.45, 0)); lay(I, cyl(.09, 0, .3, 4), at((i - 8) * .42, 3, 0)) } for (const y of [.5, 1.6, 2.6]) lay(I, box(7, .1, .06), at(0, y, 0))
    const g = I.mesh('gate', this.scene, this.iron), e = on(A.c, A.r + .75, a); g.unfreezeWorldMatrix(); g.position.set(...e); g.rotation.y = -a + Math.PI / 2; g.doNotSyncBoundingInfo = false; L.gate = g; L.y = e[1]; this.casters.push(g)
  }
  sky () {
    const mk = shader('sky', `uniform sampler2D far; uniform vec3 pEye; void main() { vec3 d = normalize(wp - pEye); float az = atan(d.x, -d.z) / 3.14159265, el = degrees(asin(clamp(d.y, -1., 1.))); float u = az * 180. / 117. + .5; u = 1. - abs(mod(u, 2.) - 1.); float v = .36 - (el + 13.) / 50.; vec3 c = texture2D(far, vec2(clamp(u, .002, .998), clamp(v, .004, .996))).rgb; float o = max(-v, v - 1.); c *= 1. - .9 * smoothstep(0., .5, o); c = mix(c, vec3(.16, .27, .29), .35 * smoothstep(.25, .75, v)); gl_FragColor = vec4(pow(c, vec3(1.12)) * 1.12, 1.); }`, { blend: 'none', samplers: ['far'] })
    const m = mk(), s = CreateSphere('sky', { diameter: 380, segments: 12, sideOrientation: Mesh.DOUBLESIDE }, this.scene); m.setTexture('far', tex('far', { clampIt: true })); m.disableDepthWrite = true; s.material = m; s.infiniteDistance = true; s.isPickable = false; s.alwaysSelectAsActiveMesh = true; s.renderingGroupId = 0; s.alphaIndex = -1; this.dome = s
  }
  sea () {
    const R = seeded(3), D = new Stones(.12), clear = (x, z, m) => this.halls.every(H => Math.hypot(x - H.c[0], z - H.c[2]) > H.r + m)
    for (let i = 0; i < 46; i++) { const a = Math.PI * (1.02 + R() * .96), d = 48 + R() * 90, x = 6 + Math.cos(a) * d, z = -60 + Math.sin(a) * d; if (clear(x, z, 16)) lay(D, box(1, 1, 1), at(x, 0, z, qyaw(R() * 3), [2 + R() * 3.5, 6 + R() * 18, 2 + R() * 3])) }
    this.keep(D.mesh('towers', this.scene, this.dark), false)
    const mk = shader('sea', `uniform sampler2D wav; uniform vec3 pEye; uniform float pTime; void main() { vec2 p = wp.xz; vec2 s = texture2D(wav, p * .03 + pTime * vec2(.006, .004)).xy + texture2D(wav, p * .09 - pTime * vec2(.009, -.006)).xy - 1.; vec3 V = normalize(pEye - wp); float f = pow(1. - max(V.y, 0.), 4.), d = distance(wp, pEye); vec3 c = mix(vec3(.02, .055, .062), vec3(.10, .19, .20), f) + vec3(.18, .30, .31) * smoothstep(.42, .75, s.x + s.y + .1) * f * 1.6; c += vec3(.5, .72, .7) * smoothstep(.35, .9, s.x * 1.4) * exp(-abs(wp.x - pEye.x) * .06) * f * .5; gl_FragColor = vec4(mix(c, vec3(.055, .11, .12), 1. - exp(-d * .012)), 1. - smoothstep(70., 150., d)); }`, { blend: 'mix', samplers: ['wav'] })
    const m = mk(), s = CreatePlane('sea', { size: 420, sideOrientation: Mesh.DOUBLESIDE }, this.scene); m.setTexture('wav', noise()); m.disableDepthWrite = false; s.rotation.x = Math.PI / 2; s.position.set(0, -1.7, -60); s.material = m; s.isPickable = false; s.freezeWorldMatrix(); s.alphaIndex = 0
  }
  height (x, z) { const k = this.hallAt(x, z); if (k >= 0) return this.halls[k].c[1] + Math.max(ground(x, z), WATER * .35); return null }
  hallAt (x, z) { return this.halls.findIndex(H => Math.hypot(x - H.c[0], z - H.c[2]) < H.r + .1) }
  wet (x, z) { return this.hallAt(x, z) >= 0 && ground(x, z) < WATER - .02 }
  ripple (p, k = 1) { if (!this.wet(p.x, p.z)) return; sky.rips.set([p.x, p.z, 0, k], this.rip * 4); this.rip = (this.rip + 1) % (sky.rips.length / 4) }
  wave (p, hue, k = 1) { sky.wave = [p.x, p.z, k, 0]; sky.waveHue = hue; this.ripple(p, Math.min(2, k * 1.2)) }
  // the nearest allowed place to p for something r thick
  fit (p, r, hall = this.lock) {
    let best = null, bd = Infinity
    for (const H of this.halls) { if (hall >= 0 && H.k !== hall) continue; const R = H.r + .1 - r, dx = p.x - H.c[0], dz = p.z - H.c[2], d = Math.hypot(dx, dz), k = d > R ? R / d : 1, x = H.c[0] + dx * k, z = H.c[2] + dz * k, e = Math.hypot(x - p.x, z - p.z); if (e < bd) { bd = e; best = { x, z, y: H.c[1] + Math.max(ground(x, z), WATER * .35) } } }
    if (hall < 0) for (const L of this.links) {
      if (!L.open) continue; const A = this.halls[L.a], C = this.halls[L.b], n = Math.hypot(C.c[0] - A.c[0], C.c[2] - A.c[2]), ux = (C.c[0] - A.c[0]) / n, uz = (C.c[2] - A.c[2]) / n, dx = p.x - A.c[0], dz = p.z - A.c[2], u = clamp(dx * ux + dz * uz, A.r - .8, n - C.r + .8), v = clamp(-dx * uz + dz * ux, -WIDE + r * .6, WIDE - r * .6), x = A.c[0] + ux * u - uz * v, z = A.c[2] + uz * u + ux * v, e = Math.hypot(x - p.x, z - p.z)
      if (e < bd) { bd = e; best = { x, z, y: .2 + lerp(A.c[1], C.c[1], clamp((u - A.r - .4) / (n - A.r - C.r - .8), 0, 1)) } }
    }
    for (const H of this.halls) { if (hall >= 0 && H.k !== hall) continue; const out = (o, m) => { const dx = best.x - o.x, dz = best.z - o.z, d = Math.hypot(dx, dz); if (d < m) { const k = d > .001 ? m / d : 0; best.x = o.x + (k ? dx * k : m); best.z = o.z + dz * k } }; for (const l of H.lamps) out(l.p, .35 + r * .8); for (const b of H.blocks) out(b, b.r + r) }
    return best
  }
  tick (dt) {
    this.t += dt; const Q = sky.rips; for (let i = 0; i < Q.length; i += 4) if (Q[i + 3] > 0 && (Q[i + 2] += dt) > 1.4) Q[i + 3] = 0
    sky.wave[3] += dt
    for (const L of this.links) if (L.open && L.up < 1) { L.up = Math.min(1, L.up + dt * .8); L.gate.position.y = L.y - 3.6 * L.up * L.up } else if (!L.open && L.up > 0) { L.up = Math.max(0, L.up - dt * 2); L.gate.position.y = L.y - 3.6 * L.up * L.up }
    for (const H of this.halls) for (const l of H.lamps) { l.k += ((l.on ? 1 : 0) - l.k) * Math.min(1, dt * 6); if (l.lock > 0) l.lock -= dt }
  }
}
