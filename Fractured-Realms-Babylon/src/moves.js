// Which movement goes with which weapon, and with which monster. Built when a body is loaded.
import { blow, carry, fromGroup, ownOf, hipOf } from './rig.js'
import { WEAPONS } from './data.js'

const LOOSE = [.075, -.265, .035]
// the right hand from its shoulder, where the weapon points, its upper side, the left hand from its shoulder
const STAND = {
  kiln: [[-.055, -.115, .165], [.2, .5, .85], [0, .85, -.5], [.05, -.06, .185]], cutters: [[-.09, -.21, .11], [-.35, .62, .7], [0, .7, -.7], [.09, -.21, .11]], blade: [[-.09, -.2, .13], [-.36, .9, .22], [.3, .1, -.9], LOOSE], rapier: [[-.09, -.19, .13], [-.62, .62, .48], [0, .6, -.7], [.12, -.15, -.02]],
  spear: [[-.03, -.16, .17], [-.38, .9, .2], [0, .2, -1], LOOSE], scythe: [[.02, -.24, .13], [.12, .97, .1], [1, -.1, .25], LOOSE], maul: [[0, -.17, .17], [-.5, .68, -.5], [.5, .7, .4], LOOSE], anchor: [[0, -.17, .17], [-.5, .68, -.5], [.5, .7, .4], LOOSE], staff: [[0, -.12, .18], [-.4, .9, .15], [0, .2, -1], LOOSE], needle: [[-.09, -.23, .08], [-.42, -.6, .65], [0, .7, .7], [.05, -.17, .15]],
  bell: [[-.05, -.17, .17], [-.2, 0, 1], [0, 1, 0], LOOSE], prism: [[-.07, -.13, .18], [-.25, .9, .35], [0, .3, -.9], [.06, -.18, .15]], bow: [[-.075, -.265, .035], [.5, -.1, .85], [-.25, .95, .1], [.09, -.2, .13]], crossbow: [[0, -.2, .12], [.45, -.2, .85], [0, 1, 0], LOOSE], pole: [[-.03, -.16, .17], [-.3, .93, .2], [0, .2, -1], LOOSE], censer: [[-.09, -.12, .15], [-.3, -.75, .5], [0, .7, .7], LOOSE],
  candles: [[-.05, -.12, .18], [-.12, .97, .2], [1, .1, 0], LOOSE], shards: [[-.09, -.21, .11], [-.35, .62, .7], [0, .7, -.7], LOOSE], pavise: [[.02, -.16, .19], [.05, .05, 1], [0, 1, 0], LOOSE], owl: [[-.1, -.2, .1], [-.5, -.1, .85], [0, 1, 0], LOOSE], shears: [[-.03, -.2, .15], [.45, .55, .7], [0, .7, -.7], LOOSE], whip: [[-.09, -.21, .1], [-.35, -.35, .85], [0, .9, .4], [.05, -.17, .15]],
  clapper: [[0, -.17, .17], [-.5, .68, -.5], [.5, .7, .4], LOOSE], fork: [[-.03, -.16, .17], [-.3, .9, .3], [1, .1, .2], LOOSE], brush: [[-.03, -.16, .17], [-.38, .9, .2], [0, .2, -1], LOOSE], drafts: [[-.03, -.13, .18], [.1, 0, 1], [0, 1, 0], [0, -.12, .17]], wheel: [[0, -.2, .13], [.35, .1, .9], [0, 1, 0], LOOSE], telescope: [[0, -.16, .13], [.35, .25, .85], [0, 1, 0], LOOSE], blowpipe: [[0, -.16, .17], [.35, .45, .8], [0, 1, 0], LOOSE], greatpane: [[0, -.18, .16], [-.5, .7, -.45], [.5, .7, .4], LOOSE] }
export const GRIP = { kiln: { pair: 1 }, cutters: { pair: 1 }, bow: { left: 1 } }
const p = { point: 1 }, t = { turn: 1 }, m = { mirror: 1 }, A = 'Sword_Regular_A', B = 'Sword_Regular_B', C = 'Sword_Regular_C', HA = 'Sword_Heavy_A', HB = 'Sword_Heavy_B', HC = 'Sword_Heavy_C', HD = 'Sword_Heavy_D', LA = 'Sword_Light_A', LB = 'Sword_Light_B', LC = 'Sword_Light_C', UP = 'Sword_UpperCut', GP = 'Sword_GroundPound', DA = 'Sword_Dash', X = 'Punch_Cross', H = 'Melee_Hook', O = 'OverhandThrow'
// atk: blow after blow, dash: out of a dash, sp: the special, two: how far down the shaft the other hand holds
const PLAN = {
  kiln: { atk: [['Punch_Jab'], [X], [H], ['Melee_Uppercut']], dash: [H], sp: ['Melee_Uppercut'] }, blade: { atk: [[A], [B], [C]], dash: [DA], sp: [LC, t] }, cutters: { atk: [[LA], [LB], [LA, m], [LB, m], [LC, t]], dash: [DA, t], sp: [UP] }, spear: { atk: [[DA, p], [H, p], [HC, t]], dash: [X, p], sp: [X, p], two: -.24 }, rapier: { atk: [[X, p], [H, p], [X, p], [DA]], dash: [X, p], sp: ['Sword_Light_D'] }, scythe: { atk: [[HA], [HB], [HC, t]], dash: [HA], sp: [HC, t], two: .26, flip: 1 },
  maul: { atk: [[HD]], dash: [GP], sp: [GP], two: -.2 }, anchor: { atk: [[HA], [HB], [HD]], dash: [HC, t], sp: [GP], two: -.16 }, pole: { atk: [[DA, p], [UP], [HC, t]], dash: [X, p], sp: [HD], two: -.24 }, censer: { atk: [[A], [B], [C, t]], dash: [LC, t], sp: [C, t] }, pavise: { atk: [['punch'], ['hook'], ['over']], dash: ['punch'], sp: ['punch'] }, shears: { atk: [[DA, p], [HA], [HD]], dash: [X, p], sp: [X, p], two: -.14 },
  whip: { atk: [[A], [B], ['Sword_Light_D']], dash: [LC, t], sp: [O] }, clapper: { atk: [[HA], [HB], [HD]], dash: [HC, t], sp: [GP], two: -.14 }, fork: { atk: [[DA, p], [UP], [H, p]], dash: [X, p], sp: [X, p], two: -.2 }, brush: { atk: [[HB], [HA], [HC, t]], dash: [HC, t], sp: [UP], two: -.26 }, wheel: { atk: [['jab'], ['low'], ['jab'], ['low'], ['jab'], ['over']], dash: ['jab'], sp: ['low'], two: -.09 }, greatpane: { atk: [[HA], [HB], [HD]], dash: [HC, t], sp: [GP], two: -.11 },
  staff: { atk: [[O]], two: -.18 }, needle: { atk: [[O], [LB]] }, bell: { atk: [[LA], [LB]] }, prism: { atk: [['Spell_Simple_Shoot']] }, crossbow: { atk: [['Pistol_Shoot', { aim: 1 }]], two: .17 }, candles: { atk: [[O], [LA]] }, shards: { atk: [[O], [LB]] }, owl: { atk: [[O]] }, drafts: { atk: [[LB], [LA]] }, telescope: { atk: [['Pistol_Shoot', { aim: 1 }]], two: .17 }, blowpipe: { atk: [['Pistol_Shoot', { aim: 1 }]], two: -.2 } }

// loops and reactions that came with a model. from: another body they were made for
function base (g, own, stand, grip, from) {
  const off = from ? [0, 1, 2].map(i => own.rest.hips[i] - from.hips[i]) : undefined, C = {}; for (const k of ['idle', 'walk', 'run', 'hit', 'death', 'dash', 'cheer', 'cast']) C[k] = fromGroup(g[k], k === 'idle' || k === 'walk' || k === 'run', off)
  carry(C.idle, own, stand, true, grip); carry(C.walk, own, stand, false, grip); carry(C.run, own, stand, false, grip); own.hip = hipOf(C.idle); return C
}
export function heroMoves (stock, film, w, moves) {
  const own = ownOf(stock.nodes, film), rest = moves && ownOf(moves.nodes, film).rest, grip = GRIP[w] ?? {}, C = base(moves?.clips ?? stock.clips, own, STAND[w], grip, rest), W = WEAPONS[w], P = PLAN[w], S = (a, h, d) => blow(film, own, a[0], h, d, { ...(P?.two != null ? { two: P.two } : {}), ...(P?.flip ? { flip: 1 } : {}), ...a[1] })
  C.throw = blow(film, own, O, .16, .4); C.big = blow(film, own, GP, .45, .9)
  if (w === 'bow') { C.draw = blow(film, own, 'draw', .5, 6, { bow: 1 }); C.atk0 = blow(film, own, 'loose', .04, .22, { bow: 1 }); C.sp = blow(film, own, 'rain', .1, .5, { bow: 1 }); C.rush = C.atk0 } else {
    P.atk.forEach((a, i) => { const [h, d] = W.tm?.[i] ?? (W.k === 'maul' ? [.5, .85] : [.05, Math.min(.3, .8 / W.rate)]); C['atk' + i] = S(a, h, d) }); if (P.dash) C.rush = S(P.dash, .08, .36); C.sp = P.sp ? S(P.sp, .12, .44) : S(P.atk[0], .12, .4) }
  return { own, clips: C, n: P?.atk.length ?? 1 }
}
const claws = { claws: 1 }
export function foeMoves (kind, stock, film) {
  if (!stock.nodes.hips) return null // stiff: it is bent, not moved
  const own = ownOf(stock.nodes, film), S = (n, h, d, o) => blow(film, own, n, h, d, o)
  if (stock.clips.idle) {
    const w = kind === 'halberd' ? 'spear' : 'blade', C = base(stock.clips, own, STAND[w], {}), P = { point: 1, two: -.24 }
    return { own, clips: Object.assign(C, w === 'spear' ? { a: S(DA, .4, .8, P), b: S(HC, .4, .9, { two: -.24 }), c: S(HD, .4, .9, { two: -.24 }) } : { a: S(A, .3, .6), b: S(B, .3, .6), c: S(HD, .4, .9) }) }
  }
  if (kind === 'snuffer') { const two = { two: -.16 }, g = {}, C = { idle: carry(S('Zombie_Idle_Loop', 0, 0, claws), own, STAND.anchor, true, g), walk: carry(S('Zombie_Walk_Fwd_Loop', 0, 0, claws), own, STAND.anchor, false, g), hit: S('Hit_Chest', .1, .3), sweep0: S(HA, .5, 1.1, two), sweep1: S(HB, .5, 1.1, two), smash: S(HD, .5, 1.1, two), spin: S(HC, .5, 1.1, { ...two, turn: 1 }), leap: S(GP, .5, 1.1, two), breath: S('Zombie_Bite', .6, 3) }; C.run = C.walk; return { own, clips: C } }
  const swords = { regulator: 'blade', isaude: 'scythe' }[kind]
  if (swords) { const g = kind === 'regulator' ? { pair: 1 } : {}, o = kind === 'regulator' ? g : { two: .26, flip: 1 }, L = kind === 'regulator' ? [A, B] : [HA, HB], C = { idle: carry(S('Zombie_Idle_Loop', 0, 0, claws), own, STAND[swords], true, g), walk: carry(S('Zombie_Walk_Fwd_Loop', 0, 0, claws), own, STAND[swords], false, g), hit: S('Hit_Chest', .1, .3), sweep0: S(L[0], .5, 1.1, o), sweep1: S(L[1], .5, 1.1, o), stab: S(DA, .5, 1.1, o), smash: S(HD, .5, 1.1, o), spin: S(HC, .5, 1.1, { ...o, turn: 1 }), leap: S(GP, .5, 1.1, o), breath: S('Spell_Simple_Shoot', .5, 1.6) }; C.run = C.walk; return { own, clips: C } }
  if (['scrawl', 'cat', 'draft'].includes(kind)) { const C = { idle: S('Zombie_Idle_Loop', 0, 0, claws), walk: S('Zombie_Walk_Fwd_Loop', 0, 0, claws), run: S('Zombie_Run_Fwd_Loop', 0, 0, claws), hit: S('Hit_Chest', .1, .3, claws), sweep0: S(kind === 'cat' ? H : 'Zombie_Scratch', .5, 1.1, claws), sweep1: S(kind === 'cat' ? H : 'Zombie_Scratch', .5, 1.1, { ...claws, ...m }), stab: S(X, .5, 1.1, claws), smash: S(GP, .5, 1.1, claws), spin: S(H, .5, 1.1, { ...claws, turn: 1 }), leap: S(GP, .5, 1.1, claws), breath: S('Zombie_Bite', .6, 2, claws), cast: S('Spell_Simple_Shoot', .5, 1.2, claws) }; return { own, clips: C } }
  return { own, clips: { idle: S('Zombie_Idle_Loop', 0, 0, claws), walk: S('Zombie_Walk_Fwd_Loop', 0, 0, claws), run: S('Zombie_Run_Fwd_Loop', 0, 0, claws), hit: S('Hit_Chest', .1, .3, claws), a: S('Zombie_Scratch', .35, .7, claws), b: S('Zombie_Scratch', .35, .7, { ...claws, ...m }), c: S('Zombie_Bite', .4, .8, claws), throw: S(O, .35, .7, claws), cast: S('Spell_Simple_Shoot', .3, .8, claws) } }
}
