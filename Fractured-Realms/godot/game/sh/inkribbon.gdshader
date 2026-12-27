shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled, fog_disabled, blend_mix, depth_draw_never;
// the line you draw: three black strands, wound round each other, with gold along the edge. UV.x metres along it, UV.y across, COLOR.a how fresh
uniform vec3 gold = vec3(1., .56, .10); uniform float full = 0.;
void fragment() {
	float x = UV.x, y = UV.y, f = COLOR.a; float d = 9.; for (int i = 0; i < 3; i++) { float k = float(i) * 2.09; float m = sin(x * 1.25 + k + sin(x * .43 + k) * 1.4) * .52; d = min(d, abs(y - m) / (.10 + .09 * sin(x * .9 + k * 2.) + .10)); }
	d /= .45 + .75 * f; float ink = 1. - smoothstep(.75, 1.05, d), edge = (1. - smoothstep(1.0, 2.1, d)) * (1. - ink); edge *= edge;
	ALBEDO = mix(gold * (1.5 + 1.6 * full), vec3(.008), ink); ALPHA = max(ink * .96, edge * .85) * smoothstep(0., .22, f) * (1. - smoothstep(.9, 1., abs(y)));
}
