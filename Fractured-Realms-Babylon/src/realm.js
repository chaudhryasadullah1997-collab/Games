// A realm: five round halls with stairs between them, and what stands round about: ruins, a foundry, graves, or nothing but stars.
// Where you may walk is worked out here, with circles and strips. No physics engine.
import { Mesh } from '@babylonjs/core/Meshes/mesh.js'
import { VertexData } from '@babylonjs/core/Meshes/mesh.vertexData.js'
import { CreateSphere } from '@babylonjs/core/Meshes/Builders/sphereBuilder.js'
import { CreatePlane } from '@babylonjs/core/Meshes/Builders/planeBuilder.js'
import { paint, shader, tex, noise, sky } from './art.js'
import { REALMS } from './data.js'
import { Stones, ID, at, box, cyl, ring, frame, wall, torus, rock, lay } from './shapes.js'
import { TAU, clamp, smooth, turn, lerp, seeded, qyaw, qmul, qaxis, qrot, add } from './math.js'

import { WORLDS, posts } from './worlds.js'
export const WIDE = 3.4, WATER = .13, WALL = Math.PI * 1.15
const puddles = (x, z) => smooth(.15, .75, Math.sin(x * .43 + 1.3) * Math.cos(z * .39 - .6) + .55 * Math.sin(x * .9 - z * .71 + 2) + .3 * Math.sin(x * 1.9 + z * 1.3)) * .24
let mats
const on = (c, r, a, y = 0) => [c[0] + Math.cos(a) * r, c[1] + y, c[2] + Math.sin(a) * r]
const UP = [0, 1, 0]

export class Realm {
  // models: the solids that came from files, by name
  constructor (scene, id, models) {
    const D = this.D = REALMS[id]; this.id = id; this.scene = scene; this.models = models; this.halls = D.halls.map(([c, r, n, name], k) => ({ c, r, n, name, k, lamps: [], blocks: [] })); this.links = D.halls.slice(1).map((_, i) => ({ a: i, b: i + 1, open: false, up: 0 })); this.lock = -1; this.casters = []; this.still = []; this.all = []; this.glows = []; this.rip = 0; this.t = 0; this.dust = { drowned: [.10, .22, .23], forge: [.2, .1, .07], quiet: [.3, .3, .31], space: [.14, .13, .26] }[id] ?? D.dust; this.moving = []
    const T = { drowned: [[.92, 1, .97], [1.15, 1.2, 1.14], [.5, .62, .62], [.6, .6, .62]], forge: [[.62, .5, .46], [.72, .6, .56], [.4, .33, .32], [.75, .6, .52]], quiet: [[1.2, 1.2, 1.22], [1.5, 1.5, 1.5], [.7, .7, .72], [.5, .5, .5]], space: [[.62, .62, .95], [.8, .78, 1.1], [.42, .42, .7], [1.5, 1.1, .6]] }[id] ?? D.tints
    const M = mats ??= { stone: paint('stone', 'stone', { tex: 'block', nrm: 'block_n', bump: 1.1, cull: false }), trim: paint('trim', 'stone', { tex: 'block', nrm: 'block_n', bump: .5 }), dark: paint('dark', 'stone', { tex: 'block', nrm: 'block_n' }), iron: paint('iron', 'stone', { color: [92, 74, 58], grain: true }), wood: paint('wood', 'stone', { color: [118, 112, 106], grain: true }), wood2: paint('wood2', 'stone', { color: [140, 134, 126], grain: true }), wood3: paint('wood3', 'stone', { color: [100, 95, 90], grain: true }), glass: paint('glass', 'stone', { color: [90, 150, 230], tint: [2.4, 2.4, 2.4] }), floor: paint('floor', 'floor', { tex: 'floor', nrm: 'floor_n', bump: 1.1, up: tex('up_nave') }) }
    ;['stone', 'trim', 'dark', 'iron'].forEach((n, i) => { const m = this[n] = M[D.wood ? ['wood', 'wood2', 'wood3', 'iron'][i] : n]; m.plugin.o.tint = T[i] }); this.glass = M.glass; this.floorM = M.floor; Object.assign(sky.air, D.air, { rim: D.rim, ground: D.ground }); sky.rim = [0, 0, 1e5]
    // the picture on the floor: the old flagstones, or one of its own
    const f = D.floor, m = M.floor; m.diffuseTexture = tex(f && f.tex !== 'floor' ? `r-${id}/${f.tex}` : 'floor'); m.bumpTexture = tex(f?.nrm ? `r-${id}/${f.tex}_n` : 'floor_n'); m.bumpTexture.level = f ? f.nrm ? .8 : .12 : 1.1; m.plugin.o.tint = D.ftint ?? [1, 1, 1]; sky.dry = D.dry ?? sky.dry; sky.carpet = D.carpet ?? sky.carpet; sky.how = [f?.blank ?? 0, f?.lit ?? 0, D.carpet ? 1 : 0, D.pen ?? 0]; sky.foot = [0, 0, 1, 0]; sky.panes.fill(0); sky.state = null
    this.build(); this.sky(); if (D.ground !== 1) this.sea(); this.far()
  }
  dispose () { for (const m of this.all) m.dispose(false, false); this.dome.material.dispose(); this.water?.material.dispose(); sky.state?.dispose(); sky.state = null }
  ground (x, z) { return this.D.ground ? .14 : puddles(x, z) }
  dir (a, b) { const A = this.halls[a].c, C = this.halls[b].c; return Math.atan2(C[2] - A[2], C[0] - A[0]) }
  keep (m, shadow, mirror = shadow) { if (!m) return; this.all.push(m); m.receiveShadows = true; if (shadow) this.casters.push(m); if (mirror) this.still.push(m); m.alwaysSelectAsActiveMesh = false; return m }
  build () {
    const R = seeded(11), w = 1.8, h = 3.9, bay = 5.4, rocks = [rock(R), rock(R), rock(R)]
    for (const H of this.halls) {
      if (this.id === 'forge' || this.id === 'space') { this[this.id](H, R, rocks); continue } if (WORLDS[this.id]) { WORLDS[this.id](this, H, R, rocks); continue }
      const { c, r, k } = H, quiet = this.id === 'quiet', S = new Stones(.26), T = new Stones(.3), D = new Stones(.26), I = new Stones(.3)
      this.floor(H); lay(T, ring(r - .05, r + 1, .3), at(c[0], c[1] + .12, c[2])); lay(T, ring(r - .05, r + 1.15, .5), at(c[0], c[1] - .3, c[2])); lay(D, cyl(r + 1, r + .8, 7, 56, false), at(c[0], c[1] - 3.8, c[2]))
      const gaps = this.gaps(H), free = H.free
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
        const q = qyaw(-a - Math.PI / 2), p = on(c, W, a, -.6), kind = quiet ? [1, 3, 3, 1, 0][(i * 7 + k * 3) % 5] : (i * 7 + k * 3) % 5, f0 = R() * 9, hi = [11, 2.6, 9.4, 3.4, 9.6][kind], sl = [0, 1.4, 0, -1.2, .5][kind]; used.push(a)
        const top = kind === 1 || kind === 3 ? x => Math.max(1.2, hi + sl * x * 1.4 - 1.6 + Math.abs(Math.sin(x * 2.9 + f0))) : x => hi + sl * x + (sl ? Math.abs(Math.sin(x * 2.3 + f0)) * 1.1 + Math.abs(Math.sin(x * 5.1 + f0 * 2)) * .5 - .8 : 0)
        lay(S, wall(bay + .05, w, h, 1.7, .8, top), at(...p, q)); if (kind === 1 || kind === 3) continue
        const o = [p[0], p[1] + 1.7, p[2]]; lay(T, frame(w, h, .3, -.75, .2), at(...o, q)); lay(T, frame(w + .42, h, .16, 0, .34), at(...o, q)); if (kind === 4) continue
        const L = v => at(...add(o, qrot(q, v)), q); for (let j = -1; j < 2; j++) lay(T, lace[0], L([j * w / 1.5, 0, -.45])); lay(T, lace[1], L([0, h + w * .72, -.45])); for (let j = 0; j < 4; j++) { const e = Math.PI / 4 + j * Math.PI / 2; lay(T, lace[2], L([Math.cos(e) * w * .17, h + w * .72 + Math.sin(e) * w * .17, -.45])) }
      }
      H.walls = used; const cols = []; for (const a of used) for (const s of [-.5, .5]) { const g = a + s * WALL / M; if (cols.every(t => Math.abs(turn(t, g)) > .02)) cols.push(g) }
      const pillar = (p, y, q, s = 1) => { for (const [X, u] of [[box(1.5, .5, 1.5), .25], [cyl(.72, .6, .35, 14), .67], [cyl(.42, .42, y, 12), y / 2], [cyl(.45, .85, .7, 12), y - .35], [box(1.7, .35, 1.7), y + .15]]) lay(T, X, at(p[0], p[1] + u * s, p[2], q, s)); for (let j = 0; j < 4; j++) { const e = Math.PI / 4 + j * Math.PI / 2, o = qrot(q, [Math.cos(e) * .42 * s, 0, Math.sin(e) * .42 * s]); lay(T, cyl(.17, .17, y, 8), at(p[0] + o[0], p[1] + y / 2 * s, p[2] + o[2], q, s)) } }
      const spire = (p, y, q) => { for (const [X, x, u, z] of [[box(1.5, y, 1.5), 0, y / 2, 0], [box(1.75, .25, 1.75), 0, y, 0], [box(1.75, .2, 1.75), 0, y * .55, 0], [cyl(1, .03, 4.2, 4), 0, y + 2.2, 0], [cyl(.3, .02, 1.1, 4), .62, y + .6, .62], [cyl(.3, .02, 1.1, 4), -.62, y + .6, .62], [cyl(.3, .02, 1.1, 4), .62, y + .6, -.62], [cyl(.3, .02, 1.1, 4), -.62, y + .6, -.62]]) lay(S, X, at(...add(p, qrot(q, [x, u, z])), q)) }
      cols.forEach((a, i) => { const p = on(c, W / Math.cos(WALL / M / 2) - .35, a, -.6), q = qyaw(-a); quiet && i % 4 !== 2 ? this.model(D, 'tree', at(p[0], p[1], p[2], qyaw(i * 2.1), 1.5 + i % 3 * .35)) : i % 4 === 2 ? spire(p, 11.5, q) : pillar(p, i % 5 === 3 ? 3.4 : 9.5, q) }); H.statues = used.filter((_, i) => i % 2 && !quiet).map((a, i) => ({ p: on(c, W - 1.7, a + WALL / M / 2, -.5), a, i })); for (const s of H.statues) { const q = qyaw(-s.a - Math.PI / 2); this.model(S, 'statue', at(s.p[0], s.p[1] + 2.8, s.p[2], q, 2.5)); lay(T, box(1.35, .3, 1.35), at(s.p[0], s.p[1] + .15, s.p[2], q)); lay(T, box(1.05, 1.1, 1.05), at(s.p[0], s.p[1] + .8, s.p[2], q)); lay(T, box(1.3, .22, 1.3), at(s.p[0], s.p[1] + 1.45, s.p[2], q)) }
      // fallen stones along the edge
      for (let i = 0; i < 30; i++) { const a = i % 3 ? -.4 + R() * (Math.PI + .8) : R() * TAU; if (free(a, .32)) lay(D, rocks[i % 3], at(...on(c, r + 1.5 + R() * 1.9, a, -.9 + R() * .7), qmul(qyaw(R() * TAU), qaxis([1, 0, 0], R() * .8 - .4)), .5 + R())) }
      for (let i = 0; i < 9; i++) { const a = R() * TAU; if (free(a, .32)) lay(D, rocks[i % 3], at(...on(c, r - .35, a, .1), qyaw(R() * TAU), .4 + R() * .5)) }
      // broken columns to fight around
      const n = this.between(k) ? 4 : 0; for (let i = 0; i < n; i++) { const a = this.dir(Math.max(0, k - 1), Math.max(1, k)) + Math.PI / 4 + i * Math.PI / 2, p = on(c, r * .46, a); p[1] += this.ground(p[0], p[2]) - .1; if (quiet) { this.model(T, 'grave', at(...p, qyaw(-a + Math.PI / 2 + i * .2), .62)); H.blocks.push({ x: p[0], z: p[2], r: .6 }) } else { pillar(p, i % 2 ? 2.4 : 5.2, qyaw(-a), .9); H.blocks.push({ x: p[0], z: p[2], r: .78 }) } }
      if (quiet) for (let i = 0; i < 16; i++) { const a = Math.PI + R() * Math.PI; if (free(a, .4)) this.model(T, 'grave', at(...on(c, r + 1.8 + R() * 2.4, a, -.75), qmul(qyaw(R() * TAU), qaxis([0, 0, 1], R() * .5 - .25)), .5 + R() * .35)) }
      // the lamps, each on its crooked staff
      this.things(H, I, R)
      this.keep(S.mesh('stone' + k, this.scene, this.stone), true); this.keep(T.mesh('trim' + k, this.scene, this.trim), true); this.keep(D.mesh('dark' + k, this.scene, this.dark), false); this.keep(I.mesh('iron' + k, this.scene, this.iron), true)
    }
    for (const L of this.links) this.stairs(L)
  }
  things (H, I, R) { const { c, r } = H; for (let i = 0; i < H.n; i++) { let a = TAU * (i + .5) / H.n + .3; if (!H.free(a, .3)) a += .35; const p = on(c, r * (i % 2 ? .78 : .62), a); p[1] = c[1] + this.ground(p[0], p[2]); if (H.blocks.some(b => Math.hypot(b.x - p[0], b.z - p[2]) < 2)) { p[0] += (c[0] - p[0]) * .3; p[2] += (c[2] - p[2]) * .3 } const a1 = R() * TAU, P = this.D.post ?? this.D.thing; H.lamps.push(posts[P] ? posts[P](this, I, p, a1, H) : this[P](I, p, a1, H)) } }
  thing (p, H, y) { return { p: { x: p[0], y: p[1], z: p[2] }, f: [p[0], p[1] + y, p[2]], on: true, k: 1, lock: 0, hall: H.k, seed: Math.random() * 9 } }
  model (S, name, T) { const X = this.models[name]; if (X) S.put(X.L, X.N, T) }
  brazier (I, p, a, H) { const q = qyaw(a); for (let i = 0; i < 3; i++) { const e = i * TAU / 3 + a; lay(I, cyl(.05, .06, 1.15, 5), at(p[0] + Math.cos(e) * .3, p[1] + .5, p[2] + Math.sin(e) * .3, qmul(qyaw(-e), qaxis([0, 0, 1], .28)))) } lay(I, cyl(.24, .48, .42, 10), at(p[0], p[1] + 1.05, p[2], q)); lay(I, cyl(.54, .54, .1, 10), at(p[0], p[1] + 1.32, p[2], q)); return this.thing(p, H, 1.5) }
  bell (I, p, a, H) { const q = qyaw(a), P = v => add(p, qrot(q, v)); for (const s of [-1, 1]) { lay(I, box(.16, 2.7, .16), at(...P([s * .78, 1.3, 0]), q)); lay(I, box(.12, .9, .12), at(...P([s * .78, .35, .25]), qmul(q, qaxis([1, 0, 0], -.6)))) } lay(I, box(2, .18, .2), at(...P([0, 2.65, 0]), q)); this.model(I, 'bigbell', at(...P([0, 1.45, 0]), q, 1.1)); return this.thing(p, H, 1.7) }
  crystal (I, p, a, H) { const G = H.glassy; for (let i = 0; i < 6; i++) { const e = a + i * 1.05, t = i ? .3 + .12 * (i % 3) : 0, h = i ? .8 + (i % 3) * .28 : 1.9, q = qmul(qyaw(-e), qaxis([0, 0, 1], -t)); const o = [p[0] + Math.cos(e) * (i ? .28 : 0), p[1], p[2] + Math.sin(e) * (i ? .28 : 0)]; lay(G, cyl(.12, .2, h * .7, 6), at(...add(o, qrot(q, [0, h * .35, 0])), q)); lay(G, cyl(.2, 0, h * .3, 6), at(...add(o, qrot(q, [0, h * .85, 0])), q)) } return this.thing(p, H, 1.1) }
  // the furnace: iron towers, chimneys and pots of molten glass
  forge (H, R, rocks) {
    const { c, r, k } = H, S = new Stones(.26), T = new Stones(.3), D = new Stones(.26), I = new Stones(.3), gaps = this.gaps(H), free = H.free; this.floor(H); lay(T, ring(r - .05, r + .9, .34), at(c[0], c[1] + .14, c[2])); lay(D, ring(r - .05, r + 1.3, .7), at(c[0], c[1] - .3, c[2])); lay(D, cyl(r + 1.1, r - 3, 9, 40, false), at(c[0], c[1] - 5, c[2]))
    const Q = r + .55, N = Math.floor(Q * TAU / 2.6); for (let i = 0; i < N; i++) { const a = TAU * i / N, b = a + TAU / N; if (!free(a, .28)) continue; lay(I, cyl(.09, .07, 1.2, 6), at(...on(c, Q, a, .75))); lay(I, cyl(.15, .15, .1, 6), at(...on(c, Q, a, 1.36))); if (free(b, .28) && R() > .2) for (const y of [.65, 1.12]) lay(I, box(Q * TAU / N, .07, .07), at(...on(c, Q * .998, (a + b) / 2, y), qyaw(-(a + b) / 2 + Math.PI / 2))) } for (const g of gaps) for (const s of [-1, 1]) { const p = on(c, Q, g + s * (WIDE + .3) / Q, .2); lay(T, box(.8, 3.4, .8), at(p[0], p[1] + 1.5, p[2], qyaw(-g))); lay(I, cyl(.6, .1, .7, 4), at(p[0], p[1] + 3.5, p[2], qyaw(-g))) }
    const n = 9; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 - 1.75 + 3.5 * i / (n - 1); if (!free(a, .34)) continue; const q = qyaw(-a - Math.PI / 2), p = on(c, r + 4 + R() * 1.4, a, -1.4), m = (i + k) % 3, P = v => add(p, qrot(q, v))
      if (m === 0) { const h = 13 + R() * 5; lay(S, cyl(1.7, 1.05, h, 12), at(p[0], p[1] + h / 2, p[2], q)); for (const u of [.12, .4, .7, .97]) lay(I, cyl(1.78 - u * .6, 1.78 - u * .6, .3, 12), at(p[0], p[1] + h * u, p[2], q)); lay(T, box(1.7, 2, 1), at(...P([0, 1.9, 1.35]), q)); this.glows.push([...P([0, 2.1, 2]), 1.8, [1, .38, .1], .8], [p[0], p[1] + h + .3, p[2], 2.6, [1, .3, .08], .5]) } else if (m === 1) { for (const s of [-1.9, 1.9]) { lay(I, box(.5, 9.5, .5), at(...P([s, 4.75, 0]), q)); for (let j = 0; j < 4; j++) lay(I, box(.62, .16, .62), at(...P([s, 1.5 + j * 2.3, 0]), q)) } lay(I, box(5.2, .5, .7), at(...P([0, 9.3, 0]), q)); for (const s of [-1, 1]) lay(I, box(4.6, .2, .2), at(...P([0, 6.2, 0]), qmul(q, qaxis([0, 0, 1], s * .9)))); this.model(I, 'crucible', at(...P([0, 4.2, 0]), q, 2.4)); lay(I, cyl(.05, .05, 2.8, 5), at(...P([0, 7.9, 0]), q)); this.glows.push([...P([0, 6.4, .2]), 2, [1, .45, .12], .9]) } else { const h = 5.5 + R() * 3; lay(S, box(4.6, h, 2.4), at(...P([0, h / 2, 0]), q)); lay(T, box(5, .4, 2.8), at(...P([0, h, 0]), q)); lay(T, frame(1.1, 1.6, .3, 0, 1.3), at(...P([0, 1.5, 0]), q)); for (let j = -1; j < 2; j++) lay(I, cyl(.28, .28, h + 2 + j, 8), at(...P([j * 1.3, h / 2 + 1, 1.45]), q)); this.glows.push([...P([0, 2.8, 1.5]), 1.5, [1, .36, .08], .9]) } }
    for (let i = 0; i < 26; i++) { const a = R() * TAU; if (free(a, .32)) lay(D, rocks[i % 3], at(...on(c, r + 1.3 + R() * 1.7, a, -.8 + R() * .6), qyaw(R() * TAU), .5 + R())) }
    for (let i = 0; i < (this.between(k) ? 3 + (k + 1) % 2 : 0); i++) { const a = this.dir(Math.max(0, k - 1), Math.max(1, k)) + .8 + i * TAU / (3 + (k + 1) % 2), p = on(c, r * .46, a, .1); this.model(I, 'crucible', at(...p, qyaw(a), 1.5)); H.blocks.push({ x: p[0], z: p[2], r: .95 }); this.glows.push([p[0], p[1] + 1.4, p[2], 1, [1, .45, .12], .8]) }
    this.things(H, I, R); this.keep(S.mesh('stone' + k, this.scene, this.stone), true); this.keep(T.mesh('trim' + k, this.scene, this.trim), true); this.keep(D.mesh('dark' + k, this.scene, this.dark), false); this.keep(I.mesh('iron' + k, this.scene, this.iron), true)
  }
  // splinters of the window adrift between the stars. Nothing round them
  space (H, R, rocks) {
    const { c, r, k } = H, T = new Stones(.3), D = new Stones(.26), I = new Stones(.3), G = H.glassy = new Stones(.3), gaps = this.gaps(H), free = H.free; this.floor(H); lay(I, ring(r - .04, r + .22, .22), at(c[0], c[1] + .13, c[2])); for (let i = 0; i < 46; i++) { const a = i / 46 * TAU, w = .9 + R() * .9; lay(D, rocks[i % 3], at(...on(c, r - .3 + R() * .5, a, -.62 - R() * .5), qyaw(-a + R()), [w * 1.4, w * 1.5, w * 1.6])) } for (let i = 0; i < 34; i++) { const u = R(), a = R() * TAU, w = 2 + R() * 2.4; lay(D, rocks[i % 3], at(...on(c, (r - 1) * (1 - u * .85), a, -2 - u * 9), qyaw(R() * TAU), [w, w * 1.3, w])) } lay(D, cyl(r - .4, 1.2, 11, 18, false), at(c[0], c[1] - 6, c[2]))
    for (const g of gaps) for (const s of [-1, 1]) { const p = on(c, r - .1, g + s * (WIDE + .25) / r, 0); lay(T, box(.5, 1.9, .5), at(p[0], p[1] + .9, p[2], qyaw(-g))); lay(G, cyl(.3, 0, .8, 4), at(p[0], p[1] + 2.3, p[2])); this.glows.push([p[0], p[1] + 2.2, p[2], .9, [.45, .75, 1], .7]) }
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 - 1.5 + i * .5 + R() * .1; if (!free(a, .3)) continue; const p = on(c, r + 5 + R() * 6, a, -3 + R() * 7); if (i % 3 === 1) { this.model(T, 'arch', at(...p, qmul(qyaw(-a - Math.PI / 2 + R() * .6 - .3), qaxis([0, 0, 1], R() * .5 - .25)), 1.3 + R() * .6)); lay(D, rocks[i % 3], at(p[0], p[1] - .8, p[2], qyaw(R()), [7, 2, 4])) } else { const w = 2 + R() * 3; lay(D, rocks[i % 3], at(...p, qyaw(R() * TAU), w)); for (let j = 0; j < 3; j++) { const t = R() - .5; lay(G, cyl(.3, 0, 2 + R() * 2, 5), at(p[0] + t * w * .6, p[1] + w * .5, p[2] + (R() - .5) * w * .5, qaxis([0, 0, 1], t))) } } } if (k % 2) { const a = this.dir(k, k + 1) + 1.6, p = on(c, r + 5.5, a, -1); lay(D, rocks[0], at(p[0], p[1] - .8, p[2], ID.q, [6, 2.4, 6])); this.model(I, 'scope', at(...p, qyaw(-a), 5)) }
    this.things(H, I, R); this.keep(T.mesh('trim' + k, this.scene, this.trim), true); (this.under ??= [])[k] = this.keep(D.mesh('dark' + k, this.scene, this.dark), false, true); this.keep(I.mesh('iron' + k, this.scene, this.iron), true); this.keep(G.mesh('glass' + k, this.scene, this.glass), true)
  }
  between (k) { return k > 0 && k < this.halls.length - 1 }
  gaps (H) { const L = this.links.flatMap(l => l.a === H.k ? [this.dir(H.k, l.b)] : l.b === H.k ? [this.dir(H.k, l.a)] : []); H.free = (a, m) => L.every(g => Math.abs(turn(a, g)) > m) && !(this.D.tall && this.hides(H, a)); return L }
  // would something high there stand between the eye and another hall?
  hides (H, a) { const x = H.c[0] + Math.cos(a) * (H.r + 6), z = H.c[2] + Math.sin(a) * (H.r + 6); return this.halls.some(O => O !== H && Math.abs(x - O.c[0]) < O.r + 6 && z > O.c[2] - 2 && z - O.c[2] < O.r + 24) }
  lamp (I, p, a, H) {
    const q = qyaw(a), P = v => add(p, qrot(q, v)), put = (X, v, e = q) => lay(I, X, at(...P(v), e)), c = [[0, 2.4], [.05, 2.7], [.22, 2.86], [.42, 2.82], [.52, 2.64]]; put(cyl(.5, .32, .3, 10), [0, .1, 0]); put(cyl(.07, .055, 2.3, 7), [0, 1.3, 0])
    for (let i = 0; i < 4; i++) { const u = c[i], v = c[i + 1], d = Math.hypot(v[0] - u[0], v[1] - u[1]); put(cyl(.05, .045, d + .05, 6), [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2, 0], qmul(q, qaxis([0, 0, 1], Math.atan2(v[1] - u[1], v[0] - u[0]) - Math.PI / 2))) }
    put(cyl(.05, .2, .16, 6), [.52, 1.9, 0]); put(cyl(.2, .05, .16, 6), [.52, 2.46, 0]); put(cyl(.19, .17, .06, 6), [.52, 1.98, 0]); for (let i = 0; i < 6; i++) { const e = i * TAU / 6; put(cyl(.014, .014, .44, 4), [.52 + Math.cos(e) * .165, 2.2, Math.sin(e) * .165]) }
    return { ...this.thing(p, H, 2), f: P([.52, 2.16, 0]) }
  }
  floor (H) {
    const { c, r } = H, F = this.D.floor, uk = F?.k ?? .11, rings = Math.floor(r * 2.4), seg = 112, V = [], N = [], U = [], D = [], I = [], g = (x, z) => this.ground(x, z)
    for (let i = 0; i <= rings; i++) for (let j = 0; j <= seg; j++) { const a = TAU * j / seg, x = c[0] + Math.cos(a) * r * i / rings, z = c[2] + Math.sin(a) * r * i / rings, y = g(x, z), e = .15, n = y > WATER ? [(g(x - e, z) - g(x + e, z)) / (2 * e), 1, (g(x, z - e) - g(x, z + e)) / (2 * e)] : [0, 1, 0]; V.push(x, c[1] + Math.max(y, WATER), z); N.push(...n); U.push(...(F?.whole ? [(x - c[0]) / r * .495 + .5, (z - c[2]) / r * .495 + .5] : [x * uk, z * uk])); D.push(clamp((WATER - y) * 6, -1, 1)) }
    for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; I.push(a, a + 1, b + 1, a, b + 1, b) }
    const m = new Mesh('floor' + H.k, this.scene), d = new VertexData(); d.positions = V; d.normals = N; d.uvs = U; d.indices = I; d.applyToMesh(m); m.setVerticesData('deepW', D, false, 1); m.material = this.floorM; m.receiveShadows = true; m.freezeWorldMatrix(); m.hall = H.k; m.mid = [c[0], c[2]]; m.wide = r; m.runs = this.links.flatMap(l => l.a === H.k ? [this.dir(H.k, l.b)] : l.b === H.k ? [this.dir(H.k, l.a)] : []).concat([NaN, NaN]).slice(0, 2).flatMap(a => a === a ? [Math.cos(a), Math.sin(a)] : [0, 0]); this.all.push(m); m.isPickable = false; H.mesh = m
  }
  stairs (L) {
    const A = this.halls[L.a], C = this.halls[L.b], a = this.dir(L.a, L.b), p = on(A.c, A.r + .4, a, .2), q = on(C.c, C.r + .4, a + Math.PI, .2), n = 16, d = [(q[0] - p[0]) / n, (q[1] - p[1]) / n, (q[2] - p[2]) / n], ln = Math.hypot(d[0], d[2]), b = qyaw(-a), S = new Stones(.26), T = new Stones(.3), I = new Stones(.3), full = ln * n
    for (let i = 0; i < n; i++) lay(S, box(ln + .04, .6, WIDE * 2 + .5), at(p[0] + d[0] * (i + .5), p[1] + d[1] * (i + 1) - .3, p[2] + d[2] * (i + .5), b))
    const tilt = qmul(b, qaxis([0, 0, 1], Math.atan2(q[1] - p[1], full))), mid = [0, 1, 2].map(i => (p[i] + q[i]) / 2), long = Math.hypot(full, q[1] - p[1])
    for (const s of [-1, 1]) { const side = qrot(b, [0, 0, s * (WIDE + .42)]); lay(T, box(long, .18, .34), at(mid[0] + side[0], mid[1] + .95, mid[2] + side[2], tilt)); lay(S, box(long, .9, .5), at(mid[0] + side[0], mid[1] - .15, mid[2] + side[2], tilt)); for (let i = 0; i < 11; i++) { const u = (i + .5) / 11; lay(T, frame(.2, .42, .06, -.08, .08, 3), at(p[0] + (q[0] - p[0]) * u + side[0], p[1] + (q[1] - p[1]) * u + .2, p[2] + (q[2] - p[2]) * u + side[2], b)) } }
    if (this.id !== 'space') for (const u of [.3, .7]) lay(S, box(1.6, 12, 3.6), at(p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u - 6.6, p[2] + (q[2] - p[2]) * u, b))
    this.keep(S.mesh('steps', this.scene, this.stone), false); this.keep(T.mesh('rail', this.scene, this.trim), false)
    for (let i = 0; i < 17; i++) { lay(I, cyl(.05, .05, 2.9, 5), at((i - 8) * .42, 1.45, 0)); lay(I, cyl(.09, 0, .3, 4), at((i - 8) * .42, 3, 0)) } for (const y of [.5, 1.6, 2.6]) lay(I, box(7, .1, .06), at(0, y, 0))
    const g = I.mesh('gate', this.scene, this.iron), e = on(A.c, A.r + .75, a); g.unfreezeWorldMatrix(); g.position.set(...e); g.rotation.y = -a + Math.PI / 2; g.doNotSyncBoundingInfo = false; L.gate = g; L.y = e[1]; this.casters.push(g); this.all.push(g)
  }
  sky () {
    const mk = shader('sky', `uniform sampler2D far; uniform vec3 pEye; uniform vec3 how; uniform vec3 haze; uniform float air; void main() { vec3 d = normalize(wp - pEye); float az = atan(d.x, -d.z) / 3.14159265, el = degrees(asin(clamp(d.y, -1., 1.))); float u = az * 180. / 117. + .5; u = 1. - abs(mod(u, 2.) - 1.); float v = how.x - (el + 13.) / 50.; vec3 c = texture2D(far, vec2(clamp(u, .002, .998), clamp(v, .004, .996))).rgb; float o = max(-v, v - 1.); c *= 1. - .95 * smoothstep(0., .22, o); c = mix(c, haze, .35 * smoothstep(.25, .75, v)); c = pow(c, vec3(how.y)) * how.z; gl_FragColor = vec4(mix(vec3(dot(c, vec3(.3, .59, .11))), c, max(air, .12)), 1.); }`, { blend: 'none', uniforms: ['how', 'haze'], samplers: ['far'] })
    const m = mk(), s = CreateSphere('sky', { diameter: 380, segments: 12, sideOrientation: Mesh.DOUBLESIDE }, this.scene), D = this.D; m.setVector3('how', { x: D.sky[0], y: D.sky[1], z: D.sky[2] }); m.setVector3('haze', { drowned: { x: .16, y: .27, z: .29 }, forge: { x: .3, y: .11, z: .06 }, quiet: { x: .36, y: .37, z: .38 }, space: { x: .03, y: .03, z: .09 } }[this.id] ?? { x: D.haze[0], y: D.haze[1], z: D.haze[2] }); m.setTexture('far', tex(`r-${this.id}/far`, { clampIt: true })); m.disableDepthWrite = true; s.material = m; s.infiniteDistance = true; s.isPickable = false; s.alwaysSelectAsActiveMesh = true; s.renderingGroupId = 0; s.alphaIndex = -1; this.dome = s; this.all.push(s)
  }
  // what stands far off
  far () {
    const R = seeded(3), D = new Stones(.12), id = this.id, rocks = [rock(R), rock(R), rock(R)], clear = (x, z, m) => this.halls.every(H => Math.hypot(x - H.c[0], z - H.c[2]) > H.r + m)
    for (let i = 0; i < 46; i++) { const a = Math.PI * (1.02 + R() * .96), d = 48 + R() * 90, x = 6 + Math.cos(a) * d, z = -60 + Math.sin(a) * d, w = 2 + R() * 3.5, h = 6 + R() * 18, q = qyaw(R() * 3); if (!clear(x, z, 16) || ['kitchen', 'arena', 'window', 'city'].includes(id)) continue; if (id === 'space') lay(D, rocks[i % 3], at(x, -14 + R() * 34, z, qmul(q, qaxis([1, 0, 0], R())), [w * 1.6, w * 1.2, w * 1.4])); else if (id === 'forge' && i % 2) { lay(D, cyl(w * .6, w * .4, h * 1.4, 9), at(x, h * .5, z)); this.glows.push([x, h * 1.2, z, 3, [1, .3, .08], .45]) } else lay(D, box(1, 1, 1), at(x, 0, z, q, [w, h, 2 + R() * 3])) }
    this.keep(D.mesh('towers', this.scene, this.dark), false)
  }
  sea () { // kind: teal water, a river of fire, or still milk
    const mk = shader('sea', `uniform sampler2D wav; uniform vec3 pEye; uniform float pTime; uniform float kind; uniform float air; uniform vec3 deep; uniform vec3 haze; uniform sampler2D pic; void main() { vec2 p = wp.xz; float d = distance(wp, pEye), fade = 1. - smoothstep(70., 150., d); if (kind > 2.5) { float a = texture2D(wav, p * .035).x; vec3 c = deep * (.6 + .8 * a); if (kind > 3.5) { vec4 t = texture2D(pic, p * .05); c = mix(c, t.rgb * (.30 + .3 * a), t.a); } gl_FragColor = vec4(mix(c, haze, 1. - exp(-max(d - 14., 0.) * .022)), fade); return; } if (kind > 1.5) { float a = texture2D(wav, p * .021 + pTime * vec2(.004, .002)).x, b = texture2D(wav, p * .06 - pTime * vec2(.006, .003) + a * .2).x, h = smoothstep(.42, .75, a * .6 + b * .5); vec3 c = mix(vec3(.035, .012, .010), mix(vec3(.75, .10, .01), vec3(1., .52, .12), smoothstep(.4, 1., h)), h); gl_FragColor = vec4(mix(c, vec3(.30, .08, .03), 1. - exp(-d * .012)), fade); return; }
vec2 s = texture2D(wav, p * .03 + pTime * vec2(.006, .004)).xy + texture2D(wav, p * .09 - pTime * vec2(.009, -.006)).xy - 1.; vec3 V = normalize(pEye - wp); float f = pow(1. - max(V.y, 0.), 4.); vec3 c = mix(vec3(.02, .055, .062), vec3(.10, .19, .20), f) + vec3(.18, .30, .31) * smoothstep(.42, .75, s.x + s.y + .1) * f * 1.6; c += vec3(.5, .72, .7) * smoothstep(.35, .9, s.x * 1.4) * exp(-abs(wp.x - pEye.x) * .06) * f * .5; c = mix(c, vec3(.055, .11, .12), 1. - exp(-d * .012)); if (air < .99) c = mix(vec3(dot(c, vec3(.3, .59, .11))) * 1.7 + .05, c, air); gl_FragColor = vec4(c, fade); }`, { blend: 'mix', uniforms: ['kind', 'deep', 'haze'], samplers: ['wav', 'pic'] })
    const m = mk(), D = this.D, v = a => ({ x: a[0], y: a[1], z: a[2] }), tiles = this.id === 'kitchen'; m.setVector3('deep', v(D.deep ?? [0, 0, 0])); m.setVector3('haze', v(D.air.mist.map(q => Math.pow(q, .55)))); m.setTexture('pic', tiles ? tex('r-kitchen/tiles') : noise()); const s = CreatePlane('sea', { size: 420, sideOrientation: Mesh.DOUBLESIDE }, this.scene); m.setFloat('kind', D.deep ? tiles ? 4 : 3 : D.ground); m.setTexture('wav', noise()); m.disableDepthWrite = false; s.rotation.x = Math.PI / 2; s.position.set(0, D.deep ? { kitchen: 0, arena: -1.2, city: -.35 }[this.id] ?? -9 : this.id === 'forge' ? -4.6 : -1.7, -60); s.material = m; s.isPickable = false; s.freezeWorldMatrix(); s.alphaIndex = 0; this.water = s; this.all.push(s)
  }
  height (x, z) { const k = this.hallAt(x, z); if (k >= 0) return this.halls[k].c[1] + Math.max(this.ground(x, z), WATER * .35); return null }
  hallAt (x, z) { return this.halls.findIndex(H => Math.hypot(x - H.c[0], z - H.c[2]) < H.r + .1) }
  wet (x, z) { return !this.D.ground && this.hallAt(x, z) >= 0 && this.ground(x, z) < WATER - .02 }
  ripple (p, k = 1) { if (!this.wet(p.x, p.z)) return; sky.rips.set([p.x, p.z, 0, k], this.rip * 4); this.rip = (this.rip + 1) % (sky.rips.length / 4) }
  wave (p, hue, k = 1) { sky.wave = [p.x, p.z, k, 0]; sky.waveHue = hue; this.ripple(p, Math.min(2, k * 1.2)) }
  // the nearest allowed place to p for something r thick
  fit (p, r, hall = this.lock) {
    let best = null, bd = Infinity
    for (const H of this.halls) { if (hall >= 0 && H.k !== hall) continue; const R = H.r + .1 - r, dx = p.x - H.c[0], dz = p.z - H.c[2], d = Math.hypot(dx, dz), k = d > R ? R / d : 1, x = H.c[0] + dx * k, z = H.c[2] + dz * k, e = Math.hypot(x - p.x, z - p.z); if (e < bd) { bd = e; best = { x, z, y: H.c[1] + Math.max(this.ground(x, z), WATER * .35) } } }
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
    for (const m of this.moving) m(this.t, dt)
    for (const L of this.links) if (L.open && L.up < 1) { L.up = Math.min(1, L.up + dt * .8); L.gate.position.y = L.y - 3.6 * L.up * L.up } else if (!L.open && L.up > 0) { L.up = Math.max(0, L.up - dt * 2); L.gate.position.y = L.y - 3.6 * L.up * L.up }
    for (const H of this.halls) for (const l of H.lamps) { l.k += ((l.on ? 1 : 0) - l.k) * Math.min(1, dt * 6); if (l.lock > 0 && (l.lock -= dt) <= 0 && this.D.thing !== 'lamp') l.on = true }
  }
}
