shader_type spatial;
// the floor of the theatre: polished marble, gold inlay, and a band of rings and stars where the glass stands
uniform sampler2D marble : repeat_enable, filter_linear_mipmap_anisotropic;
uniform sampler2D inlay : repeat_enable, filter_linear_mipmap_anisotropic;
uniform vec3 mid; // x, z, how wide
uniform float first = 0.; // where the first window is
uniform float bays = 14.;
uniform float lit = 0.; uniform vec4 wave = vec4(0.); uniform vec3 wave_col : source_color = vec3(1.);
uniform vec2 cold = vec2(0.); // where the glass stands, and on which side it is cold
varying vec3 w;
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz; }
float ln(float d, float r) { float f = fwidth(d) + .001; return 1. - smoothstep(r - f, r + f, abs(d)); }
void fragment() {
	vec2 v = w.xz - mid.xy, a = abs(v); float R = length(v), T = atan(v.y, v.x); vec3 g = texture(marble, w.xz * .07).rgb, g2 = texture(marble, w.zx * .031 + .3).rgb;
	vec3 st = mix(vec3(.165, .108, .104), vec3(.32, .225, .215), g.g * .65 + g2.g * .45) * (1. - g.b * .3); st = mix(st, vec3(.44, .34, .32), g.r * .38 + g2.r * .22); // rose marble, pale veins
	float gold = 0., dark = 0.; float seam = max(ln(fract(w.x / 2.6 + .5) * 2.6 - 1.3, .010), ln(fract(w.z / 2.6 + .5) * 2.6 - 1.3, .010));
	float b1 = 1.75, b2 = 1.15; float side = a.x - b1, up = a.y - b2, rim = mid.z * .93 - R; // the band along the glass, the one across, the ring outside
	float in_ = min(min(side, up), rim); vec3 band = vec3(.135, .078, .080) * (.7 + .6 * g.g);
	if (in_ < 0.) { vec2 uv = rim < 0. ? vec2(T * floor(mid.z * TAU / 3.4) / TAU, (R - mid.z * .93) / 1.5) : (side < 0. ? v / (b1 * 2.) : v.yx / (b2 * 2.)); if (side < 0. && rim > 0.) uv.x += .5; if (side >= 0. && rim > 0.) uv.x += .5;
		vec3 q = texture(inlay, uv).rgb; st = mix(band, vec3(.25, .165, .16) * (.8 + .4 * g.g), q.b * 2.); gold = q.g * .8; dark = q.r * .75; seam = 0.; }
	gold = max(gold, ln(in_ - .10, .055)); dark = max(dark, ln(in_ + .02, .05)); gold = max(gold, ln(in_ - 1.05, .045) * step(.0, in_)); // a gold line inside every panel
	if (in_ > 1.12) { vec2 c = abs(fract(w.xz / 5.2 + .25) - .5) * 5.2; vec2 e = 2.6 - c; float d = e.x + e.y; dark = max(dark, ln(d - .26, .025)); if (d < .25) st = mix(st, vec3(.42, .26, .10), .8); }
	st = mix(st, vec3(.03, .02, .022), max(dark, seam * .6) * .85); vec3 au = vec3(.78, .47, .15) * (.55 + .55 * g.g); st = mix(st, au * .62, gold);
	// what the windows lay on it: long pale stains, as wet stone has them
	float k = cos((T - first) * bays * .5), pane = smoothstep(.70, .97, k) * smoothstep(.30, .85, R / mid.z); vec3 pc = mix(vec3(1., .72, .55), vec3(.82, .55, .85), .5 + .5 * sin(T * 7. + R * .6)); vec3 glow = pc * pane * (.11 + .10 * g.g) * (1. - .5 * seam);
	if (wave.w > 0. && wave.w < 1.2) { float d = R * 0. + length(w.xz - wave.xy) - wave.w * 7. * wave.z; glow += wave_col * ln(d, .22) * .5 * (1.2 - wave.w); }
	float ice = smoothstep(-.15, .15, (w.x - cold.x) * sign(cold.y)) * abs(cold.y); st = mix(st, vec3(dot(st, vec3(.35))) * vec3(.80, 1.02, 1.34), ice * .88); glow = mix(glow, glow.bgr * .8 + vec3(.012, .020, .032), ice);
	ALBEDO = st; EMISSION = glow; ROUGHNESS = mix(.16 + .10 * g.g, .30, max(gold, dark)); METALLIC = gold * .5; SPECULAR = .5;
}
