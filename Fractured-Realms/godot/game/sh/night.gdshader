shader_type sky;
// a drowned moon behind torn clouds
uniform sampler2D wav : filter_linear_mipmap, repeat_enable;
const vec3 MOON = vec3(.62, .37, -.72);
void sky() {
	vec3 d = EYEDIR; float up = max(d.y, 0.); vec2 u = d.xz / (up + .22);
	float a = texture(wav, u * .055).x, b = texture(wav, u * .15).x, c = texture(wav, u * .43).x;
	float cl = smoothstep(.36, .72, a * .55 + b * .33 + c * .16); vec3 m = normalize(MOON); float g = dot(d, m);
	vec3 col = mix(vec3(.035, .10, .11), vec3(.008, .022, .032), smoothstep(0., .7, d.y));
	float halo = exp(-(1. - g) * 26.), disc = smoothstep(.99905, .99925, g);
	col += vec3(.10, .34, .32) * halo * (.5 + cl * .9) + vec3(.03, .085, .085) * cl * (.5 + exp(-(1. - g) * 3.));
	col = mix(col, vec3(.62, 1.05, .95) * (.55 + .75 * texture(wav, d.xy * 2.6).x), disc * (1. - cl * .6));
	COLOR = mix(vec3(.02, .06, .066), col * .72, smoothstep(-.08, .14, d.y));
}
