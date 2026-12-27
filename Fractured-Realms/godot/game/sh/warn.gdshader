shader_type spatial;
render_mode unshaded, blend_mix, cull_disabled, shadows_disabled, depth_draw_never;
// where a blow is going to land. kind 0 a circle, 1 a strip, 2 a ring that travels
uniform sampler2D dummy;
instance uniform float kind = 0.;
instance uniform float p = 0.;
instance uniform vec4 col : source_color = vec4(1., .23, .16, 1.);
// pulled a little towards the eye, so uneven ground does not cover it
void vertex() { vec4 v = MODELVIEW_MATRIX * vec4(VERTEX, 1.); v.xyz *= 1. - .45 / length(v.xyz); POSITION = PROJECTION_MATRIX * v; }
void fragment() {
	vec2 u = UV * 2. - 1.; float a, e = fwidth(u.x) * 1.5;
	if (kind < .5) { float r = length(u); if (r > 1.) discard; a = .16 + .3 * smoothstep(p + .02, p - .02, r) * r + smoothstep(.06, .0, abs(r - .965)) * .9 + smoothstep(.03, 0., abs(r - p)) * .5; }
	else if (kind < 1.5) { a = .1 + .2 * step(UV.x, p) + smoothstep(.12, .0, 1. - abs(u.y)) * .5; }
	else { float r = length(u); a = smoothstep(.12, 0., abs(r - .9)) * 1.1; if (r > 1.) discard; }
	ALBEDO = col.rgb * (1. + a); ALPHA = clamp(a, 0., 1.) * col.a;
}
