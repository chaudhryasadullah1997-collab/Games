// Bodies that move. Every body has the same bones, so one set of recorded blows (Quaternius, CC0) fits them all.
// The legs run where the body goes, while the chest and arms strike where it looks: the two are mixed here, every frame.
import { add, sub, mul, dot, cross, len, norm, qmul, qinv, qrot, qyaw, qmix, qcols, qaxis, clamp, lerp, smooth, ease, turn, TAU } from './math.js'

// chest is kept as seen from the feet, not from the hips; the weapon too. All others as seen from their parent
export const BONES = ['hips', 'chest', 'head', 'arm_l', 'fore_l', 'arm_r', 'fore_r', 'leg_l', 'shin_l', 'foot_l', 'leg_r', 'shin_r', 'foot_r', 'weapon', 'weapon2']
const N = BONES.length, SIZE = N * 4 + 3, B = Object.fromEntries(BONES.map((b, i) => [b, i]))
const LOW = new Set([B.hips, B.leg_l, B.shin_l, B.foot_l, B.leg_r, B.shin_r, B.foot_r]) // what runs
const put = (o, i, q) => { o[i * 4] = q[0]; o[i * 4 + 1] = q[1]; o[i * 4 + 2] = q[2]; o[i * 4 + 3] = q[3] }
const get = (o, i) => [o[i * 4], o[i * 4 + 1], o[i * 4 + 2], o[i * 4 + 3]]
class Clip {
  constructor (fps, length, loop) { this.fps = fps; this.length = length; this.loop = loop; this.count = Math.max(2, Math.round(length * fps) + 1); this.data = new Float32Array(this.count * SIZE) }
  frame (i) { return this.data.subarray(i * SIZE, i * SIZE + SIZE) }
  sample (t, out) {
    if (this.loop) t = ((t % this.length) + this.length) % this.length
    const x = clamp(t * this.fps, 0, this.count - 1), i = Math.min(this.count - 2, x | 0), a = this.frame(i), b = this.frame(i + 1); mixPose(a, b, x - i, out); return out
  }
}
// k may be one number, or one for the legs and one for the rest
function mixPose (a, b, k, out, low = k) {
  for (let i = 0; i < N; i++) {
    const m = LOW.has(i) ? low : k, j = i * 4; if (m <= 0) { if (out !== a) for (let q = 0; q < 4; q++) out[j + q] = a[j + q]; continue }
    const s = a[j] * b[j] + a[j + 1] * b[j + 1] + a[j + 2] * b[j + 2] + a[j + 3] * b[j + 3] < 0 ? -m : m, n = 1 - m
    const x = a[j] * n + b[j] * s, y = a[j + 1] * n + b[j + 1] * s, z = a[j + 2] * n + b[j + 2] * s, w = a[j + 3] * n + b[j + 3] * s, l = 1 / (Math.sqrt(x * x + y * y + z * z + w * w) || 1)
    out[j] = x * l; out[j + 1] = y * l; out[j + 2] = z * l; out[j + 3] = w * l
  }
  for (let q = N * 4; q < SIZE; q++) out[q] = lerp(a[q], b[q], low)
}

// what each blow is: when it is wound up, when it strikes, when it ends (its own seconds), how it comes back
const TIMES = { Sword_Regular_A: [.13, .24, .43, 1], Sword_Regular_B: [.15, .25, .53, 1], Sword_Regular_C: [.45, .65, 2.0], Sword_Heavy_A: [.3, .48, .73, 1], Sword_Heavy_B: [.2, .42, .5, 1], Sword_Heavy_C: [.33, .53, .7, 1], Sword_Heavy_D: [.4, .6, 2.33], Sword_Light_C: [.37, .47, .87, 1], Sword_Light_A: [0, .2, .37, 1], Sword_Light_B: [.14, .25, .43, 1], Sword_Light_D: [0, .23, 1.67],
  Sword_UpperCut: [.1, .22, .7], Sword_GroundPound: [.1, .32, 1.17], Sword_Dash: [.18, .32, 1.57], Punch_Jab: [.05, .15, .87], Punch_Cross: [.1, .21, 1.0], Melee_Uppercut: [.13, .25, 1.07], Pistol_Shoot: [0, .07, .5], Melee_Hook: [.15, .25, .47, 1], OverhandThrow: [.1, .36, 1.0], Spell_Simple_Shoot: [0, .07, .5], Hit_Chest: [0, .1, .33], Zombie_Scratch: [.35, .55, 1.8], Zombie_Bite: [.3, .6, 1.5] }
const basis = (d, side) => { d = norm(d); const n = norm(cross(d, side)); return qcols(d, n, cross(d, n)) }
// the arm bends at the elbow so that the hand gets where it has to be
function arm (S, a, b, goal, pole) {
  let d = sub(goal, S); const la = len(a), lb = len(b), l = clamp(len(d), Math.abs(la - lb) + .01, (la + lb) * .995); d = norm(d)
  const x = (la * la - lb * lb + l * l) / (2 * l), y = Math.sqrt(Math.max(0, la * la - x * x)), off = norm(sub(pole, mul(d, dot(pole, d)))), e = add(mul(d, x), mul(off, y)), h = mul(d, l), rest = cross(a, b)
  let now = cross(e, sub(h, e)); if (len(now) < 1e-5) now = cross(d, off)
  const A = qmul(basis(e, now), qinv(basis(a, rest))), C = qmul(basis(sub(h, e), now), qinv(basis(b, rest))); return [A, qmul(qinv(A), C), add(S, h)]
}
// One recorded blow, made to fit this body. h: when it has to strike, d: when the next may start.
// opt: turn (once round), point (a thrust), mirror, flip (the edge the other way), two (how far down the shaft the other hand holds), claws (bare hands, held higher)
export function blow (film, own, name, h, d, opt = {}) {
  if (SHAPES[name]) return shape(own, name, h, d, opt)
  const F = film[name], T = TIMES[name], loop = !T, Z = T?.[3] ? film[name + '_Rec'] : [], C = T ?? [0, 0, (F.length - 1) / 30], low = film.Sword_Idle[0][13], L = loop ? C[2] : Math.max(d, h + .12) + .34, from = Math.max(C[0], C[1] - h * 2.2), left = C[2] - C[1] + Z.length / 30, quick = .16
  const m = !!opt.mirror, X = m ? -1 : 1, o = own.rest, leg = len(o.shin_l) + len(o.foot_l), clip = new Clip(60, L, loop); clip.strike = h
  const proud = (b, k) => { const z = qrot(b, [0, 0, 1]); return qmix(qyaw(Math.atan2(z[0], z[2])), b, k) }
  for (let f = 0; f < clip.count; f++) {
    const t = Math.min(L, f / 60), s = loop ? t : t < h ? lerp(from, C[1], t / h) : C[1] + (Math.min(t - h, quick) + Math.max(0, t - h - quick) * Math.min(Z.length ? 1.8 : 1.4, Math.max(1, (left - quick) / Math.max(.05, L - h - quick))))
    let x = s * 30, W = F; if (x > F.length - 1 && Z.length) { x -= F.length - 1; W = Z }
    const Y = opt.turn ? qyaw(TAU * smooth(h * .3, h + .2, t) * X) : [0, 0, 0, 1], i = clamp(x | 0, 0, W.length - 1), a = W[i], b = W[Math.min(i + 1, W.length - 1)], u = clamp(x - i, 0, 1)
    const q = k => { const r = qmix(a.slice(k, k + 4), b.slice(k, k + 4), u); return qmul(Y, m ? [r[0], -r[1], -r[2], r[3]] : r) }
    const v = k => qrot(Y, [lerp(a[k], b[k], u) * X, lerp(a[k + 1], b[k + 1], u), lerp(a[k + 2], b[k + 2], u)])
    let hips = q(0), chest = q(4), head = q(8); if (opt.claws) { hips = proud(hips, .5); chest = proud(chest, .3); head = qmul(proud(head, .1), qaxis([1, 0, 0], -.32)) }
    const go = v(12), pt = opt.point ? smooth(0, h * .7, t) * (1 - smooth(d, L, t)) : 0, ho = add(own.hip, mul([go[0] * .5, go[1] - low, go[2] * .5], leg)), co = add(ho, qrot(hips, o.chest)), out = clip.frame(f)
    put(out, B.hips, hips); put(out, B.chest, chest); put(out, B.head, qmul(qinv(chest), head)); out[N * 4] = ho[0]; out[N * 4 + 1] = ho[1]; out[N * 4 + 2] = ho[2]
    let grip = null
    for (const side of m ? ['l', 'r'] : ['r', 'l']) {
      const k = (side === 'l') !== m ? 15 : 27, S = add(co, qrot(chest, o['arm_' + side])), up = qrot(chest, o['fore_' + side]), lo = qrot(chest, o['hand_' + side]), long = len(up) + len(lo), second = !!grip
      let goal = add(S, mul(v(k), long)), dir = norm(v(k + 6)); if (opt.aim) dir = norm([.03, .04 + .22 * smooth(0, h, t) * (1 - smooth(h, h + .25, t)), 1]); else if (pt > 0) dir = norm(add(mul(dir, 1 - pt), mul(norm([.05, .04, 1]), pt)))
      if (second && opt.two != null) goal = add(grip.p, mul(grip.d, opt.two))
      const r = arm(S, up, lo, goal, v(k + 3)), ci = qinv(chest); put(out, B['arm_' + side], qmul(qmul(ci, r[0]), chest)); put(out, B['fore_' + side], qmul(qmul(ci, r[1]), chest))
      if (!second) grip = { p: r[2], d: dir }
      let y = v(k + 9); if (pt > 0) y = add(mul(y, 1 - pt), [0, pt, 0]); y = mul(norm(sub(y, mul(dir, dot(y, dir)))), opt.flip ? -1 : 1); put(out, side === 'r' ? B.weapon : B.weapon2, qcols(dir, y, cross(dir, y)))
    }
    for (const side of ['l', 'r']) { const k = (side === 'l') !== m ? 39 : 51, th = q(k), ca = q(k + 4); put(out, B['leg_' + side], qmul(qinv(hips), th)); put(out, B['shin_' + side], qmul(qinv(th), ca)); put(out, B['foot_' + side], qmul(qinv(ca), q(k + 8))) }
  }
  return clip
}
// Blows nobody recorded, given as moments: [hand to the side, hand up, how far out, weapon to the side, weapon up, turn of the chest, lean, turn of the body, crouch, step], in degrees. 1 wound up, 2 through, 3 followed
const REST = [-62, -52, .23, -20, -48, 0, 4, 0, 0, 0], SHAPES = {
  draw: [[-20, -22, .24, 10, -30, 20, 6, 0, .01, .5], [-12, 14, .31, 0, 0, 58, -2, 0, .03, .9], [-12, 14, .31, 0, 0, 58, -2, 0, .03, .9]], loose: [[-12, 15, .31, 0, 5, 60, -4, 0, .03, .9], [-12, 11, .31, 2, -4, 62, -3, 0, .025, .9], [-14, 4, .29, 6, -14, 52, 0, 0, .02, .8]], rain: [[-12, 40, .30, 0, 50, 54, -16, 0, .03, .8], [-12, 44, .31, 0, 56, 58, -20, 0, .03, .9], [-12, 38, .30, 0, 40, 54, -12, 0, .02, .8]],
  over: [[-28, 118, .25, -40, 168, -26, -14, 0, -.01, .3], [2, -16, .28, 4, -34, 16, 30, 0, .075, 1.2], [4, -26, .25, 6, -44, 18, 32, 0, .08, 1.2]], punch: [[-80, -10, .12, -30, 4, -40, 0, 0, .02, .3], [0, 6, .30, 6, 4, 42, 14, 0, .05, 1.2], [4, 4, .27, 14, 2, 38, 12, 0, .045, 1.1]], hook: [[-100, -4, .24, -70, 4, -44, 2, 0, .03, .3], [26, 8, .24, 88, 6, 48, 12, 0, .05, 1.1], [48, 8, .2, 118, 6, 52, 10, 0, .045, 1]],
  jab: [[-60, -8, .1, -4, -4, -46, 4, 0, .03, .3], [-5, 5, .30, 0, 1, 34, 18, 0, .06, 1.5], [-5, 4, .28, 0, 0, 30, 16, 0, .055, 1.4]], low: [[-74, -30, .1, -6, 12, -42, 8, 0, .06, .3], [2, -14, .30, 4, 10, 30, 22, 0, .08, 1.5], [2, -12, .28, 6, 12, 27, 20, 0, .07, 1.4]] }
const deg = Math.PI / 180, outTo = (a, b) => [Math.sin(a * deg) * Math.cos(b * deg), Math.sin(b * deg), Math.cos(a * deg) * Math.cos(b * deg)], X1 = [1, 0, 0]
// bow: the weapon is in the left hand and the right one is on the string
function shape (own, name, h, d, opt) {
  const L = SHAPES[name], end = Math.max(d, h + .12), K = [name === 'loose' ? SHAPES.draw[1] : REST, ...L, name === 'draw' ? L[2] : REST], T = [0, h * .6, h + Math.min(.09, h * .8), end, end + .3], clip = new Clip(60, T[4], false), m = opt.bow ? -1 : 1, o = own.rest, main = m > 0 ? 'r' : 'l', other = m > 0 ? 'l' : 'r', flip = v => [v[0] * m, v[1], v[2]]; clip.strike = h
  for (let f = 0; f < clip.count; f++) {
    const t = Math.min(T[4], f / 60); let i = 0; while (i < 3 && t > T[i + 1]) i++; let u = clamp((t - T[i]) / Math.max(.001, T[i + 1] - T[i]), 0, 1); u = i < 3 ? u * u * (3 - 2 * u) : 1 - (1 - u) ** 2; const k = REST.map((_, q) => lerp(K[i][q], K[i + 1][q], u)), out = clip.frame(f)
    const hips = qyaw(k[7] * m * deg), hz = p => qrot(hips, p), chest = qmul(qmul(hips, qyaw(k[5] * m * deg)), qaxis(X1, k[6] * deg)), ho = add(own.hip, [0, -k[8], k[8] * .8]), co = add(ho, hz(o.chest)); put(out, B.hips, hips); put(out, B.chest, chest); put(out, B.head, qmul(qyaw(-k[5] * m * .75 * deg), qaxis(X1, -k[6] * .5 * deg))); out[N * 4] = ho[0]; out[N * 4 + 1] = ho[1]; out[N * 4 + 2] = ho[2]
    const mid = add(co, hz([0, .155 - k[6] * .0006, .02 + k[6] * .0016])), ci = qinv(chest), g = add(mid, hz(add(mul(flip(outTo(k[0], k[1])), k[2]), [-.03 * m, 0, 0]))), dir = norm(hz(flip(outTo(k[3], k[4]))))
    const reach = (s, sg, goal) => { const r = arm(add(co, qrot(chest, o['arm_' + s])), qrot(chest, o['fore_' + s]), qrot(chest, o['hand_' + s]), goal, hz([sg * .7, -.75, -.55])); put(out, B['arm_' + s], qmul(qmul(ci, r[0]), chest)); put(out, B['fore_' + s], qmul(qmul(ci, r[1]), chest)) }
    reach(main, -m, g); const y = norm(sub([0, 1, 0], mul(dir, dir[1]))); put(out, B.weapon, qcols(dir, y, cross(dir, y))); const home = add(mid, hz([m * .2, -.09, .05]))
    if (opt.bow) { const pull = name === 'draw' ? .05 + .27 * smooth(T[1], T[2], t) : name === 'loose' ? .32 + .08 * smooth(0, .08, t) : .05 + .27 * smooth(0, T[1], t), on = name === 'draw' ? smooth(0, T[1], t) : 1 - smooth(T[3], T[4], t), q = add(sub(g, mul(dir, pull)), hz([0, .015, 0])); reach(other, m, add(mul(home, 1 - on), mul(q, on))) } else reach(other, m, opt.two != null ? add(g, mul(dir, opt.two)) : home)
    const st = k[9], a1 = -34 * Math.abs(st) * deg, a2 = 24 * Math.abs(st) * deg, cr = k[8] * 5, [le, re] = st * m > 0 ? ['l', 'r'] : ['r', 'l'], leg = (s, a, b) => { put(out, B['leg_' + s], qaxis(X1, a)); put(out, B['shin_' + s], qaxis(X1, b)); put(out, B['foot_' + s], qaxis(X1, -(a + b) * .5)) }; leg(le, a1 - cr, -a1 * .8 + cr * 1.7); leg(re, a2 - cr, a2 * .5 + cr * 1.7)
  }
  return clip
}
// a movement that came inside a model file. off: how much higher these hips hang than those of the body it was made for
export function fromGroup (g, loop, off = [0, 0, 0]) {
  const L = (g.to - g.from) / g.targetedAnimations[0].animation.framePerSecond, clip = new Clip(30, L, loop), tr = {}
  for (const t of g.targetedAnimations) tr[t.target.name + (t.animation.targetProperty === 'position' ? '+' : '')] = t.animation
  for (let f = 0; f < clip.count; f++) {
    const at = lerp(g.from, g.to, f / (clip.count - 1)), out = clip.frame(f), Q = n => { const q = tr[n]?.evaluate(at); return q ? [q.x, q.y, q.z, q.w] : [0, 0, 0, 1] }
    BONES.forEach((b, i) => put(out, i, b === 'chest' ? qmul(Q('hips'), Q('chest')) : Q(b))); const p = tr['hips+'].evaluate(at); out[N * 4] = p.x + off[0]; out[N * 4 + 1] = p.y + off[1]; out[N * 4 + 2] = p.z + off[2]
  }
  return clip
}
// how it carries its weapon when it does not strike. P: the right hand from its shoulder, where the weapon points, its edge, the left hand. grip: pair (one in each hand), left (in the left hand)
export function carry (clip, own, P, both, grip = {}) {
  const [hr, x0, y0, hl] = P, o = own.rest, main = grip.left ? 'l' : 'r'
  for (let f = 0; f < clip.count; f++) {
    const p = clip.frame(f), br = Math.sin(f / (clip.count - 1) * TAU), C = get(p, B.chest)
    for (const s of both || grip.pair ? ['r', 'l'] : [main]) { const g = s === 'r' ? -1 : 1, goal = add(add(o['arm_' + s], s === 'r' ? hr : hl), mul([g * .004, .007, .004], br)), r = arm(o['arm_' + s], o['fore_' + s], o['hand_' + s], goal, [g * .6, -.5, -.8]); put(p, B['arm_' + s], r[0]); put(p, B['fore_' + s], r[1]) }
    for (const w of grip.pair ? [1, -1] : [1]) { const x = norm([x0[0] * w, x0[1] + .025 * br, x0[2]]), v = [y0[0] * w, y0[1], y0[2]], y = norm(sub(v, mul(x, dot(x, v)))); put(p, w > 0 ? B.weapon : B.weapon2, qmul(C, qcols(x, y, cross(x, y)))) }
  }
  return clip
}
export const hipOf = clip => Array.from(clip.frame(0).slice(N * 4, SIZE))
const RESTS = new WeakMap() // measured once: the bones of a loaded model may have moved by the next time
export function ownOf (nodes, film) { // how long this body's bones are, and where its hips hang when it stands
  let rest = RESTS.get(nodes); if (!rest) { RESTS.set(nodes, rest = {}); for (const [n, o] of Object.entries(nodes)) rest[n] = [o.position.x, o.position.y, o.position.z] }
  return { rest, hip: add(rest.hips, [0, .5 + film.Sword_Idle[0][13] * (len(rest.shin_l) + len(rest.foot_l)), 0]) }
}

// One living body. nodes: its bones, clips: what it can do (idle, walk, run and any blows)
export class Rig {
  constructor (nodes, own, clips, grip = {}) {
    this.n = nodes; this.own = own; this.clips = clips; this.grip = grip; this.pose = new Float32Array(SIZE); this.a = new Float32Array(SIZE); this.b = new Float32Array(SIZE); this.t = Math.random() * 3; this.move = 0; this.gait = 0; this.lead = 0; this.acts = []; this.sway = 0
    for (const o of Object.values(nodes)) o.rotationQuaternion ??= o.rotation.toQuaternion()
    this.update(0, 0, 0)
  }
  // play a blow over the run. whole: the legs do it too, even when it runs. stop: where it waits until go() lets it on
  act (name, { speed = 1, whole = false, hold = false, at = 0, stop = null } = {}) { const clip = this.clips[name]; if (!clip) return; this.acts.forEach(a => a.out = true); this.acts.push({ clip, name, t: at, w: 0, speed, whole, hold, stop, out: false }); if (this.acts.length > 3) this.acts.shift() }
  go () { this.acts.forEach(a => { a.stop = null; a.speed = 1 }) }
  rest () { this.acts.forEach(a => a.out = true) }
  // speed in metres a second, dir: which way it goes, seen from where it looks. size: how tall it is
  update (dt, speed, dir, size = 2) {
    const { a, b, clips: C } = this, idle = C.idle, run = C.run, walk = C.walk ?? run; this.t += dt
    this.move += (clamp(speed / 1.6, 0, 1) - this.move) * ease(dt, 14)
    const back = Math.abs(dir) > 1.9, want = back ? turn(Math.PI, dir) : dir; this.lead += turn(this.lead, clamp(want, -1.45, 1.45)) * ease(dt, 13)
    const fast = smooth(1.6, 3.6, speed), stride = lerp(.62, 1.5, fast) * size * .5 // metres in one second of the film, about
    this.gait += dt * clamp(speed / (stride * 2.1), .55, 1.75) * (back ? -1 : 1)
    idle.sample(this.t, a); if (this.move > .001) { walk.sample(this.gait * walk.length, b); if (fast > 0 && walk !== run) { run.sample(this.gait * walk.length * (run.length / walk.length), this.pose); mixPose(b, this.pose, fast, b) } mixPose(a, b, this.move, a) }
    // the hips and legs point where it runs, the chest gives a little
    const leg = this.lead * this.move, Y = qyaw(leg); put(a, B.hips, qmul(Y, get(a, B.hips))); put(a, B.chest, qmul(qyaw(leg * .3), get(a, B.chest)))
    for (const x of this.acts) {
      x.t += dt * x.speed; if (x.stop != null) x.t = Math.min(x.t, x.stop); const end = x.clip.length; if (!x.hold && x.t > end - .16) x.out = true; x.w = clamp(x.w + (x.out ? -dt / .16 : dt / .06), 0, 1); if (x.w <= 0) continue
      x.clip.sample(Math.min(x.t, end), b); const k = x.w * x.w * (3 - 2 * x.w); mixPose(a, b, k, a, x.whole ? k : k * (1 - this.move))
    }
    this.acts = this.acts.filter(x => !(x.out && x.w <= 0)); this.write(a, dt, speed)
  }
  write (p, dt, speed) {
    const { n, own } = this, o = own.rest, set = (b, q) => n[b].rotationQuaternion.set(q[0], q[1], q[2], q[3]), hips = get(p, B.hips), chest = get(p, B.chest), ho = [p[N * 4], p[N * 4 + 1], p[N * 4 + 2]]
    n.hips.position.set(ho[0], ho[1], ho[2]); set('hips', hips); set('chest', qmul(qinv(hips), chest)); for (const b of ['head', 'arm_l', 'fore_l', 'arm_r', 'fore_r', 'leg_l', 'shin_l', 'foot_l', 'leg_r', 'shin_r', 'foot_r']) set(b, get(p, B[b]))
    this.sway += (clamp(speed * .07, 0, .42) - this.sway) * ease(dt, 7); const c = qaxis([1, 0, 0], this.sway + .04 * Math.sin(this.t * 6) * this.move); set('coat', c); set('coat2', qaxis([1, 0, 0], this.sway * .6))
    const co = add(ho, qrot(hips, o.chest))
    for (const [w, s] of this.grip.pair ? [['weapon', 'r'], ['weapon2', 'l']] : [['weapon', this.grip.left ? 'l' : 'r']]) { // the weapon sits in the fist, wherever the arm has gone
      const q1 = qmul(chest, get(p, B['arm_' + s])), q2 = qmul(q1, get(p, B['fore_' + s])), S = add(co, qrot(chest, o['arm_' + s])), hand = add(add(S, qrot(q1, o['fore_' + s])), qrot(q2, o['hand_' + s])), q = get(p, B[w]), at = add(hand, qrot(q2, this.grip.fist ?? [0, -.055, .015])); n[w].position.set(at[0], at[1], at[2]); set(w, q)
    }
  }
}
