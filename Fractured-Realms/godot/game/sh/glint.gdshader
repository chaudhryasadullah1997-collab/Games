shader_type spatial;
render_mode unshaded, blend_add, cull_disabled, shadows_disabled, depth_draw_never, depth_test_disabled, fog_disabled;
// a star with four points where a hard blow lands. t: 0 to 1
instance uniform vec4 col : source_color = vec4(1.);
instance uniform float t = 0.;
instance uniform float turn = 0.;
void vertex() { MODELVIEW_MATRIX = VIEW_MATRIX * mat4(INV_VIEW_MATRIX[0] * length(MODEL_MATRIX[0]), INV_VIEW_MATRIX[1] * length(MODEL_MATRIX[1]), INV_VIEW_MATRIX[2], MODEL_MATRIX[3]); }
void fragment() {
	vec2 q = UV * 2. - 1.; float c = cos(turn), s = sin(turn); q = vec2(q.x * c - q.y * s, q.x * s + q.y * c); vec2 a = abs(q);
	float k = 1. - t, edge = max(0., 1. - length(q)); float ray = max(0., .05 * k / (a.y + .012) - .1) * max(0., 1. - a.x * 1.05) + .6 * max(0., .05 * k / (a.x + .012) - .1) * max(0., 1. - a.y * 1.5);
	float halo = smoothstep(.09, 0., abs(length(q) - .25 - .7 * sqrt(t))) * k * .5;
	ALBEDO = mix(col.rgb, vec3(1.), .45) * (ray * edge * 1.6 + halo * edge * 2.) * k;
}
