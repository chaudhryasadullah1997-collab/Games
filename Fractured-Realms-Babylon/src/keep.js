// What stays between two runs: glass, what you bought, forged, wear and set, and what all of it does to you.
import { BUY, COATS, LOCKED, LEARN, PANES, BRIDGES } from './wares.js'
import { HEROES } from './data.js'

export const FORGE = 10, MOST = 20, BASE = { mode: 'Normal', fine: 'Auto', fx: .8, music: .5, vo: .9, shake: 1, cam: 1, zoom: 1, nums: true, ink: true, map: true, thumb: .5, aim: true, rumble: .8, dead: .18, names: 0, best: 0, fps: false, hero: 'lamplighter', realm: 'drowned', arms: {}, spells: {}, glass: 0, up: {}, free: [], forge: {}, coat: 'wool', coats: [], pattern: [], pts: 0, vows: [], runs: [], used: {}, tot: { runs: 0, won: 0, kills: 0, time: 0, glass: 0 }, said: {}, mem: {}, ends: {}, told: [] }
// a save from an older version, or a broken one, must never stop the game
export function load () { let o; try { o = JSON.parse(localStorage.getItem('fr28')) } catch { } const S = structuredClone(BASE); for (const k in o ?? {}) if (!(k in BASE) || (typeof o[k] === typeof BASE[k] && Array.isArray(o[k]) === Array.isArray(BASE[k]))) S[k] = o[k]; S.tot = { ...BASE.tot, ...S.tot }; if (!HEROES[S.hero]) S.hero = 'lamplighter'; for (const h in S.arms) if (!owned(S, S.arms[h])) delete S.arms[h]; return S }

const pay = (S, n) => { if (S.glass < n) return false; S.glass -= n; return true }
export const price = (S, k) => Math.floor(BUY[k].c * (1 + .8 * (S.up[k] ?? 0)))
export const buy = (S, k) => (S.up[k] ?? 0) < BUY[k].m && pay(S, price(S, k)) && !!(S.up[k] = (S.up[k] ?? 0) + 1)
export const owned = (S, w) => !LOCKED[w] || S.free.includes(w)
export const unlock = (S, w) => !owned(S, w) && pay(S, LOCKED[w]) && !!S.free.push(w)
export const heat = lv => 12 + 8 * lv
export const forge = (S, w) => owned(S, w) && (S.forge[w] ?? 0) < FORGE && pay(S, heat(S.forge[w] ?? 0)) && !!(S.forge[w] = (S.forge[w] ?? 0) + 1)
export const hasCoat = (S, k) => S.coats.includes(k) || (COATS[k].need ? S.tot.won > 0 : !COATS[k].c)
export function wear (S, k) { if (!hasCoat(S, k)) { if (COATS[k].need || !pay(S, COATS[k].c)) return false; S.coats.push(k) } S.coat = k; return true }
// what a weapon has learned while you used it
export const skill = (S, w) => LEARN.filter(q => (S.used[w] ?? 0) >= q[0]).length

// ---- the pattern: six arms of four panes, and six bridges between them. '03' is the first arm, third pane; 'b0' the first bridge ----
export const ALL = [0, 1, 2, 3, 4, 5].flatMap(a => ['b' + a, ...[1, 2, 3, 4].map(r => `${a}${r}`)])
export const arm = id => +(id[0] === 'b' ? id[1] : id[0]), depth = id => id[0] === 'b' ? 2 : +id[1], isKey = id => id[0] !== 'b' && id[1] === '4', cost = id => isKey(id) ? 2 : 1
export function about (id) { if (id[0] === 'b') { const [n, t, e] = BRIDGES[arm(id)]; return { n, t, e } } const A = PANES[arm(id)]; if (isKey(id)) { const [key, n, t, but, e, i] = A.key; return { key, n, t, but, e, i } } const [n, t, e] = A.s[depth(id) - 1]; return { n, t, e } }
export function links (id) { const a = arm(id); if (id[0] === 'b') return [`${a}2`, `${(a + 1) % 6}2`]; const L = [depth(id) - 1, depth(id) + 1].filter(r => r > 0 && r < 5).map(r => `${a}${r}`); if (depth(id) === 2) L.push('b' + a, 'b' + (a + 5) % 6); return L }
export const left = S => S.pts - S.pattern.reduce((s, id) => s + cost(id), 0)
// does every pane hang on to the middle?
export function holds (T) { const seen = T.filter(id => id[0] !== 'b' && depth(id) === 1), go = [...seen]; while (go.length) for (const n of links(go.pop())) if (T.includes(n) && !seen.includes(n)) { seen.push(n); go.push(n) } return seen.length === T.length }
export const can = (S, id) => !S.pattern.includes(id) && left(S) >= cost(id) && holds([...S.pattern, id])
export function set (S, id) { const T = S.pattern; if (T.includes(id)) { const L = T.filter(x => x !== id); if (!holds(L)) return false; S.pattern = L } else if (can(S, id)) T.push(id); else return false; return true }
export const sum = S => { const R = {}; for (const id of S.pattern) { const q = about(id); for (const k in q.e) R[k] = (R[k] ?? 0) + q.e[k]; if (q.key) R[q.key] = 1 } return R }

// how you go in. H: { hp, da } of the hero
export function outfit (S, H, vows = S.vows) {
  const n = k => S.up[k] ?? 0, C = COATS[hasCoat(S, S.coat) ? S.coat : 'none'], P = sum(S), v = k => vows.includes(k), add = (k, c = k) => (C[c] ?? 0) + (P[k] ?? 0)
  const mhp = Math.max(20, Math.round((H.hp * 1.2 + 12 * n('hp') + add('hp')) * (1 + (P.life ?? 0)) * (v('thin') ? .5 : 1)))
  return { mhp, rule: P, most: v('dry') ? 1 : 5 + n('flasks'), flasks: v('dry') ? 1 : Math.max(1, 2 + n('flasks') - (P.pour ? 1 : 0)), revive: n('revive'),
    up: { dmg: (1 + .05 * n('dmg') + add('dmg')) * (P.slow ? .85 : 1), speed: 1 + .03 * n('speed') + add('speed', 'sp'), area: 1 + add('area'), cd: 1 - add('cd'), leech: add('leech'), crit: .08 + .03 * n('crit') + add('crit'), dash: Math.max(1, H.da + n('dash') + add('dash')), take: 1 + add('take'), dot: 1 + add('dot'), kn: 1 + add('kn'), po: 1 + add('po'), fuse: 1 + .1 * n('ult') + add('fuse'), glass: 1 + add('glass'), sip: .06 * n('flask') } }
}
// a line in the book. Newest first, twelve at most
export function note (S, r) { S.runs = [r, ...S.runs].slice(0, 12); const T = S.tot; T.runs++; T.won += +r.won; T.kills += r.kills; T.time += r.time; T.glass += r.glass }
