shader_type spatial;
render_mode cull_front, unshaded, shadows_disabled;
uniform float w = .0012;
uniform float lit = 0.; // 1 for the hero in a run: a bright line round you, so that your eye finds you in any crowd
global uniform vec4 hero_light : source_color;
instance uniform float gone : instance_index(1) = 0.;
void vertex() {
	float d = length((MODELVIEW_MATRIX * vec4(VERTEX, 1.)).xyz);
	VERTEX += normalize(NORMAL) * w * (1. + lit * 1.1) * d / length(MODEL_MATRIX[1].xyz);
	vec4 v = MODELVIEW_MATRIX * vec4(VERTEX, 1.), back = PROJECTION_MATRIX * vec4(v.xyz * (1. + .035 / d), 1.); POSITION = PROJECTION_MATRIX * v; POSITION.z = back.z / back.w * POSITION.w; // a little further away, so that it does not break through folds and hems as loose dots
}
void fragment() { if (gone > .02) discard; ALBEDO = mix(vec3(.012, .01, .02), hero_light.rgb * 1.3, lit); }
