shader_type spatial;
render_mode unshaded, blend_mix, cull_disabled, depth_draw_never, shadows_disabled, fog_disabled;
// the sheet of glass across the hall. what you see through it lies in another evening: colder
uniform sampler2D marble : repeat_enable, filter_linear_mipmap;
uniform vec4 rip = vec4(0., 0., -9., 0.); // where somebody went through (z, y), when, how hard
uniform float crack = 0.; // 0 whole, 1 in pieces
uniform float now = 0.;
varying vec3 o;
void vertex() { o = VERTEX; }
float h2(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
void fragment() {
	vec2 q = vec2(o.x, o.y); float e = min(min(UV.x, 1. - UV.x) * 2. * 16., (1. - UV.y) * 11.);
	float s = texture(marble, vec2((q.x + q.y * .9) * .045, .3 + TIME * .004)).g, ray = smoothstep(.46, .78, s) * smoothstep(0., .5, UV.y * .4 + (1. - UV.y)); // slanting light in it
	float a = .13 + ray * .13 * (1. - UV.y); vec3 c = mix(vec3(.30, .40, .52), vec3(.74, .84, .95), ray * .7);
	float t = now - rip.z; if (t < 1.6) { float d = length(q - rip.xy), r = t * 9.; float k = exp(-abs(d - r) * 2.2) * (1. - t / 1.6) * rip.w + exp(-abs(d - r * .55) * 3.) * (1. - t / 1.6) * rip.w * .6; c += vec3(.6, .8, 1.) * k; a += k * .5; }
	if (crack > 0.) { vec2 z = vec2(q.x, q.y - 3.); float R = length(z), th = atan(z.y, z.x); float sp = abs(fract(th * 13. / TAU + .35 * sin(R * .9) * .3) - .5) * TAU / 13. * R, ci = abs(fract(R * .42 + h2(vec2(floor(th * 13. / TAU))) ) - .5) / .42; float l = max(smoothstep(.05, .0, sp), smoothstep(.05, .0, ci) * step(1., R)) * step(R, crack * 22.); c = mix(c, vec3(.92, .97, 1.), l); a = max(a, l * .75); }
	float edge = smoothstep(.10, .0, e) + .35 * smoothstep(.6, .0, e); c = mix(c, vec3(.95, .98, 1.), min(1., edge)); a = max(a, min(1., edge) * .9);
	ALBEDO = c; ALPHA = clamp(a, 0., .95);
}
