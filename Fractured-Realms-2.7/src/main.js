// Fractured Realms 2.7, the Drowned Cathedral. Starts everything, keeps the rules of the fight, and watches the speed.
import { Engine } from '@babylonjs/core/Engines/engine.js'
import { Scene } from '@babylonjs/core/scene.js'
import { FreeCamera } from '@babylonjs/core/Cameras/freeCamera.js'
import { DirectionalLight } from '@babylonjs/core/Lights/directionalLight.js'
import { ShadowGenerator } from '@babylonjs/core/Lights/Shadows/shadowGenerator.js'
import { MirrorTexture } from '@babylonjs/core/Materials/Textures/mirrorTexture.js'
import { DefaultRenderingPipeline } from '@babylonjs/core/PostProcesses/RenderPipeline/Pipelines/defaultRenderingPipeline.js'
import { Vector3 } from '@babylonjs/core/Maths/math.vector.js'
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color.js'
import { Plane } from '@babylonjs/core/Maths/math.plane.js'
import { LoadAssetContainerAsync } from '@babylonjs/core/Loading/sceneLoader.js'
import '@babylonjs/core/Culling/ray.js'
import '@babylonjs/core/Rendering/outlineRenderer.js'
import '@babylonjs/core/Rendering/depthRendererSceneComponent.js'
import '@babylonjs/loaders/glTF/2.0/glTFLoader.js'
import '@babylonjs/loaders/glTF/2.0/Extensions/KHR_mesh_quantization.js'
import { fromGroup } from './rig.js'
import { begin, paint, sky, LAMPS } from './art.js'
import { Realm, HALLS } from './realm.js'
import { Fx } from './fx.js'
import { Hero, Foe, Snuffer, KINDS, movesOf, dirTo } from './actors.js'
import { Input } from './input.js'
import { Sound } from './sound.js'
import { Hud, BOONS } from './hud.js'
import { bytes, file } from './files.js'
import { clamp, dist, ease, lerp, pick, rand, turn, TAU } from './math.js'

const MODES = { Easy: { hp: .72, hurt: .6, wait: 1.25, turns: 1 }, Normal: { hp: 1, hurt: 1, wait: 1, turns: 2 }, Hard: { hp: 1.3, hurt: 1.4, wait: .88, turns: 3 } }
// who comes, in which hall, wave after wave
const WAVES = [
  [['knight', 'knight'], ['knight', 'jelly', 'wickless'], ['knight', 'wickless', 'wickless', 'jelly']],
  [['lampeater', 'lampeater', 'wickless'], ['halberd', 'lampeater', 'jelly', 'jelly'], ['halberd', 'knight', 'wickless', 'lampeater', 'lampeater']],
  [['knight', 'knight', 'halberd'], ['wickless', 'wickless', 'wickless', 'jelly', 'jelly'], ['halberd', 'halberd', 'knight', 'lampeater', 'jelly'], ['knight', 'halberd', 'wickless', 'wickless', 'lampeater']],
  [['snuffer']]]
// how fine the picture is. Auto goes up and down by itself
const FINE = [{ n: 'Low', px: .6, shadow: 512, mirror: 0, post: false, sparks: 120, ink: false }, { n: 'Medium', px: .8, shadow: 1024, mirror: 0, post: false, sparks: 200, ink: true }, { n: 'High', px: 1, shadow: 2048, mirror: .4, post: true, sparks: 320, ink: true }]
const phone = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 900

class Game {
  constructor () { this.t = 0; this.state = 'load'; this.casters = []; this.mirrored = []; this.foes = []; this.shots = []; this.tides = []; this.stock = {}; this.pointer = { x: 0, z: 0 }; this.slow = 0; this.slowK = 1; this.pause = 0; this.quake = 0; this.gloom = 0; this.gloomK = 0; this.kills = 0; this.took = 0; this.mode = MODES.Normal; this.pace = []; this.eye = { x: 0, y: 0, z: 0 }; this.hits = 0 }
  async start () {
    let old; try { old = JSON.parse(localStorage.getItem('fr27')) } catch { } const canvas = document.getElementById('view'), save = this.save = { mode: 'Normal', fine: 'Auto', fx: .8, music: .5, best: 0, fps: false, ...old }; this.mode = MODES[save.mode] ?? MODES.Normal
    this.hud = new Hud(this); this.input = new Input(canvas); this.sound = new Sound(); this.sound.vol = { fx: save.fx, music: save.music }
    const E = this.engine = new Engine(canvas, !phone, { preserveDrawingBuffer: false, stencil: false, powerPreference: 'high-performance', audioEngine: false, useHighPrecisionMatrix: false }, false); E.enableOfflineSupport = false
    const S = this.scene = new Scene(E, { useGeometryUniqueIdsMap: true, useMaterialMeshMap: true, useClonedMeshMap: true }); S.useRightHandedSystem = true; S.clearColor = new Color4(.02, .05, .055, 1); S.skipPointerMovePicking = true; S.detachControl(); S.blockMaterialDirtyMechanism = false; S.skipFrustumClipping = false; S.autoClear = true; S.fogEnabled = false; S.imageProcessingConfiguration.isEnabled = false
    this.cam = new FreeCamera('eye', new Vector3(0, 10, 12), S); this.cam.fov = .74; this.cam.minZ = .5; this.cam.maxZ = 420; this.cam.rotationQuaternion = null
    const sun = this.sun = new DirectionalLight('moon', new Vector3(-.42, -.95, .62).normalize(), S); sun.intensity = 1; const M = [.42, .95, -.62], l = Math.hypot(...M); sky.moon = M.map(v => v / l); sun.autoCalcShadowZBounds = false; sun.autoUpdateExtends = false; sun.shadowMinZ = 1; sun.shadowMaxZ = 80
    begin(S); this.level = phone ? 0 : 1; this.ink = true
    // everything is fetched at once, the bar counts what has arrived
    const names = ['lamplighter', 'knight', 'halberd', 'wickless', 'snuffer', 'lampeater', 'jelly', 'statue', 'blade', 'spear', 'anchor'], total = names.length + 1 + 6; let n = 0; const step = () => this.hud.load(++n / total), film = bytes('swings.json').then(b => { step(); return JSON.parse(new TextDecoder().decode(b)) })
    const box = Object.fromEntries(await Promise.all(names.map(async k => { const b = await bytes(k + '.glb'), c = await LoadAssetContainerAsync(new File([b], k + '.glb'), S, { pluginExtension: '.glb' }); step(); return [k, c] }))); this.film = await film
    const mats = { lamplighter: ['char', { tex: 'm-lamplighter', hero: true }], knight: ['char', { tex: 'm-knight' }], halberd: ['char', { tex: 'm-halberd' }], wickless: ['char', { tex: 'm-wickless', grim: .7 }], snuffer: ['char', { tex: 'm-snuffer', grim: .3, glow: .05 }], lampeater: ['char', { tex: 'm-lampeater', glow: .35, bends: true }], jelly: ['ghost', { tex: 'm-jelly', bends: true }], statue: ['stone', { tex: 'block', tint: [1.05, 1.12, 1.08] }], blade: ['char', { tex: 't-blade', glow: .5 }], spear: ['char', { tex: 't-spear', glow: .2 }], anchor: ['char', { tex: 't-anchor', glow: .12 }] }
    for (const k of names) { const c = box[k], nodes = {}; for (const o of c.transformNodes) nodes[o.name] = o; const clips = Object.fromEntries(c.animationGroups.map(g => [g.name, g])); this.stock[k === 'lamplighter' ? 'hero' : k] = { box: c, nodes, clips, mat: paint(k, ...mats[k]) } }
    for (const k of ['hero', 'knight', 'halberd', 'wickless', 'snuffer']) this.stock[k].moves = movesOf(k, this.stock[k], this.film); step()
    this.realm = new Realm(S); this.casters.push(...this.realm.casters); this.fx = new Fx(S, this.realm, { sparks: 320 }); step(); this.statues(); this.rays()
    this.hero = new Hero(this); this.bodies = []; for (const [k, m] of Object.entries({ knight: 3, halberd: 3, wickless: 4, lampeater: 4, jelly: 4 })) for (let i = 0; i < m; i++) this.bodies.push(new Foe(this, k)); this.boss = new Snuffer(this); step()
    this.fine(save.fine); this.hero.show(true); this.hero.at({ x: 0, y: this.realm.height(0, 5), z: 5 }); this.look(true)
    await this.warm(step); step(); for (const s of this.sound.names()) this.sound.load(s)
    this.state = 'title'; this.hud.title(); addEventListener('resize', () => E.resize()); const go = () => { this.sound.wake(); this.sound.music(this.song ?? 'music_walk') }; for (const e of ['pointerdown', 'keydown']) addEventListener(e, go); addEventListener('visibilitychange', () => { if (document.hidden) { if (this.state === 'play') this.hud.menu(true); this.sound.c?.suspend() } else this.sound.c?.resume() })
    this.last = performance.now(); if (!globalThis.HOLD) E.runRenderLoop(() => this.frame())
  }
  statues () { const s = this.stock.statue; for (const H of this.realm.halls) for (const q of H.statues) { const I = s.box.instantiateModelsToScene(n => n, false, { doNotInstantiate: true }), r = I.rootNodes[0]; I.animationGroups.forEach(a => a.dispose()); r.position.set(q.p[0], q.p[1] + 1.55 + 1.25, q.p[2]); r.rotationQuaternion = null; r.rotation.set(0, -q.a - Math.PI / 2, 0); r.scaling.setAll(2.5); for (const m of [r, ...r.getDescendants(false)]) if (m.getTotalVertices?.() > 0) { m.material = s.mat; m.receiveShadows = true; m.isPickable = false; m.skeleton = null; m.computeWorldMatrix(true); m.freezeWorldMatrix() } } }
  rays () { this.beams = []; for (const H of this.realm.halls) for (let i = 0; i < 4; i++) { const m = this.fx.ray(), a = -Math.PI / 2 + (i - 1.5) * .55; m.scaling.set(1.7, 9, 1); m.position.set(H.c[0] + Math.cos(a) * H.r * .62, H.c[1] + 6.5, H.c[2] + Math.sin(a) * H.r * .62); m.rotation.set(0, 0, -.42 + i * .05); m.freezeWorldMatrix(); m.hall = H.k; this.beams.push(m) } }
  // every body and every effect is drawn once behind the curtain, so nothing has to be prepared in the middle of a fight
  async warm (step) {
    const S = this.scene, F = this.fx, H = this.hero, keep = this.level; for (const b of [...this.bodies, this.boss]) { b.show(true); b.at({ x: rand(-5, 5), y: .5, z: rand(-5, 2) }); b.place(0) }
    const pools = [...F.warns, ...F.slashes, ...F.tides]; for (const p of pools) p.m.setEnabled(true); for (let i = 0; i < 3; i++) { F.booms.push({ x: 0, y: 1, z: 0, r: 1, c: [1, .5, .2], t: 0, m: 1 }); F.sparksAt(0, 1, 0, 5, [1, 1, 1]); F.puff(0, 1, 0, 3, [1, 1, 1]) } this.shot({ x: 0, y: 1, z: 0, d: 0, v: 0, r: .3, life: .1, c: [1, 1, 1] }); H.trail.m.setEnabled(true); this.boss.trail.m.setEnabled(true)
    this.view(0); await new Promise(r => S.executeWhenReady(() => r(), true)); step(); S.render(); for (const p of pools) F.give(p); H.trail.m.setEnabled(false); this.boss.trail.m.setEnabled(false); for (const b of [...this.bodies, this.boss]) b.show(false); F.booms = []; F.bits = []; F.clouds = []; this.shots = []; this.level = keep
  }
  fine (name) { // Auto, Low, Medium or High
    this.auto = name === 'Auto' || !name; if (!this.auto) this.level = Math.max(0, FINE.findIndex(f => f.n === name)); this.good = 0; this.bad = 0; this.apply()
  }
  apply () {
    const f = FINE[this.level], E = this.engine, S = this.scene, dpr = Math.min(devicePixelRatio || 1, phone ? 2 : 1.5); this.px = f.px * (this.level === 2 ? dpr : Math.min(dpr, phone ? 1.6 : 1)); E.setHardwareScalingLevel(1 / this.px); this.fx.max.sparks = f.sparks
    if (this.shade?.size !== f.shadow) { this.shade?.dispose(); const g = this.shade = new ShadowGenerator(f.shadow, this.sun); g.size = f.shadow; g.usePercentageCloserFiltering = true; g.filteringQuality = [ShadowGenerator.QUALITY_LOW, ShadowGenerator.QUALITY_LOW, ShadowGenerator.QUALITY_MEDIUM][this.level]; g.bias = .0025; g.normalBias = .03; const map = g.getShadowMap(); map.renderList = this.level ? this.casters : this.casters.filter(m => m.skeleton || m.parent); map.getCustomRenderList = (_, L) => L.filter(m => m.isEnabled() && this.close(m)) }
    if (f.mirror && !sky.mirror) { const m = new MirrorTexture('water', { ratio: f.mirror }, S, false); m.mirrorPlane = new Plane(0, -1, 0, .13); m.clearColor = new Color4(0, 0, 0, 0); m.renderList = []; m.getCustomRenderList = () => this.inWater(); m.ignoreCameraViewport = true; m.onBeforeRenderObservable.add(() => { sky.inMirror = true }); m.onAfterRenderObservable.add(() => { sky.inMirror = false }); sky.mirror = m; S.customRenderTargets.push(m) } if (!f.mirror && sky.mirror) { S.customRenderTargets = S.customRenderTargets.filter(t => t !== sky.mirror); sky.mirror.dispose(); sky.mirror = null } sky.mirrorOn = f.mirror ? 1 : 0
    if (f.post && !this.post) { const p = this.post = new DefaultRenderingPipeline('fine', false, S, [this.cam]); p.samples = 4; p.bloomEnabled = true; p.bloomThreshold = .62; p.bloomWeight = .42; p.bloomKernel = 48; p.bloomScale = .5; p.imageProcessingEnabled = false } if (!f.post && this.post) { this.post.dispose(); this.post = null }
    this.inked = f.ink; for (const b of this.beams) b.setEnabled(this.level > 0); this.hud.setFine(this.auto ? `Auto (${f.n})` : f.n)
  }
  close (m) { const a = m.getAbsolutePosition(), h = this.eye; if (m.hallK === undefined) m.hallK = /^(stone|trim|iron)(\d)$/.exec(m.name)?.[2] ?? -1; if (m.hallK >= 0) { const H = HALLS[m.hallK]; return Math.hypot(H.c[0] - h.x, H.c[2] - h.z) < H.r + 12 } return Math.hypot(a.x - h.x, a.z - h.z) < 24 }
  inWater () { return [...this.mirrored, ...this.realm.still].filter(m => m.isEnabled() && this.close(m) && m.name[0] !== 'd') }
  hall () { return this.realm.halls[Math.max(0, this.k)] }

  // ---- a run ----
  begin (mode) {
    this.save.mode = mode; this.mode = MODES[mode]; this.keep(); this.clear(); this.hero.reset(); this.hero.show(true); this.taken = {}; this.k = 0; this.won = -1; this.kills = 0; this.took = 0; this.hits = 0; this.fight = false; this.realm.lock = -1; for (const L of this.realm.links) L.open = false; for (const H of this.realm.halls) for (const l of H.lamps) { l.on = H.k !== 1; l.lock = 0 }
    this.stand(0); this.state = 'play'; this.hud.play(); this.song = 'music_walk'; this.sound.music(this.song); this.fx.wait(.6, () => this.sound.play('v_hero', { v: .9 })); this.hud.toast('The Drowned Cathedral', 'Stay in the light. What drowned here did so in the dark.', 4.5); this.fx.wait(3.4, () => { if (this.k === 0 && !this.fight) this.wave0() })
  }
  stand (k) { const H = HALLS[k], a = k ? this.realm.dir(k, k - 1) : Math.PI / 2, p = this.realm.fit({ x: H.c[0] + Math.cos(a) * H.r * .55, z: H.c[2] + Math.sin(a) * H.r * .55 }, .4, k); this.hero.at(p); this.hero.face = this.hero.yaw = Math.PI; this.hero.vx = this.hero.vz = 0; this.look(true) }
  clear () { for (const f of [...this.bodies, this.boss]) { f.drop?.(); f.ring?.done(); f.ring = null; f.clean?.(); f.hop = null; f.dead = true; f.show(false) } this.foes = []; this.shots = []; this.tides.forEach(t => this.fx.give(t.o)); this.tides = []; this.fx.later.forEach(o => { if (o.f) { o.f(1); o.end?.() } }); this.fx.later = []; for (const w of this.fx.warns) this.fx.give(w); for (const s of this.fx.slashes) this.fx.give(s); this.gloom = 0 }
  wave0 () { this.fight = true; this.waveN = 0; this.realm.lock = this.k; for (const L of this.realm.links) if (L.b === this.k) L.open = false; const boss = this.k === 3; this.song = boss ? 'music_boss' : 'music_battle'; this.sound.music(this.song); if (boss) { this.sound.play('v_boss', { v: 1 }); this.hud.boss('The Snuffer', '“I put out one lamp. One. Do you know how dark a harbour is?”') } else if (this.k === 1) this.hud.toast('The lamps are out', 'Strike beside a lamp to light it. Its flash stuns whoever stands near.', 5); else this.hud.toast(HALLS[this.k].name, ''); this.next() }
  next () { const W = WAVES[this.k][this.waveN]; this.waveN++; this.due = W.length; W.forEach((k, i) => this.fx.wait(.35 + i * .28, () => { this.due--; this.spawn(k, W.length) })) }
  spawn (kind) {
    const H = this.hall(), h = this.hero; let p = null; for (let i = 0; i < 14; i++) { const a = rand(0, TAU), r = rand(.25, .82) * H.r, q = this.realm.fit({ x: H.c[0] + Math.cos(a) * r, z: H.c[2] + Math.sin(a) * r }, .6, H.k), d = dist(q, h); if (d > 5.5 && d < 14) { p = q; break } p ??= q }
    if (kind === 'snuffer') { p = this.realm.fit({ x: H.c[0], z: H.c[2] - 5 }, 1, H.k); this.boss.born(p); this.foes.push(this.boss); this.boss.hop = { a: p, b: p, t: 0, m: .7, h: 0, f: () => { this.shake(.9); this.sound.play('slam'); this.sound.play('roar_drowned'); this.fx.ring(p, 8, [.45, .95, .95], .8); this.realm.wave(p, [.4, .9, .9], 2.4) } }; return }
    const f = this.bodies.find(b => b.kind === kind && !b.on); if (!f) return; f.born(p, 1 + .14 * this.k); this.foes.push(f)
  }
  cleared () {
    const last = this.k === HALLS.length - 1; this.fight = false; this.won = this.k; this.realm.lock = -1; this.clearShots(this.hero, 99); this.song = 'music_walk'; this.sound.music(this.song); this.sound.play('bell')
    if (last) { this.state = 'won'; this.fx.wait(2.6, () => { const best = !this.save.best || this.took < this.save.best; if (best) { this.save.best = Math.round(this.took); this.keep() } this.hud.end(true, best) }); return }
    for (const l of this.hall().lamps) this.light(l, true, false); this.hero.heal(this.hero.mhp * .2); this.fx.wait(1, () => this.hud.choose(this.offer()))
  }
  offer () { const L = Object.keys(BOONS).filter(k => !(BOONS[k].once && this.taken[k])); return L.sort(() => Math.random() - .5).slice(0, 3) }
  take (k) { const U = this.hero.up, H = this.hero; this.taken[k] = (this.taken[k] ?? 0) + 1; ({ dmg: () => { U.dmg *= 1.2 }, speed: () => { U.speed *= 1.12 }, area: () => { U.area *= 1.18 }, cd: () => { U.cd *= .8 }, leech: () => { U.leech += 4 }, crit: () => { U.crit += .15 }, dash: () => { U.dash++ }, hp: () => { H.mhp += 30; H.hp = H.mhp }, fire: () => { U.fire = 1 }, frost: () => { U.frost = 1 }, storm: () => { U.storm = 1 }, burst: () => { U.burst = 1 } })[k](); this.sound.play('power'); this.state = 'play'; this.input.press = {}; const L = this.realm.links[this.k]; L.open = true; this.sound.play('heavy', { rate: .6 }); this.hud.toast('The gate is open', 'Follow the stairs') }
  fell () { this.slowmo(.25, 1.2); this.state = 'lost'; this.song = null; this.fx.wait(1.7, () => this.hud.end(false)) }
  again () { const k = this.k; this.clear(); const H = this.hero; H.hp = H.mhp; H.flasks = 2; H.fresh(); this.fight = false; this.realm.lock = -1; for (const l of HALLS[k] ? this.realm.halls[k].lamps : []) { l.on = k !== 1; l.lock = 0 } this.stand(k); this.state = 'play'; this.hud.play(); this.fx.wait(1.2, () => { if (!this.fight) this.wave0() }) }
  keep () { try { localStorage.setItem('fr27', JSON.stringify(this.save)) } catch { } }

  // ---- the rules of a blow ----
  arc (p, dir, r, a, dm, o) { let n = 0; const from = { x: p.x, z: p.z }; for (const e of [...this.foes]) { if (!e.live()) continue; const d = dist(e, from) - e.r; if (d > r || (d > .35 && Math.abs(turn(dir, dirTo(from, e))) > a)) continue; this.hit(e, dm, { ...o, dir: dirTo(from, e) }); n++ } for (const l of this.hall().lamps) if (!l.on && l.lock <= 0 && dist(l.p, from) < r + .5) this.light(l, true); if (n) { this.stop(o.heavy ? .085 : .045); this.shake(o.heavy ? .3 : .14); this.input.rumble(o.heavy ? .6 : .2, .35, o.heavy ? 120 : 60) } return n }
  hit (e, dm, o = {}) {
    if (!e.live()) return; const U = this.hero.up, crit = !o.dot && Math.random() < U.crit, K = e.K; if (crit) dm *= 2; if (e.stunT > 0) dm *= 1.5; dm = Math.round(dm * rand(.93, 1.07)); e.hp -= dm; this.hits++
    const c = { x: e.x, y: e.y + e.lift + e.size * .55, z: e.z }; this.hud.number(e, dm, o.dot ? 'dot' : crit ? 'crit' : o.heavy ? 'heavy' : ''); if (o.dot) { if (e.hp <= 0) this.kill(e, o); return }
    e.blink(1, .92, .8, .5); const d = o.dir ?? 0, kn = (o.kn ?? 0) * (K.boss ? .12 : e.state === 'wind' ? .55 : 1); e.kx += Math.sin(d) * kn; e.kz += Math.cos(d) * kn
    this.fx.sparksAt(c.x - Math.sin(d) * e.r * .6, c.y, c.z - Math.cos(d) * e.r * .6, o.heavy ? 15 : 8, crit ? [1, .95, .6] : [1, .66, .3], o.heavy ? 9 : 6, .1, { dir: d, up: .5 }); this.fx.glint(c.x - Math.sin(d) * e.r, c.y, c.z - Math.cos(d) * e.r, o.heavy ? 1.1 : .7, [1, .85, .6], .14); this.sound.play('hit', { p: e, v: o.heavy ? 1 : .8, rate: o.heavy ? .8 : 1 }); if (crit) this.sound.play('crit', { p: e, v: .5 }); if (o.heavy) this.sound.play('finish', { p: e, v: .35 })
    this.hero.big = Math.min(100, this.hero.big + (o.heavy ? 5 : 3) * (this.inLight(this.hero) ? 1.4 : 1)); if (U.leech && Math.random() < .1) this.hero.heal(1); if (U.fire || o.burn) e.burnT = Math.max(e.burnT, o.burn ?? 2.5); if (U.frost) e.cold = 2.2
    if (U.storm && !o.jump && ++this.hero.hits % 6 === 0) { this.sound.play('bell', { v: .4, rate: 2 }); this.foes.filter(f => f !== e && f.live() && dist(f, e) < 6).slice(0, 3).forEach(f => { this.fx.flash(f.x, f.y + 1.4, f.z, [.6, .8, 1], 5, 3, .2); this.fx.glint(f.x, f.y + 1.2, f.z, 1.3, [.6, .85, 1]); this.hit(f, 24 * U.dmg, { jump: true, po: 1, dir: dirTo(e, f) }) }) }
    if (e.hp <= 0) { this.kill(e, o); return }
    e.po += o.po ?? 1; if (e.stunT <= 0 && e.po >= K.po && !e.hop) { e.po = 0; e.drop(); e.clean?.(); e.state = 'stun'; e.stunT = K.boss ? 2.4 : 1.5; e.ring?.done(); const r = e.ring = this.fx.warn('gold', e, { r: e.r + (K.boss ? 1.9 : .8), col: [1, .74, .3] }), t = e.stunT; this.fx.run(t, v => { if (e.ring === r) { r.set(1 - v); r.m.position.x = e.x; r.m.position.z = e.z } }); this.sound.play('shatter', { p: e, v: .7 }); this.hud.number(e, 'Broken', 'open'); this.fx.sparksAt(c.x, c.y, c.z, 12, K.c, 7, .13, { shard: true }); if (e.rig) e.rig.act('hit', { speed: .5, whole: true }); if (o.up && !K.boss) e.vy = o.up } else if (!K.boss && (o.heavy || e.state !== 'wind') && e.stunT <= 0) { if (o.heavy && !(K.iron && e.state === 'wind')) { e.drop(); e.state = 'rest'; e.st = .45; e.cd = Math.max(e.cd, .5); if (o.up && !K.fly) e.vy = o.up } if (e.rig && e.state !== 'wind') e.rig.act('hit', { speed: 1.1, whole: true }) }
  }
  kill (e, o = {}) {
    e.dead = true; e.drop(); e.ring?.done(); e.ring = null; e.clean?.(); this.foes = this.foes.filter(f => f !== e); this.kills++; const K = e.K, d = o.dir ?? 0; e.kx += Math.sin(d) * (K.boss ? 0 : 5); e.kz += Math.cos(d) * (K.boss ? 0 : 5); const y = e.y + e.lift + e.size * .5; this.fx.sparksAt(e.x, y, e.z, K.boss ? 60 : 18, K.c, K.boss ? 12 : 8, K.boss ? .22 : .15, { shard: true, life: .9 }); this.fx.sparksAt(e.x, y, e.z, 12, [1, .6, .25], 6, .1); this.fx.flash(e.x, y, e.z, [1, .7, .4], 6, 3, .3); this.sound.play('fell', { p: e }); this.sound.play('shatter', { p: e, v: .5 }); this.realm.wave(e, [1, .62, .3], K.boss ? 2.5 : .8); const U = this.hero.up; if (U.leech) this.hero.heal(U.leech); if (U.burst && !K.boss) this.fx.wait(.12, () => this.blast({ x: e.x, y: e.y, z: e.z }, 2.6, 26 * U.dmg, { kn: 5, po: 2 }))
    if (K.boss) { this.slowmo(.18, 1.6); this.shake(1); this.flashScreen(.8); this.sound.play('boom'); this.sound.play('die'); for (const f of [...this.foes]) this.kill(f); for (const l of this.hall().lamps) { l.lock = 0; this.light(l, true, false) } for (let i = 0; i < 6; i++) this.fx.wait(i * .16, () => this.fx.boom(e.x + rand(-1.5, 1.5), e.y + rand(.6, 3.4), e.z + rand(-1.5, 1.5), 1.6, [.5, .95, 1])) }
  }
  blast (p, r, dm, o) { this.fx.boom(p.x, (p.y ?? 0) + .8, p.z, r, o.c ?? [1, .5, .2]); this.fx.ring(p, r + .3, o.c ?? [1, .6, .3], .35); this.sound.play('boom', { p }); this.shake(.28); this.realm.ripple(p, 2); this.arc(p, 0, r, 9, dm, { heavy: true, ...o }) }
  shot (s) { this.shots.push({ t: 0, ...s }) }
  clearShots (p, r) { this.shots = this.shots.filter(s => s.mine || dist(s, p) > r) }
  onStrip (e, a, len, w) { const h = this.hero, dx = h.x - e.x, dz = h.z - e.z, u = dx * Math.sin(a) + dz * Math.cos(a), v = Math.abs(dx * Math.cos(a) - dz * Math.sin(a)); return u > -.4 && u < len + .3 && v < w + .28 }
  onFan (p, a, len, w) { const h = this.hero, d = dist(p, h); return d < len + .3 && (d < .7 || Math.abs(turn(a, dirTo(p, h))) < w + .12) }
  free (e) { return e.token || this.foes.filter(f => f.token).length < this.mode.turns }
  turnFor (e, far) { if (e.token) return true; const n = this.foes.filter(f => f.token && (f.kind === 'jelly') === !!far).length; if (n >= (far ? 1 : this.mode.turns)) return false; e.token = true; return true }
  inLight (p) { return this.hall().lamps.some(l => l.on && dist(l.p, p) < 4) }
  light (l, on, struck = true) {
    if (l.on === on) return; l.on = on; const p = { x: l.p.x, y: l.p.y, z: l.p.z }; if (!on) { this.sound.play('tick', { p, v: .8 }); this.fx.puff(...l.f, 4, [.12, .16, .17], .4, .6, .6); return } this.sound.play('fire', { p, v: .5, rate: 1.4 }); this.fx.sparksAt(...l.f, 10, [1, .7, .3], 3, .08); if (!struck) return
    this.fx.flash(l.f[0], l.f[1], l.f[2], [1, .7, .35], 11, 4, .45); this.fx.ring(p, 4.2, [1, .74, .36], .45); this.hero.heal(4); for (const e of [...this.foes]) if (e.live() && dist(e, p) < 4.4 && !e.K.boss) { e.drop(); e.state = 'stun'; e.stunT = Math.max(e.stunT, 1.1); this.hit(e, 8, { kn: 3, po: 1, dir: dirTo(p, e) }) } else if (e.K.boss && dist(e, p) < 5) this.hit(e, 40, { po: 5, dir: dirTo(p, e) })
  }
  tide (left, dm) { // a wall of water from one side to the other, with one gap
    const H = this.hall(), o = this.fx.take(this.fx.tides); o.m.material.setVector4('col', { x: .14, y: .55, z: .56, w: 1 }); this.tides.push({ o, x: H.c[0] + (left ? -1 : 1) * (H.r + 1), v: left ? 1 : -1, dm, t: 0, H, hit: false }); this.sound.play('slam', { rate: .6 })
  }
  stop (t) { this.pause = Math.max(this.pause, t) }
  slowmo (k, t) { this.slowK = k; this.slow = t }
  shake (k) { this.quake = Math.min(1, this.quake + k * (this.save.still ? .25 : 1)) }
  flashScreen (k) { this.hud.flash(k) }

  // ---- one step of the world ----
  step (dt, I) {
    this.t += dt; const H = this.hero, R = this.realm; if (this.state === 'play') this.took += dt
    if (this.state === 'play' || this.state === 'lost' || this.state === 'won') { if (this.state !== 'play') { I.x = I.y = 0; I.press = {}; I.down = () => false } H.tick(dt, I) } else if (this.state === 'choose') { H.rig.update(dt, 0, 0); H.place(dt) } else if (this.state === 'title') { H.face = Math.PI + .5; H.rig.update(dt, 0, 0); H.place(dt) }
    for (const f of [...this.bodies, this.boss]) if (f.on) f.tick(dt)
    if (this.state === 'play') {
      if (this.fight) { if (!this.due && !this.foes.length) { if (this.waveN < WAVES[this.k].length) this.next(); else this.cleared() } } else { const k = R.hallAt(H.x, H.z); if (k > this.won && k > this.k && Math.hypot(H.x - HALLS[k].c[0], H.z - HALLS[k].c[2]) < HALLS[k].r - 2.2) { this.k = k; this.wave0() } }
    }
    for (const s of this.shots) { s.t += dt; s.x += Math.sin(s.d) * s.v * dt; s.z += Math.cos(s.d) * s.v * dt; const g = R.height(s.x, s.z); if (g != null) s.y += (g + 1.05 - s.y) * ease(dt, 4); if (s.mine) { if (s.fire && Math.random() < .6) this.fx.sparksAt(s.x, s.y, s.z, 1, [1, .55, .2], 1.5, .09, { grav: 1 }); if (s.t > s.life || this.foes.some(e => e.live() && dist(e, s) < e.r + .4)) { s.dead = true; s.end(s) } } else { if (s.t > s.life) s.dead = true; else if (dist(s, H) < s.r + .3 && !H.dead) { if (H.hurt(s.dm, s, s.by)) s.dead = true } } } this.shots = this.shots.filter(s => !s.dead)
    for (const w of this.tides) { w.t += dt; const { H: K } = w; w.x += w.v * 7.6 * dt; const u = clamp((w.x - K.c[0]) / K.r, -1, 1), half = Math.sqrt(1 - u * u) * K.r; w.o.m.position.set(w.x, K.c[1] + 1.05, K.c[2]); w.o.m.rotation.set(0, Math.PI / 2, 0); w.o.m.scaling.set(Math.max(.1, half), 1.25, 1); w.o.m.material.setFloat('p', Math.min(1, w.t * 3) * (Math.abs(u) > .97 ? .3 : 1)); if (Math.random() < .7) this.fx.puff(w.x, K.c[1] + .3, K.c[2] + rand(-half, half), 1, [.3, .55, .55], .8, 1, .4); if (!w.hit && Math.abs(H.x - w.x) < .5) { if (H.inv > 0) { H.hurt(1) } else w.hit = H.hurt(w.dm, { x: w.x - w.v, z: H.z }, 'the tide') } if (Math.abs(w.x - K.c[0]) > K.r + 1.2) { w.end = true; this.fx.give(w.o) } } this.tides = this.tides.filter(w => !w.end)
    R.tick(dt); this.fx.tick(dt)
  }
  look (now) { // the eye follows, and looks a little ahead
    const H = this.hero, B = this.boss.on ? this.boss : null; let x = H.x + H.vx * .22, z = H.z + H.vz * .22, y = H.y; if (B && !B.dead) { x += clamp(B.x - H.x, -9, 9) * .3; z += clamp(B.z - H.z, -9, 9) * .3 } const k = now ? 1 : ease(this.rdt, 5.5), e = this.eye; e.x += (x - e.x) * k; e.y += (y - e.y) * (now ? 1 : ease(this.rdt, 4)); e.z += (z - e.z) * k
    const far = (B ? 16.4 : 13.6) * (innerWidth < innerHeight ? 1.45 : 1); this.far = now ? far : lerp(this.far ?? far, far, ease(this.rdt, 2)); const title = this.state === 'title' || this.state === 'load', q = this.quake * this.quake * .45, s = this.t * 38
    if (title) { const a = Math.sin(this.t * .11) * .12; this.cam.position.set(H.x + Math.sin(a) * 6.4 - .4, H.y + 2.0, H.z + Math.cos(a) * 6.4); this.cam.setTarget(new Vector3(H.x + (innerWidth > innerHeight ? -1.7 : 0), H.y + 1.75, H.z)) } else { const pitch = .86; this.cam.position.set(e.x + Math.sin(s) * q, e.y + 1 + Math.sin(pitch) * this.far + Math.sin(s * 1.3) * q, e.z + Math.cos(pitch) * this.far); this.cam.setTarget(new Vector3(e.x + Math.sin(s * .9) * q, e.y + .8, e.z - .8)) }
  }
  view (dt) { // what the materials need to know
    const F = this.fx, R = this.realm, H = this.hero, c = this.cam.position, L = sky.lamps, C = sky.hues, near = []; sky.time = this.t; sky.eye = [c.x, c.y, c.z]; sky.hero = [H.x, H.y, H.z]; sky.hall = R.hallAt(this.eye.x, this.eye.z); if (sky.mirror && sky.hall >= 0) sky.mirror.mirrorPlane.d = HALLS[sky.hall].c[1] + .13
    F.start(); for (const l of R.halls.flatMap(q => q.lamps)) { const d = Math.hypot(l.f[0] - this.eye.x, l.f[2] - this.eye.z + 3); if (d > 40) continue; near.push({ l, d }); if (l.k > .03) { const [x, y, z] = l.f; F.one(F.flames, x, y + .1, z, .46 * (.4 + .6 * l.k), [1, .44, .13], l.k, { f: (this.t * 26 + l.seed * 9) % 36 }); F.one(F.halos, x, y, z, 1.5 * l.k, [1, .5, .18], .55 * l.k) } } near.sort((a, b) => a.d - b.d)
    this.gloomK += (this.gloom - this.gloomK) * ease(dt, 3); const set = (i, x, y, z, r, col, k) => { L[i * 4] = x; L[i * 4 + 1] = y; L[i * 4 + 2] = z; L[i * 4 + 3] = r; C[i * 4] = col[0] * k; C[i * 4 + 1] = col[1] * k; C[i * 4 + 2] = col[2] * k }
    set(0, H.x + Math.sin(H.yaw) * .5, H.y + 1.9, H.z + Math.cos(H.yaw) * .5 + .35, 7.4 * (.75 + .25 * H.hp / H.mhp), [1, .66, .36], (1.75 + .1 * Math.sin(this.t * 13)) * (.55 + .45 * H.hp / H.mhp)); const f = F.lights.reduce((a, b) => !a || b.k * (1 - b.t / b.m) > a.k * (1 - a.t / a.m) ? b : a, null); f ? set(1, f.x, f.y, f.z, f.r, f.c, f.k * (1 - f.t / f.m)) : L[7] = 0
    for (let i = 2; i < LAMPS; i++) { const q = near[i - 2]; if (!q || q.l.k < .02) { L[i * 4 + 3] = 0; continue } const l = q.l; set(i, l.f[0], l.f[1] + .15, l.f[2], 8.6, [1, .50, .17], l.k * (3.1 + .22 * Math.sin(this.t * 11 + l.seed) + .12 * Math.sin(this.t * 23 + l.seed * 3))) }
    const hall = R.halls[Math.max(0, sky.hall)], lit = hall.lamps.reduce((a, l) => a + l.k, 0) / hall.lamps.length; sky.lit += (lit - sky.lit) * ease(dt, 3); sky.dark = clamp((1 - lit) * .7 + this.gloomK * .8, 0, 1.4)
    for (const s of this.shots) { const p = 1 + .15 * Math.sin(this.t * 20 + s.x); F.one(F.halos, s.x, s.y, s.z, s.r * 3.4 * p, s.c, .7); if (s.fire) F.one(F.flames, s.x, s.y + .25, s.z, .75, [1, .42, .12], 1, { f: this.t * 40 % 36 }); F.one(F.orbs, s.x, s.y, s.z, s.r * p, s.c, 1) }
    for (const b of this.foes) if (b.burnT > 0 && b.live()) F.one(F.flames, b.x, b.y + b.lift + b.size * .45, b.z + .2, b.size * .3, [1, .42, .12], .8, { f: (this.t * 30 + b.T * 5) % 36, near: .5 })
    if (this.boss.on && !this.boss.dead) { const h = this.boss.nodes.head.getAbsolutePosition(); F.one(F.halos, h.x + Math.sin(this.boss.yaw) * .3, h.y + .35, h.z + Math.cos(this.boss.yaw) * .3, .8, [.5, .95, 1], .5, { near: .4 }) } F.draw(); F.end()
    for (const b of this.beams) if (this.level) b.setEnabled(b.hall === sky.hall); const e = this.eye, half = 19, sun = this.sun; sun.position.set(e.x + sky.moon[0] * 36, e.y + sky.moon[1] * 36, e.z + sky.moon[2] * 36); sun.orthoLeft = -half; sun.orthoRight = half; sun.orthoTop = half; sun.orthoBottom = -half
    this.sound.ear = H
  }
  frame () {
    const now = performance.now(), ms = Math.min(250, now - this.last); this.last = now; this.rdt = Math.min(.05, ms / 1000); this.speed(ms); const I = this.input.read(); this.hud.tick(this.rdt, I); this.point()
    let dt = this.rdt; if (this.hud.stopped) dt = 0; if (this.pause > 0 && dt) { this.pause -= dt; dt *= .06 } else if (this.slow > 0 && dt) { this.slow -= dt; dt *= this.slowK } this.quake = Math.max(0, this.quake - this.rdt * 2.4)
    if (dt) this.step(dt, I); else this.fx.tick(0); this.look(false); this.view(this.rdt); this.scene.render(); this.hud.after(this.rdt)
  }
  point () { if (this.input.mode !== 'keys') return; const m = this.input.mouse, r = this.scene.createPickingRay(m.x, m.y, null, this.cam); const y = this.hero.y + .9, k = (y - r.origin.y) / r.direction.y; if (k > 0) this.pointer = { x: r.origin.x + r.direction.x * k, z: r.origin.z + r.direction.z * k } }
  // it counts how long pictures take. Too slow for a second and a half: a lighter picture at once. Fast for a while: a finer one
  speed (ms) {
    this.pace.push(ms); if (this.pace.length < 45) return; const L = this.pace.sort((a, b) => a - b), mid = L[L.length >> 1], slow = L[L.length * .9 | 0]; this.pace = []; this.fps = 1000 / mid; this.hud.fps(this.fps, slow); if (!this.auto || document.hidden || this.state === 'load') return
    if (mid > 20.5) { this.good = 0; if (++this.bad >= 2) { this.bad = 0; this.ceil = Math.min(this.ceil ?? 9, this.level); if (this.level > 0) { this.level--; this.apply() } else if (this.px > .5) { this.px *= .85; this.engine.setHardwareScalingLevel(1 / this.px) } } } else { this.bad = 0; if (mid < 17.5 && slow < 21 && ++this.good >= 6 && this.level < (phone ? 1 : 2) && this.level + 1 < (this.ceil ?? 9)) { this.good = 0; this.level++; this.apply() } }
  }
}
const G = globalThis.G = new Game(); G.start().catch(e => { console.error(e); document.getElementById('load').textContent = /webgl/i.test(e.message) ? 'This browser has 3D switched off. Turn on hardware acceleration in its settings, then load this page again.' : 'Something went wrong while loading: ' + e.message })
