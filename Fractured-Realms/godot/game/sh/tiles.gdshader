shader_type spatial;
// amber tiles, seen by somebody as small as an ant. The foot throws its shadow on them before it comes
uniform sampler2D tex : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D nrm : hint_normal, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D wav : filter_linear_mipmap, repeat_enable;
uniform float lit = 0.;
uniform vec4 wave = vec4(0., 0., 0., 99.);
uniform vec3 wave_col = vec3(1., .6, .3);
uniform vec4 foot = vec4(0., 0., 0., 7.); // where, which way, how long
uniform vec2 dark = vec2(0.); // how dark its shadow is, how sure it is of its place
uniform vec4 foot2 = vec4(0., 0., 0., 7.);
uniform vec2 dark2 = vec2(0.);
varying vec3 wp;
float sole(vec2 p, vec4 f) { // below 0: under the sole. In parts of its length
	p -= f.xy; float c = cos(f.z), s = sin(f.z); p = vec2(c * p.x - s * p.y, s * p.x + c * p.y) / f.w;
	float a = length((p - vec2(0., .2)) / vec2(.235, .31)) - 1., b = length((p - vec2(0., -.3)) / vec2(.18, .21)) - 1., m = max(abs(p.x) - .165, abs(p.y + .05) - .25) * 5.;
	return min(min(a, b), m);
}
void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz; }
void fragment() {
	vec2 u = wp.xz / vec2(14.4, 16.8); vec4 t = texture(tex, u);
	float n1 = texture(wav, wp.xz * .021).x, n2 = texture(wav, wp.xz * .23).x, n3 = texture(wav, wp.xz * 1.1).x;
	vec2 id = floor(u * vec2(6., 7.)), in_ = fract(u * vec2(6., 7.)) - .5; vec4 h = fract(sin(vec4(dot(id, vec2(12.9, 78.2)), dot(id, vec2(39.3, 11.1)), dot(id, vec2(73.1, 52.7)), dot(id, vec2(27.6, 57.5)))) * 43758.5); // every tile is a piece of its own
	vec3 tint = mix(vec3(1.18, 1.02, .62), vec3(.88, .60, .34), h.x * h.x) * (.62 + .62 * h.y);
	vec3 c = t.rgb * mix(vec3(.5), tint, t.a) * (.75 + n1 * .5);
	float blue = step(.84, h.w) * t.a; vec2 q4 = abs(in_); float rr = length(in_), an = atan(in_.y, in_.x), flower = smoothstep(.02, .0, rr - .25 * abs(cos(an * 2.))) * step(.055, rr) + smoothstep(.015, .0, abs(rr - .27 - .015 * cos(an * 12.)) - .006) + smoothstep(.015, .0, abs(rr - .36) - .008) + smoothstep(.03, .0, length(q4 - .33) - .06); // here and there one that was painted by hand
	c = mix(c, mix(vec3(.62, .58, .50), vec3(.035, .10, .34), clamp(flower, 0., 1.)) * (.6 + n1 * .5) * mix(.7, 1., t.g), blue);
	float dirt = smoothstep(.52, .8, n1 * .5 + n2 * .35 + n3 * .3); c *= 1. - dirt * .4;
	float gone = 0., edge = 0.;
	for (int i = 0; i < 2; i++) { vec4 f = i == 0 ? foot : foot2; vec2 d = i == 0 ? dark : dark2; if (d.x > .001) { float q = sole(wp.xz, f), w = mix(1.1, .06, d.y); gone = max(gone, d.x * smoothstep(w, -w, q)); edge += d.y * exp(-q * q * 500.) + d.y * .16 * step(q, 0.) * (.6 + .4 * sin(TIME * 22.)); } }
	float sp = texture(wav, wp.xz * .034 + .37).x + (n3 - .5) * .012, milk = smoothstep(.708, .716, sp), rim_ = smoothstep(.030, .0, abs(sp - .714)); c = mix(c, vec3(.80, .77, .70), milk); // somebody spilled the milk
	ALBEDO = c * (1. - gone * .93); ROUGHNESS = mix(mix(.62, .17 + n3 * .16 + dirt * .4, t.a), .06, milk); SPECULAR = .6 * (1. - gone); METALLIC = 0.;
	NORMAL_MAP = texture(nrm, u).xyz + vec3((h.zw - .5) * .22 * t.a, 0.); NORMAL_MAP = mix(NORMAL_MAP, vec3(.5 + dFdx(sp) * 6., .5 + dFdy(sp) * 6., 1.), milk); NORMAL_MAP_DEPTH = 1.1;
	float r = distance(wp.xz, wave.xy) - wave.w * 11., ring = .7 * exp(-r * r * (r > 0. ? 160. : 14.)) * max(0., 1. - wave.w * .9) * wave.z;
	float glow = (1. - blue) * (1. - milk) * t.a * smoothstep(.75, .1, length(in_)) * (.35 + 1.3 * h.z * h.z); // the light sits inside the glaze
	EMISSION = (c * vec3(1.1, .82, .4) * glow * (.20 + lit * .16) * (1. - gone)) + ring * wave_col * .5 + vec3(1., .16, .06) * edge * 1.1;
}
