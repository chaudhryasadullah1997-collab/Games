shader_type spatial;
// floors of the newer panes. kind 1: glass over the stars. 2: a wet street. 3: basalt over fire
uniform float kind = 1.;
uniform sampler2D wav : filter_linear_mipmap, repeat_enable;
uniform vec4 mid = vec4(0., 0., 20., 0.); // where the hall is, how wide, which way the road runs
uniform float lit = 0.;
uniform sampler2D up : source_color, filter_linear_mipmap, repeat_enable; // the house fronts above a wet street
uniform vec4 pits[24]; // holes: x, z, how wide
uniform vec4 rip[20];
uniform vec4 wave = vec4(0., 0., 0., 99.);
uniform vec3 wave_col = vec3(1., .6, .3);
varying vec3 wp;
vec2 h2(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz; }
vec3 stars(vec2 p, float dens) { vec2 i = floor(p), f = fract(p) - .5, h = h2(i); float r = length(f - (h - .5) * .7), tw = .6 + .4 * sin(TIME * (1. + h.x * 3.) + h.y * 40.); return step(1. - dens, h.x) * smoothstep(.09 * h.y + .02, 0., r) * tw * mix(vec3(.6, .8, 1.), vec3(1., .75, .55), h.y) * 2.4; }
vec3 vor(vec2 p) { vec2 i = floor(p), f = fract(p); float a = 9., b = 9.; vec2 w = vec2(0.); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), h = h2(i + g); float d = length(g + h - f); if (d < a) { b = a; a = d; w = i + g; } else if (d < b) b = d; } return vec3(b - a, h2(w)); }
float line(float d, float w) { float a = fwidth(d) + .001; return smoothstep(w + a, w - a, abs(d)); }
void fragment() {
	for (int i = 0; i < 24 && pits[i].z > 0.; i++) if (distance(wp.xz, pits[i].xy) < pits[i].z) discard;
	float off_ = distance(wp, CAMERA_POSITION_WORLD); if (mid.x > 9000. && off_ > 28. + 24. * fract(52.98 * fract(dot(FRAGCOORD.xy, vec2(.0671, .00584))))) discard; // far out the ground dissolves into the painting
	vec2 p = wp.xz, q = p - mid.xy; float R = length(q), an = atan(q.y, q.x); vec3 V = normalize(wp - CAMERA_POSITION_WORLD), n = vec3(0., 1., 0.);
	float n1 = texture(wav, p * .035).x, n2 = texture(wav, p * .13 + .3).x, n3 = texture(wav, p * .7).x;
	float r0 = distance(p, wave.xy) - wave.w * 11., ring = .7 * exp(-r0 * r0 * (r0 > 0. ? 160. : 14.)) * max(0., 1. - wave.w * .9) * wave.z;
	if (kind < 1.5) {
		vec2 sl = V.xz / max(.15, -V.y); vec3 c = vec3(.006, .008, .02);
		float neb = texture(wav, (p + sl * 9.) * .012 + TIME * .0006).x, ne2 = texture(wav, (p + sl * 9.) * .031 - .2).x;
		c += vec3(.22, .05, .34) * pow(smoothstep(.48, .86, neb), 2.) * .55 + vec3(.02, .22, .30) * pow(smoothstep(.5, .9, ne2), 2.) * .5;
		c += stars((p + sl * 3.) * 1.1, .30) * .8 + stars((p + sl * 7.) * .8 + 7., .4) + stars((p + sl * 16.) * .55 + 3., .5) * 1.2;
		vec3 v = vor(p * .33); float crack = smoothstep(.05, .0, v.x) * smoothstep(.45, .7, n1);
		float g = line(R - mid.z * .28, .035) + line(R - mid.z * .30, .015) + line(R - mid.z * .62, .03) + line(R - mid.z * .9, .06) + line(R - mid.z * .92, .02);
		float seg = 24., aa = abs(fract(an / 6.28318 * seg) - .5) / seg * 6.28318 * R; g += line(aa, .014) * step(mid.z * .62, R) * step(R, mid.z * .9);
		float a12 = abs(fract(an / 6.28318 * 12. + .5 + TIME * .004) - .5) / 12. * 6.28318 * R; g += line(a12, .02) * step(mid.z * .3, R) * step(R, mid.z * .62) * .6;
		vec3 gold = vec3(1., .72, .32); float slab = smoothstep(.02, .06, v.x);
		ALBEDO = mix(vec3(.012, .014, .028), vec3(.55, .38, .16), clamp(g, 0., 1.)); METALLIC = clamp(g, 0., 1.);
		EMISSION = c * (.85 + .15 * slab) * (1. - clamp(g, 0., 1.)) + gold * g * (.16 + lit * .5) + crack * vec3(.35, .75, 1.) * .28 + ring * wave_col * .5;
		n.xz = (h2(floor(v.yz * 99.)) - .5) * .03; ROUGHNESS = mix(.16 + n3 * .1, .35, clamp(g, 0., 1.)); SPECULAR = .5;
	} else if (kind < 2.5) {
		float grain = texture(wav, p * 3.1).x * .5 + texture(wav, p * 7.7).x * .5; vec3 v = vor(p * .21); float crack = smoothstep(.022, .0, v.x + (n3 - .5) * .05) * smoothstep(.5, .62, n1);
		vec3 c = vec3(.046, .052, .064) * (.7 + n2 * .5 + (grain - .5) * .9); c = mix(c, vec3(.03, .031, .034), smoothstep(.55, .7, n1) * .25); c *= 1. - crack * .7;
		float wear = smoothstep(.25, .6, n3 * .6 + n2 * .5), paint = 0.;
		float ca = cos(mid.w), sa = sin(mid.w); vec2 u = vec2(q.x * ca + q.y * sa, -q.x * sa + q.y * ca); // along the road, across it
		paint += line(u.y, .09) * step(.45, fract(u.x * .22)) * step(mid.z * .52, abs(u.x)); paint += line(u.x, .09) * step(.45, fract(u.y * .22)) * step(mid.z * .52, abs(u.y));
		paint += line(R - mid.z * .5, .08) * step(.4, fract(an * 9.)); 
		float zx = step(abs(abs(u.x) - mid.z * .78), 1.5) * step(abs(u.y), 5.5) * step(.5, fract(u.y * .8)), zy = step(abs(abs(u.y) - mid.z * .78), 1.5) * step(abs(u.x), 5.5) * step(.5, fract(u.x * .8)); paint += zx + zy;
		c = mix(c, vec3(.50, .49, .44), clamp(paint, 0., 1.) * wear * .85);
		vec2 mh = fract((p + 3.) / vec2(13., 17.)) * vec2(13., 17.) - vec2(6., 8.); float md = length(mh); if (md < .55) c = vec3(.07, .065, .06) * (.6 + .6 * step(.5, fract(mh.x * 5.)) * step(.5, fract(mh.y * 5.)) + step(.47, md));
		float pud = smoothstep(.57, .635, n1 * .75 + n2 * .3); vec2 dr = vec2(0.);
		for (int k = 0; k < 2; k++) { vec2 cell = p * (1.3 + float(k) * .5) + float(k) * 7.; vec2 i = floor(cell), f = fract(cell) - .5, h = h2(i + floor(TIME * 1.4 + h2(i).x) * 3.); float t = fract(TIME * 1.4 + h2(i).x), d = length(f - (h - .5) * .6), x = d - t * .38; dr += normalize(f - (h - .5) * .6 + .0001) * sin(x * 60.) * exp(-x * x * 900.) * (1. - t); }
		n.xz = mix((vec2(grain, texture(wav, p * 3.1 + .37).x) - .5) * .5, dr * .16, pud); c *= mix(1., .8, smoothstep(.40, .57, n1 * .75 + n2 * .3)); ALBEDO = mix(c, c * .8, pud); ROUGHNESS = mix(.62 + grain * .2, .24, pud); SPECULAR = mix(.3, .5, pud);
		vec2 up_ = (q + V.xz / max(.2, -V.y) * 14.) / 26. + .5; vec3 above = texture(up, up_ + n.xz * vec2(.05, .09), 1.).rgb;
		EMISSION = ring * wave_col * .4 + c * vec3(.5, .4, .25) * lit * .3 + above * above * mix(.10, .9, pud);
	} else {
		vec3 v = vor(p * .62), w = vor(p * .16 + 5.); float heat = smoothstep(.58, .86, n1 + .12 * sin(TIME * .5 + n2 * 9.)), pulse = .75 + .25 * sin(TIME * 1.7 + n1 * 22.);
		float e = smoothstep(.065, .0, v.x) * smoothstep(.35, .6, n2), big = smoothstep(.030, .0, w.x + (n3 - .5) * .03) * smoothstep(.35, .55, n1); float hot = clamp(e * heat + big, 0., 1.);
		vec3 c = vec3(.044, .043, .050) * (.55 + v.y * .6 + n3 * .5); c = mix(c, vec3(.11, .035, .015), heat * .3);
		float flow = texture(wav, p * .21 + vec2(TIME * .02, 0.)).x; vec3 fire = mix(vec3(1., .10, .015), vec3(1., .40, .07), smoothstep(.35, .8, flow + big * .3));
		ALBEDO = c * (1. - hot); EMISSION = fire * hot * (.95 + lit * .7) * pulse + vec3(1., .2, .04) * heat * .02 + ring * wave_col * .5;
		n.xz = (v.yz - .5) * .22 * (1. - hot) + (vec2(n3, n2) - .5) * .3; ROUGHNESS = .62 + n3 * .25; SPECULAR = .4;
	}
	NORMAL = normalize((VIEW_MATRIX * vec4(normalize(n), 0.)).xyz);
}
