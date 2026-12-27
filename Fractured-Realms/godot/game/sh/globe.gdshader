shader_type spatial;
render_mode unshaded, shadows_disabled, fog_disabled, depth_draw_always;
// a spell in its glass: dark inside, smoke that turns and glows, a bright edge and a window in the glass
instance uniform vec4 col : source_color = vec4(.4, .7, .9, 1.);
varying vec3 at;
void vertex() { at = VERTEX; }
void fragment() {
	float f = clamp(dot(NORMAL, VIEW), 0., 1.); vec3 d = mix((INV_VIEW_MATRIX * vec4(-VIEW, 0.)).xyz, at, .55) * 3.; float t = TIME * .35;
	float s = sin(d.x * 2.1 + t + 1.7 * sin(d.y * 1.6 - t * 1.3)) + sin(d.y * 2.7 - t * .8 + 1.4 * sin(d.z * 2.3 + t)) + sin(d.z * 3.1 + d.x * 1.3 + t * 1.6);
	float smoke = smoothstep(-.4, 2.4, s) * smoothstep(.15, .85, f); vec3 h = normalize(VIEW + vec3(-.75, .9, .1)); float shine = smoothstep(.982, .992, dot(NORMAL, h));
	ALBEDO = col.rgb * (.05 + smoke * 1.15 + pow(1. - f, 3.) * .9) + vec3(1., .97, .9) * (smoke * smoke * .35 + shine * .8); ALPHA = clamp(.55 + smoke * .5 + pow(1. - f, 2.) + shine, 0., 1.);
}
