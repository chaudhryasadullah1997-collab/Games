shader_type spatial;
render_mode unshaded, cull_disabled, blend_add, shadows_disabled, depth_draw_never;
// a pane of gold in leaded pieces, brightest along its edges
void fragment() {
	vec2 u = UV; float edge = min(min(u.x, 1. - u.x) * 2.2, min(u.y, 1. - u.y)); vec2 g = abs(fract(vec2(u.x * 5. + u.y * 1.5, u.y * 4. - u.x * 1.2)) - .5);
	float lead = smoothstep(.42, .5, max(g.x, g.y)); float e = exp(-edge * 16.);
	ALBEDO = vec3(1., .62, .18) * (.16 + .5 * lead + 1.9 * e) * (1. + .25 * sin(TIME * 18. + u.y * 9.)); ALPHA = smoothstep(0., .02, edge) * .9;
}
