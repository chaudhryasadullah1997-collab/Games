// How everything looks: one painter's light for all, worked out in the material itself. No lamp objects, so a new light never costs a hitch.
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial.js'
import { MaterialPluginBase } from '@babylonjs/core/Materials/materialPluginBase.js'
import { ShaderMaterial } from '@babylonjs/core/Materials/shaderMaterial.js'
import { Texture } from '@babylonjs/core/Materials/Textures/texture.js'
import { RawTexture } from '@babylonjs/core/Materials/Textures/rawTexture.js'
import { Color3 } from '@babylonjs/core/Maths/math.color.js'
import { Effect } from '@babylonjs/core/Materials/effect.js'
import { file } from './files.js'

export const LAMPS = 9 // the lamps that count for one picture: the hero's own, a flash, and the seven nearest
export const RIPS = 12
// what every material reads. Changed once a frame, in main.js
export const sky = { lamps: new Float32Array(LAMPS * 4), hues: new Float32Array(LAMPS * 4), rips: new Float32Array(RIPS * 4), time: 0, eye: [0, 10, 10], hero: [0, 0, 0], mid: [0, 0], wave: [0, 0, 0, 9], waveHue: [1, .6, .3], lit: 0, dark: 0, mirror: null, mirrorOn: 0, moon: [.42, .95, -.62] }

export const LIGHT = `
vec3 deep3(vec3 c) { return pow(max(c, 0.), vec3(2.2)); }
vec3 film(vec3 c) { c *= 1.12; c = (c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14); return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }
vec3 mistOf(vec3 p, vec3 eye) { return vec3(.030, .078, .086); }
float mistAt(vec3 p, vec3 eye) { float d = distance(p, eye), h = exp(-max(p.y + 1.2 - floorY, 0.) * .32); return 1. - exp(-max(d - 9., 0.) * (.006 + .016 * h)); }
`
class Paint extends MaterialPluginBase {
  constructor (m, kind, o = {}) { super(m, 'Paint', 200, { PAINT_CHAR: false, PAINT_STONE: false, PAINT_FLOOR: false, PAINT_GHOST: false, PAINT_BENDS: false }); this.kind = kind; this.o = o; this.registerForExtraEvents = true; this._enable(true) }
  getClassName () { return 'Paint' }
  isCompatible () { return true }
  prepareDefines (d) { d.PAINT_CHAR = this.kind === 'char' || this.kind === 'ghost'; d.PAINT_GHOST = this.kind === 'ghost'; d.PAINT_STONE = this.kind === 'stone'; d.PAINT_FLOOR = this.kind === 'floor'; d.PAINT_BENDS = !!this.o.bends }
  getSamplers (s) { s.push('wav'); if (this.kind === 'floor') s.push('upTex', 'mirTex') }
  getUniforms () { return { externalUniforms: ['lamps', 'hues', 'pTime', 'pEye', 'pHero', 'floorY', 'moonDir', 'flash', 'gone', 'look', 'tintC', 'gait', 'rips', 'wave', 'waveHue', 'midF', 'litF', 'darkF', 'mirOn', 'screenF'] } }
  isReadyForSubMesh () { return !!this.o.wav?.isReady() && (this.kind !== 'floor' || this.o.up.isReady()) }
  hardBindForSubMesh (_u, scene, engine, sub) {
    const e = sub.effect, m = sub.getRenderingMesh(), p = m.look; if (!e) return
    e.setArray4('lamps', sky.lamps); e.setArray4('hues', sky.hues); e.setFloat('pTime', sky.time); e.setFloat3('pEye', ...sky.eye); e.setFloat3('pHero', ...sky.hero); e.setFloat3('moonDir', ...sky.moon); e.setFloat('floorY', sky.hero[1]); e.setFloat('darkF', sky.dark); e.setTexture('wav', this.o.wav)
    e.setFloat3('tintC', ...(p?.tint ?? this.o.tint ?? [1, 1, 1]))
    if (this.kind === 'char' || this.kind === 'ghost') { const f = p?.flash; e.setFloat4('flash', f?.[0] ?? 0, f?.[1] ?? 0, f?.[2] ?? 0, f?.[3] ?? 0); e.setFloat('gone', p?.gone ?? 0); e.setFloat4('look', this.o.hero ? 1 : 0, p?.glow ?? this.o.glow ?? 0, this.o.grim ?? 0, 0); const g = p?.gait; e.setFloat4('gait', g?.[0] ?? 0, g?.[1] ?? 0, g?.[2] ?? 0, g?.[3] ?? 0) }
    if (this.kind === 'floor') { e.setTexture('upTex', this.o.up); const on = sky.mirrorOn && m.hall === sky.hall && sky.mirror && !sky.inMirror; e.setTexture('mirTex', on ? sky.mirror : this.o.wav); e.setFloat('mirOn', on ? 1 : 0); e.setFloat2('screenF', engine.getRenderWidth(), engine.getRenderHeight()); e.setArray4('rips', sky.rips); e.setFloat4('wave', ...sky.wave); e.setFloat3('waveHue', ...sky.waveHue); e.setFloat2('midF', m.mid?.[0] ?? 0, m.mid?.[1] ?? 0); e.setFloat('litF', sky.lit) }
  }
  getCustomCode (type) {
    if (type === 'vertex') return { CUSTOM_VERTEX_DEFINITIONS: 'uniform vec4 gait; varying vec3 vLocal;', CUSTOM_VERTEX_UPDATE_POSITION: `vLocal = positionUpdated;
#ifdef PAINT_BENDS
{ vec3 p = positionUpdated; float h = p.y + .5, tm = pTime * 8.;
if (gait.w > .5) { float l = 1. - smoothstep(.2, .7, h); p.x += sin(tm * .28 + p.y * 9.) * l * .1; p.z += cos(tm * .23 + p.y * 8.) * l * .1; p.xz *= 1. + .12 * sin(tm * .4) * smoothstep(.55, .8, h); }
else { h = (p.y + .288) / .575; float s = smoothstep(-.06, .06, p.x) * 2. - 1., l = 1. - smoothstep(0., .55, h), f = gait.x + s * 1.2 + (p.z > 0. ? 0. : 3.1), fr = smoothstep(0., .4, p.z); p.z += sin(f) * l * .15 * gait.y; p.y += max(0., cos(f)) * l * .1 * gait.y; p.y += fr * (max(-gait.z, 0.) * .16 - max(gait.z, 0.) * .1); p.z += fr * gait.z * .2; p.y += sin(gait.x * .5 + p.z * 2.5) * .05 * gait.y * smoothstep(.2, .5, h); }
positionUpdated = p; }
#endif
`, CUSTOM_VERTEX_MAIN_BEGIN: '' }
    return {
      CUSTOM_FRAGMENT_DEFINITIONS: `
uniform vec4 lamps[${LAMPS}]; uniform vec4 hues[${LAMPS}]; uniform float pTime; uniform vec3 pEye; uniform vec3 pHero; uniform float floorY; uniform float darkF; uniform vec3 moonDir; uniform vec4 flash; uniform float gone; uniform vec4 look; uniform vec3 tintC; uniform sampler2D wav; varying vec3 vLocal;
${LIGHT}
#ifdef PAINT_FLOOR
uniform sampler2D upTex; uniform sampler2D mirTex; uniform float mirOn; uniform vec2 screenF; uniform vec4 rips[${RIPS}]; uniform vec4 wave; uniform vec3 waveHue; uniform vec2 midF; uniform float litF;
vec2 slopeOf(vec2 p, float t) { return texture2D(wav, p * .09 + vec2(t * .012, t * .007)).xy + texture2D(wav, p * .21 - vec2(t * .017, -t * .011)).xy - 1.; }
#endif
// light as a painter lays it: a lit side, a shaded side, and a soft edge between them
float lay(float n) { return smoothstep(-.12, .5, n) * .72 + smoothstep(.45, .8, n) * .28; }
`,
      CUSTOM_FRAGMENT_MAIN_BEGIN: `
#ifdef PAINT_CHAR
if (gone > 0.) { vec3 q = vLocal * 7.; float nn = texture2D(wav, q.xy * .13 + q.z * .07).x * .6 + texture2D(wav, q.zy * .31).x * .4; if (nn < gone * 1.02) discard; }
#endif
`,
      CUSTOM_FRAGMENT_BEFORE_FRAGCOLOR: `{
vec3 P = vPositionW, V = normalize(pEye - P), N = normalW; float moon = shadow;
#ifndef PAINT_FLOOR
if (dot(N, V) < 0.) N = -N;
#endif
vec3 base = deep3(baseColor.rgb) * tintC, L = vec3(0.), shine = vec3(0.), glow = vec3(0.);
#ifdef PAINT_CHAR
{ float l = dot(base, vec3(.3, .59, .11)); base = max(mix(vec3(l), base, 1.3), 0.) * mix(.6, 1.08, smoothstep(.0, .2, l)); }
#endif
#ifdef PAINT_FLOOR
vec2 p2 = P.xz, sl = slopeOf(p2, pTime) * .2; float crest = 0., deepW = vColorW;
if (deepW > -.15) for (int i = 0; i < ${RIPS}; i++) { vec4 q = rips[i]; if (q.w <= 0.) continue; vec2 d = p2 - q.xy; float r = length(d) + .001, x = r - q.z * 1.5, k = exp(-x * x * 26.) * q.w * (1. - q.z / 1.4); sl += d / r * sin(x * 21.) * k * 1.5; crest += k * smoothstep(.3, 1., cos(x * 21.)); }
float wet = smoothstep(.02, .1, deepW + sl.x * .05 + sl.y * .04), dd = clamp(deepW, 0., 1.);
base = mix(base * vec3(.62, .68, .67) * mix(1., .5, smoothstep(-.3, .05, deepW)), mix(base * vec3(.22, .34, .33), vec3(.008, .026, .030), smoothstep(0., .75, dd)), wet);
N = normalize(mix(N, vec3(-sl.x, 1., -sl.y), wet));
#endif
float nm = dot(N, moonDir); L += vec3(.50, .80, .84) * lay(nm) * moon * .74 + vec3(.17, .235, .29) * (.42 + .3 * N.y) * (1. - .45 * darkF);
float shineK = 22.;
#ifdef PAINT_FLOOR
shineK = mix(16., 90., wet);
#endif
shine += vec3(.5, .8, .84) * pow(max(dot(N, normalize(moonDir + V)), 0.), shineK) * moon * .14;
for (int i = 0; i < ${LAMPS}; i++) { vec4 l = lamps[i]; if (l.w <= 0.) continue; vec3 d = l.xyz - P; float r = length(d) / l.w; if (r >= 1.) continue; d = normalize(d); float a = (1. - r * r); a *= a / (1. + r * r * 5.);
  vec3 c = hues[i].rgb * a; L += c * lay(dot(N, d)); shine += c * pow(max(dot(N, normalize(d + V)), 0.), shineK) * .16; }
#ifdef PAINT_CHAR
float fr = 1. - clamp(dot(N, V), 0., 1.), edge = smoothstep(.55, .95, fr);
glow += base * (look.x > .5 ? .34 : .26 + look.y) + (look.x > .5 ? vec3(1., .58, .25) * .26 : vec3(.35, .85, .95) * .30) * edge * edge * (.35 + .65 * max(0., dot(N, vec3(0., .6, -.8)) * .5 + .5));
base *= mix(1., mix(.62, 1.05, smoothstep(.0, .16, dot(base, vec3(.33)))), look.z);
#endif
#ifdef PAINT_GHOST
{ float f = 1. - clamp(dot(N, V), 0., 1.); L *= .35; glow = vec3(.10, .62, .62) * (.35 + .9 * f * f) + vec3(.5, 1., .95) * pow(f, 4.) * .8 + base * .5 + vec3(.6, 1., .95) * .35 * smoothstep(.25, .0, abs(vLocal.y - .18)) * (.6 + .4 * sin(pTime * 3.)); }
#endif
vec3 C = base * L * 1.25 + shine + glow;
#ifdef PAINT_FLOOR
{ float f = pow(1. - max(dot(N, V), 0.), 3.), m = wet * smoothstep(.0, .55, dd); vec2 q = (p2 - midF - V.xz / max(.2, V.y) * 16.) / 46. + .5; vec3 up = deep3(texture2D(upTex, q - sl * vec2(.05, .08)).rgb);
  if (mirOn > .5) { vec2 s = gl_FragCoord.xy / screenF; s += sl * vec2(.09, .16); vec4 r = texture2D(mirTex, vec2(s.x, s.y)); vec3 rc = deep3(r.rgb); C = mix(C, mix(up * .34, rc * 1.05, clamp(r.a, 0., 1.)) + C * .4, m * (.62 + .38 * f)); }
  else C += up * m * .2;
  C += vec3(.16, .42, .4) * (smoothstep(.05, .0, abs(deepW - .06 + sl.x * .06)) * .5 * .12 + crest * .18 * wet) ;
  float r = distance(p2, wave.xy) - wave.w * 11., ring = .7 * exp(-r * r * (r > 0. ? 160. : 14.)) * max(0., 1. - wave.w * .9) * wave.z; C += ring * waveHue * mix(.10, .40, wet) + base * vec3(.9, .62, .36) * litF * .16; }
#endif
#ifdef PAINT_CHAR
if (gone > 0.) { vec3 q = vLocal * 7.; float nn = texture2D(wav, q.xy * .13 + q.z * .07).x * .6 + texture2D(wav, q.zy * .31).x * .4; C = mix(C, C * .1, smoothstep(0., .3, gone)) + vec3(1., .5, .16) * smoothstep(.12, 0., nn - gone * 1.02) * 3.; }
C += flash.rgb * flash.a;
#else
C = mix(C, mistOf(P, pEye), mistAt(P, pEye));
#endif
color.rgb = film(C);
#ifdef PAINT_GHOST
color.a = clamp(.62 + .38 * pow(1. - clamp(dot(N, V), 0., 1.), 1.5) + flash.a, 0., 1.) * (1. - gone);
#endif
}`
    }
  }
}
// what the vertex half needs too, and how deep the water is at each corner of the floor
const VERT = Paint.prototype.getCustomCode
Paint.prototype.getCustomCode = function (type) {
  const c = VERT.call(this, type)
  if (type === 'vertex') { c.CUSTOM_VERTEX_DEFINITIONS += '\nuniform float pTime;'; if (this.kind === 'floor') { c.CUSTOM_VERTEX_DEFINITIONS += '\nattribute float deepW; varying float vColorW;'; c.CUSTOM_VERTEX_UPDATE_POSITION += 'vColorW = deepW;' } } else if (this.kind === 'floor') c.CUSTOM_FRAGMENT_DEFINITIONS = 'varying float vColorW;\n' + c.CUSTOM_FRAGMENT_DEFINITIONS
  return c
}
Paint.prototype.getAttributes = function (a) { if (this.kind === 'floor') a.push('deepW') }

let scene, wav; const seen = {}
export const noise = () => wav
export function tex (name, { mips = true, clampIt = false } = {}) {
  if (seen[name]) return seen[name]
  const t = new Texture(file(name + '.webp'), scene, { noMipmap: !mips, invertY: false }); t.anisotropicFilteringLevel = 4; if (clampIt) t.wrapU = t.wrapV = Texture.CLAMP_ADDRESSMODE; return seen[name] = t
}
export function paint (name, kind, o = {}) {
  const m = new StandardMaterial(name, scene); m.specularColor = Color3.Black(); m.backFaceCulling = o.cull ?? false; m.twoSidedLighting = false; m.maxSimultaneousLights = 1
  if (o.tex) m.diffuseTexture = tex(o.tex); if (o.nrm) { m.bumpTexture = tex(o.nrm); m.bumpTexture.level = o.bump ?? 1 }
  if (o.color) m.diffuseTexture = plain(o.color)
  if (kind === 'ghost') m.alpha = .99
  m.plugin = new Paint(m, kind, { ...o, wav }); return m
}
const plain = c => RawTexture.CreateRGBATexture(new Uint8Array([...c, 255]), 1, 1, scene)
// soft clouds of numbers that repeat: water, mist, burning edges
export function begin (s) {
  scene = s; const n = 256, d = new Uint8Array(n * n * 4), layer = seed => { const g = []; let r = seed; for (let i = 0; i < 4096; i++) { r = (r * 16807) % 2147483647; g.push(r / 2147483647) } return (x, y, f) => { const X = x * f, Y = y * f, i = Math.floor(X), j = Math.floor(Y); let u = X - i, v = Y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const h = (a, b) => g[((a % f + f) % f) * 53 + ((b % f + f) % f) * 7 & 4095]; return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v } }
  const A = layer(77), C = layer(1234)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n, v = y / n, k = (y * n + x) * 4, f = L => { let s = 0, w = .5; for (const q of [4, 8, 16, 32]) { s += L(u, v, q) * w; w /= 2 } return Math.max(0, Math.min(255, ((s / .9375 - .5) * 1.7 + .5) * 255)) }; d[k] = f(A); d[k + 1] = f(C); d[k + 2] = d[k]; d[k + 3] = 255 }
  wav = RawTexture.CreateRGBATexture(d, n, n, scene, true, false, Texture.TRILINEAR_SAMPLINGMODE); wav.wrapU = wav.wrapV = Texture.WRAP_ADDRESSMODE
}

// ---- free shaders, for all that is not a body or a stone ----
const quadV = `precision highp float; attribute vec3 position; attribute vec2 uv; uniform mat4 worldViewProjection; uniform mat4 world; varying vec2 vUV; varying vec3 wp; uniform float pull; uniform vec3 pEye; uniform mat4 viewProjection;
void main() { vUV = uv; vec4 w = world * vec4(position, 1.); wp = w.xyz; w.xyz = mix(w.xyz, pEye, pull); gl_Position = viewProjection * w; }`
export function shader (name, frag, { vert = quadV, uniforms = [], samplers = [], blend = 'add', attributes = ['position', 'uv'], cull = false } = {}) {
  Effect.ShadersStore[name + 'VertexShader'] = vert; Effect.ShadersStore[name + 'FragmentShader'] = 'precision highp float; varying vec2 vUV; varying vec3 wp;\n' + frag
  return () => {
    const m = new ShaderMaterial(name, scene, { vertex: name, fragment: name }, { attributes, uniforms: ['world', 'worldViewProjection', 'viewProjection', 'view', 'projection', 'pull', 'pEye', 'pTime', ...uniforms], samplers, needAlphaBlending: blend !== 'none' })
    m.alphaMode = { add: 1, mix: 2, none: 0, premul: 7 }[blend]; m.backFaceCulling = cull; if (blend !== 'none') m.disableDepthWrite = true
    m.setFloat('pull', 0); m.onBindObservable.add(() => { const e = m.getEffect(); e?.setFloat('pTime', sky.time); e?.setFloat3('pEye', ...sky.eye) }); return m
  }
}
