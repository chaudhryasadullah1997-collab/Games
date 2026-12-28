// Where the pictures, bodies and sounds come from: beside the page, or packed. They lie in folders, and a folder is fetched when it is needed: 'h-cutter/body.glb'. No folder means core.
// PACK is there when the game is packed: a script for each folder beside the page, or all of them inside the one page.
const made = {}, got = {}, full = n => n.includes('/') ? n : 'core/' + n
const raw = n => { const s = PACK[full(n)]; if (!s) throw new Error(n + ' is missing'); const t = atob(s), b = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); return b }
export function need (folder) {
  if (!globalThis.PACK) return Promise.resolve()
  return got[folder] ??= new Promise((ok, no) => {
    const e = document.getElementById('pack-' + folder); if (e) { Object.assign(PACK, JSON.parse(e.textContent)); e.remove(); ok(); return }
    const s = document.createElement('script'); s.src = `pack-${folder}.js`; s.onload = ok; s.onerror = () => { delete got[folder]; s.remove(); no(new Error(`Could not load ${folder}. Check your connection.`)) }; document.head.append(s)
  })
}
// an engine: a script of its own beside the page, or inside the one page. Gives what starts it
export async function code (name) {
  await new Promise((ok, no) => { const e = document.getElementById('code-' + name), s = document.createElement('script'); if (e) { s.textContent = e.textContent; e.remove(); document.head.append(s); ok(); return } s.src = `engine-${name}.js`; s.onload = ok; s.onerror = () => no(new Error(name + ' did not load')); document.head.append(s) }); return globalThis.ENGINE[name]
}
export function file (name) {
  if (!globalThis.PACK) return `a/${full(name)}`
  return made[name] ??= URL.createObjectURL(new Blob([raw(name)], { type: { webp: 'image/webp', mp3: 'audio/mpeg', ttf: 'font/ttf' }[name.split('.').pop()] ?? 'application/octet-stream' }))
}
export async function bytes (name) { if (globalThis.PACK) return raw(name).buffer; const r = await fetch(file(name)); if (!r.ok) throw new Error(`${name}: ${r.status}`); return r.arrayBuffer() }
