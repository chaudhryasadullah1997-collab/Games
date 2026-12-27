shader_type spatial;
// a floor of written pages, laid in rings, with red carpet between them. Fire eats them (state.r burning, .g gone, .b ink)
uniform sampler2D tex : source_color, filter_linear_mipmap_anisotropic; // eight pages, four by two
uniform sampler2D wav : filter_linear_mipmap, repeat_enable;
uniform sampler2D glass : source_color, filter_linear_mipmap, repeat_disable;
uniform sampler2D state : filter_linear, repeat_disable;
uniform vec4 mid = vec4(0., 0., 20., 25.); // middle, how wide, how far the walls
uniform float half_ = 20.;
uniform vec4 ways = vec4(0.); // where the carpets go
uniform vec3 pane = vec3(2., 7., 1.6);
uniform float lit = 0.;
uniform vec4 wave = vec4(0., 0., 0., 99.);
uniform vec3 wave_col = vec3(1., .6, .3);
varying vec3 wp;
vec3 h3(float n) { return fract(sin(vec3(n, n + 7.3, n + 19.7) * vec3(12.98, 78.23, 37.71)) * 43758.5); }
vec4 sheet(vec2 q, float r0, float r1, float w, float shift, float some, out float d) { // the page at q; d: below 0 on it
	float rm = (r0 + r1) * .5, n = max(3., floor(TAU * rm / w + .5)), a = atan(q.y, q.x) / TAU * n + shift, c = mod(floor(a), n); vec3 h = h3(c + r0 * 7.1 + shift * 31.), g = h3(c * 3. + r1 * 5.3 + shift);
	vec2 p = vec2((fract(a) - .5) * TAU * rm / n, length(q) - rm); float t = (h.x - .5) * .24; p = mat2(vec2(cos(t), sin(t)), vec2(-sin(t), cos(t))) * p + (h.yz - .5) * vec2(.22, .3);
	vec2 b = vec2(w * .53, (r1 - r0) * .5 + .12); d = max(abs(p.x) - b.x, abs(p.y) - b.y); if (g.x > some) d = 9.;
	vec2 u = p / b * .5 + .5; if (g.y > .5) u = 1. - u; float id = floor(g.z * 7.99); u = clamp(u, .012, .988);
	return vec4(textureGrad(tex, (u + vec2(mod(id, 4.), floor(id / 4.))) / vec2(4., 2.), dFdx(p) / b * .5 / vec2(4., 2.), dFdy(p) / b * .5 / vec2(4., 2.)).rgb, h.y);
}
vec3 win(float x, float y, float lod) { // the light of a window, x across and y up
	float w = pane.x, top = pane.y + w * 1.732; y -= pane.z; float ar = y < pane.y ? w : sqrt(max(0., 4. * w * w - (y - pane.y) * (y - pane.y))) - w, soft = .12;
	return textureLod(glass, vec2(clamp(x / w * .5 + .5, .02, .98), clamp(1. - y / top, 0., 1.)), lod).rgb * smoothstep(soft, -soft, abs(x) - ar) * smoothstep(-soft, soft, y) * smoothstep(top + soft, top - soft, y);
}
vec4 rug(float across, float along) { // across -1..1. a: gold
	float e = 1. - abs(across), v = abs(across) - .72 - .10 * sin(along * 5.), g = smoothstep(.035, .012, abs(e - .07)) + smoothstep(.03, .01, abs(e - .5)) * .8; g += smoothstep(.055, .02, abs(v)) * step(.12, e) * step(e, .46) * .8 + smoothstep(.10, .05, length(vec2(fract(along * 5. / TAU + .25) - .5, (abs(across) - .72) * 1.4))) * .7;
	return vec4(.115, .010, .014, min(g, 1.));
}
void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz; }
void fragment() {
	vec2 q = wp.xz - mid.xy; float L = length(q), R = L / mid.z, an = atan(q.y, q.x), n1 = texture(wav, wp.xz * .07).x, n2 = texture(wav, wp.xz * .37).x, n3 = texture(wav, wp.xz * 1.9).x;
	// which ring of pages
	float Z = mid.z, r0 = .755, r1 = 1.02; if (R < .15) { r0 = 0.; r1 = .15; } else if (R < .39) { r0 = .17; r1 = .36; } else if (R < .725) { r0 = .42; r1 = .70; }
	r0 *= Z; r1 *= Z; float rows = max(1., floor((r1 - r0) / 3. + .5)), row = clamp(floor((L - r0) / (r1 - r0) * rows), 0., rows - 1.), h = (r1 - r0) / rows; float a0 = r0 + row * h, a1 = a0 + h, d1, d2, d3;
	vec4 lo = sheet(q, a0, a1, 2.3, row * .37, 2., d1), up = sheet(q, a0, a1, 2.2, .5 + row * .37, .5, d2), ov = sheet(q, max(a0 - h * .5, r0), max(a0 - h * .5, r0) + h, 2.1, .21 + row * .1, .22, d3); // some lie on top of others
	vec3 c = lo.rgb * mix(.45, 1., smoothstep(.0, .18, -d1)) * (.78 + .3 * lo.a); c = mix(c * mix(.42, 1., smoothstep(0., .30, d2)), up.rgb * (.8 + .3 * up.a) * mix(.62, 1., smoothstep(0., .10, -d2)), smoothstep(.012, -.012, d2)); c = mix(c * mix(.42, 1., smoothstep(0., .30, d3)), ov.rgb * mix(.62, 1., smoothstep(0., .10, -d3)), smoothstep(.012, -.012, d3));
	c = pow(c, vec3(1.25)) * vec3(.62, .51, .37) * (.50 + n1 * .5 + n2 * .28); float spot = smoothstep(.775, .80, n1 * .55 + n2 * .45 + n3 * .06); c *= 1. - .93 * spot; // old blots
	float rough = .92 - .6 * spot, gold = 0., rugs = 0.;
	if (R < .13) { float s = .5 + .5 * cos(an * 8.), m = smoothstep(.02, .012, abs(R - .115)) + smoothstep(.012, .006, abs(R - .045)) + smoothstep(.03, .0, R - .045 - .062 * pow(s, 3.)) * step(.045, R); c = mix(vec3(.30, .20, .115) * (.6 + n2 * .7), vec3(.55, .30, .07), min(m, 1.)); gold = min(m, 1.); }
	vec4 k = vec4(0.); float ac = 9., al = 0.; // carpets: rings, then the ones that cross
	if (R > .13 && R < .17) { ac = (R - .15) / .02; al = an * Z * .15; } else if (R > .36 && R < .42) { ac = (R - .39) / .03; al = an * Z * .39; } else if (R > .70 && R < .755) { ac = (R - .7275) / .0275; al = an * Z * .7275; }
	for (int i = 0; i < 4; i++) { vec2 d = vec2(cos(ways[i]), sin(ways[i])); float x = (q.x * d.y - q.y * d.x) / 1.75, y = dot(q, d); if (y > 0. && abs(x) < 1. && R > .17) { ac = x; al = y; } }
	if (abs(ac) < 1.) { k = rug(ac, al); rugs = 1.; c = mix(k.rgb * (.45 + .8 * n3) * (.6 + n1 * .8), vec3(.55, .29, .07) * (.6 + n3 * .6), k.a); gold = k.a * .8; rough = mix(1., .5, k.a); }
	else { float near = min(min(abs(R - .13), abs(R - .17)), min(min(abs(R - .36), abs(R - .42)), min(abs(R - .70), abs(R - .755)))) * Z; for (int i = 0; i < 4; i++) { vec2 d = vec2(cos(ways[i]), sin(ways[i])); if (dot(q, d) > 0. && R > .15) near = min(near, abs(abs(q.x * d.y - q.y * d.x) - 1.75)); } c *= mix(.5, 1., smoothstep(0., .22, near)); }
	// fire and ink
	vec4 s = texture(state, q / (2. * half_) + .5); float w = (n2 - .5) * .55 + (n3 - .5) * .35, ash = smoothstep(.42, .58, s.g + w) * (1. - rugs), ink = smoothstep(.40, .52, s.b + w * .8), hot = s.r * (1. - rugs);
	c = mix(c, vec3(.012, .010, .010) + vec3(.05, .045, .042) * smoothstep(.55, .8, n3), ash); float rimb = smoothstep(.30, .02, abs(s.g + w - .5)) * smoothstep(.02, .3, s.g) * (1. - rugs);
	c = mix(c, vec3(.006, .004, .013), ink); rough = mix(rough, .07, ink);
	vec3 day = vec3(0.); for (int i = 0; i < 5; i++) { float a = -PI / 2. + TAU / 9. * float(i * 2 - 4) * .5; vec2 d = vec2(cos(a), sin(a)); day += win(dot(q, vec2(-d.y, d.x)) * .8, (mid.w - dot(q, d)) * .52, 2.4); }
	ALBEDO = c * (1. + day * 2.2); ROUGHNESS = rough; SPECULAR = mix(.25, .8, ink); METALLIC = gold * .35;
	NORMAL_MAP = vec3(.5 + (n2 - .5) * .18 * (1. - ink), .5 + (n3 - .5) * .22 * (1. - ink), 1.); NORMAL_MAP_DEPTH = 1.;
	float rr = distance(wp.xz, wave.xy) - wave.w * 11., ring = .6 * exp(-rr * rr * (rr > 0. ? 160. : 14.)) * max(0., 1. - wave.w * .9) * wave.z;
	EMISSION = c * day * .55 + c * (.05 + lit * .05) + vec3(1., .22, .03) * (rimb * hot * 2.6 + rimb * .55 * smoothstep(.1, 1., s.g) * (.5 + .5 * sin(TIME * 3. + n2 * 30.)) + hot * .16) + vec3(.55, .28, .06) * gold * .10 + ring * wave_col * .4;
}
