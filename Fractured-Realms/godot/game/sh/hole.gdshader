shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled, depth_draw_never, fog_disabled;
// a small black star: nothing in the middle, light that falls round it
instance uniform float t = 0.;
instance uniform vec4 col : source_color = vec4(.6, .5, 1., 1.);
void vertex() { MODELVIEW_MATRIX = VIEW_MATRIX * mat4(INV_VIEW_MATRIX[0] * length(MODEL_MATRIX[0]), INV_VIEW_MATRIX[1] * length(MODEL_MATRIX[1]), INV_VIEW_MATRIX[2], MODEL_MATRIX[3]); }
void fragment() {
	vec2 u = UV * 2. - 1.; float r = length(u), a = atan(u.y, u.x), k = smoothstep(0., .15, t) * (1. - smoothstep(.85, 1., t)), core = .30 * k;
	float arm = .5 + .5 * sin(a * 3. + log(r + .02) * 7. + TIME * 9.), disc = smoothstep(.95, .3, r) * smoothstep(core * .9, core * 1.3, r) * (.25 + arm * arm), rim = exp(-abs(r - core * 1.08) * 34.) * 2.2;
	ALBEDO = r < core ? vec3(.004, .002, .01) : (col.rgb * disc * 1.6 + mix(col.rgb, vec3(1.), .7) * rim); ALPHA = r < core ? 1. : clamp((disc * .8 + rim) * k, 0., 1.);
}
