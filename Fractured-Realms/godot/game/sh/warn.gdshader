shader_type spatial;
render_mode unshaded, blend_mix, cull_disabled, shadows_disabled, depth_draw_never, fog_disabled;
// rings and zones on the floor. kind 0 a circle where a blow will land, 1 a strip, 2 our own shock ring, 3 a ring of theirs that hurts, 4 a fan, 5 a gold ring that closes: it stands open
instance uniform float kind = 0.;
instance uniform float p = 0.;
instance uniform vec4 col : source_color = vec4(1., .23, .16, 1.);
instance uniform float half_ = 1.; // how wide a fan is, from its middle
float h1(float x) { return fract(sin(x * 91.7) * 43758.5); }
// pulled a little towards the eye, so uneven ground does not cover it
void vertex() { vec4 v = MODELVIEW_MATRIX * vec4(VERTEX, 1.); v.xyz *= 1. - .45 / length(v.xyz); POSITION = PROJECTION_MATRIX * v; }
void fragment() {
	vec2 u = UV * 2. - 1.; float a, hot = 0., r = length(u), late = smoothstep(.72, 1., p), w = max(fwidth(r), .001);
	if (kind < .5) {
		if (r > 1.) discard;
		float an = atan(u.y, u.x), teeth = step(.5, fract(an * 3.8197 + TIME * .25)); // 24 marks that turn round the edge
		hot = smoothstep(.008 + w, .008, abs(r - .985)) * .8 + smoothstep(.012 + w * 1.5, .0, abs(r - p)) * .7;
		a = .05 + .2 * smoothstep(p, p - .5, r) * step(r, p) + .1 * smoothstep(.6, 1., r) + smoothstep(.035, .03, abs(r - .915)) * teeth * .45 + late * .16;
	} else if (kind < 1.5) {
		float e = abs(u.y), f = fwidth(u.y); hot = smoothstep(.05 + f, .05, 1. - e) + smoothstep(.012 + w, 0., abs(UV.x - p)) * .6;
		a = .05 + .17 * step(UV.x, p) + .1 * smoothstep(.5, 1., e) + late * .16; a *= smoothstep(0., .03, UV.x);
	} else if (kind < 2.5) {
		if (r > 1.) discard;
		float an = atan(u.y, u.x) * 9.549, i = floor(an), n = mix(h1(i), h1(mod(i + 1. + 30., 60.) - 30.), smoothstep(0., 1., fract(an)));
		hot = smoothstep(.016 + w, .0, abs(r - .965)) * .8; a = smoothstep(.62 + .25 * n, .965, r) * step(r, .965) * .26;
	} else if (kind > 3.5 && kind < 4.5) {
		float an = abs(atan(u.y, u.x)), e = (half_ - an) * r; if (r > 1. || e < 0.) discard; // e: how far from its straight sides
		float s = min(1. - r, min(e, max(r - .06, 0.))); hot = smoothstep(.02 + w, .01, s) * .9 + smoothstep(.012 + w * 1.5, 0., abs(r - p)) * .7;
		a = .07 + .22 * smoothstep(p, p - .5, r) * step(r, p) + .1 * smoothstep(.6, 1., r) + late * .16;
	} else if (kind > 4.5) {
		if (r > 1.) discard;
		float q = mix(.55, .97, p); hot = smoothstep(.02 + w, .0, abs(r - q)) + smoothstep(.012 + w, .0, abs(r - .55)) * .5; a = .22 * smoothstep(q, .5, r) * step(r, q);
	} else { if (r > 1.) discard; hot = smoothstep(.035 + w, .02, abs(r - .95)); a = smoothstep(.75, .95, r) * step(r, .95) * .45; }
	a += hot; ALBEDO = mix(col.rgb, vec3(1.), .14 * min(hot, 1.)) * (1. + hot * (kind < 1.5 ? .25 : .7)); ALPHA = clamp(a, 0., 1.) * col.a;
}
