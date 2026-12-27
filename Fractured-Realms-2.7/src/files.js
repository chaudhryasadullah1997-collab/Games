// Where the pictures, bodies and sounds come from: beside the page, or packed inside it when the whole game is one file.
const made = {}, raw = s => { const t = atob(s), b = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); return b }
export function file (name) {
  const pack = globalThis.PACK; if (!pack) return `a/${name}`
  return made[name] ??= URL.createObjectURL(new Blob([raw(pack[name])], { type: { webp: 'image/webp', mp3: 'audio/mpeg', ttf: 'font/ttf' }[name.split('.').pop()] ?? 'application/octet-stream' }))
}
export async function bytes (name) { if (globalThis.PACK) return raw(PACK[name]).buffer; const r = await fetch(file(name)); if (!r.ok) throw new Error(`${name}: ${r.status}`); return r.arrayBuffer() }
