shader_type spatial;
// the flooded floor: flagstones where it rises, still dark water where it sinks. One surface, so both mirror the hall
uniform sampler2D tex : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D nrm : hint_normal, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D wav : filter_linear_mipmap, repeat_enable;
uniform float lit = 0.;
uniform sampler2D up : source_color, filter_linear_mipmap, repeat_enable; // the vault above, seen in the water
uniform vec2 mid = vec2(0.);
uniform vec4 pits[24]; // holes: x, z, how wide
uniform vec4 rip[20]; // x, z, age, strength
uniform vec4 wave = vec4(0., 0., 0., 99.);
uniform vec3 wave_col = vec3(1., .6, .3);
varying vec3 wp; varying float deep;
vec2 slope(vec2 p, float t) { vec2 a = texture(wav, p * .09 + vec2(t * .012, t * .007)).xy, b = texture(wav, p * .21 - vec2(t * .017, -t * .011)).xy; return (a + b - 1.); }
void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz; deep = COLOR.r * 2. - 1.; }
void fragment() {
	for (int i = 0; i < 24 && pits[i].z > 0.; i++) if (distance(wp.xz, pits[i].xy) < pits[i].z) discard;
	vec2 p = wp.xz; vec2 s = slope(p, TIME) * .2; float crest = 0.;
	if (deep > -.15) for (int i = 0; i < 20; i++) { // rings only where water is
		if (rip[i].w <= 0.) continue;
		vec2 d = p - rip[i].xy; float r = length(d) + .001, a = rip[i].z, x = r - a * 1.5, k = exp(-x * x * 26.) * rip[i].w * (1. - a / 1.4);
		s += d / r * sin(x * 21.) * k * 1.5; crest += k * smoothstep(.3, 1., cos(x * 21.));
	}
	float w = smoothstep(.02, .1, deep + s.x * .05 + s.y * .04); // 1 under water
	vec3 g = texture(tex, p * .11 + s * w * .05).rgb, gn = texture(nrm, p * .11).rgb;
	float dd = clamp(deep, 0., 1.);
	vec3 stone = g * vec3(.62, .68, .66) * mix(1., .55, smoothstep(-.25, .05, deep)); // darker where it is wet
	vec3 water = mix(g * vec3(.24, .36, .34), vec3(.010, .032, .036), smoothstep(0., .75, dd));
	ALBEDO = mix(stone, water, w);
	ROUGHNESS = mix(mix(.82, .42, smoothstep(-.3, .05, deep)), .13, w);
	SPECULAR = mix(.35, .5, w);
	vec3 n = normalize(mix(vec3((gn.x * 2. - 1.) * 1.1, 1., -(gn.y * 2. - 1.) * 1.1), vec3(-s.x, 1., -s.y), w));
	NORMAL = normalize((VIEW_MATRIX * vec4(n, 0.)).xyz);
	float foam = smoothstep(.05, .0, abs(deep - .06 + s.x * .06)) * .5;
	float r = distance(p, wave.xy) - wave.w * 11., ring = .7 * exp(-r * r * (r > 0. ? 160. : 14.)) * max(0., 1. - wave.w * .9) * wave.z * w;
	vec3 V = normalize(wp - CAMERA_POSITION_WORLD); vec2 q = (p - mid + V.xz / max(.2, -V.y) * 16.) / 44. + .5; vec3 above = texture(up, q - s * vec2(.05, .08), .6).rgb; // a mirror: what hangs 14 m up slides as you walk
	#if CURRENT_RENDERER == RENDERER_MOBILE
	above *= .62; // calmer on a small screen
#endif
	EMISSION = above * above * w * smoothstep(.05, .7, dd) + vec3(.16, .42, .4) * (foam * .12 + crest * .16 * w) + ring * wave_col * .35 + g * vec3(.2, .16, .1) * lit * .5;
}
