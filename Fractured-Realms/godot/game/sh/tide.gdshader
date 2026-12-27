shader_type spatial;
render_mode unshaded, blend_mix, cull_disabled, shadows_disabled, depth_draw_never, fog_disabled;
// what a boss does to its hall: everything outside the islands is lost, and so is what lies in the holes. The same sums are in stage.gd
uniform vec4 isles[12]; // x, z, radius, on
uniform vec4 pools[12]; // x, z, radius
uniform int n_isles = 0;
uniform int n_pools = 0;
uniform vec3 mid = vec3(0.); // x, z, how far the hall reaches
uniform float up = 0.; // 0: only the edge shows, as a warning. 1: it is there
uniform vec3 deep : source_color = vec3(.0, .05, .06);
uniform vec3 hot : source_color = vec3(.2, 1., .9);
uniform float fire = 0.; // 1: it glows from inside
uniform sampler2D wav : filter_linear_mipmap, repeat_enable;
varying vec3 wp;
void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz; }
void fragment() {
	vec2 p = wp.xz; if (distance(p, mid.xy) > mid.z) discard;
	float a = texture(wav, p * .045 + TIME * vec2(.013, -.009)).x, b = texture(wav, p * .11 - TIME * vec2(.017, .021)).x, e = -1e3;
	if (n_isles > 0) { e = 1e3; for (int i = 0; i < n_isles; i++) e = min(e, distance(p, isles[i].xy) - isles[i].z); }
	for (int i = 0; i < n_pools; i++) e = max(e, pools[i].z - distance(p, pools[i].xy));
	e += (b - .5) * .7; float w = fwidth(e); if (e < -.12) discard;
	float rim = smoothstep(.34 + w, .0, abs(e - .1)), near = smoothstep(2.6, .0, e), n = a * .6 + b * .4, veins = smoothstep(mix(.035, .12, fire), .0, abs(n - .5)); // thin lines that swim, like light on dark water
	ALBEDO = mix(deep * (.4 + a), hot, clamp(near * near * .16 + veins * mix(.22, .6, fire), 0., 1.)) * (1. + .5 * fire * veins) + hot * rim * 1.6;
	ALPHA = clamp(mix(.12 + .1 * sin(TIME * 14.), .93, up) * smoothstep(-.12, .1, e) + rim * (.6 + .4 * up), 0., .97);
}
