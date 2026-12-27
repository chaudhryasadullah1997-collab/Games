shader_type spatial;
// the floor of the arena: rings and joints drawn with a ruler, six leaded panes that wait for their colour
uniform sampler2D grain : repeat_enable, filter_linear_mipmap_anisotropic;
uniform sampler2D pane : repeat_disable, filter_linear_mipmap_anisotropic;
uniform vec3 mid; // x, z, how wide
uniform float at[6]; uniform float fill[6]; uniform float call[6]; uniform float hue[6];
uniform float lit = 0.; uniform vec4 wave = vec4(0.); uniform vec3 wave_col : source_color = vec3(1.);
varying vec3 w; varying float hatch;
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz; }
float ln(float d, float r) { float f = fwidth(d) + .001; return 1. - smoothstep(r - f, r + f, abs(d)); }
vec3 dye(float h) { return h < .5 ? vec3(.80, .02, .025) : (h < 1.5 ? vec3(.03, .20, .80) : vec3(.95, .62, .02)); }
void fragment() {
	vec2 v = w.xz - mid.xy; float R = length(v), a = atan(v.y, v.x), u = R / mid.z; vec3 g = texture(grain, w.xz * .085).rgb; float wob = (texture(grain, w.xz * .03).g - .5) * .07; float r = R + wob;
	hatch = 0.; vec3 c = vec3(.80, .79, .765) * (.90 + .16 * g.g); float ink = g.r * .7; vec3 glow = vec3(0.);
	float r1 = mid.z * .56, r2 = r1 + .62, r3 = mid.z * .935, r4 = r3 + .42;
	ink = max(ink, max(max(ln(r - r1, .055), ln(r - r2, .04)), max(ln(r - r3, .065), ln(r - r4, .03))));
	if (r > r1 && r < r2) ink = max(ink, ln((fract(a * 28. / TAU + .5) - .5) * TAU / 28. * R, .026));
	if (r > r4) ink = max(ink, ln((fract(a * 40. / TAU) - .5) * TAU / 40. * R, .014));
	if (r < r1) { ink = max(ink, ln(r - 2.1, .02) * .8); ink = max(ink, ln((fract(a * 7. / TAU + .13) - .5) * TAU / 7. * R, .012) * .6 * step(2.1, r)); }
	if (r > r2 && r < r3) for (int i = 0; i < 6; i++) {
		float d = atan(sin(a - at[i]), cos(a - at[i])) * R + wob, y = (r - r2) / (r3 - r2), h = 2.35 * mix(.80, 1.12, y); // metres to its middle line
		if (abs(d) < h) {
			vec3 t = texture(pane, vec2(d / h * .5 + .5, y)).rgb; float id = floor((t.g * 255. - 5.) / 10. + .5), k = fract(id * .618 + .2 * hue[i] + .11 * float(i)); float on = step(id * .045, fill[i] * 1.2), few = step(k, .17); // some pieces have kept theirs
			float h2 = k < .17 ? mod(hue[i] + 1. + step(.09, k), 3.) : hue[i]; vec3 b = dye(h2) * (.62 + .75 * t.b); float o = max(on * step(.02, k), few * .85); vec3 e = mix(vec3(.90, .90, .88), b, o); c = e * (.88 + .2 * g.g); ink = max(ink * .5, smoothstep(.3, .7, t.r)); glow += b * o * (on * .22 + .03);
			float ring = ln(abs(d) - h, .10) + ln(r - r2, .1) + ln(r - r3, .1); glow += dye(hue[i]) * call[i] * (1. - fill[i]) * (.10 + .10 * sin(TIME * 4. + float(i)) + ring * .8);
		} else {
			ink = max(ink, ln(abs(d) - h, .05)); float s = abs(d) - h - 1.15; ink = max(ink, ln(s, .03)); // a strip of trellis beside it
			if (s < 0.) { vec2 q = vec2(d, r); float x = abs(fract((q.x + q.y) * .75) - .5), z = abs(fract((q.x - q.y) * .75) - .5); ink = max(ink, max(ln(x, .014), ln(z, .014))); }
		}
	}
	vec2 cq = w.xz / 5.2, ci = floor(cq); for (int i = 0; i < 9; i++) { vec2 z = ci + vec2(float(i % 3) - 1., float(i / 3) - 1.), h = fract(sin(vec2(dot(z, vec2(127.1, 311.7)), dot(z, vec2(269.5, 183.3)))) * 43758.5); if (h.x < .62) continue; // old splashes
		vec2 q = (cq - z - .2 - h * .6) * 5.2; float d = length(q), t = atan(q.y, q.x), s = .16 + .34 * fract(h.x * 7.3); s *= 1. + .35 * sin(t * 5. + h.y * 20.) * sin(t * 3. + h.x * 40.) + .25 * pow(abs(sin(t * 4. + h.y * 9.)), 12.); ink = max(ink, smoothstep(.03, -.02, d - s)); vec2 q2 = q - vec2(cos(h.y * 6.3), sin(h.y * 6.3)) * (s + .35); ink = max(ink, smoothstep(.02, -.01, length(q2) - .07)); }
	if (wave.w > 0. && wave.w < 1.2) { float d = length(w.xz - wave.xy) - wave.w * 7. * wave.z; ink = max(ink, ln(d, .10 * (1.2 - wave.w)) * .8); }
	c = mix(c, vec3(.012, .010, .014), clamp(ink * 1.15, 0., 1.) * .97); hatch = texture(grain, w.xz * .36).b * .34;
	ALBEDO = c * (1. - hatch); EMISSION = glow * (1. - ink * .8); ROUGHNESS = .9; SPECULAR = .12;
}
void light() { DIFFUSE_LIGHT += clamp(dot(NORMAL, LIGHT), 0., 1.) * ATTENUATION * LIGHT_COLOR / PI / (1. - hatch); }
