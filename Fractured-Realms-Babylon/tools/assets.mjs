// Takes what the browser needs out of the Godot project and makes it light: fewer corners, smaller pictures, mp3 sound.
// Everything lands in a folder of public/a: core (always loaded), h-NAME (one hero with three weapons), knight, r-NAME (one realm). The game loads a folder when it needs it.
import { NodeIO } from '@gltf-transform/core'
import { weld, simplify, prune, dedup, quantize } from '@gltf-transform/functions'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { MeshoptSimplifier } from 'meshoptimizer'
import sharp from 'sharp'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, copyFileSync, writeFileSync, readFileSync, rmSync, readdirSync, statSync } from 'node:fs'
import { HEROES, REALMS } from '../src/data.js'
import { LAND, LINES } from '../src/tale.js'
const SRC = process.env.GODOT || '../Fractured-Realms/godot/game', OUT = 'public/a'
// name folders to make only those again: node tools/assets.mjs guest
const only = process.argv.slice(2), want = p => !only.length || only.includes(p.split('/')[0]); if (!only.length) rmSync(OUT, { recursive: true, force: true }); await MeshoptSimplifier.ready
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS), quiet = { debug () {}, info () {}, warn: console.warn, error: console.error }
const to = p => { mkdirSync(`${OUT}/${p}`.replace(/\/[^/]*$/, ''), { recursive: true }); return `${OUT}/${p}` }
const LOOPS = ['idle', 'walk', 'run', 'hit', 'death', 'dash', 'cast', 'cheer'] // the blows come from swings.json
async function model (out, from, tris, clips = false, bones = false) {
  if (!want(out)) return
  const d = await io.read(`${SRC}/${from}.glb`), R = d.getRoot(); d.setLogger(quiet)
  for (const a of R.listAnimations()) if (!clips || !LOOPS.includes(a.getName())) a.dispose()
  for (const m of R.listMaterials()) m.dispose(); for (const t of R.listTextures()) t.dispose()
  if (bones) for (const n of R.listNodes()) { n.setMesh(null); n.setSkin(null) }
  const count = () => R.listMeshes().flatMap(m => m.listPrimitives()).reduce((s, p) => s + (p.getIndices() ?? p.getAttribute('POSITION')).getCount() / 3, 0), had = count()
  await d.transform(weld(), ...(had > tris ? [simplify({ simplifier: MeshoptSimplifier, ratio: tris / had, error: .02 })] : []), dedup(), prune({ keepLeaves: true, keepAttributes: true }), quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12, quantizeWeight: 8, pattern: /^(NORMAL|TEXCOORD_0|WEIGHTS_0)$/ }))
  await io.write(to(out + '.glb'), d); console.log(out, had, '->', count())
}
const pic = (out, from, width, quality = 82, height) => want(out) && sharp(`${SRC}/${from}.webp`).resize({ width, height, withoutEnlargement: true }).webp({ quality, alphaQuality: 90 }).toFile(to(out + '.webp'))
const mp3 = (out, from, rate, mono) => want(out) && execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `${SRC}/${from}`, ...(mono ? ['-ac', '1'] : []), '-b:a', rate, to(out + '.mp3')])
const weapon = async (g, w) => { await model(`${g}/${w}`, `prop/${w}`, 2400); await pic(`${g}/${w}`, `prop/t-${w}`, 512, 82) }

// ---- heroes ----
for (const [h, H] of Object.entries(HEROES)) {
  await model(`h-${h}/body`, `hero/${h}`, 10000, true); await pic(`h-${h}/body`, `hero/m-${h}`, 1536, 82); mp3(`h-${h}/voice`, `vo/h_${h}.ogg`, '96k')
  if (h === 'glassblower') await model('h-glassblower/moves', 'hero/kilnmoves', 1e9, true, true)
  for (const w of H.arms) { await weapon(`h-${h}`, w); await pic(`core/w-${w}`, `ui/w-${w}`, 160, 84) } await pic(`core/p-${h}`, `ui/p-${h}`, 256, 82)
}
// ---- monsters: [file, corners to keep, width of its picture] ----
const FOES = { knight: { knight: [7000, 1024, true], halberd: [7000, 1024] }, 'r-drowned': { wickless: [7000, 1024], lampeater: [4000, 1024], jelly: [3000, 512], spider: [2400, 512], snuffer: [8000, 1024] },
  'r-forge': { ant: [4500, 768], spark: [2600, 512], ram: [6000, 768], bob: [9000, 1024] }, 'r-quiet': { listener: [5000, 768], gazer: [6500, 768], goat: [5000, 768], metronome: [4000, 768], choir: [11000, 1024] }, 'r-space': { comet: [2600, 512], voidjelly: [4000, 768], starmoth: [4000, 768], pull: [4000, 768], sentry: [5000, 768], orrery: [9000, 1024] },
  'r-clock': { guard: [6000, 768, true, 'foe/knight', 'foe/m-brass'], pike: [6000, 768, true, 'foe/halberd', 'foe/m-brass'], beetle: [4000, 768], panther: [4500, 768], owlet: [3600, 768], regulator: [9000, 1024] }, 'r-kitchen': { amberant: [3600, 768], sting: [3600, 512], weaver: [5000, 768], step: [8000, 1024] },
  'r-library': { folded: [3600, 768], inkpot: [3000, 512], bookmaw: [5500, 768], censor: [6500, 768], tale: [8000, 1024] }, 'r-arena': { blot: [3000, 512], scribble: [4500, 768], papercrane: [2600, 512, false, 'foe/crane', 'foe/m-crane'], compass: [5000, 768], scrawl: [8000, 1024] },
  'r-city': { stray: [3000, 512], walker: [6000, 768], runner: [6000, 768], buzz: [3000, 512], cat: [9000, 1024] }, 'r-page': { imp: [4500, 768], bat: [2600, 512], crane: [2600, 512], draft: [9000, 1024] }, 'r-fall': { moth: [3600, 768], wasp: [3000, 512], crow: [4000, 768], chandelier: [8000, 1024] }, 'r-window': { isaude: [10000, 1024, false, 'hero/isaude', 'hero/m-isaude'] } }
for (const [g, L] of Object.entries(FOES)) for (const [k, [t, w, clips, from, skin]] of Object.entries(L)) { await model(`${g}/${k}`, from ?? `foe/${k}`, t, !!clips); await pic(`${g}/${k}`, skin ?? `foe/m-${k}`, w, 84) }
for (const [k, t] of [['nest', 3000], ['thief', 5000], ['scarecrow', 5000], ['keeper', 6000]]) { await model(`guest/${k}`, `foe/${k}`, t); await pic(`guest/${k}`, `foe/m-${k}`, 768, 82) } for (const [k, t] of [['chest', 1800], ['fountain', 2600]]) { await model(`guest/${k}`, `prop/${k}`, t); await pic(`guest/${k}`, `prop/t-${k}`, 512, 82) }
await weapon('knight', 'blade'); await weapon('knight', 'spear'); await weapon('r-drowned', 'anchor'); await weapon('r-window', 'scythe')
// ---- what stands about ----
await model('core/statue', 'hero/watcher', 2600); for (const [g, n, f, t] of [['r-forge', 'crucible', 'prop/crucible', 3000], ['r-quiet', 'bigbell', 'prop/bigbell', 2600], ['r-quiet', 'tree', 'kit/tree_dead_large', 900], ['r-quiet', 'grave', 'kit/grave_A', 700], ['r-space', 'arch', 'kit/arch', 900], ['r-space', 'scope', 'prop/scope', 2600], ...[['lights', 'trafficlight_A', 400], ['hydrant', 'firehydrant', 500], ['bench', 'bench', 400], ['dumpster', 'dumpster', 400]].map(([n, f, t]) => ['r-city', n, 'kit/' + f, t])]) await model(`${g}/${n}`, f, t)
// with a picture of their own
for (const [g, n, f, p, t] of [['r-city', 'taxi', 'prop/taxi', 'prop/t-taxi', 3000], ['r-kitchen', 'bread', 'prop/bread', 'prop/t-bread', 1200], ['r-kitchen', 'nut', 'prop/nut', 'prop/t-nut', 1200], ['r-kitchen', 'foot', 'foe/step', 'foe/m-step', 5000], ['r-fall', 'lustre', 'prop/lustre', 'prop/t-lustre', 2200]]) { await model(`${g}/${n}`, f, t); await pic(`${g}/${n}`, p, 512, 82) }
for (const [out, from, w] of [['r-clock/clock_floor', 'clock_floor', 1536], ['r-clock/clock_floor_n', 'clock_floor_n', 1024], ['r-clock/glass', 'clock_glass', 1024], ['r-kitchen/tiles', 'tiles', 1536], ['r-kitchen/tiles_n', 'tiles_n', 1024], ['r-library/pages', 'pages', 2048], ['r-library/glass', 'lib_glass', 512], ['r-window/rose', 'rose', 1024], ['r-page/near', 'near-town', 2048], ['r-fall/near', 'near-shaft', 2048]]) await pic(out, 'tex/' + from, w, 80)
// ---- realms ----
// what has no sound of its own borrows one: the walk and the last battle
const snd = (n, or) => existsSync(`${SRC}/snd/${n}`) ? `snd/${n}` : `snd/${or}`
for (const r of Object.keys(REALMS)) { await pic(`r-${r}/far`, { page: 'tex/bg-town', fall: 'tex/bg-shaft' }[r] ?? `tex/far-${r}`, 3072, 82); await pic(`core/r-${r}`, `ui/r-${r}`, 480, 80); mp3(`r-${r}/music_boss`, snd(`music_boss_${r}.ogg`, 'music_boss.ogg'), '96k'); if (existsSync(`${SRC}/snd/music_${r}.ogg`)) mp3(`r-${r}/music`, `snd/music_${r}.ogg`, '96k'); mp3(`r-${r}/roar`, snd(`roar_${r}.wav`, 'roar0.wav'), '80k', true); mp3(`r-${r}/v_boss`, `vo/b_${r}.ogg`, '96k') }
// ---- the story: landmarks and voices with their realm, the glazier with the workshop, the film by itself ----
for (const r of Object.keys(REALMS)) { for (const n of new Set((LAND[r] ?? []).flatMap(q => q[1] === 'coat' ? ['coat', 'redcoat'] : [q[1]]))) { await model(`r-${r}/l-${n}`, `prop/${n}`, 3000); if (existsSync(`${SRC}/prop/t-${n}.webp`)) await pic(`r-${r}/l-${n}`, `prop/t-${n}`, 512, 80) } for (const k of [`e_${r}0`, `e_${r}1`, `m_${r}`]) if (LINES[k]) mp3(`r-${r}/${k}`, `vo/${k}.ogg`, '64k', true) }
for (const k of Object.keys(LINES)) if (/^(g_|i\d|end_)/.test(k)) mp3(`home/${k}`, `vo/${k}.ogg`, '64k', true); mp3('home/music_hub', 'snd/music_hub.ogg', '96k')
if (want('film')) execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `${SRC}/vid/intro.ogv`, '-an', '-vf', 'scale=960:-2', '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', to('film/intro.mp4')])
// ---- always there ----
for (const [n, f, w, q, h] of [['floor', 'tex/floor', 2048, 78], ['floor_n', 'tex/floor_n', 1024, 80], ['block', 'tex/block', 1024, 80], ['block_n', 'tex/block_n', 1024, 78], ['up_nave', 'tex/up_nave', 1024, 80], ['flame', 'fire/flame', 1024, 76], ['burst', 'fire/burst', 1024, 76], ['logo', 'ui/logo', 1000, 86]]) await pic(`core/${n}`, f, w, q, h)
for (let i = 0; i < 38; i++) await pic(`core/i${i}`, `ui/i${i}`, 168, 84); for (const f of ['grenze', 'a5', 'a8']) copyFileSync(`${SRC}/ui/${f}.ttf`, to(`core/${f}.ttf`))
for (const s of 'boom0 boom1 dash0 dash1 die0 fell0 fell1 finish0 finish1 fire0 growl0 growl1 growl2 heavy0 heavy1 hit0 hit1 hit2 hit3 hurt0 hurt1 mend0 parry0 pickup0 power0 shatter0 shatter1 shot0 slam0 slam1 step0 step1 step2 step3 swing0 swing1 swing2 swing3 tick ui0 bell0 crit0 bow0 needle laser0 whoof0'.split(' ')) mp3(`core/${s}`, `snd/${s}.wav`, '80k', true)
mp3('core/music_walk', 'snd/music_walk.ogg', '96k'); mp3('core/music_battle', 'snd/music_battle.ogg', '96k')
// the recorded blows (Quaternius, CC0), only the ones used here, three decimals
const all = JSON.parse(readFileSync(`${SRC}/hero/swings.json`)), use = 'Sword_Idle Sword_Regular_A Sword_Regular_A_Rec Sword_Regular_B Sword_Regular_B_Rec Sword_Regular_C Sword_Heavy_A Sword_Heavy_A_Rec Sword_Heavy_B Sword_Heavy_B_Rec Sword_Heavy_C Sword_Heavy_C_Rec Sword_Heavy_D Sword_Light_A Sword_Light_A_Rec Sword_Light_B Sword_Light_B_Rec Sword_Light_C Sword_Light_C_Rec Sword_Light_D Sword_UpperCut Sword_GroundPound Sword_Dash Punch_Jab Punch_Cross Melee_Hook Melee_Hook_Rec Melee_Uppercut OverhandThrow Spell_Simple_Shoot Pistol_Shoot Hit_Chest Zombie_Scratch Zombie_Bite Zombie_Idle_Loop Zombie_Walk_Fwd_Loop Zombie_Run_Fwd_Loop'.split(' ')
for (const k of use) if (!all[k]) throw new Error('no blow called ' + k)
writeFileSync(to('core/swings.json'), JSON.stringify(Object.fromEntries(use.map(k => [k, all[k].map(f => f.map(v => Math.round(v * 1000) / 1000))]))))
for (const g of readdirSync(OUT)) console.log(g, Math.round(readdirSync(`${OUT}/${g}`).reduce((s, f) => s + statSync(`${OUT}/${g}/${f}`).size, 0) / 1024), 'KB')
// the effects drawn with Effekseer, and the engine that plays them
if (want('efk')) {
  const S = SRC + '/fx/', use = ['effect-materials/ef_holy01', 'effect-materials/ef_lightning01', 'effect-materials/ef_lightning02', 'effect-materials/ef_lightning03', 'effect-materials/ef_parts_hit02', 'sample-material2/Light', 'sample-material2/ToonHit'], seen = new Set()
  const take = f => { if (seen.has(f) || !existsSync(S + f)) return; seen.add(f); copyFileSync(S + f, to('efk/' + f.split('/').pop())); if (/efk(efc|mat)$/.test(f)) { const b = readFileSync(S + f); for (const o of [0, 1]) for (const [m] of b.subarray(o).toString('utf16le').matchAll(/[\w./\\ -]+\.(?:png|efkmodel|efkmat|efkcurve)/g)) take(f.replace(/[^/]*$/, '') + m.trim().replaceAll('\\', '/')) } }
  for (const f of use) take(f + '.efkefc'); copyFileSync('node_modules/@akashic-extension/effekseer-for-akashic-engine/Release/effekseer.wasm', to('efk/engine.wasm')); writeFileSync(to('efk/list.json'), JSON.stringify(readdirSync(OUT + '/efk').filter(f => f !== 'list.json')))
}
// drawn dot by dot (pixelfx by Hugo Duprez, MIT), for The Flat Page. Without loss, or the dots get blurred
for (const n of ['slash', 'spin', 'crit', 'spark', 'boom', 'heal', 'parry', 'slam', 'bolt']) if (want(`r-page/px-${n}`)) await sharp(`${SRC}/px/${n}.png`).webp({ lossless: true, effort: 6 }).toFile(to(`r-page/px-${n}.webp`))
