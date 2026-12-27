shader_type spatial;
render_mode unshaded, blend_add, cull_disabled, shadows_disabled, depth_draw_never, fog_disabled;
// a circle that is written on the floor before the magic comes. points: how many corners its star has
instance uniform float t = 0.;
instance uniform vec4 col : source_color = vec4(1., .7, .4, 1.);
instance uniform float points = 6.;
float line(float d, float w) { return smoothstep(w, w * .3, abs(d)) + exp(-abs(d) * 26.) * .28; }
void fragment() {
	vec2 u = UV * 2. - 1.; float r = length(u), a = atan(u.y, u.x) / 6.28318 + .5; if (r > 1.) discard;
	float drawn = smoothstep(0., .03, t * 4.5 - fract(a + t * .15)), g = 0.; // the pen goes round once
	g += line(r - .94, .014) + line(r - .80, .010) + line(r - .40, .010);
	float rune = floor((a + TIME * .02) * 30.), f = fract((a + TIME * .02) * 30.), h = fract(sin(rune * 12.9) * 4375.5);
	g += step(.83, r) * step(r, .91) * (step(abs(f - .5), .07) + step(.35, h) * step(abs(f - .5), .3) * step(abs(r - mix(.85, .89, h)), .008)) * .9;
	float n = max(points, 3.), c = .80 * cos(3.14159 * floor((n - 1.) / 2.) / n), d = 1.;
	for (int i = 0; i < 8; i++) if (float(i) < n) { float q = float(i) * 6.28318 / n + TIME * .22; d = min(d, abs(u.x * sin(q) + u.y * cos(q) - c)); }
	g += r < .80 ? line(d, .011) : 0.;
	float spin = (a - TIME * .05) * 12.; g += step(.43, r) * step(r, .47) * step(fract(spin), .55) * .7;
	float glow = exp(-r * 3.) * .35 + smoothstep(1., .9, r) * .05, flash = 1. + 1.6 * exp(-t * 9.);
	ALBEDO = (mix(col.rgb, vec3(1.), .25) * g + col.rgb * glow) * drawn * flash * (1. - smoothstep(.55, 1., t)) * 1.35;
}
