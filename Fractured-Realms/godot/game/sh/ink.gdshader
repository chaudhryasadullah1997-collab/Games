shader_type spatial;
render_mode cull_front, unshaded, shadows_disabled;
uniform float w = .0012;
instance uniform float gone : instance_index(1) = 0.;
void vertex() {
	float d = length((MODELVIEW_MATRIX * vec4(VERTEX, 1.)).xyz);
	VERTEX += normalize(NORMAL) * w * d / length(MODEL_MATRIX[1].xyz);
	vec4 v = MODELVIEW_MATRIX * vec4(VERTEX, 1.), back = PROJECTION_MATRIX * vec4(v.xyz * (1. + .035 / d), 1.); POSITION = PROJECTION_MATRIX * v; POSITION.z = back.z / back.w * POSITION.w; // a little further away, so that it does not break through folds and hems as loose dots
}
void fragment() { if (gone > .02) discard; ALBEDO = vec3(.012, .01, .02); }
