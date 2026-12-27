class_name Grip extends SkeletonModifier3D
# the last word on the arms: whatever movements are mixed, the weapon sits in the fist, and the other hand holds the shaft of a long one
var two := INF; var left := false; var pair := false; var free := false # two: how far down the shaft, INF for one hand. free: the other hand is busy
var twist := 0.0 # how far the hips are turned away from where the chest looks
var ease_ := 0.0; var ids := {}; var H := {}; var line := Vector3.RIGHT
const BEND := 1.35 # how far a wrist gives
static func give(s: Skeleton3D, weapon: String, cls: String) -> Grip:
	for c in s.get_children(): if c is Grip: c.free()
	var g := Grip.new(); s.add_child(g); s.move_child(g, 0); g.setup(weapon, cls); return g
func setup(weapon: String, cls: String) -> void:
	var s := get_skeleton(); for b in ["chest", "arm_l", "fore_l", "hand_l", "arm_r", "fore_r", "hand_r", "weapon", "weapon2"]: ids[b] = s.find_bone(b)
	var P: Array = Moves.PLAN.get(weapon, []); two = P.back().get("two", INF) if P and weapon != "blade" else INF; left = weapon == "bow"; pair = weapon in ["kiln", "cutters"]; H = Hands.H[cls]
	match weapon: # where the thumb points, seen from the weapon. a gauntlet is worn, so there the hand itself points along it
		"bow", "bell", "pavise", "owl": line = Vector3.UP
		"kiln": line = Vector3.ZERO
	for b in ["hand_l", "hand_r"]: s.set_bone_pose_scale(ids[b], Vector3.ONE) # inside a gauntlet the hand itself is made small, so that it cannot stick out
# turns the wrist so that the fist closes round the shaft; gives the middle of the fist
func close(s: Skeleton3D, side: String, W: Basis, either: bool, on := 1.0) -> Vector3:
	var h: Array = H[side]; var F := s.get_bone_global_pose(ids["fore_" + side]).basis.orthonormalized(); var a: Vector3 = F * h[1 if line else 2]; var t := (W * (line if line else Vector3.RIGHT)).normalized(); if either and a.dot(t) < 0: t = -t
	var ang := a.angle_to(t); var ax := a.cross(t); var T := F; if ax.length() > .001: T = Basis(ax.normalized(), minf(ang, BEND) * on) * F
	s.set_bone_pose_rotation(ids["hand_" + side], (F.transposed() * T).get_rotation_quaternion()); return s.get_bone_global_pose(ids["hand_" + side]).origin + T * h[0]
func _process_modification_with_delta(dt: float) -> void:
	var s := get_skeleton(); if not s or ids.is_empty(): return
	if absf(twist) > .01: var c := s.get_bone_global_pose(ids.chest); c.basis = Basis(Vector3.UP, -twist) * c.basis; s.set_bone_global_pose(ids.chest, c)
	put(s, "weapon", "l" if left else "r"); if pair: put(s, "weapon2", "l")
	if two == INF: return
	ease_ = move_toward(ease_, 0.0 if free else 1.0, dt * 9); if ease_ <= 0: return
	var W := s.get_bone_global_pose(ids.weapon); var C := s.get_bone_global_pose(ids.chest); var goal := W.origin + W.basis.x.normalized() * two; var o := func(b: String) -> Vector3: return s.get_bone_rest(ids[b]).origin
	var S: Vector3 = o.call("arm_l"); var was := [s.get_bone_pose_rotation(ids.arm_l), s.get_bone_pose_rotation(ids.fore_l)]; var wrist := goal
	for i in 3: # the wrist turns with the arm, so the arm looks for its place a few times
		var r := Moves.arm(S, o.call("fore_l"), o.call("hand_l"), C.affine_inverse() * wrist, Vector3(.7, -.75, -.55))
		s.set_bone_pose_rotation(ids.arm_l, r[0].get_rotation_quaternion()); s.set_bone_pose_rotation(ids.fore_l, r[1].get_rotation_quaternion()); wrist = goal - close(s, "l", W.basis, true) + s.get_bone_global_pose(ids.hand_l).origin
	if ease_ < 1: s.set_bone_pose_rotation(ids.arm_l, was[0].slerp(s.get_bone_pose_rotation(ids.arm_l), ease_)); s.set_bone_pose_rotation(ids.fore_l, was[1].slerp(s.get_bone_pose_rotation(ids.fore_l), ease_)); close(s, "l", W.basis, true, ease_)
func put(s: Skeleton3D, w: String, side: String) -> void:
	if not line: # a gauntlet is pulled over the arm: it follows the forearm, whatever the movement is
		var a := s.get_bone_global_pose(ids["fore_" + side]); s.set_bone_pose_rotation(ids["hand_" + side], Quaternion()); var b := s.get_bone_global_pose(ids["hand_" + side]).origin; var x := (b - a.origin).normalized(); var y: Vector3 = a.basis.orthonormalized() * H[side][1]; y = (y - x * x.dot(y)).normalized()
		s.set_bone_pose_rotation(ids[w], Basis(x, y, x.cross(y)).get_rotation_quaternion()); s.set_bone_pose_position(ids[w], b + s.get_bone_global_pose(ids["hand_" + side]).basis.orthonormalized() * H[side][0] * .3 + y * .022); s.set_bone_pose_scale(ids["hand_" + side], Vector3.ONE * .06); return # the fist fills the fist
	s.set_bone_pose_position(ids[w], close(s, side, s.get_bone_global_pose(ids[w]).basis, left))
