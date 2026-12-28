// Fractured Realms 2.9. Starts everything, takes you from hall to hall and from realm to realm, and watches the speed. The rules of a fight are in fight.js.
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
import { begin, paint, forget, sky, LAMPS } from './art.js'
import { Realm } from './realm.js'
import { Side } from './side.js'
import { Fx } from './fx.js'
import { Body } from './body.js'
import { Hero } from './hero.js'
import { Foe, KINDS, ELITE } from './foes.js'
import { BOSSES, makeBoss } from './keepers.js'
import { makeRule } from './rules.js'
import { Fight } from './fight.js'
import { heroMoves, foeMoves, GRIP } from './moves.js'
import { HEROES, WEAPONS, SPELLS, REALMS, ORDER, LAST, NEED } from './data.js'
import { Input } from './input.js'
import { Sound } from './sound.js'
import { Hud } from './hud.js'
import * as Loot from './loot.js'
import * as Traps from './traps.js'
import { Task, ways, GUESTS } from './task.js'
import { mirrors, bells } from './riddles.js'
import * as Keep from './keep.js'
import * as Story from './story.js'
import { LAND } from './tale.js'
import { COATS } from './wares.js'
import { Cape } from './cape.js'
import * as Extra from './extra.js'
import { Stones, at, box, frame, lay } from './shapes.js'
import { TransformNode } from '@babylonjs/core/Meshes/transformNode.js'
import { bytes, need } from './files.js'
import { SIDE, clamp, dist, ease, lerp, pick, rand, TAU } from './math.js'
import * as Crew from './crew.js'

// hp, hurt: theirs. wait: how long they warn. turns: how many strike at once. fast: how quick they are. lives: how often you may try a hall again
const MODES = { Easy: { hp: .75, hurt: .72, wait: 1.25, turns: 1, fast: 1, lives: 99 }, Normal: { hp: 1, hurt: 1, wait: 1, turns: 2, fast: 1, lives: 3 }, Hard: { hp: 1.3, hurt: 1.4, wait: .88, turns: 3, fast: 1.08, lives: 1 }, Hell: { hp: 1.6, hurt: 1.9, wait: .78, turns: 4, fast: 1.2, lives: 0 } }
// how fine the picture is. Auto goes up and down by itself
const FINE = [{ n: 'Low', px: .6, shadow: 512, mirror: 0, post: false, sparks: 120, ink: false }, { n: 'Medium', px: .8, shadow: 1024, mirror: 0, post: false, sparks: 200, ink: true }, { n: 'High', px: 1, shadow: 2048, mirror: .4, post: true, sparks: 320, ink: true }]
const MOON = [.42, .95, -.62], FRONT = [-.42, .55, -.72] // where the light comes from; in a realm from the side, from the front and above
const phone = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 900

class Game extends Fight {
  constructor () { super(); Crew.pockets(this); this.nothing(); this.bodies = []; this.beams = []; this.taken = {}; this.colour = 0; this.k = 0; this.won = -1; this.t = 0; this.state = 'load'; this.casters = []; this.mirrored = []; this.foes = []; this.stock = {}; this.heroes = {}; this.pointer = { x: 0, z: 0 }; this.slow = 0; this.slowK = 1; this.pause = 0; this.quake = 0; this.gloomK = 0; this.kills = 0; this.took = 0; this.mode = MODES.Normal; this.pace = []; this.eye = { x: 0, y: 0, z: 0 }; this.hits = 0; this.spots = []; this.traps = []; this.kegs = []; this.bag = []; this.facets = {}; this.gear = Loot.plain('blade'); this.did = []; this.glass = 0; this.guests = []; this.run = { n: 0 } }
  // the one it is about right now. See crew.js
  get hero () { return this.me }
  as (h, f) { const was = this.me; if (!h || h === was || !this.team.includes(h)) return f(); this.me = h; try { return f() } finally { if (this.me === h) this.me = was } }
  each (f) { let any = false; for (const h of [...this.team]) if (!h.dead) any = this.as(h, () => f(h)) || any; return any }
  get many () { return this.team.length > 1 }
  get end () { return this.realm.halls.length - 1 }
  has (k) { return this.save.up[k] ?? 0 }
  async start () {
    const canvas = document.getElementById('view'), save = this.save = Keep.load(); if (!REALMS[save.realm]) save.realm = 'drowned'; this.mode = MODES[save.mode] ?? MODES.Normal
    this.hud = new Hud(this); this.input = new Input(canvas, save); this.sound = new Sound(); this.sound.vol = { fx: save.fx, music: save.music, vo: save.vo }
    const E = this.engine = new Engine(canvas, !phone, { preserveDrawingBuffer: false, stencil: false, powerPreference: 'high-performance', audioEngine: false, useHighPrecisionMatrix: false }, false); E.enableOfflineSupport = false
    const S = this.scene = new Scene(E, { useGeometryUniqueIdsMap: true, useMaterialMeshMap: true, useClonedMeshMap: true }); S.useRightHandedSystem = true; S.clearColor = new Color4(.02, .05, .055, 1); S.skipPointerMovePicking = true; S.detachControl(); S.blockMaterialDirtyMechanism = false; S.skipFrustumClipping = false; S.autoClear = true; S.fogEnabled = false; S.imageProcessingConfiguration.isEnabled = false
    this.cam = new FreeCamera('eye', new Vector3(0, 10, 12), S); this.cam.fov = .74; this.cam.minZ = .5; this.cam.maxZ = 420; this.cam.rotationQuaternion = null
    const sun = this.sun = new DirectionalLight('moon', new Vector3(-.42, -.95, .62).normalize(), S); sun.intensity = 1; sun.autoCalcShadowZBounds = false; sun.autoUpdateExtends = false; sun.shadowMinZ = 1; sun.shadowMaxZ = 80
    this.hud.load(.05); await need('core'); this.hud.dress(); begin(S); this.level = phone ? 0 : 1; this.ink = true
    // the start needs the common things, one hero and one realm. All the rest comes when it is asked for
    this.film = JSON.parse(new TextDecoder().decode(await bytes('swings.json'))); await need('guest'); const st = await this.model('statue.glb'); this.statue = this.solid(st); st.dispose(); this.hud.load(.2)
    this.fx = new Fx(S, null, { sparks: 320 }); this.fx.G = this; this.table = new Crew.Table(this); await this.props(); await this.wear(save.hero); this.hud.load(.5); await this.enter(REALMS[save.realm].side ? 'drowned' : save.realm, k => this.hud.load(.5 + k * .5)); this.fine(save.fine); this.porch()
    this.sound.vol = { fx: save.fx, music: save.music, vo: save.vo }; for (const s of this.sound.names()) this.sound.load(s)
    this.state = 'title'; this.hud.title(); addEventListener('resize', () => E.resize()); const go = () => { this.sound.wake(); this.sound.music(this.song ??= this.tune()) }; for (const e of ['pointerdown', 'keydown']) addEventListener(e, go); addEventListener('visibilitychange', () => { if (document.hidden) { if (this.state === 'play') this.hud.menu(true); this.sound.c?.suspend() } else this.sound.c?.resume() })
    this.last = performance.now(); this.extra = Extra.wake(this, phone); this.kit = (n, p, s) => Extra.play(this, n, p, s); this.crumble = (...a) => Extra.crumble(this, ...a); this.wayTo = (...a) => Extra.way(this, ...a); if (!globalThis.HOLD) E.runRenderLoop(() => this.frame())
  }
  // ---- what is fetched ----
  async model (name) { return LoadAssetContainerAsync(new File([await bytes(name)], name.split('/').pop()), this.scene, { pluginExtension: '.glb' }) }
  // one thing with its bones, its movements and its picture
  async thing (name, kind = 'char', o = {}) { const box = await this.model(name + '.glb'), nodes = {}; for (const n of box.transformNodes) nodes[n.name] = n; const m = box.meshes.find(q => q.getTotalVertices() > 0), b = m.getBoundingInfo().boundingBox; return { box, nodes, clips: Object.fromEntries(box.animationGroups.map(g => [g.name, g])), mat: paint(name, kind, { tex: name, half: -b.minimum.y, ...o }) } }
  solid (box) { const L = [], N = []; for (const m of box.meshes) { if (!m.getTotalVertices()) continue; const P = m.getVerticesData('position'), Q = m.getVerticesData('normal'); for (const i of m.getIndices()) { L.push([P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]); N.push([Q[i * 3], Q[i * 3 + 1], Q[i * 3 + 2]]) } } return { L, N } }
  // chests, fountains and the frames of the ways: one of each, the others borrow its shape
  async props () { this.shapes = {}; for (const n of ['chest', 'fountain']) await this.shape(n, 'guest/' + n) }
  // tall, wide: as shares of its longest side
  async shape (n, from) { const s = await this.thing(from, 'char', { grim: 0 }), m = s.box.meshes.find(q => q.getTotalVertices() > 0), b = m.getBoundingInfo().boundingBox, d = b.maximumWorld.subtract(b.minimumWorld), long = Math.max(d.x, d.y, d.z); m.setParent(null); m.material = s.mat; m.setEnabled(false); return this.shapes[n] = { s, m, h: d.y, lo: b.minimumWorld.y, tall: d.y / long, wide: Math.max(d.x, d.z) / long } }
  prop (name, p, high, yaw) { const s = this.shapes[name], o = new TransformNode(name, this.scene), m = s.m.clone(name, o), k = high / s.h; m.setEnabled(true); m.look = { flash: [1, 1, 1, 0], gone: 0, glow: .12 }; m.receiveShadows = true; m.isPickable = false; o.scaling.setAll(k); SIDE.flat(o, p.x, p.y - s.lo * k, p.z, -.7); o.rotation.y = yaw; this.casters.push(m); this.realm.all.push(o); this.realm.casters.push(m); return o }
  frame3 () { const S = new Stones(.4); lay(S, frame(.72, 1.35, .14, -.1, .12), at(0, .25, 0)); lay(S, box(1.9, .25, .6), at(0, .125, 0)); const m = S.mesh('way', this.scene, this.realm.iron); m.unfreezeWorldMatrix(); m.doNotSyncBoundingInfo = false; return m }
  hang (i, p) { const L = this.realm.frames ??= []; let m = L[i]; if (!m) { m = L[i] = this.frame3(); this.casters.push(m); this.realm.casters.push(m); this.realm.all.push(m) } m.setEnabled(true); SIDE.flat(m, p.x, p.y, p.z, -1); m.rotation.x = SIDE.on ? 0 : -.2; m.scaling.setAll(1.45); return { setEnabled: v => m.setEnabled(v), dispose: () => m.setEnabled(false) } }
  drop (s) { s.box.dispose(); s.mat.dispose() }
  // puts a hero on, with a weapon of theirs. Two heroes at most stay in the memory
  // one after the other: whoever goes back to the title and begins again at once must not get two realms through each other
  turn (f) { this.busy = (this.busy ?? 0) + 1; return this.queue = (this.queue ?? Promise.resolve()).catch(() => {}).then(f).finally(() => this.busy--) }
  wear (...a) { return this.turn(() => this.dress(...a)) }
  enter (...a) { return this.turn(() => this.go(...a)) }
  async dress (cls, weapon = this.save.arms[cls], seat = 0) {
    const H = HEROES[cls], from = 'h-' + cls; if (!H.arms.includes(weapon)) weapon = H.arms[0]; let s = this.heroes[cls]
    if (!s) { await need(from); s = await this.thing(from + '/body', 'char', { hero: true }); s.arms = {}; if (cls === 'glassblower') { const b = await this.model(from + '/moves.glb'); s.film = { nodes: Object.fromEntries(b.transformNodes.map(n => [n.name, n])), clips: Object.fromEntries(b.animationGroups.map(g => [g.name, g])) } } this.heroes[cls] = s; this.sound.load(from + '/voice') }
    s.arms[weapon] ??= await this.thing(`${from}/${weapon}`, 'char', { glow: .45, hero: true }); const dressed = { ...s, moves: heroMoves(s, this.film, weapon, s.film) }
    const old = this.team[seat], P = this.packs[seat]; old?.dispose(); P.twin?.dispose(); P.twin = null; P.dressed = dressed; const h = this.team[seat] = new Hero(this, cls, weapon, dressed, s.arms[weapon]); h.seat = seat; if (!seat) this.me = h; h.spell = this.save.spells[cls] ?? H.s; h.show(true); if (old) { h.at(old); h.face = h.yaw = old.yaw }
    const L = Object.keys(this.heroes), k = L.length > 2 && L.find(q => q !== cls && !this.team.some(o => o.cls === q)); if (k) { this.drop(this.heroes[k]); for (const a of Object.values(this.heroes[k].arms)) this.drop(a); delete this.heroes[k]; forget('h-' + k) } if (!seat) this.coat(); this.lists()
  }
  coat () { this.cape?.dispose(); const k = this.save.coat, C = COATS[k]; this.cape = C && k !== 'none' && Keep.hasCoat(this.save, k) ? new Cape(this.hero, C) : null }
  reflect () { if (this.twin) return; const H = this.hero, T = this.twin = new Body(this, 'twin', this.dressed, 2, GRIP[H.weapon]); T.arm(this.heroes[H.cls].arms[H.weapon], H.weapon, GRIP[H.weapon]?.pair); T.look.tint = [.35, .9, .95]; T.look.glow = .5; T.show(false); this.lists() }
  // into a realm: the old one goes, the new one is built, with everyone who lives there
  async go (id, step = () => {}) {
    const D = REALMS[id], from = 'r-' + id, S = this.scene; if (this.realm?.id === id) { step(1); return } await Promise.all([need(from), ...D.packs.map(need)]); step(.2)
    if (this.realm) { this.clear(); Extra.clear(); const old = this.realm.id; for (const b of [...this.bodies, this.boss]) if (!b.K.guest) b.dispose(); this.casters = this.casters.filter(m => !this.realm.casters.includes(m)); this.realm.dispose(); for (const k in this.stock) if (!KINDS[k]?.guest) { this.drop(this.stock[k]); delete this.stock[k] } for (const b of this.beams) b.dispose(); for (const n in this.shapes) if (!['chest', 'fountain'].includes(n)) { this.drop(this.shapes[n].s); this.shapes[n].m.dispose(); delete this.shapes[n] } forget('r-' + old); this.sound.forget('r-' + old) }
    SIDE.on = +!!D.side; this.input.flat = !!D.side; document.body.classList.toggle('flat', !!D.side); { const M = D.side ? FRONT : MOON, l = Math.hypot(...M); sky.moon = M.map(v => v / l); this.sun.direction.set(...sky.moon.map(v => -v)); if (this.shade) this.leaning() }
    this.R = D; const B = BOSSES[D.boss], all = [...D.waves.flat(2), ...B.helps], kinds = [...new Set(all)], most = k => Math.max(B.helps.includes(k) ? 3 : k === 'blot' ? 5 : k === 'scribble' ? 3 : 1, ...D.waves.flat().map(w => w.filter(q => q === k).length)) + 2
    const need_ = {}; for (const K of [...kinds.map(k => [k, KINDS[k]]), ...(this.guests.length ? [] : Object.values(GUESTS).map(k => [k, KINDS[k]])), [D.boss, B.K]].map(([k, K]) => ({ key: K.file ?? k, ...K }))) { need_[K.key] ??= K; if (K.arm) need_[K.arm] ??= { from: ['anchor', 'scythe'].includes(K.arm) ? K.from : 'knight', glow: .2 } }
    let n = 0; const L = Object.entries(need_); await Promise.all(L.map(async ([k, K]) => { const s = this.stock[k] = await this.thing(`${K.from}/${k}`, K.ghost ? 'ghost' : 'char', { grim: K.grim, glow: K.glow, bends: K.bend != null }); if (K.hp && !s.moves) s.moves = foeMoves(k, s, this.film); step(.2 + .5 * ++n / L.length) }))
    const models = { statue: this.statue }; for (const k of { quiet: ['tree', 'grave', 'bigbell'], forge: ['crucible'], space: ['arch', 'scope'] }[id] ?? D.models ?? []) { const b = await this.model(`${from}/${k}.glb`); models[k] = this.solid(b); b.dispose() }
    for (const n of D.props ?? []) await this.shape(n, `${from}/${n}`); this.rule = null; const R = this.realm = this.fx.realm = new (D.side ? Side : Realm)(S, id, models); R.G = this; R.furnish?.(this); this.casters.push(...R.casters); step(.85); this.rays(); if (!this.guests.length) this.guests = Object.values(GUESTS).flatMap(k => Array.from({ length: k === 'nest' ? 3 : 1 }, () => new Foe(this, k))); this.bodies = [...kinds.flatMap(k => Array.from({ length: most(k) }, () => new Foe(this, k))), ...this.guests]; Loot.clean(this); for (const n of new Set((LAND[id] ?? []).flatMap(q => q[1] === 'coat' ? ['coat', 'redcoat'] : [q[1]]))) await this.shape('l-' + n, `${from}/l-${n}`); this.rule = makeRule(this); Story.settle(this); Story.haunt(this); Traps.arm(this); this.boss = makeBoss(this, D.boss); this.colour = 0; this.k = 0; this.lists()
    for (const s of ['music', 'music_boss', 'roar', 'v_boss']) if (s !== 'music' || this.tune() !== 'music_walk') this.sound.load(this.own(s)); if (this.shade) this.apply(); await this.warm(); step(1)
  }
  own (n) { return `r-${this.realm.id}/${n}` }
  tune () { return ['drowned', 'kitchen', 'library', 'arena'].includes(this.realm.id) ? 'music_walk' : this.own('music') }
  lists () { const map = this.shade?.getShadowMap(); if (map) map.renderList = this.level ? this.casters : this.casters.filter(m => m.skeleton || m.parent) }
  rays () { this.beams = []; const D = this.R; if (D.ground || D.post || D.side) return; const t = D.air.moon; for (const H of this.realm.halls) for (let i = 0; i < 4; i++) { const m = this.fx.ray(), a = -Math.PI / 2 + (i - 1.5) * .55; m.material.setVector3('tint', { x: t[0] * .92, y: t[1] * 1.05, z: t[2] * 1.05 }); m.scaling.set(1.7, 9, 1); m.position.set(H.c[0] + Math.cos(a) * H.r * .62, H.c[1] + 6.5, H.c[2] + Math.sin(a) * H.r * .62); m.rotation.set(0, 0, -.42 + i * .05); m.freezeWorldMatrix(); m.hall = H.k; this.beams.push(m) } }
  // where the hero waits while you choose
  porch () { this.clear(); if (this.many) { Crew.alone(this); this.wear(this.save.hero) } this.hero.reset(); this.hero.show(true); this.k = 0; if (SIDE.on) { this.enter('drowned').then(() => ['title', 'pick'].includes(this.state) && this.porch()); return } this.fight = false; this.realm.lock = -1; this.hero.at({ x: 0, y: this.realm.height(0, 5), z: 5 }); this.look(true) }
  // every body and every effect is drawn once behind the curtain, so nothing has to be prepared in the middle of a fight
  async warm () {
    const S = this.scene, F = this.fx, H = this.hero, keep = this.level; for (const b of [...this.bodies, this.boss]) { b.show(true); b.at({ x: rand(-5, 5), y: .5, z: rand(-5, 2) }); b.place(0) }
    const pools = [...F.warns, ...F.slashes, ...F.tides, ...await F.dotted()]; for (const p of pools) p.m.setEnabled(true); for (let i = 0; i < 3; i++) { F.boom(0, 1, 0, 1); F.beam({ x: 0, y: 1, z: 0 }, { x: 1, y: 1, z: 0 }, .1, [1, 1, 1], 1); F.sparksAt(0, 1, 0, 5, [1, 1, 1]); F.puff(0, 1, 0, 3, [1, 1, 1]) } this.shot({ x: 0, y: 1, z: 0, d: 0, v: 0, r: .3, life: .1, c: [1, 1, 1] }); H.trail.m.setEnabled(true); const at = { x: H.x, y: H.y, z: H.z }; H.at({ x: 0, y: 0, z: 0 }); this.look(true)
    this.view(0); await new Promise(r => S.executeWhenReady(() => r(), true)); S.render(); for (const p of pools) F.give(p); H.trail.m.setEnabled(false); for (const b of [...this.bodies, this.boss]) b.show(false); F.booms = []; F.bits = []; F.clouds = []; F.rays = []; F.lights = []; this.shots = []; H.at(at); this.look(true); this.level = keep
  }
  fine (name) { // Auto, Low, Medium or High
    this.auto = name === 'Auto' || !name; if (!this.auto) this.level = Math.max(0, FINE.findIndex(f => f.n === name)); this.good = 0; this.bad = 0; this.apply()
  }
  leaning () { const s = this.shade; s.bias = SIDE.on ? .01 : .0025; s.normalBias = SIDE.on ? .06 : .03 } // the light of the side view draws stripes on the stones otherwise
  apply () {
    const f = FINE[this.level], E = this.engine, S = this.scene, dpr = Math.min(devicePixelRatio || 1, phone ? 2 : 1.5); this.px = f.px * (this.level === 2 ? dpr : Math.min(dpr, phone ? 1.6 : 1)); E.setHardwareScalingLevel(1 / this.px); this.fx.max.sparks = f.sparks
    if (this.shade?.size !== f.shadow) { this.shade?.dispose(); const g = this.shade = new ShadowGenerator(f.shadow, this.sun); g.size = f.shadow; g.usePercentageCloserFiltering = true; g.filteringQuality = [ShadowGenerator.QUALITY_LOW, ShadowGenerator.QUALITY_LOW, ShadowGenerator.QUALITY_MEDIUM][this.level];  const map = g.getShadowMap(); this.lists(); this.leaning(); map.getCustomRenderList = (_, L) => L.filter(m => m.isEnabled() && this.close(m)) }
    if (f.mirror && !sky.mirror) { const m = new MirrorTexture('water', { ratio: f.mirror }, S, false); m.mirrorPlane = new Plane(0, -1, 0, .13); m.clearColor = new Color4(0, 0, 0, 0); m.renderList = []; m.getCustomRenderList = () => this.inWater(); m.ignoreCameraViewport = true; m.onBeforeRenderObservable.add(() => { sky.inMirror = true }); m.onAfterRenderObservable.add(() => { sky.inMirror = false }); sky.mirror = m; S.customRenderTargets.push(m) } if (!f.mirror && sky.mirror) { S.customRenderTargets = S.customRenderTargets.filter(t => t !== sky.mirror); sky.mirror.dispose(); sky.mirror = null } sky.mirrorOn = f.mirror ? 1 : 0
    if (f.post && !this.post) { const p = this.post = new DefaultRenderingPipeline('fine', false, S, [this.cam]); p.samples = 4; p.bloomEnabled = true; p.bloomThreshold = .62; p.bloomWeight = .42; p.bloomKernel = 48; p.bloomScale = .5; p.imageProcessingEnabled = false } if (!f.post && this.post) { this.post.dispose(); this.post = null }
    this.inked = f.ink; for (const b of this.beams) b.setEnabled(this.level > 0); this.hud.setFine(this.auto ? `Auto (${f.n})` : f.n)
  }
  close (m) { const a = m.getAbsolutePosition(), h = this.eye, L = this.realm.halls; if (m.hallK === undefined) m.hallK = /^(stone|trim|iron|glass|dark)(\d)$/.exec(m.name)?.[2] ?? -1; if (m.hallK >= 0) { const H = L[m.hallK]; return Math.hypot(H.c[0] - h.x, H.c[2] - h.z) < H.r + 12 } return Math.hypot(a.x - h.x, a.z - h.z) < 24 }
  inWater () { return SIDE.on ? [] : [...this.mirrored, ...this.realm.still].filter(m => m.isEnabled() && this.close(m) && m.name[0] !== 'd') }
  hall () { return this.realm.halls[Math.max(0, this.k)] }

  // ---- a run ----
  // halls: which realms, in which order, beginning with the one you chose
  async begin (from) {
    const s = this.save; this.mode = MODES[s.mode]; this.run = from ?? { n: 0, k: 0, start: s.realm, mode: s.mode, vows: [...s.vows] }; this.mode = { ...MODES[this.run.mode] ?? this.mode }; if (this.vow('quick')) this.mode.fast *= 1.2; const more = this.team.length - 1; this.mode.turns += more; this.mode.hp *= 1 + .4 * more; this.poured = -1; this.kills = 0; this.took = 0; this.hits = 0; this.did = []; this.glass = 0; this.dead = 0; this.way = null; this.run.lives ??= this.mode.lives; this.each(H => { H.reset(); this.taken = {}; this.bag = []; this.facets = {}; this.nth = this.sip = this.slainN = this.tossT = this.overT = 0; this.gear = Loot.plain(H.weapon) }); await Promise.all(this.team.flatMap(H => HEROES[H.cls].arms.map(async w => { this.heroes[H.cls].arms[w] ??= await this.thing(`h-${H.cls}/${w}`, 'char', { glow: .45, hero: true }) }))); this.each(H => { if (from) this.back(from); else { Loot.weigh(this, this.gear, 1); if (this.has('first')) this.take(pick(this.offer()).k) } if (H.spell === 'reflect') this.reflect() }); await this.travel(this.run.n, this.run.k)
  }
  vow (k) { return !!this.run?.vows?.includes(k) }
  // the realms you have been to, in the order in which you chose them
  realmAt (n) { return (this.run.path ??= [this.run.start])[n] ?? ORDER.find(id => !this.run.path.includes(id)) ?? LAST }
  async travel (n, k = 0) {
    const id = this.realmAt(n); this.run.path[n] = id; this.state = 'travel'; this.fight = false; this.run.n = n; this.hud.travel(id, n); try { await this.enter(id, q => this.hud.load(q)) } catch (e) { this.hud.lostWay(e.message, () => this.travel(n, k)); return } this.hud.arrived(() => this.arrive(k)); if (globalThis.HOLD) this.arrive(k)
  }
  arrive (k) {
    if (this.state !== 'travel') return; const D = this.R; this.clear(); Loot.clean(this); this.k = k; this.won = k - 1; this.fight = false; this.realm.lock = -1; this.colour = 0; for (const L of this.realm.links) L.open = false; for (const H of this.realm.halls) for (const l of H.lamps) { l.on = D.thing !== 'lamp' || H.k !== 1; l.lock = 0 }
    if (this.realm.flat) this.realm.links.forEach((L, i) => { L.open = i < k }); for (const h of this.team) { h.fresh(); h.hp ||= h.mhp; h.show(true) } this.stand(k); Crew.gather(this); this.state = 'play'; this.hud.play(); this.song = this.tune(); this.sound.music(this.song); this.fx.wait(.6, () => this.sound.play(`h-${this.hero.cls}/voice`, { v: .9 })); this.hud.toast(D.n, D.s, 4.5); this.mark(); if (this.realm.flat && !k) { this.k = -1; this.fx.wait(4.6, () => this.hud.toast(D.how, '', 6)); return } if (!k && !this.run.n && !this.save.told.includes('lesson') && !this.many) { this.fx.wait(4.6, () => Story.lesson(this)); return } this.fx.wait(3.4, () => { if (this.k === k && !this.fight && this.state === 'play') this.wave0() })
  }
  // where you are is kept, so that you can go on another day
  mark () { if (this.many) { this.keep(); return } const H = this.hero; this.save.run = { ...this.run, k: this.k, cls: H.cls, weapon: H.weapon, spell: H.spell, up: { ...H.up }, curse: { ...H.curse }, taken: { ...this.taken }, mhp: H.mhp, hp: H.hp, flasks: H.flasks, took: this.took, kills: this.kills, gear: this.gear, bag: this.bag, facets: { ...this.facets }, did: [...this.did], glass: this.glass, way: this.way }; this.keep() }
  back (o) { const H = this.hero; H.up = { ...o.up }; H.curse = { ...o.curse }; this.taken = { ...o.taken }; H.mhp = o.mhp; H.hp = o.hp; H.flasks = o.flasks; H.spell = o.spell; this.took = o.took; this.kills = o.kills; this.gear = o.gear ?? Loot.plain(H.weapon); this.bag = o.bag ?? []; this.facets = o.facets ?? {}; this.did = o.did ?? []; this.glass = o.glass ?? 0; this.way = o.way ?? null }
  stand (k) { const S = this.realm; if (S.flat) { const h = this.hero, K = S.halls[k]; h.at(!k && this.won < 0 && !this.fight && this.state !== 'lost' ? S.start : this.k > this.won ? S.fit({ x: K.x0 + 2.4, z: K.c[2] }, .4, k) : S.lit ?? S.fit({ x: K.c[0], z: K.c[2] }, .4, k)); h.safe = { x: h.x, z: h.z }; h.vx = h.vz = h.foot = h.jumps = h.jumpB = h.flung = h.ropeCd = 0; h.rope = h.prey = null; h.diving = false; h.face = h.yaw = Math.PI / 2; this.look(true); return } const H = this.realm.halls[k], a = k ? this.realm.dir(k, k - 1) : Math.PI / 2, p = this.realm.fit({ x: H.c[0] + Math.cos(a) * H.r * .55, z: H.c[2] + Math.sin(a) * H.r * .55 }, .4, k); this.hero.at(p); this.hero.face = this.hero.yaw = Math.PI; this.hero.vx = this.hero.vz = 0; this.look(true) }
  clear () { const F = this.fx; this.task?.end(); this.lesson = null; for (const f of [...this.bodies, this.boss]) { if (!f) continue; f.drop(); f.ring?.done(); f.ring = null; f.dead = true; f.show(false) } this.foes = []; this.tides.forEach(t => F.give(t.o)); F.later.forEach(o => { if (o.f) { o.f(1, 0); o.end?.() } }); F.later = []; this.bleak = false; if (this.rule?.H) { this.rule.leave?.(); this.rule.k = -1 } F.rays = []; F.blazes = []; for (const w of F.warns) F.give(w); for (const s of F.slashes) F.give(s); this.nothing(); if (this.hero) for (const h of this.team) h.lances = [] }
  wave0 () {
    const D = this.R, boss = this.k === this.end, H = this.hero; for (const s of this.spots) if (!s.gear || s.way) { s.o?.dispose() } this.spots = []; this.task = null; this.riddle = null; this.lost = null; this.fight = true; this.waveN = 0; this.realm.lock = this.k; for (const L of this.realm.links) if (L.b === this.k) L.open = false; this.each(h => { if (this.taken.key) h.flasks++ }); this.song = boss ? this.own('music_boss') : 'music_battle'; this.sound.music(this.song)
    if (boss) { this.sound.play(this.own('v_boss')); this.hud.boss(D.bn, `“${D.bt}”`) } else if (this.k === (D.thing === 'lamp' ? 1 : 0)) this.hud.toast(this.realm.halls[this.k].name, D.how, 6); else this.hud.toast(this.realm.halls[this.k].name, ''); this.due = 0; if (this.way && !boss) { this.task = new Task(this, this.way); if (this.task.holds) { this.waveN = 99; return } } this.next()
  }
  waves () { return this.k === this.end ? [[this.R.boss]] : this.R.waves[this.k] }
  next () { const W = [...this.waves()[this.waveN]], n = this.run.n; for (let i = 1; this.k < this.end && i < this.team.length; i++) W.push(pick(W)); this.waveN++; const usual = this.k < this.end, end = usual && this.waveN === this.waves().length; if (usual) { if (n > 1 || this.task?.tw === 'many') W.push(pick(W)); if (this.vow('crowd')) W.push(...W.slice(0, Math.ceil(W.length / 2))); if (this.task?.tw === 'many') W.push(pick(W)); if (this.hero.curse.hunted) W.push(pick(W)) } this.due = W.length; const strong = i => W[i] && !KINDS[W[i]]?.small, lead = !end && !this.vow('crown') ? [] : W.map((_, i) => i).filter(strong).slice(0, this.task?.k === 'duel' ? 2 : 1), odd = usual && this.waveN > 1 && Math.random() < .22 + n * .2 ? rand(0, W.length) | 0 : -1; W.forEach((k, i) => this.fx.wait(.35 + i * .28, () => { this.due--; this.spawn(k, i === odd && !KINDS[k]?.small ? pick(Object.keys(ELITE)) : null, { lead: lead.includes(i) }) })) }
  spawn (kind, elite, { at: where, lead = false, small = false } = {}) {
    const H = this.hall(), n = this.run?.n ?? 0; let p = where ?? null; for (let i = 0; i < 14 && !where; i++) { const a = rand(0, TAU), r = rand(.25, .82) * H.r * (this.rim ? .5 : 1), q = this.realm.fit({ x: H.c[0] + Math.cos(a) * r, z: H.c[2] + Math.sin(a) * r }, .6, H.k), d = Math.min(...Crew.up(this).map(o => dist(q, o))); if (d > 5.5 && d < 14) { p = q; break } p ??= q }
    if (kind === this.R.boss) { const c = this.boss.D.col; p = this.realm.fit({ x: H.c[0], z: H.c[2] - 5 }, 1, H.k); this.boss.born(p, (1.05 + .4 * Math.min(n, 5)) * (this.vow('grudge') ? 1.5 : 1)); this.foes.push(this.boss); this.boss.hop = { a: p, b: p, t: 0, m: .7, h: 0, f: () => { this.shake(.9); this.sound.play('slam'); this.boss.roar(); this.fx.ring(p, 8, c, .8); this.realm.wave(p, c, 2.4) } }; return }
    const f = this.bodies.find(b => b.kind === kind && !b.on); if (!f) return null; f.born(p, (1.05 + .13 * this.k + .5 * Math.min(n, 5)) * (this.task?.tw === 'thick' && !KINDS[kind].guest ? 1.5 : 1), elite, { lead, small }); this.foes.push(f); return f
  }
  cleared () {
    const boss = this.k === this.end, H = this.hero, T = this.task; if (T && !T.over && T.k !== 'thief') T.over = true; T?.end(); this.task = null; this.way = null; this.done = T; this.fight = false; this.won = this.k; this.realm.lock = -1; this.clearShots(H, 99); this.fires = this.fires.filter(f => !f.foe); this.song = this.tune(); this.sound.music(this.song); this.sound.play('bell'); for (const l of this.hall().lamps) if (this.R.thing === 'lamp') this.light(l, true, false); for (const h of this.team) if (h.dead) Crew.rise(this, h, .4); this.each(h => h.heal(h.mhp * (boss ? .6 : .16)))
    if (boss && this.realm.id === LAST) { this.state = 'won'; this.fx.wait(2.6, () => { const best = !this.save.best || this.took < this.save.best; if (best) this.save.best = Math.round(this.took); this.record(true); Story.memory(this, () => Story.finale(this, () => { this.state = 'won'; this.hud.end(true, best) })) }); return }
    if (boss && this.R.by) this.fx.wait(1.6, () => this.hud.toast(this.R.bn, this.R.by, 6)); const pick1 = () => this.choices(); this.fx.wait(boss ? 4.2 : 1.3, () => boss ? Story.memory(this, pick1) : pick1())
  }
  // everyone chooses, one after the other
  choices (L = [...this.team]) { const h = L.shift(); this.as(h, () => this.hud.choose(this.offer(), L.length ? () => this.choices(L) : null)) }
  turns (title, make, no) { const L = [...this.team], go = () => { const h = L.shift(); if (!h) return; this.state = 'choose'; this.as(h, () => this.hud.cards(title, make(this).map(q => ({ ...q, f: () => { q.f(); go() } })), no && (() => { this.state = 'play'; go() }))) }; go() }
  chosen (k, curse, more) {
    this.take(k, curse); if (k === 'mirror') this.reflect(); if (more) { more(); return } this.sound.play('power'); this.input.press = {}; this.state = 'play'; const T = this.done; this.done = null; if (this.k === this.end) { this.each(h => { h.flasks = Math.max(2, h.flasks) }); this.mirror(); return }
    T?.reward(); Loot.furnish(this); Story.tend(this); if (this.k + 1 < this.end) ways(this); if (this.realm.id === 'drowned' && this.k === 1) mirrors(this); if (this.realm.id === 'quiet' && this.k === 0) bells(this); if (this.k + 1 === this.end) this.openWay('The gate is open', this.R.bn + ' waits behind it.')
  }
  // whoever drinks in a fight is seen drinking
  smell (H) { const e = this.foes.filter(f => f.live() && f.state === 'go' && !f.K.boss && !f.K.guest && dist(f, H) < 8).sort((a, b) => dist(a, H) - dist(b, H))[0]; if (e && this.mode.turns >= 2 + this.team.length - 1) { e.cd = 0; this.fx.glint(e.x, e.y + e.size, e.z, 1.2, [1, .3, .2], .3) } }
  openWay (a, b) { this.realm.links[this.k].open = true; this.sound.play('heavy', { rate: .6 }); this.hud.toast(a, b) }
  // behind a keeper stands a mirror, and in it all the realms you have not seen yet
  mirror () {
    const H = this.hall(), p = this.realm.fit({ x: H.c[0], z: H.c[2] - 3 }, 1, this.k), left = ORDER.filter(id => !this.run.path.includes(id)).sort(() => Math.random() - .5).slice(0, 4), open = this.run.n + 1 >= NEED; if (open) left.push(LAST); if (this.taken.crown || Math.random() < .6) Loot.fountain(this, this.realm.fit({ x: p.x + 5, z: p.z + 2 }, 1, this.k))
    const s = Loot.put(this, { ...p, r: 2.6, n: 'The mirror', t: 'You see other places in it. Choose where you go.', act: 'Look into it', i: 21, c: [.55, .95, .9], big: 1 }); s.o = this.hang(0, s); s.f = () => { this.state = 'choose'; this.hud.cards('Where do you go?', left.map(id => ({ pic: 'r-' + id, n: REALMS[id].n, t: REALMS[id].how, f: () => { this.run.path[this.run.n + 1] = id; this.travel(this.run.n + 1) } })), () => { this.state = 'play' }) }
    this.hud.toast('A mirror', open ? 'The Broken Window has opened. She is behind it. You may see more places first.' : `It stands where the keeper stood. ${NEED - 1 - this.run.n ? `${NEED - 1 - this.run.n} more, and the Broken Window opens.` : ''}`)
  }
  fell () { if (Crew.up(this).length) { this.hud.toast(`Player ${this.me.seat + 1} is down`, 'Stand beside them to help them up.', 4); return } this.team[0].by = this.me.by; this.slowmo(.25, 1.2); this.state = 'lost'; this.song = null; this.fx.wait(1.7, () => { if (this.run.lives <= 0) this.record(false); this.hud.end(false) }) }
  // the run is over: a line in the book
  record (won) { const R = this.run; if (R.told) return; R.told = 1; Keep.note(this.save, { cls: this.hero.cls, w: this.hero.weapon, mode: R.mode, n: R.n + +won, realm: this.realm.id, won, kills: this.kills, time: Math.round(this.took), glass: this.glass, vows: R.vows?.length ?? 0, by: won ? '' : this.hero.by ?? '' }); if (!this.many) this.save.run = null; this.keep() }
  again () { const k = this.k; this.run.lives--; this.clear(); Loot.clean(this); for (const H of this.team) { H.hp = H.mhp; H.flasks = Math.max(2, H.flasks); H.fresh() } this.fight = false; this.realm.lock = -1; for (const l of this.realm.halls[k].lamps) { l.on = this.R.thing !== 'lamp' || k !== 1; l.lock = 0 } this.stand(k); Crew.gather(this); this.state = 'play'; this.hud.play(); this.fx.wait(1.2, () => { if (!this.fight && !(this.realm.flat && this.k <= this.won)) this.wave0() }) }
  keep () { try { localStorage.setItem('fr28', JSON.stringify(this.save)) } catch { } }

  stop (t) { this.pause = Math.max(this.pause, t) }
  slowmo (k, t) { this.slowK = k; this.slow = t }
  shake (k) { this.quake = Math.min(1, this.quake + k * this.save.shake) }
  flashScreen (k) { this.hud.flash(k) }

  // ---- one step of the world ----
  step (dt, I) {
    const [one] = this.team, L = I.all ?? [I]; this.me = one; this.t += dt; if (this.state === 'play') this.took += dt
    for (const h of this.team) this.as(h, () => this.act(h, dt, L[h.seat] ?? { x: 0, y: 0, press: {}, down: () => false })); Crew.hold(this, dt)
    if (this.frozen > 0) this.frozen -= dt; else for (const f of [...this.bodies, this.boss]) if (f.on) this.as(Crew.goal(this, f), () => f.tick(dt))
    this.me = Crew.up(this)[0] ?? one; if (this.state === 'play') {
      this.riddle?.tick(dt); if (Loot.daring(this, dt)) { } else if (this.task && this.fight && (this.task.tick(dt), !this.task || this.task.holds)) { } else if (this.fight) { if (!this.due && !this.foes.length) { if (this.waveN < this.waves().length) this.next(); else this.cleared() } } else for (const H of Crew.up(this)) { const R = this.realm, k = R.hallAt(H.x, H.z); if (k > this.won && k > this.k && Math.hypot(H.x - R.halls[k].c[0], R.flat ? 0 : H.z - R.halls[k].c[2]) < R.halls[k].r - 2.2) { this.k = k; this.mark(); if (R.flat) Crew.gather(this, H); this.wave0(); break } }
    }
    this.lesson?.(dt); Story.haunting(this, dt); for (const h of this.team) this.as(h, () => this.cape?.tick(dt)); this.world(dt); Traps.tick(this, dt); this.realm.tick(dt); Extra.tick(this, dt); this.fx.tick(dt); this.me = this.team[0]
  }
  // what one player does in it
  act (H, dt, I) {
    if (this.state === 'play' || this.state === 'lost' || this.state === 'won') { if (this.state !== 'play') { I.x = I.y = 0; I.press = {}; I.down = () => false } H.tick(dt, I) } else if (this.state === 'choose' || this.state === 'travel') { H.rig.update(dt, 0, 0); H.place(dt) } else if (this.state === 'title' || this.state === 'pick') { H.face = this.state === 'pick' ? .15 + (this.turned ?? 0) : Math.PI + .5; H.rig.update(0, 0, 0); H.rig.update(dt, 0, 0); H.place(dt) }
    H.look.gone = H.hidden > 0 ? .42 : 0; if (this.state !== 'play') return
    const near = this.spots.filter(s => !s.off && dist(s, H) < s.r && (!s.gear || HEROES[H.cls].arms.includes(s.gear.w))).sort((a, b) => dist(a, H) - dist(b, H))[0] ?? null; this.near_ = near; if (I.press.use && near && !H.dead) near.f(); if (I.press.hit && this.R.thing === 'lamp') for (const l of this.hall().lamps) if (!l.on && dist(l.p, H) < 2.2) this.touch(l, H.face) /* whoever stands near must not steal the blow from the lamp */; if (I.press.swap) Loot.swap(this); if (I.press.toss) Loot.toss(this, I)
  }
  look (now) { // the eye follows, and looks a little ahead
    if (+SIDE.on !== +!!this.realm.gaze) return // the next realm is still being built
    if (SIDE.on) { this.lookFlat(now); return } const L = this.many ? Crew.up(this) : [], H = L.length ? Crew.middle(L) : this.hero, wide = Math.max(0, ...L.map(h => dist(h, H))), B = this.boss?.on ? this.boss : null; let x = H.x + H.vx * .22, z = H.z + H.vz * .22, y = H.y; if (B && !B.dead) { x += clamp(B.x - H.x, -11, 11) * .4; z += clamp(B.z - H.z, -13, 11) * .36 } const k = now ? 1 : ease(this.rdt, 5.5), e = this.eye; e.x += (x - e.x) * k; e.y += (y - e.y) * (now ? 1 : ease(this.rdt, 4)); e.z += (z - e.z) * k
    const far = (this.k === this.end && (this.fight || this.won === this.end) && this.state !== 'title' ? 15.5 + (B ? clamp(Math.hypot(B.x - H.x, B.z - H.z) - 3, 0, 9) * .72 : 0) : 13.6) * (1 + .055 * Math.max(0, wide - 2.5)) * (innerWidth < innerHeight ? 1.45 : 1) * this.save.zoom; const zoom = this.input.zoom; if (zoom) { this.input.zoom = 0; if (this.state === 'play') { const s = this.save; s.zoom = clamp(Math.round((s.zoom + zoom * .05) * 100) / 100, .7, 1.4) } } this.far = now ? far : this.k === this.end && this.won === this.end ? Math.max(far, this.far) : lerp(this.far ?? far, far, ease(this.rdt, 1.6)); const title = ['title', 'load', 'pick'].includes(this.state), q = this.quake * this.quake * .45, s = this.t * 38
    if (title) { const a = Math.sin(this.t * .11) * .12, tall = innerWidth < innerHeight, near = this.state === 'pick' ? (tall ? 9.5 : 5.4) : 6.4, side = this.state === 'pick' ? (tall ? 0 : -1.15) : tall ? 0 : -1.7, y = this.state === 'pick' ? (tall ? -1.1 : 1.05) : tall ? -.2 : 1.75; this.cam.position.set(H.x + Math.sin(a) * near - .4, H.y + (this.state === 'pick' ? 1.6 : 2), H.z + Math.cos(a) * near); this.cam.setTarget(new Vector3(H.x + side, H.y + y, H.z)) } else { const pitch = [.66, .86, 1.1][this.save.cam]; this.cam.position.set(e.x + Math.sin(s) * q, e.y + 1 + Math.sin(pitch) * this.far + Math.sin(s * 1.3) * q, e.z + Math.cos(pitch) * this.far); this.cam.setTarget(new Vector3(e.x + Math.sin(s * .9) * q, e.y + .8, e.z - .8)) }
  }
  // from the side: straight at the picture
  lookFlat (now) {
    const s = this.save, z = this.input.zoom; if (z) { this.input.zoom = 0; if (this.state === 'play') s.zoom = clamp(Math.round((s.zoom + z * .05) * 100) / 100, .7, 1.4) } const w = innerWidth / innerHeight, L = this.many ? Crew.up(this) : [], H = L.length ? Crew.middle(L) : this.hero, far = this.far = lerp(this.far ?? 16, 16 * (w < 1 ? 1.7 : 1) * s.zoom * (1 + .045 * Math.max(0, ...L.map(h => dist(h, H) - 4))), now ? 1 : ease(this.rdt, 3)), p = this.realm.gaze(H, far, w), e = this.eye, k = now ? 1 : ease(this.rdt, 6), q = this.quake * this.quake * .45, t = this.t * 38; e.x += (p.x - e.x) * k; e.z += (p.z - e.z) * k; e.y = 0
    const x = e.x + Math.sin(t) * q, y = e.z + Math.sin(t * 1.3) * q; this.cam.position.set(x, far, y + .02); this.cam.setTarget(new Vector3(x, 0, y))
  }
  view (dt) { // what the materials need to know
    const F = this.fx, R = this.realm, H = this.hero, c = this.cam.position, L = sky.lamps, C = sky.hues, near = []; sky.time = this.t; sky.eye = [c.x, c.y, c.z]; sky.hero = [H.x, H.y, H.z]; sky.hall = R.hallAt(this.eye.x, this.eye.z); if (sky.mirror && sky.hall >= 0) sky.mirror.mirrorPlane.d = R.halls[sky.hall].c[1] + .13; const q = this.rim; if (R.under) R.under[this.end]?.setEnabled(!q); sky.rim = q ? [q.x, q.z, q.r] : [0, 0, 1e5]; sky.air.sat = R.id === 'quiet' || this.bleak ? lerp(.05, 1, this.colour) : this.R.air.sat
    const bell = this.R.thing === 'bell' || this.R.thing === 'pot', cold = this.R.flame === 0, glass = this.R.thing === 'crystal' || (cold && !bell), hue = this.R.light; F.start(); for (const g of R.glows) if (Math.hypot(g[0] - this.eye.x, g[2] - this.eye.z) < 46) F.one(F.halos, g[0], g[1], g[2], g[3] * (1 + .06 * Math.sin(this.t * 5 + g[0])), g[4], g[5])
    for (const f of this.fires) { const k = Math.min(1, f.t * 2, (f.m - f.t) * 6); F.one(F.flames, f.x - .2, f.y + .42, f.z, .52 * k, f.c, k, { f: (this.t * 28 + f.s * 9) % 36 }); F.one(F.flames, f.x + .25, f.y + .32, f.z + .15, .4 * k, f.c, k, { f: (this.t * 31 + f.s * 17) % 36 }); F.one(F.halos, f.x, f.y + .1, f.z, 1.1 * k, f.foe ? [1, .12, .05] : f.c, .5 * k); near.push({ l: { f: [f.x, f.y + .7, f.z], k: k * .5, seed: f.s, c: f.c }, d: Math.hypot(f.x - this.eye.x, f.z - this.eye.z) + 5 }) }
    for (const l of R.halls.flatMap(q => q.lamps)) { const d = Math.hypot(l.f[0] - this.eye.x, l.f[2] - this.eye.z + 3); if (d > 40) continue; near.push({ l, d }); if (l.k > .03 && (bell || glass)) F.one(F.halos, ...l.f, (glass ? 1.7 : 1.1) * l.k, l.c ?? this.R.light, (glass ? .5 : .28) * l.k); else if (l.k > .03) { const [x, y, z] = l.f; const big = this.R.thing === 'brazier' ? this.R.post ? .6 : .95 : .46; F.one(F.flames, x, y + big * .3, z, big * (.4 + .6 * l.k), [1, .44, .13], l.k, { f: (this.t * 26 + l.seed * 9) % 36 }); F.one(F.halos, x, y, z, 1.5 * l.k, [1, .5, .18], .55 * l.k) } } const lamp = this.task?.lamp; if (lamp) near.push({ l: lamp, d: -1 }); for (const q of this.lands ?? []) { const d = Math.hypot(q.lamp.f[0] - this.eye.x, q.lamp.f[2] - this.eye.z); if (d < 24) { near.push({ l: q.lamp, d }); F.one(F.halos, ...q.lamp.f, 1.3, q.c, .22) } } this.rule?.draw?.(F, near); R.draw?.(F, near); Crew.draw(this, F, near); near.sort((a, b) => a.d - b.d); Traps.draw(this, F); this.task?.draw(F); for (const s of this.spots) if (!s.off) { const c = s.c ?? [.6, .95, .9]; F.one(F.halos, s.x, s.y + 2.4, s.z, .42, c, .55, { vy: 1, long: 7, f: 1 }); if (!s.low && !s.big) F.one(F.orbs, s.x, s.y + 1 + .12 * Math.sin(this.t * 2 + s.x), s.z, .2, c, 1); F.one(F.halos, s.x, s.y + .7, s.z, 1.1, c, .4) }
    this.gloomK += (this.gloom - this.gloomK) * ease(dt, 3); const set = (i, x, y, z, r, col, k) => { if (SIDE.on) { z += 1 - y; y = 1.7 } L[i * 4] = x; L[i * 4 + 1] = y; L[i * 4 + 2] = z; L[i * 4 + 3] = r; C[i * 4] = col[0] * k; C[i * 4 + 1] = col[1] * k; C[i * 4 + 2] = col[2] * k }
    set(0, H.x + Math.sin(H.yaw) * .5, H.y + 1.9, H.z + Math.cos(H.yaw) * .5 + .35, 7.4 * (.75 + .25 * H.hp / H.mhp), [1, .66, .36], (1.75 + .1 * Math.sin(this.t * 13)) * (.55 + .45 * H.hp / H.mhp)); const f = F.lights.reduce((a, b) => !a || b.k * (1 - b.t / b.m) > a.k * (1 - a.t / a.m) ? b : a, null); f ? set(1, f.x, f.y, f.z, f.r, f.c, f.k * (1 - f.t / f.m)) : L[7] = 0
    for (let i = 2; i < LAMPS; i++) { const q = near[i - 2]; if (!q || q.l.k < .02) { L[i * 4 + 3] = 0; continue } const l = q.l; set(i, l.f[0], l.f[1] + .15, l.f[2], 8.6, l.c ?? hue, (bell ? .55 : 1) * l.k * (3.1 + .22 * Math.sin(this.t * 11 + l.seed) + .12 * Math.sin(this.t * 23 + l.seed * 3))) }
    const hall = R.halls[Math.max(0, sky.hall)], lit = hall.lamps.reduce((a, l) => a + l.k, 0) / (hall.lamps.length || 1); sky.lit += (lit - sky.lit) * ease(dt, 3); sky.dark = clamp((1 - lit) * .7 + this.gloomK * .8, 0, 1.4)
    for (const s of this.shots) this.drawShot(s)
    for (const b of this.foes) if (b.burnT > 0 && b.live()) F.one(F.flames, b.x, b.y + b.lift + b.size * .45, b.z + .2, b.size * .3, [1, .42, .12], .8, { f: (this.t * 30 + b.T * 5) % 36, near: .5 })
    for (const b of this.foes) { if (b.hue) F.one(F.halos, b.x, b.y + .3 + b.lift, b.z, 1.5, b.hue, .55); if (b.shield > 0) F.one(F.halos, b.x, b.y + b.size * .5 + b.lift, b.z, b.size * .8, [.4, .6, 1], .35, { near: .6 }); if (b.stunT > 0 && !b.K.boss) for (let i = 0; i < 3; i++) { const a = this.t * 4 + i * 2.1; F.one(F.sparks, b.x + Math.cos(a) * .35, b.y + b.lift + b.size + .15, b.z + Math.sin(a) * .35, .1, [1, .85, .4], 1) } for (let i = 0; i < Math.min(5, b.stuck ?? 0); i++) { const a = i * 2.4 + b.T * .2; F.one(F.halos, b.x + Math.cos(a) * b.r, b.y + b.size * (.35 + i * .08) + b.lift, b.z + Math.sin(a) * b.r, .04, [1, .5, .7], 1, { vx: Math.cos(a) * .5, vy: .1, vz: Math.sin(a) * .5, long: 12, f: 1, near: .4 }) } }
    for (const h of this.team) for (const s of h.lances) F.one(F.halos, s.x, s.y, s.z, .1, [.7, .95, 1], 1, { vy: 1, long: 5, f: 1 }); if (!SIDE.on && this.boss.nodes?.head && this.boss.on && !this.boss.dead) { const h = this.boss.nodes.head.getAbsolutePosition(); F.one(F.halos, h.x + Math.sin(this.boss.yaw) * .3, h.y + .35, h.z + Math.cos(this.boss.yaw) * .3, .8, [.5, .95, 1], .5, { near: .4 }) } F.draw(); F.end()
    for (const b of this.beams) if (this.level) b.setEnabled(b.hall === sky.hall); const e = this.eye, half = 19, sun = this.sun; sun.position.set(e.x + sky.moon[0] * 36, e.y + sky.moon[1] * 36, e.z + sky.moon[2] * 36); sun.orthoLeft = -half; sun.orthoRight = half; sun.orthoTop = half; sun.orthoBottom = -half
    this.sound.ear = H
  }
  drawShot (s) {
    const F = this.fx, p = 1 + .15 * Math.sin(this.t * 20 + s.x), ray = (x, z, w, c, l, a) => F.one(F.halos, x, s.y, z, w, c, 1, { vx: Math.sin(a) * l, vz: Math.cos(a) * l, long: .5 / w, f: 1, near: .2 }); switch (s.kind) {
      case 'fire': case 'candle': { const k = s.kind === 'fire' ? 2.6 : 1.7; F.one(F.halos, s.x, s.y, s.z, s.r * 3.4 * p, s.c, .7); F.one(F.flames, s.x, s.y + s.r * .8, s.z, s.r * k, s.c, 1, { f: (this.t * 40 + s.x) % 36 }); F.one(F.orbs, s.x, s.y, s.z, s.r * .8 * p, s.c, 1); break }
      case 'arrow': ray(s.x, s.z, .15, s.c, 1.3, s.d); ray(s.x, s.z, .05, [1, 1, 1], 1.1, s.d); break
      case 'needle': ray(s.x, s.z, .07, s.c, .7, s.d); break
      case 'wave': { const a = s.d; for (const [o, b] of [[0, 0], [-1, .55], [1, -.55]]) { const q = a + Math.PI / 2 + b, m = s.r * 1.05 * o; ray(s.x + Math.cos(a) * m - Math.sin(a) * Math.abs(o) * .28, s.z - Math.sin(a) * m - Math.cos(a) * Math.abs(o) * .28, .22, s.c, s.r * 1.25, q) } break }
      case 'disc': for (let i = 0; i < 3; i++) ray(s.x, s.z, .16, s.c, 1.3, this.t * 22 + i * 1.047); F.one(F.halos, s.x, s.y, s.z, 1, s.c, .6); break
      case 'paper': case 'raven': { const f = Math.sin(this.t * 26 + s.d * 3), c = s.c; for (const o of [-1, 1]) F.one(F.sparks, s.x + Math.cos(s.d) * o * .17, s.y + f * .1, s.z - Math.sin(s.d) * o * .17, .2, c, 1, { f: 1, turn: o * (.5 + f * .5), tall: .4 }); F.one(F.halos, s.x, s.y, s.z, .5, c, .5); break }
      case 'bubble': F.one(F.orbs, s.x, s.y, s.z, s.r * p, s.c, 1); F.one(F.halos, s.x, s.y, s.z, s.r * 3 * p, s.c, .8); break
      default: F.one(F.halos, s.x, s.y, s.z, s.r * 3.4 * p, s.c, .7); F.one(F.orbs, s.x, s.y, s.z, s.r * p, s.c, 1)
    }
  }
  frame () {
    const now = performance.now(), ms = Math.min(250, now - this.last); this.last = now; this.rdt = Math.min(.05, ms / 1000); this.speed(ms); const I = this.hud.sheet === 'crew' ? this.table.tick(this.rdt) : this.many ? this.input.crew(this.team, this.hud.sheet === 'choose' && this.hud.who) : this.input.read(), P = I.press; if (I.from) this.me = I.from; this.hud.tick(this.rdt, I); if (I.all && (this.hud.sheet || I.press !== P)) for (const q of I.all) q.press = {}; this.point()
    let dt = this.rdt; if (this.hud.stopped || this.busy) dt = 0; if (this.pause > 0 && dt) { this.pause -= dt; dt *= .06 } else if (this.slow > 0 && dt) { this.slow -= dt; dt *= this.slowK } this.quake = Math.max(0, this.quake - this.rdt * 2.4)
    if (dt) this.step(dt, I); else this.fx.tick(0); this.look(false); this.view(this.rdt); this.scene.render(); this.hud.after(this.rdt)
  }
  point () { if (this.many || this.input.mode !== 'keys' || this.state !== 'play') return; const m = this.input.mouse, r = this.scene.createPickingRay(m.x, m.y, null, this.cam); const y = SIDE.on ? 0 : this.hero.y + .9, k = (y - r.origin.y) / r.direction.y; if (k > 0) this.pointer = { x: r.origin.x + r.direction.x * k, z: r.origin.z + r.direction.z * k } }
  // it counts how long pictures take. Too slow for a second and a half: a lighter picture at once. Fast for a while: a finer one
  speed (ms) {
    this.pace.push(ms); if (this.pace.length < 45) return; const L = this.pace.sort((a, b) => a - b), mid = L[L.length >> 1], slow = L[L.length * .9 | 0]; this.pace = []; this.fps = 1000 / mid; this.hud.fps(this.fps, slow); if (!this.auto || document.hidden || this.state === 'load') return
    if (mid > 20.5) { this.good = 0; if (++this.bad >= 2) { this.bad = 0; this.ceil = Math.min(this.ceil ?? 9, this.level); if (this.level > 0) { this.level--; this.apply() } else if (this.px > .5) { this.px *= .85; this.engine.setHardwareScalingLevel(1 / this.px) } } } else { this.bad = 0; if (mid < 17.5 && slow < 21 && ++this.good >= 6 && this.level < (phone ? 1 : 2) && this.level + 1 < (this.ceil ?? 9)) { this.good = 0; this.level++; this.apply() } }
  }
}
const G = globalThis.G = new Game(); G.start().catch(e => { console.error(e); document.getElementById('load').textContent = /webgl/i.test(e.message) ? 'This browser has 3D switched off. Turn on hardware acceleration in its settings, then load this page again.' : 'Something went wrong while loading: ' + e.message })
