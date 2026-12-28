// What flies, glows and warns. Everything is made once, before the first fight, and used again: nothing is built while you play.
import { Mesh } from '@babylonjs/core/Meshes/mesh.js'
import { VertexData } from '@babylonjs/core/Meshes/mesh.vertexData.js'
import '@babylonjs/core/Meshes/thinInstanceMesh.js'
import { Texture } from '@babylonjs/core/Materials/Textures/texture.js'
import { shader, tex, noise, sky, LAMPS } from './art.js'
import { SIDE, clamp, TAU, rand, qrot } from './math.js'

// pixelfx by Hugo Duprez, MIT. columns, rows, pictures, pictures a second, how far the middle is from the feet
const PX = { slash: [12, 1, 12, 30, 22, 38.5], spin: [11, 2, 16, 30, 12.5, 31.5], crit: [11, 2, 18, 30, 10, 36.5], spark: [13, 1, 13, 30, 25.5, 20.5], boom: [9, 5, 38, 15, 4, 66], heal: [24, 1, 24, 15, 0, 30.5], parry: [12, 2, 20, 30, -1, 35], slam: [8, 5, 33, 15, 0, 42], bolt: [8, 3, 22, 15, .5, 96] }
const soft = (c, k) => c.map(v => v + (1 - v) * k)
const flat = (n = 1) => { const d = new VertexData(); d.positions = [-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1]; d.uvs = [0, 0, 1, 0, 1, 1, 0, 1]; d.indices = [0, 1, 2, 0, 2, 3]; return d }
const upright = () => { const d = new VertexData(); d.positions = [-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]; d.uvs = [0, 0, 1, 0, 1, 1, 0, 1]; d.indices = [0, 1, 2, 0, 2, 3]; return d }
const strip = (n, rows = 1) => { const d = new VertexData(), P = [], U = [], I = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= rows; j++) { P.push(i / n, j / rows, 0); U.push(i / n, j / rows) } for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) { const a = i * (rows + 1) + j, b = a + rows + 1; I.push(a, b, b + 1, a, b + 1, a + 1) } d.positions = P; d.uvs = U; d.indices = I; return d }

// many small pictures in one draw: sixteen numbers each, laid in the place of a matrix. where and size, colour, flight and stretch, frame and turn
const manyV = `precision highp float; attribute vec3 position; attribute vec2 uv; attribute vec4 world0; attribute vec4 world1; attribute vec4 world2; attribute vec4 world3; uniform mat4 view; uniform mat4 projection; uniform vec3 pEye; varying vec2 vUV; varying vec3 wp; varying vec4 col; varying vec4 more;
void main() { vUV = uv; col = world1; more = world3; vec3 c = (view * vec4(world0.xyz, 1.)).xyz; vec2 p = position.xy * world0.w; float a = world3.y; vec3 d = (view * vec4(world2.xyz, 0.)).xyz; float l = length(d.xy); vec2 x = vec2(cos(a), sin(a)); if (l > .01 && world2.w > 0.) { x = d.xy / l; p.x *= 1. + l * world2.w; } p.y *= world3.z > 0. ? world3.z : 1.; vec2 q = x * p.x + vec2(-x.y, x.x) * p.y; vec3 v = c + vec3(q, 0.); v += normalize(-v) * world3.w; gl_Position = projection * vec4(v, 1.); wp = world0.xyz; }`

export class Fx {
  constructor (scene, realm, max) {
    this.scene = scene; this.realm = realm; this.max = max; this.t = 0; this.later = []; this.texts = null
    const U = { uniforms: ['kind', 'p', 'col', 'wide'] }
    // rings and zones on the floor. kind 0: a circle where a blow will land, 1: a strip, 2: our own shock ring, 3: a ring that hurts, 4: a fan, 5: a gold ring that closes
    const warn = shader('warn', `uniform float kind; uniform float p; uniform vec4 col; uniform float wide; uniform float pTime; float h1(float x) { return fract(sin(x * 91.7) * 43758.5); }
void main() { vec2 u = vUV * 2. - 1.; float a = 0., hot = 0., r = length(u), late = smoothstep(.72, 1., p), w = max(fwidth(r), .001);
if (kind < .5) { if (r > 1.) discard; float an = atan(u.y, u.x), teeth = step(.5, fract(an * 3.8197 + pTime * .25)); hot = smoothstep(.008 + w, .008, abs(r - .985)) * .8 + smoothstep(.012 + w * 1.5, .0, abs(r - p)) * .7; a = .06 + .24 * smoothstep(p, p - .5, r) * step(r, p) + .1 * smoothstep(.6, 1., r) + smoothstep(.035, .03, abs(r - .915)) * teeth * .45 + late * .2; }
else if (kind < 1.5) { float e = abs(u.y), f = fwidth(u.y); hot = smoothstep(.05 + f, .05, 1. - e) + smoothstep(.012 + w, 0., abs(vUV.x - p)) * .6; a = .06 + .22 * step(vUV.x, p) + .1 * smoothstep(.5, 1., e) + late * .2; a *= smoothstep(0., .03, vUV.x); }
else if (kind < 2.5) { if (r > 1.) discard; float an = atan(u.y, u.x) * 9.549, i = floor(an), n = mix(h1(i), h1(mod(i + 31., 60.) - 30.), smoothstep(0., 1., fract(an))); hot = smoothstep(.016 + w, .0, abs(r - .965)) * .8; a = smoothstep(.62 + .25 * n, .965, r) * step(r, .965) * .3; hot *= 1. - p; a *= 1. - p; }
else if (kind > 3.5 && kind < 4.5) { float an = abs(atan(u.y, u.x)), e = (wide - an) * r; if (r > 1. || e < 0.) discard; float s = min(1. - r, min(e, max(r - .06, 0.))); hot = smoothstep(.02 + w, .01, s) * .9 + smoothstep(.012 + w * 1.5, 0., abs(r - p)) * .7; a = .08 + .26 * smoothstep(p, p - .5, r) * step(r, p) + .1 * smoothstep(.6, 1., r) + late * .2; }
else if (kind > 4.5) { if (r > 1.) discard; float q = mix(.55, .97, p); hot = smoothstep(.02 + w, .0, abs(r - q)) + smoothstep(.012 + w, .0, abs(r - .55)) * .5; a = .22 * smoothstep(q, .5, r) * step(r, q); }
else { if (r > 1.) discard; hot = smoothstep(.035 + w, .02, abs(r - .95)); a = smoothstep(.75, .95, r) * step(r, .95) * .45; }
a += hot; gl_FragColor = vec4(mix(col.rgb, vec3(1.), .2 * min(hot, 1.)) * (.92 + hot * .4), clamp(a, 0., 1.) * col.a); }`, { ...U, blend: 'mix' })
    this.warns = this.pool(38, () => this.mesh(flat(), warn(), { pull: .035, order: 2 }))
    // a blow: a crescent that runs round
    const slashV = `precision highp float; attribute vec3 position; attribute vec2 uv; uniform mat4 world; uniform mat4 viewProjection; uniform float reach; uniform float wide; uniform float inn; varying vec2 vUV; varying vec3 wp; void main() { vUV = uv; float a = (position.x - .5) * wide, r = reach * mix(inn, 1., position.y); vec4 w = world * vec4(sin(a) * r, .12 * sin(position.x * 3.14159), cos(a) * r, 1.); wp = w.xyz; gl_Position = viewProjection * w; }`
    const slash = shader('slash', `uniform float p; uniform vec4 col; float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); vec4 h = fract(sin(vec4(dot(i, vec2(12.9, 78.2)), dot(i + vec2(1., 0.), vec2(12.9, 78.2)), dot(i + vec2(0., 1.), vec2(12.9, 78.2)), dot(i + 1., vec2(12.9, 78.2)))) * 43758.5); return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y); }
void main() { float head = p * 1.9 + .06, x = vUV.x, y = vUV.y, back = head - x - abs(y - .93) * .3, on = smoothstep(0., .07, back) * exp(-back * 2.6), thin = smoothstep(0., .25, x) * smoothstep(1.02, .9, x), in_ = 1. - .92 * pow(max(sin(clamp(x, 0., 1.) * 3.14159), 0.), .7);
float body = smoothstep(in_, in_ + .45, y) * pow(clamp(y, 0., 1.), 2.) * smoothstep(1., .96, y) + smoothstep(.05, 0., abs(y - .93)) * 1.7, streak = .55 + .75 * n2(vec2(x * 5. - p * 6., y * 22.)), a = body * streak * on * thin * (1. - smoothstep(.55, 1., p)); gl_FragColor = vec4(mix(col.rgb, vec3(1.), smoothstep(.75, 1., y) * .45 * on) * a * 1.7, a); }`, { vert: slashV, uniforms: ['p', 'col', 'reach', 'wide', 'inn'] })
    this.slashes = this.pool(16, () => this.mesh(strip(28), slash(), { order: 5 }))
    // sparks and shards
    const spark = shader('spark', `varying vec4 col; varying vec4 more; void main() { vec2 u = vUV * 2. - 1.; float r = more.x > .5 ? max(abs(u.x) + abs(u.y) * .8, 0.) : length(u), a = more.x > .5 ? smoothstep(1., .8, r) : smoothstep(1., 0., r); a *= a; gl_FragColor = vec4(mix(col.rgb, vec3(1.), more.x > .5 ? 0. : smoothstep(.55, 1., a) * .6) * a * col.a, a * col.a); }`, { vert: manyV })
    this.sparks = this.crowd('sparks', spark(), max.sparks + 40, 6); this.bits = []
    const puff = shader('puff', `uniform sampler2D wav; varying vec4 col; varying vec4 more; void main() { vec2 u = vUV * 2. - 1.; float r = length(u), n = texture2D(wav, vUV * .35 + more.x).x; float a = smoothstep(1., .25, r + (n - .5) * .9) * col.a; gl_FragColor = vec4(col.rgb * (.7 + n * .6), a); }`, { vert: manyV, blend: 'mix', samplers: ['wav'] })
    const pm = puff(); pm.setTexture('wav', noise()); this.puffs = this.crowd('puffs', pm, 40, 4); this.clouds = []
    // fire: a sheet of 6 x 6 pictures. red is heat, green how thick it is, blue the light on its smoke
    const fire = shader('fire', `uniform sampler2D sheet; varying vec4 col; varying vec4 more; vec3 cell(vec2 uv, float i) { i = mod(floor(i), 36.); return texture2D(sheet, (clamp(vec2(uv.x, 1. - uv.y), .01, .99) + vec2(mod(i, 6.), floor(i / 6.))) / 6.).rgb; }
void main() { vec3 a = mix(cell(vUV, more.x), cell(vUV, more.x + 1.), fract(more.x)); float heat = clamp(a.r * 1.5, 0., 1.); vec3 c = pow(max(col.rgb, vec3(.004)), vec3(mix(1.7, .36, smoothstep(.15, .95, heat)))) * mix(.5, 1.7, heat * heat) * smoothstep(.02, .3, heat); float cover = clamp(a.g * mix(.35, 1., smoothstep(.05, .4, heat)), 0., .94) * col.a; gl_FragColor = vec4(c * col.a + vec3(.05, .055, .06) * a.b * col.a * .5, cover); }`, { vert: manyV, blend: 'premul', samplers: ['sheet'] })
    const fm = fire(); fm.setTexture('sheet', tex('flame', { mips: true })); this.flames = this.crowd('flames', fm, 72, 3); const bm = fire(); bm.setTexture('sheet', tex('burst', { mips: true })); this.bursts = this.crowd('bursts', bm, 20, 5); this.booms = []
    // a soft light, or with more.x a straight ray
    const halo = shader('halo', `varying vec4 col; varying vec4 more; void main() { vec2 u = abs(vUV * 2. - 1.); float r = length(u), a = (more.x > .5 ? pow(1. - u.y, 1.4) * smoothstep(1., .82, u.x) : pow(max(0., 1. - r), 2.2)) * col.a; gl_FragColor = vec4(col.rgb * a, a); }`, { vert: manyV }); this.halos = this.crowd('halos', halo(), 150, 3); this.glows = []; this.rays = []; this.blazes = []
    // the ribbon a swung weapon leaves
    const trail = shader('trail', `uniform vec4 col; float h1(float p) { return fract(sin(p * 91.7) * 43758.5); } void main() { float a = pow(clamp(1. - vUV.x, 0., 1.), 1.5) * smoothstep(0., .22, vUV.x), y = clamp(vUV.y, 0., 1.), line = mix(h1(floor(y * 13.)), h1(floor(y * 13.) + 1.), fract(y * 13.)), body = pow(y, 1.6) * (.35 + .75 * line) + smoothstep(.12, 0., abs(y - .94)) * 1.3; a *= body; gl_FragColor = vec4(mix(col.rgb, vec3(1.), smoothstep(.8, 1., y) * a * .35) * a, a); }`, { uniforms: ['col'] })
    this.trailMat = trail
    // shots: a small white heart, a body in its own colour, a dark edge so it stands out on any floor
    const orb = shader('orb', `varying vec4 col; varying vec4 more; void main() { float r = length(vUV * 2. - 1.); if (r > 1.) discard; float f = 1. - r; vec3 c = mix(col.rgb * .1, col.rgb * (.6 + .7 * f), smoothstep(.10, .24, f)); gl_FragColor = vec4(mix(c, vec3(1.), smoothstep(.45, .7, f)), 1.); }`, { vert: manyV, blend: 'mix' }); this.orbs = this.crowd('orbs', orb(), 90, 6)
    // a wall of water that crosses the hall
    const tide = shader('tide', `uniform sampler2D wav; uniform float p; uniform float pTime; uniform vec4 col; void main() { float n = texture2D(wav, vec2(wp.x * .09, vUV.y * .4 - pTime * .5) + wp.zz * .03).x, y = vUV.y + (n - .5) * .5; float a = smoothstep(1., .55, y) * (.35 + .65 * smoothstep(.35, .7, n + (1. - vUV.y) * .3)); float foam = smoothstep(.16, .0, abs(y - .72)); gl_FragColor = vec4(mix(col.rgb * (.35 + n * .7), vec3(.8, 1., .97), foam * .8), a * p); }`, { blend: 'mix', uniforms: ['p', 'col'], samplers: ['wav'] })
    this.tides = this.pool(4, () => { const m = tide(); m.setTexture('wav', noise()); return this.mesh(upright(), m, { order: 4 }) })
    // moonlight that falls in
    const ray = shader('ray', `uniform vec3 tint; uniform sampler2D wav; uniform float pTime; void main() { float n = texture2D(wav, vec2(wp.x * .06 + pTime * .012, wp.y * .05 - pTime * .008)).x, s = smoothstep(0., .35, vUV.x) * smoothstep(1., .65, vUV.x); float a = s * smoothstep(0., .5, vUV.y) * smoothstep(1., .8, vUV.y) * (.35 + n * .9) * .085; gl_FragColor = vec4(tint * a, a); }`, { uniforms: ['tint'], samplers: ['wav'] })
    this.ray = () => { const m = ray(); m.setTexture('wav', noise()); return this.mesh(upright(), m, { order: 7 }) }
    this.lights = []
  }
  mesh (d, mat, { pull = 0, order = 3 } = {}) { const m = new Mesh('fx', this.scene); d.applyToMesh(m, true); mat.setFloat('pull', pull); m.material = mat; m.isPickable = false; m.alphaIndex = order; m.alwaysSelectAsActiveMesh = true; m.doNotSyncBoundingInfo = true; return m }
  pool (n, make) { const L = []; for (let i = 0; i < n; i++) { const m = make(); m.setEnabled(false); L.push({ m, free: true }) } return L }
  take (L) { const o = L.find(x => x.free) ?? L[0]; o.free = false; o.m.setEnabled(true); return o }
  give (o) { if (!o) return; o.free = true; o.m.setEnabled(false) }
  crowd (name, mat, n, order) { const m = this.mesh(upright(), mat, { order }), data = new Float32Array(n * 16); m.thinInstanceSetBuffer('matrix', data, 16, false); m.thinInstanceCount = 0; m.setEnabled(false); return { m, data, n, i: 0 } }
  start () { for (const c of [this.sparks, this.puffs, this.flames, this.bursts, this.halos, this.orbs]) c.i = 0 }
  one (c, x, y, z, s, col, a, o = {}) { if (c.i >= c.n) return; if (SIDE.on) { z += 1 - y; y = .95; if (o.vy) o = { ...o, vz: (o.vz ?? 0) - o.vy, vy: 0 } } const d = c.data, j = c.i++ * 16; d[j] = x; d[j + 1] = y; d[j + 2] = z; d[j + 3] = s; d[j + 4] = col[0]; d[j + 5] = col[1]; d[j + 6] = col[2]; d[j + 7] = a; d[j + 8] = o.vx ?? 0; d[j + 9] = o.vy ?? 0; d[j + 10] = o.vz ?? 0; d[j + 11] = o.long ?? 0; d[j + 12] = o.f ?? 0; d[j + 13] = o.turn ?? 0; d[j + 14] = o.tall ?? 0; d[j + 15] = o.near ?? 0 }
  end () { for (const c of [this.sparks, this.puffs, this.flames, this.bursts, this.halos, this.orbs]) { c.m.setEnabled(c.i > 0); c.m.thinInstanceCount = c.i; if (c.i) c.m.thinInstanceBufferUpdated('matrix') } }

  // a warning on the floor. shape: circle, strip, fan, gold
  warn (shape, p, o) { return this.shape(this.take(this.warns), shape, p, o) }
  shape (o, shape, p, { r = 1, dir = 0, wide = .5, col = [1, .20, .13] } = {}) {
    const M = o.m.material, kind = { circle: 0, strip: 1, ring: 2, sound: 3, fan: 4, gold: 5 }[shape]; o.y = SIDE.on ? .9 : (p.y ?? 0) + .1; M.setFloat('kind', kind); M.setFloat('p', 0); M.setFloat('wide', wide); M.setVector4("col", { x: col[0], y: col[1], z: col[2], w: 1 })
    o.m.rotation.set(0, dir - Math.PI / 2, 0); if (shape === 'strip') { o.m.scaling.set(r / 2, 1, wide); o.m.position.set(p.x + Math.sin(dir) * r / 2, o.y, p.z + Math.cos(dir) * r / 2) } else { o.m.scaling.set(r, 1, r); o.m.position.set(p.x, o.y, p.z) }
    o.set = v => M.setFloat('p', clamp(v, 0, 1)); o.done = () => { if (!o.free) this.give(o); o.done = () => {} }; return o
  }
  // drawn dot by dot, only in The Flat Page. p: between the feet. k: how big
  get dots () { return this.G?.realm?.id === 'page' }
  // before the first blow: the pictures and the places for them
  async dotted () {
    if (!this.dots) { for (const o of this.pixels ?? []) { o.m.material.dispose(); o.m.dispose() } this.pixels = null; return [] } // their pictures are gone, and the next realm would wait for them for ever
    const L = Object.keys(PX).map(n => tex('r-page/px-' + n, { mips: false })); await Promise.all(L.map(t => t.isReady() || new Promise(ok => t.onLoadObservable.addOnce(ok))))
    if (!this.pixels) { const px = shader('px', `uniform sampler2D pic; uniform vec2 grid; uniform float f; uniform float flip; uniform vec4 col; void main() { vec4 c = texture2D(pic, (vec2(abs(flip - vUV.x), vUV.y) + vec2(mod(f, grid.x), floor(f / grid.x))) / grid); if (c.a < .01) discard; gl_FragColor = vec4(c.rgb * col.rgb, c.a); }`, { blend: 'mix', uniforms: ['grid', 'f', 'flip', 'col'], samplers: ['pic'] }); this.pixels = this.pool(24, () => this.mesh(flat(), px(), { order: 6 })) }
    for (const o of this.pixels) o.m.material.setTexture('pic', L[0]); return this.pixels
  }
  px (n, p, k = 1, flip = false, col = [1, 1, 1]) {
    const [cols, rows, count, per, ox, oy] = PX[n], pic = tex('r-page/px-' + n, { mips: false }); if (!this.pixels || !pic.isReady()) return true
    const o = this.take(this.pixels), M = o.m.material, z = pic.getSize(), s = .042 * k; pic.updateSamplingMode(Texture.NEAREST_SAMPLINGMODE); M.setTexture('pic', pic); M.setVector2('grid', { x: cols, y: rows }); M.setFloat('flip', flip ? 1 : 0); M.setVector4('col', { x: col[0], y: col[1], z: col[2], w: 1 })
    o.m.scaling.set(z.width / cols * s / 2, 1, z.height / rows * s / 2); o.m.position.set(p.x + ox * s * (flip ? -1 : 1), 1.05, p.z + 1 - oy * s); const id = o.id = (o.id ?? 0) + 1; this.run(count / per, v => { if (o.id === id) M.setFloat('f', Math.min(count - 1, Math.floor(v * count))) }, () => { if (o.id === id) this.give(o) }); return true
  }
  slash (p, dir, { r = 2, wide = 2.4, col = [1, .62, .26], t = .26, flip = false, y = 1, tilt = 0, inn = .25 } = {}) {
    if (this.dots) return this.px(wide > 5 ? 'spin' : 'slash', p, r * (wide > 5 ? .5 : .62), Math.sin(dir) < 0, soft(col, .55))
    const o = this.take(this.slashes), M = o.m.material; M.setFloat('reach', r); M.setFloat('wide', wide * (flip ? -1 : 1)); M.setFloat('inn', inn); M.setVector4('col', { x: col[0], y: col[1], z: col[2], w: 1 }); o.m.position.set(p.x, SIDE.on ? .95 : (p.y ?? 0) + y, p.z); o.m.rotation.set(0, dir, SIDE.on ? 0 : tilt); M.setFloat('p', 0); this.run(t, v => M.setFloat('p', v), () => this.give(o))
  }
  ring (p, r, col = [1, .7, .35], t = .45) { const o = this.warn('ring', p, { r: .1, col }); this.run(t, v => { const s = r * (1 - (1 - v) ** 3); o.m.scaling.set(s, 1, s); o.set(v * v) }, () => o.done()) }
  sparksAt (x, y, z, n, col, speed = 6, size = .09, { up = .5, dir = null, shard = false, life = .5, grav = 14 } = {}) {
    for (let i = 0; i < n && this.bits.length < this.max.sparks; i++) { const a = dir == null ? rand(0, TAU) : dir + rand(-.8, .8), s = speed * rand(.35, 1); this.bits.push({ x, y, z, vx: Math.sin(a) * s, vz: Math.cos(a) * s, vy: speed * rand(.1, 1) * up, s: size * rand(.6, 1.3), c: col, t: 0, m: life * rand(.6, 1.3), k: shard ? 1 : 0, turn: rand(0, 6), g: grav }) }
  }
  puff (x, y, z, n, col, r = .6, speed = 1.5, a = .5) { for (let i = 0; i < n && this.clouds.length < 40; i++) { const q = rand(0, TAU), s = speed * rand(.3, 1); this.clouds.push({ x, y, z, vx: Math.sin(q) * s, vy: rand(.1, .6), vz: Math.cos(q) * s, s: r * rand(.6, 1.2), c: col, a, t: 0, m: rand(.5, 1), k: rand(0, 9) }) } }
  boom (x, y, z, r, col = [1, .45, .14], t = .7) { if (this.dots) { this.px('boom', { x, z: z + .6 }, Math.max(.4, r * .4), false, soft(col, .6)); this.flash(x, y, z, col, r * 3.4, 3.2, .35); return }; this.booms.push({ x, y, z, r, c: col, t: 0, m: t }); this.flash(x, y, z, col, r * 3.4, 3.2, .35); this.sparksAt(x, y, z, 14, [1, .7, .3], 8, .1) }
  flash (x, y, z, col, r = 7, k = 3, t = .3) { this.lights.push({ x, y, z, c: col, r, k, t: 0, m: t }) }
  glint (x, y, z, s = 1.2, col = [1, .95, .85], t = .22) { if (this.dots) { this.px(s > 1.7 ? 'crit' : 'spark', { x, z: z + 1 - y + .9 - 1 }, .8, this.G.hero.face < 0, soft(col, .5)); return }; this.glows.push({ x, y, z, s, c: col, t: 0, m: t }) }
  beam (a, b, wide, col, t = .15) { if (this.rays.length < 60) this.rays.push({ a: { ...a }, b: { ...b }, w: wide, c: col, t: 0, m: t }) } // a straight ray of light from a to b
  blaze (x, y, z, s, col, t = .3) { if (this.blazes.length < 30) this.blazes.push({ x, y, z, s, c: col, t: 0, m: t, k: rand(0, 36) }) }
  run (t, f, end) { f(0, 0); this.later.push({ t: 0, m: t, f, end, src: this.src, me: this.G?.me }) }
  wait (t, f) { this.later.push({ t: 0, m: t, end: f, src: this.src, me: this.G?.me }) }
  tick (dt) {
    this.t += dt; const L = this.later; for (let i = 0; i < L.length; i++) { const o = L[i]; o.t += dt; this.src = o.src; this.G.as(o.me, () => { if (o.f) o.f(Math.min(1, o.t / o.m), dt); if (o.t >= o.m) { L.splice(i--, 1); o.end?.() } }) } this.src = null // src: which of your blows it came from: strike, special or spell
    const old = q => q.t < q.m; for (const b of this.bits) { b.t += dt; b.vy -= b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt } this.bits = this.bits.filter(old)
    for (const c of this.clouds) { c.t += dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt } this.clouds = this.clouds.filter(old); for (const b of this.booms) b.t += dt; this.booms = this.booms.filter(old); for (const b of this.glows) b.t += dt; this.glows = this.glows.filter(old); for (const b of this.lights) b.t += dt; this.lights = this.lights.filter(old); for (const b of this.rays) b.t += dt; this.rays = this.rays.filter(old); for (const b of this.blazes) b.t += dt; this.blazes = this.blazes.filter(old)
  }
  draw () { // after everything has moved
    for (const b of this.bits) { const k = 1 - b.t / b.m; this.one(this.sparks, b.x, b.y, b.z, b.s * (b.k ? 1 : .5 + .5 * k), b.c, Math.min(1, k * 2), b.k ? { f: 1, turn: b.turn + b.t * 9, tall: .55 } : { vx: b.vx, vy: b.vy, vz: b.vz, long: .22 }) }
    for (const c of this.clouds) { const k = c.t / c.m; this.one(this.puffs, c.x, c.y, c.z, c.s * (.6 + k), c.c, c.a * (1 - k), { f: c.k, turn: c.k }) }
    for (const b of this.booms) { const k = b.t / b.m, h = Math.max(.1, 1 - k * 1.5); this.one(this.bursts, b.x, b.y, b.z, b.r * 1.25, [b.c[0] * h, b.c[1] * h, b.c[2] * h], Math.min(1, 1.5 - k * 1.5), { f: Math.min(34.9, k * 36), near: .4 }) }
    for (const b of this.rays) { const k = 1 - b.t / b.m, v = [b.b.x - b.a.x, b.b.y - b.a.y, b.b.z - b.a.z], s = b.w * (.4 + .6 * k); this.one(this.halos, (b.a.x + b.b.x) / 2, (b.a.y + b.b.y) / 2, (b.a.z + b.b.z) / 2, s, b.c, k, { vx: v[0], vy: v[1], vz: v[2], long: .5 / s, f: 1, near: .3 }) }
    for (const b of this.blazes) { const k = b.t / b.m; this.one(this.flames, b.x, b.y, b.z, b.s * (.7 + .5 * k), b.c, 1 - k * k, { f: (b.k + this.t * 40) % 36, near: .3 }) }
    for (const g of this.glows) { const k = g.t / g.m, s = Math.sin(k * Math.PI); this.one(this.halos, g.x, g.y, g.z, g.s * s, g.c, 1, { near: .8 }); this.one(this.halos, g.x, g.y, g.z, g.s * 1.9 * s, [1, 1, 1], 1, { tall: .05, near: .8 }); this.one(this.halos, g.x, g.y, g.z, g.s * 1.9 * s, [1, 1, 1], 1, { tall: .05, turn: Math.PI / 2, near: .8 }) }
  }
}

// the last places of a weapon's handle and point, drawn as one ribbon
export class Trail {
  constructor (fx, col, from, to) {
    const n = this.n = 42, d = strip(n); this.mat = fx.trailMat(); this.mat.setVector4('col', { x: col[0], y: col[1], z: col[2], w: 1 }); this.m = new Mesh('trail', fx.scene); d.applyToMesh(this.m, true); this.m.material = this.mat; this.m.alphaIndex = 5; this.m.isPickable = false; this.m.alwaysSelectAsActiveMesh = true; this.m.doNotSyncBoundingInfo = true
    this.P = new Float32Array((n + 1) * 6); this.U = new Float32Array((n + 1) * 4); this.L = []; this.from = from; this.to = to; this.on = 0; this.m.setEnabled(false)
  }
  dispose () { this.m.dispose() }
  tick (dt, node, o) { // o: the shoulder; between two pictures the ribbon goes round it, not straight
    if (SIDE.on) o = { x: o.x, y: 0, z: o.z - .2 }; this.on -= dt; for (const q of this.L) q.t += dt; this.L = this.L.filter(q => q.t < .2)
    if (this.on > 0) { const w = node.computeWorldMatrix(true).m, at = l => [w[0] * l + w[12] - o.x, w[1] * l + w[13] - o.y, w[2] * l + w[14] - o.z]; this.L.unshift({ a: at(this.from), b: at(this.to), t: 0, o }) }
    const n = this.L.length; if (n < 2) { if (this.m.isEnabled()) this.m.setEnabled(false); return }
    this.m.setEnabled(true); for (let i = 0; i <= this.n; i++) {
      const x = i / this.n * (n - 1), j = Math.min(n - 2, x | 0), u = x - j, A = this.L[j], C = this.L[j + 1], mix = (p, q) => { const lp = Math.hypot(...p), lq = Math.hypot(...q), v = [0, 1, 2].map(k => p[k] * (1 - u) + q[k] * u), l = Math.hypot(...v) || 1, s = (lp * (1 - u) + lq * u) / l; return v.map(k => k * s) }, a = mix(A.a, C.a), b = mix(A.b, C.b), ox = A.o.x * (1 - u) + C.o.x * u, oy = A.o.y * (1 - u) + C.o.y * u, oz = A.o.z * (1 - u) + C.o.z * u, age = (A.t * (1 - u) + C.t * u) / .2
      this.P.set([a[0] + ox, a[1] + oy, a[2] + oz, b[0] + ox, b[1] + oy, b[2] + oz], i * 6); this.U.set([age, 0, age, 1], i * 4)
    }
    this.m.updateVerticesData('position', this.P); this.m.updateVerticesData('uv', this.U)
  }
}
