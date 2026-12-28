// Jolt, the physics of big games: pieces that fall, bounce, roll and lie still. They touch the floor and what stands on it, never you
import Jolt from 'jolt-physics/wasm-compat'
globalThis.ENGINE = { ...globalThis.ENGINE, wreck: async () => {
  const J = await Jolt(), S = new J.JoltSettings(), oF = new J.ObjectLayerPairFilterTable(2), bI = new J.BroadPhaseLayerInterfaceTable(2, 2), A = new J.BroadPhaseLayer(0), B = new J.BroadPhaseLayer(1); S.mMaxBodies = 256; S.mMaxWorkerThreads = 0
  oF.EnableCollision(0, 1); oF.EnableCollision(1, 1); bI.MapObjectToBroadPhaseLayer(0, A); bI.MapObjectToBroadPhaseLayer(1, B); S.mObjectLayerPairFilter = oF; S.mBroadPhaseLayerInterface = bI; S.mObjectVsBroadPhaseLayerFilter = new J.ObjectVsBroadPhaseLayerFilterTable(bI, 2, oF, 2)
  const W = new J.JoltInterface(S); J.destroy(S); const Y = W.GetPhysicsSystem(), I = Y.GetBodyInterface(), still = [], v = new J.Vec3(), r = new J.RVec3(), q = new J.Quat(0, 0, 0, 1), O = new J.Quat(0, 0, 0, 1)
  v.Set(0, -17, 0); Y.SetGravity(v)
  const body = (shape, x, y, z, moves) => { r.Set(x, y, z); const c = new J.BodyCreationSettings(shape, r, moves ? q : O, moves ? J.EMotionType_Dynamic : J.EMotionType_Static, moves ? 1 : 0); c.mRestitution = .38; c.mFriction = .6; c.mAngularDamping = .6; const b = I.CreateBody(c); J.destroy(c); I.AddBody(b.GetID(), moves ? J.EActivation_Activate : J.EActivation_DontActivate); return b }, gone = b => { I.RemoveBody(b.GetID()); I.DestroyBody(b.GetID()) }
  const boxes = {}
  return {
    lay (H, blocks) { still.splice(0).forEach(gone); still.push(body(new J.CylinderShape(1, H.r, .05), H.c[0], H.c[1] - 1, H.c[2])); for (const b of blocks) still.push(body(new J.CylinderShape(1.5, b.r, .05), b.x, H.c[1] + 1.5, b.z)) },
    add (size, p, turn, go, spin) { v.Set(...size.map(s => s / 2)); const k = size.join(), s = boxes[k] ??= (() => { const s = new J.BoxShape(v, .01); s.AddRef(); return s })(); q.Set(...turn); const b = body(s, ...p, true); v.Set(...go); b.SetLinearVelocity(v); v.Set(...spin); b.SetAngularVelocity(v); return b },
    push (b, go) { v.Set(...go); I.AddLinearVelocity(b.GetID(), v) },
    where (b) { const p = b.GetPosition(), t = b.GetRotation(); return [p.GetX(), p.GetY(), p.GetZ(), t.GetX(), t.GetY(), t.GetZ(), t.GetW()] },
    drop: gone, step (dt) { W.Step(Math.min(dt, 1 / 30), 1) }
  }
} }
