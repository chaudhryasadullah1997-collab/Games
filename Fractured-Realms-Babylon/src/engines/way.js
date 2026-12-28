// Recast and Detour, the walkers' map from the games trade. One map for each hall: the floor, less what stands on it
import { init, NavMeshQuery, NavMesh } from '@recast-navigation/core'
import { generateSoloNavMesh } from '@recast-navigation/generators'
import wasm from '@recast-navigation/wasm'
const TAU = Math.PI * 2, HIGH = 3
globalThis.ENGINE = { ...globalThis.ENGINE, way: async () => {
  await init(wasm); let old = null
  return { lay (r, blocks) { // the middle of the hall is 0, 0
    const P = [0, 0, 0], I = [], N = 40, q = 10; for (let i = 0; i < N; i++) { P.push(Math.cos(i * TAU / N) * r, 0, Math.sin(i * TAU / N) * r); I.push(0, (i + 1) % N + 1, i + 1) }
    for (const b of blocks) { const o = P.length / 3; P.push(b.x, HIGH, b.z); for (let i = 0; i < q; i++) { const x = b.x + Math.cos(i * TAU / q) * b.r, z = b.z + Math.sin(i * TAU / q) * b.r; P.push(x, 0, z, x, HIGH, z) } for (let i = 0; i < q; i++) { const a = o + 1 + i * 2, c = o + 1 + (i + 1) % q * 2; I.push(o, c + 1, a + 1, a, a + 1, c + 1, a, c + 1, c) } }
    const R = generateSoloNavMesh(P, I, { cs: .25, ch: .2, walkableRadius: 2, walkableHeight: 20, walkableClimb: 1, walkableSlopeAngle: 45, minRegionArea: 4 }); if (!R.success) throw new Error(R.error)
    old?.destroy(); const m = old = R.navMesh, Q = new NavMeshQuery(m)
    return (a, b) => Q.computePath({ ...a, y: 0 }, { ...b, y: 0 }, { halfExtents: { x: 2, y: 1, z: 2 } }).path?.map(p => [p.x, p.z]) ?? []
  } }
} }
