shader_type spatial;
render_mode unshaded, blend_mix, depth_test_disabled, depth_draw_never, shadows_disabled, fog_disabled;
// the hero, seen as a pale shape through whatever stands in front
uniform sampler2D deep : hint_depth_texture, filter_nearest;
uniform vec3 tint : source_color = vec3(1., .72, .4);
void fragment() {
	vec4 v = INV_PROJECTION_MATRIX * vec4(SCREEN_UV * 2. - 1., texture(deep, SCREEN_UV).r, 1.);
	if (v.z / v.w < VERTEX.z + 1.6) discard; // the hero's own arm and weapon do not count
	float f = pow(1. - min(abs(dot(normalize(NORMAL), VIEW)), 1.), 1.5); ALBEDO = tint; ALPHA = .42 + f * .58;
}
