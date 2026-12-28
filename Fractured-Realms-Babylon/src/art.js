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
export const sky = globalThis.SKY = { lamps: new Float32Array(LAMPS * 4), hues: new Float32Array(LAMPS * 4), rips: new Float32Array(RIPS * 4), time: 0, eye: [0, 10, 10], hero: [0, 0, 0], mid: [0, 0], wave: [0, 0, 0, 9], waveHue: [1, .6, .3], lit: 0, dark: 0, mirror: null, mirrorOn: 0, moon: [.42, .95, -.62],
  // the air of the realm: colour of moon, shade, mist and edges; how thick, how much colour, which floor. rim: what is left of the floor
  air: { moon: [.5, .8, .84], amb: [.17, .235, .29], mist: [.03, .078, .086], rim: [.35, .85, .95], thick: 1, sat: 1, ground: 0 }, rim: [0, 0, 1e5],
  // dry floors: what they are made of, [blank, lit, carpet, pen], the shadow of a foot, six panes to colour, and a small picture of what burnt, what is ink and what burns [its corner, 1 / its size]
  dry: [.1, .1, .1], how: [0, 0, 0, 0], carpet: [.17, .02, .02], foot: [0, 0, 1, 0], panes: new Float32Array(24), state: null, stateAt: [0, 0, 1] }

export const LIGHT = `
vec3 deep3(vec3 c) { return pow(max(c, 0.), vec3(2.2)); }
vec3 film(vec3 c) { c *= 1.12; c = (c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14); return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }
float mistAt(vec3 p, vec3 eye) { float d = distance(p, eye), h = exp(-max(p.y + 1.2 - floorY, 0.) * .32); return 1. - exp(-max(d - 9., 0.) * (.006 + .016 * h) * airF.x); }
`
class Paint extends MaterialPluginBase {
  constructor (m, kind, o = {}) { super(m, 'Paint', 200, { PAINT_CHAR: false, PAINT_STONE: false, PAINT_FLOOR: false, PAINT_GHOST: false, PAINT_BENDS: false, PAINT_GRAIN: false }); this.kind = kind; this.o = o; this.registerForExtraEvents = true; this._enable(true) }
  getClassName () { return 'Paint' }
  isCompatible () { return true }
  prepareDefines (d) { d.PAINT_CHAR = this.kind === 'char' || this.kind === 'ghost'; d.PAINT_GHOST = this.kind === 'ghost'; d.PAINT_STONE = this.kind === 'stone'; d.PAINT_FLOOR = this.kind === 'floor'; d.PAINT_BENDS = !!this.o.bends; d.PAINT_GRAIN = !!this.o.grain }
  getSamplers (s) { s.push('wav'); if (this.kind === 'floor') s.push('upTex', 'mirTex', 'stTex') }
  getUniforms () { return { externalUniforms: ['lamps', 'hues', 'pTime', 'pEye', 'pHero', 'floorY', 'moonDir', 'flash', 'gone', 'look', 'tintC', 'gait', 'rips', 'wave', 'waveHue', 'midF', 'litF', 'darkF', 'mirOn', 'screenF', 'moonC', 'ambC', 'mistC', 'rimC', 'airF', 'rimF', 'midW', 'dryC', 'howF', 'carpC', 'footF', 'panes', 'stF', 'runF'] } }
  isReadyForSubMesh () { return !!this.o.wav?.isReady() && (this.kind !== 'floor' || this.o.up.isReady()) }
  hardBindForSubMesh (_u, scene, engine, sub) {
    const e = sub.effect, m = sub.getRenderingMesh(), p = m.look; if (!e) return
    e.setArray4('lamps', sky.lamps); e.setArray4('hues', sky.hues); e.setFloat('pTime', sky.time); e.setFloat3('pEye', ...sky.eye); e.setFloat3('pHero', ...sky.hero); e.setFloat3('moonDir', ...sky.moon); e.setFloat('floorY', sky.hero[1]); e.setFloat('darkF', sky.dark); e.setTexture('wav', this.o.wav); const A = sky.air; e.setFloat3('moonC', ...A.moon); e.setFloat3('ambC', ...A.amb); e.setFloat3('mistC', ...A.mist); e.setFloat3('rimC', ...A.rim); e.setFloat4('airF', A.thick, A.sat, A.ground, 0)
    e.setFloat3('tintC', ...(p?.tint ?? this.o.tint ?? [1, 1, 1]))
    if (this.kind === 'char' || this.kind === 'ghost') { const f = p?.flash; e.setFloat4('flash', f?.[0] ?? 0, f?.[1] ?? 0, f?.[2] ?? 0, f?.[3] ?? 0); e.setFloat('gone', p?.gone ?? 0); e.setFloat4('look', this.o.hero ? 1 : 0, p?.glow ?? this.o.glow ?? 0, this.o.grim ?? 0, this.o.half ?? .5); const g = p?.gait; e.setFloat4('gait', g?.[0] ?? 0, g?.[1] ?? 0, g?.[2] ?? 0, g?.[3] ?? 0) }
    if (this.kind === 'floor') { e.setTexture('upTex', this.o.up); const on = sky.mirrorOn && m.hall === sky.hall && sky.mirror && !sky.inMirror; e.setTexture('mirTex', on ? sky.mirror : this.o.wav); e.setFloat('mirOn', on ? 1 : 0); e.setFloat2('screenF', engine.getRenderWidth(), engine.getRenderHeight()); e.setArray4('rips', sky.rips); e.setFloat4('wave', ...sky.wave); e.setFloat3('waveHue', ...sky.waveHue); e.setFloat2('midF', m.mid?.[0] ?? 0, m.mid?.[1] ?? 0); e.setFloat('litF', sky.lit); e.setFloat3('rimF', ...sky.rim); e.setFloat('midW', m.wide ?? 16)
      e.setTexture('stTex', sky.state ?? this.o.wav); e.setFloat3('dryC', ...sky.dry); e.setFloat4('howF', ...sky.how); e.setFloat3('carpC', ...sky.carpet); e.setFloat4('footF', ...sky.foot); e.setArray4('panes', sky.panes); e.setFloat3('stF', ...(sky.state ? sky.stateAt : [0, 0, 0])); e.setFloat4('runF', ...(m.runs ?? [0, 0, 0, 0])) }
  }
  getCustomCode (type) {
    if (type === 'vertex') return { CUSTOM_VERTEX_DEFINITIONS: 'uniform vec4 gait; uniform vec4 look; varying vec3 vLocal;', CUSTOM_VERTEX_UPDATE_POSITION: `vLocal = positionUpdated;
#ifdef PAINT_BENDS
{ vec3 p = positionUpdated; float h = (p.y + look.w) / (2. * look.w), tm = pTime * 8.; // from 0 at its feet to 1 at its top
if (gait.w > 1.5) { float w = smoothstep(.1, .42, abs(p.x)); p.y += sin(tm * 1.7 + gait.x) * w * .13; p.z -= cos(tm * 1.7 + gait.x) * w * .05; p.z += gait.z * .06; }
else if (gait.w > .5) { float l = 1. - smoothstep(.2, .7, h); p.x += sin(tm * .28 + p.y * 9.) * l * .1; p.z += cos(tm * .23 + p.y * 8.) * l * .1; p.xz *= 1. + .12 * sin(tm * .4) * smoothstep(.55, .8, h); }
else { float s = smoothstep(-.06, .06, p.x) * 2. - 1., l = 1. - smoothstep(0., .55, h), f = gait.x + s * 1.2 + (p.z > 0. ? 0. : 3.1), fr = smoothstep(0., .4, p.z); p.z += sin(f) * l * .15 * gait.y; p.y += max(0., cos(f)) * l * .1 * gait.y; p.y += fr * (max(-gait.z, 0.) * .16 - max(gait.z, 0.) * .1); p.z += fr * gait.z * .2; p.y += sin(gait.x * .5 + p.z * 2.5) * .05 * gait.y * smoothstep(.2, .5, h); }
positionUpdated = p; }
#endif
`, CUSTOM_VERTEX_MAIN_BEGIN: '' }
    return {
      CUSTOM_FRAGMENT_DEFINITIONS: `
uniform vec4 lamps[${LAMPS}]; uniform vec4 hues[${LAMPS}]; uniform float pTime; uniform vec3 pEye; uniform vec3 pHero; uniform float floorY; uniform float darkF; uniform vec3 moonDir; uniform vec4 flash; uniform float gone; uniform vec4 look; uniform vec3 tintC; uniform sampler2D wav; uniform vec3 moonC; uniform vec3 ambC; uniform vec3 mistC; uniform vec3 rimC; uniform vec4 airF; varying vec3 vLocal;
${LIGHT}
#ifdef PAINT_FLOOR
uniform sampler2D upTex; uniform sampler2D mirTex; uniform float mirOn; uniform vec2 screenF; uniform vec4 rips[${RIPS}]; uniform vec4 wave; uniform vec3 waveHue; uniform vec2 midF; uniform float litF; uniform vec3 rimF; uniform float midW; uniform sampler2D stTex; uniform vec3 dryC; uniform vec4 howF; uniform vec3 carpC; uniform vec4 footF; uniform vec4 panes[6]; uniform vec3 stF; uniform vec4 runF;
vec2 h2(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
vec3 stars(vec2 p, float dens) { vec2 i = floor(p), f = fract(p) - .5, h = h2(i); float r = length(f - (h - .5) * .7), tw = .6 + .4 * sin(pTime * (1. + h.x * 3.) + h.y * 40.); return step(1. - dens, h.x) * smoothstep(.09 * h.y + .02, 0., r) * tw * mix(vec3(.6, .8, 1.), vec3(1., .75, .55), h.y) * 2.4; }
vec3 vor(vec2 p) { vec2 i = floor(p), f = fract(p); float a = 9., b = 9.; vec2 w = vec2(0.); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), h = h2(i + g); float d = length(g + h - f); if (d < a) { b = a; a = d; w = i + g; } else if (d < b) b = d; } return vec3(b - a, h2(w)); }
float lineF(float d, float w) { float a = fwidth(d) + .001; return smoothstep(w + a, w - a, abs(d)); }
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
#ifdef PAINT_GRAIN
{ vec3 w = abs(N); vec2 q = w.y > .6 ? vec2(P.x * .7, P.z * .09) : vec2((w.x > w.z ? P.z : P.x) * .7, P.y * .09); base *= .62 + .55 * texture2D(wav, q).x + .3 * texture2D(wav, q * 5.3).y; } // worn, along its length
#endif
#ifdef PAINT_CHAR
{ float l = dot(base, vec3(.3, .59, .11)); base = max(mix(vec3(l), base, 1.3), 0.) * mix(.6, 1.08, smoothstep(.0, .2, l)); }
#endif
#ifdef PAINT_FLOOR
vec2 p2 = P.xz, sl = slopeOf(p2, pTime) * .2; float crest = 0., deepW = airF.z > 2.5 ? -1. : vColorW;
if (deepW > -.15) for (int i = 0; i < ${RIPS}; i++) { vec4 q = rips[i]; if (q.w <= 0.) continue; vec2 d = p2 - q.xy; float r = length(d) + .001, x = r - q.z * 1.5, k = exp(-x * x * 26.) * q.w * (1. - q.z / 1.4); sl += d / r * sin(x * 21.) * k * 1.5; crest += k * smoothstep(.3, 1., cos(x * 21.)); }
float wet = smoothstep(.02, .1, deepW + sl.x * .05 + sl.y * .04), dd = clamp(deepW, 0., 1.);
base = mix(base * vec3(.62, .68, .67) * mix(1., .5, smoothstep(-.3, .05, deepW)), mix(base * vec3(.22, .34, .33), vec3(.008, .026, .030), smoothstep(0., .75, dd)), wet);
N = normalize(mix(N, vec3(-sl.x, 1., -sl.y), wet));
vec2 q2 = p2 - midF; float R2 = length(q2), n1 = texture2D(wav, p2 * .035).x, n2 = texture2D(wav, p2 * .13 + .3).x, n3 = texture2D(wav, p2 * .7).x, lost = distance(p2, rimF.xy) - rimF.z + (n3 - .5) * .8;
if (airF.z > .5 && airF.z < 1.5) { // glass over the stars, with a dial of gold in it
  if (lost > 0.) discard; vec2 s2 = -V.xz / max(.15, V.y); vec3 v = vor(p2 * .33), c = vec3(.004, .006, .016); float neb = texture2D(wav, (p2 + s2 * 9.) * .012 + pTime * .0006).x, ne2 = texture2D(wav, (p2 + s2 * 9.) * .031 - .2).x;
  c += vec3(.22, .05, .34) * pow(smoothstep(.48, .86, neb), 2.) * .5 + vec3(.02, .22, .30) * pow(smoothstep(.5, .9, ne2), 2.) * .45 + stars((p2 + s2 * 3.) * 1.1, .30) * .7 + stars((p2 + s2 * 9.) * .7 + 7., .45);
  float M = midW, an = atan(q2.y, q2.x), g = lineF(R2 - M * .28, .035) + lineF(R2 - M * .30, .015) + lineF(R2 - M * .62, .03) + lineF(R2 - M * .9, .06) + lineF(R2 - M * .92, .02) + lineF(abs(fract(an / 6.28318 * 24.) - .5) / 24. * 6.28318 * R2, .014) * step(M * .62, R2) * step(R2, M * .9) + lineF(abs(fract(an / 6.28318 * 12. + .5 + pTime * .004) - .5) / 12. * 6.28318 * R2, .02) * step(M * .3, R2) * step(R2, M * .62) * .6; g = min(g, 1.);
  float crack = smoothstep(.05, .0, v.x) * smoothstep(.4, .7, n1); base = mix(vec3(.009, .010, .018) * (.6 + .8 * v.y), vec3(.55, .38, .16), g); glow += c * (1. - g) * .2 + vec3(1., .72, .32) * g * (.10 + litF * .22) + crack * vec3(.35, .75, 1.) * .10 + vec3(.5, .8, 1.) * smoothstep(-.35, 0., lost) * step(rimF.z, 90.) * .6;
}
if (airF.z > 1.5 && airF.z < 2.5) { // black stone over fire
  vec3 v = vor(p2 * .62), w = vor(p2 * .16 + 5.); float heat = smoothstep(.58, .86, n1 + .12 * sin(pTime * .5 + n2 * 9.)), pulse = .75 + .25 * sin(pTime * 1.7 + n1 * 22.), hot = clamp(smoothstep(.065, .0, v.x) * smoothstep(.35, .6, n2) * heat + smoothstep(.030, .0, w.x + (n3 - .5) * .03) * smoothstep(.35, .55, n1), 0., 1.);
  float gone2 = smoothstep(-.1, .5, lost); hot = max(hot * .9, gone2); float flow = texture2D(wav, p2 * .21 + vec2(pTime * .03 * (1. + gone2 * 2.), 0.)).x; vec3 fire = mix(vec3(1., .10, .015), vec3(1., .45, .08), smoothstep(.35, .8, flow));
  base = mix(vec3(.017, .014, .015) * (.5 + v.y * .7 + n3 * .55), vec3(.09, .025, .012), heat * .3) * (1. - hot); glow += fire * hot * pulse * mix(.8, .05 + flow * .34, gone2) + vec3(1., .2, .04) * (heat * .02 + smoothstep(-1.2, 0., lost) * .25 * step(rimF.z, 90.));
}
if (airF.z > 2.5) { // dry: a picture of its own, and what has been done to it
  if (lost > 0.) discard; float edge = smoothstep(midW, midW - 3., R2); vec4 st = stF.z > 0. ? texture2D(stTex, (p2 - stF.xy) * stF.z) : vec4(0.); vec3 pict = deep3(baseColor.rgb) * tintC;
  base = mix(dryC * (.62 + .75 * n1), pict * (.62 + .6 * n1), howF.x > .5 ? 0. : baseColor.a) * mix(.62, 1., edge) * (.88 + .24 * n3); if (howF.y > .5) glow += pict * (.55 + .5 * litF) * edge * (.7 + .6 * n2);
  if (howF.z > .5) { float u = R2 / midW, d = max(max(min(u - .13, .17 - u), min(u - .36, .42 - u)), min(u - .7, .755 - u)) * midW; for (int i = 0; i < 2; i++) { vec2 c = i == 0 ? runF.xy : runF.zw; if (dot(c, c) > .5) d = max(d, min(1.75 - abs(q2.x * c.y - q2.y * c.x), dot(q2, c) - midW * .15)); }
    vec3 rug = carpC * (.75 + .5 * n3) * (.8 + .2 * sin(p2.x * 40.) * sin(p2.y * 40.)); rug = mix(rug, vec3(.50, .30, .08), lineF(d - .24, .045) + .7 * lineF(d - .36, .015)); base = mix(base, rug, smoothstep(0., .05, d)); }
  if (howF.w > .5) { // paper, with panes that wait for their colour
    float line = lineF(R2 - midW * .93, .035) + .5 * lineF(R2 - midW * .95, .012) + .25 * lineF(R2 - midW * .5 + (n2 - .5) * .3, .012); vec3 v = vor(p2 * .95);
    for (int i = 0; i < 6; i++) { vec4 q = panes[i]; if (q.z <= 0.) continue; float d = length(p2 - q.xy) - q.z + (n2 - .5) * .22, in_ = smoothstep(.02, -.02, d), k = floor(q.w), a = fract(q.w); vec3 hue = k < 1.5 ? vec3(.72, .03, .03) : k < 2.5 ? vec3(.02, .16, .62) : vec3(.85, .42, .02); line += lineF(d, .055) + .5 * lineF(d + .16, .015) + in_ * lineF(v.x, .03); base = mix(base, hue * (.55 + .9 * v.y), in_ * a * (.75 + .25 * n3)); glow += hue * in_ * a * .28; }
    base = mix(base, vec3(.018, .016, .022), min(line, 1.) * (.72 + .28 * n3)); }
  float burnt = smoothstep(.3, .62, st.r + (n3 - .5) * .5), ink = smoothstep(.35, .55, st.g + (n2 - .5) * .35), hot = smoothstep(.12, .6, st.a + (n3 - .5) * .4); base = mix(base, vec3(.012, .009, .008) * (.5 + n3), burnt); base = mix(base, howF.w > .5 ? vec3(.016, .015, .020) : vec3(.010, .008, .030), ink); N = normalize(N + vec3(sl.x, 0., sl.y) * ink * .6); shine += ink * vec3(.05) * pow(max(dot(N, normalize(moonDir + V)), 0.), 30.);
  glow += mix(vec3(1., .12, .01), vec3(1., .55, .12), hot * n2 * 1.6) * hot * (.55 + .35 * sin(pTime * 9. + n1 * 40.)) + vec3(1., .22, .03) * smoothstep(.1, .3, st.r + (n3 - .5) * .5) * (1. - burnt) * step(.02, st.a) * .8;
  vec2 fd = (p2 - footF.xy) / footF.z; base *= 1. - footF.w * smoothstep(1.1, .5, length(fd)) * .92;
}
#endif
float nm = dot(N, moonDir); L += moonC * lay(nm) * moon * .74 + ambC * (.42 + .3 * N.y) * (1. - .45 * darkF);
float shineK = 22.;
#ifdef PAINT_FLOOR
shineK = mix(16., 90., wet);
#endif
shine += moonC * pow(max(dot(N, normalize(moonDir + V)), 0.), shineK) * moon * .14;
for (int i = 0; i < ${LAMPS}; i++) { vec4 l = lamps[i]; if (l.w <= 0.) continue; vec3 d = l.xyz - P; float r = length(d) / l.w; if (r >= 1.) continue; d = normalize(d); float a = (1. - r * r); a *= a / (1. + r * r * 5.);
  vec3 c = hues[i].rgb * a; L += c * lay(dot(N, d)); shine += c * pow(max(dot(N, normalize(d + V)), 0.), shineK) * .16; }
#ifdef PAINT_CHAR
float fr = 1. - clamp(dot(N, V), 0., 1.), edge = smoothstep(.55, .95, fr);
glow += base * (look.x > .5 ? .34 : .26 + look.y) + (look.x > .5 ? vec3(1., .58, .25) * .26 : rimC * .30) * edge * edge * (.35 + .65 * max(0., dot(N, vec3(0., .6, -.8)) * .5 + .5));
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
  if (airF.z > .5) C -= shine * .55;
  C += vec3(.16, .42, .4) * (smoothstep(.05, .0, abs(deepW - .06 + sl.x * .06)) * .5 * .12 + crest * .18 * wet) ;
  float r = distance(p2, wave.xy) - wave.w * 11., ring = .7 * exp(-r * r * (r > 0. ? 160. : 14.)) * max(0., 1. - wave.w * .9) * wave.z; C += ring * waveHue * mix(.10, .40, wet) + base * vec3(.9, .62, .36) * litF * .16; }
#endif
#ifdef PAINT_CHAR
if (gone > 0.) { vec3 q = vLocal * 7.; float nn = texture2D(wav, q.xy * .13 + q.z * .07).x * .6 + texture2D(wav, q.zy * .31).x * .4; C = mix(C, C * .1, smoothstep(0., .3, gone)) + vec3(1., .5, .16) * smoothstep(.12, 0., nn - gone * 1.02) * 3.; }
C += flash.rgb * flash.a;
#else
C = mix(C, mistC, mistAt(P, pEye));
#endif
float sat = airF.y;
#ifdef PAINT_CHAR
sat = max(sat, look.x > .5 ? .8 : .3);
#endif
C = max(mix(vec3(dot(C, vec3(.3, .59, .11))), C, sat), 0.);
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
// lets go of the pictures of a folder that is no longer needed
export function forget (folder) { for (const n of Object.keys(seen)) if (n.startsWith(folder + '/')) { seen[n].dispose(); delete seen[n] } }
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
    const m = new ShaderMaterial(name, scene, { vertex: name, fragment: name }, { attributes, uniforms: ['world', 'worldViewProjection', 'viewProjection', 'view', 'projection', 'pull', 'pEye', 'pTime', 'air', ...uniforms], samplers, needAlphaBlending: blend !== 'none' })
    m.alphaMode = { add: 1, mix: 2, none: 0, premul: 7 }[blend]; m.backFaceCulling = cull; if (blend !== 'none') m.disableDepthWrite = true
    m.setFloat('pull', 0); m.onBindObservable.add(() => { const e = m.getEffect(); e?.setFloat('pTime', sky.time); e?.setFloat3('pEye', ...sky.eye); e?.setFloat('air', sky.air.sat) }); return m
  }
}
