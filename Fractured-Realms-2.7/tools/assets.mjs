// Takes what the browser needs out of the Godot project and makes it light: fewer corners, smaller pictures, mp3 sound.
import { NodeIO } from '@gltf-transform/core'
import { weld, simplify, prune, dedup, quantize } from '@gltf-transform/functions'
import { KHRMeshQuantization } from '@gltf-transform/extensions'
import { MeshoptSimplifier } from 'meshoptimizer'
import sharp from 'sharp'
import { execFileSync } from 'node:child_process'
import { mkdirSync, copyFileSync, writeFileSync, readFileSync, statSync } from 'node:fs'
const SRC = process.env.GODOT || '../Fractured-Realms/godot/game', OUT = 'public/a'
mkdirSync(OUT, { recursive: true }); await MeshoptSimplifier.ready
const io = new NodeIO().registerExtensions([KHRMeshQuantization])
const kb = f => Math.round(statSync(f).size / 1024) + ' KB'
// name: [file, triangles to keep]
const MODELS = { lamplighter: ['hero/lamplighter', 12000], knight: ['foe/knight', 7000], halberd: ['foe/halberd', 7000], wickless: ['foe/wickless', 7000], snuffer: ['foe/snuffer', 8000], lampeater: ['foe/lampeater', 4000], jelly: ['foe/jelly', 3000], statue: ['hero/watcher', 2600],
  blade: ['prop/blade', 1700], spear: ['prop/spear', 1400], anchor: ['prop/anchor', 2300] }
const quiet = { debug() {}, info() {}, warn: console.warn, error: console.error }
for (const [n, [f, tris]] of Object.entries(MODELS)) {
  const d = await io.read(`${SRC}/${f}.glb`); d.setLogger(quiet)
  if (!process.env.KEEP_CLIPS) for (const a of d.getRoot().listAnimations()) if (!['idle', 'walk', 'run', 'hit', 'death', 'dash', 'cast', 'cheer', 'parry'].includes(a.getName()) || !['lamplighter', 'knight'].includes(n)) a.dispose() // blows come from swings.json
  const count = () => d.getRoot().listMeshes().flatMap(m => m.listPrimitives()).reduce((s, p) => s + (p.getIndices() ?? p.getAttribute('POSITION')).getCount() / 3, 0), had = count()
  await d.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: Math.min(1, tris / had), error: .02 }), dedup(), prune({ keepLeaves: true, keepAttributes: true }), quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12, quantizeWeight: 8, pattern: /^(NORMAL|TEXCOORD_0|WEIGHTS_0)$/ }))
  await io.write(`${OUT}/${n}.glb`, d); console.log(n, had, '->', count(), kb(`${OUT}/${n}.glb`))
}
// name: [file, width, quality]
const PICS = { 'm-lamplighter': ['hero/m-lamplighter', 2048, 84], 'm-knight': ['foe/m-knight', 1024, 84], 'm-halberd': ['foe/m-halberd', 1024, 84], 'm-wickless': ['foe/m-wickless', 2048, 84], 'm-snuffer': ['foe/m-snuffer', 1024, 86], 'm-lampeater': ['foe/m-lampeater', 1024, 82], 'm-jelly': ['foe/m-jelly', 512, 82],
  't-blade': ['prop/t-blade', 512, 84], 't-spear': ['prop/t-spear', 512, 84], 't-anchor': ['prop/t-anchor', 512, 84],
  floor: ['tex/floor', 2048, 78], floor_n: ['tex/floor_n', 1024, 80], block: ['tex/block', 1024, 80], block_n: ['tex/block_n', 1024, 78], up_nave: ['tex/up_nave', 1024, 80], far: ['tex/far-drowned', 3072, 84],
  flame: ['fire/flame', 1024, 76], burst: ['fire/burst', 1024, 76], logo: ['ui/logo', 1000, 86], face: ['ui/p-lamplighter', 480, 82] }
for (const [n, [f, w, q]] of Object.entries(PICS)) { await sharp(`${SRC}/${f}.webp`).resize({ width: w, height: w === 2048 && n === 'm-wickless' ? 1024 : undefined, withoutEnlargement: false }).webp({ quality: q, alphaQuality: 90 }).toFile(`${OUT}/${n}.webp`) }
for (const i of [35, 33, 19, 7, 5, 8, 10, 6, 32, 0, 1, 2, 3, 4]) copyFileSync(`${SRC}/ui/i${i}.webp`, `${OUT}/i${i}.webp`)
for (const f of ['grenze', 'a5', 'a8']) copyFileSync(`${SRC}/ui/${f}.ttf`, `${OUT}/${f}.ttf`)
const snd = [...'boom0 boom1 dash0 dash1 die0 fell0 fell1 finish0 finish1 fire0 growl0 growl1 growl2 heavy0 heavy1 hit0 hit1 hit2 hit3 hurt0 hurt1 mend0 parry0 pickup0 power0 roar_drowned shatter0 shatter1 shot0 slam0 slam1 step0 step1 step2 step3 swing0 swing1 swing2 swing3 tick ui0 bell0 crit0'.split(' ')]
for (const s of snd) execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `${SRC}/snd/${s}.wav`, '-ac', '1', '-b:a', '80k', `${OUT}/${s}.mp3`])
for (const [n, s] of [['music_walk', 'snd/music_walk'], ['music_battle', 'snd/music_battle'], ['music_boss', 'snd/music_boss_drowned'], ['v_boss', 'vo/b_drowned'], ['v_hero', 'vo/h_lamplighter'], ['v_e0', 'vo/e_drowned0'], ['v_e1', 'vo/e_drowned1']]) execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `${SRC}/${s}.ogg`, '-b:a', '112k', `${OUT}/${n}.mp3`])
// the recorded blows (Quaternius, CC0), only the ones used here
const all = JSON.parse(readFileSync(`${SRC}/hero/swings.json`)), use = 'Sword_Idle Sword_Regular_A Sword_Regular_A_Rec Sword_Regular_B Sword_Regular_B_Rec Sword_Regular_C Sword_Heavy_A Sword_Heavy_A_Rec Sword_Heavy_B Sword_Heavy_B_Rec Sword_Heavy_C Sword_Heavy_C_Rec Sword_Heavy_D Sword_Light_C Sword_Light_C_Rec Sword_UpperCut Sword_GroundPound Sword_Dash Punch_Cross Melee_Hook Melee_Hook_Rec OverhandThrow Spell_Simple_Shoot Hit_Chest Zombie_Scratch Zombie_Bite Zombie_Idle_Loop Zombie_Walk_Fwd_Loop Zombie_Run_Fwd_Loop'.split(' ')
writeFileSync(`${OUT}/swings.json`, JSON.stringify(Object.fromEntries(use.map(k => [k, all[k]])))); console.log('swings', kb(`${OUT}/swings.json`))
