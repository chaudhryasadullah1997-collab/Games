// Effekseer, the effects tool of Japanese games: it plays the lightning, light and bursts that artists drew with it.
// The runtime comes from Akashic, another engine: it asks a thing called g for its files, and here that is our own shelf
import E from '@akashic-extension/effekseer-for-akashic-engine'
const shelf = {}, last = p => p.split(/[\\/]/).pop(), asset = { getImage: p => shelf[last(p)], getBinary: p => shelf[last(p)], pathOf: id => id }
globalThis.kitShelf = { PathUtil: { resolvePath: (_, p) => last(p) }, game: { asset, scene: () => ({ asset }) } }
// files: names of all that lies in the pack
globalThis.ENGINE = { ...globalThis.ENGINE, kit: async (gl, bytes, files) => {
  await Promise.all(files.map(async n => { const b = await bytes('efk/' + n); shelf[n] = { data: n.endsWith('.png') ? await createImageBitmap(new Blob([b], { type: 'image/png' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }) : b } }))
  await new Promise((ok, no) => E.initRuntimeWithWasmBinary(shelf['engine.wasm'].data, ok, no)); const C = E.createContext(), made = {}; C.init(gl, { instanceMaxCount: 2000, squareMaxCount: 4000 })
  for (const n of files.filter(n => n.endsWith('.efkefc'))) await new Promise((ok, no) => { const e = C.loadEffectBinaryAsset({ id: n, data: shelf[n].data }, 1, () => setTimeout(ok), (why, path) => no(new Error(`${n}: ${why} ${path}`))); made[n.slice(0, -7)] = e; if (!e.nativeptr) no(new Error(n + ' cannot be read')) })
  return { C, made }
} }
