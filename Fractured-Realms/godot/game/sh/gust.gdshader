shader_type spatial;
render_mode unshaded, blend_add, cull_disabled, shadows_disabled, depth_draw_never, fog_disabled;
// bands of wind, water or fire that wind themselves upwards round an open tube
instance uniform float t = 0.;
instance uniform vec4 col : source_color = vec4(.6, .8, 1., 1.);
float h2(vec2 p) { return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); }
float n2(vec2 p, float w) { vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); vec2 e = vec2(1., 0.); vec2 a = vec2(mod(i.x, w), i.y), b = vec2(mod(i.x + 1., w), i.y); return mix(mix(h2(a), h2(b), f.x), mix(h2(a + e.yx), h2(b + e.yx), f.x), f.y); }
void vertex() { float k = 1. - UV.y; VERTEX.xz *= mix(.55, 1., smoothstep(0., .5, t)) * (1. + .12 * sin(k * 9. + TIME * 9.)); VERTEX.xz += vec2(sin(k * 4. + TIME * 6.), cos(k * 4. + TIME * 5.)) * .12 * k; }
void fragment() {
	float y = 1. - UV.y, x = UV.x * 6. + y * 3.5 - TIME * 3.2, n = n2(vec2(x, y * 9. - TIME * 2.), 6000.), m = n2(vec2(x * 2., y * 22. - TIME * 5.), 12000.);
	float band = smoothstep(.52, .85, n) + smoothstep(.72, .95, m) * .8, ends = smoothstep(0., .12, y) * smoothstep(1., .45, y);
	ALBEDO = (col.rgb * band + vec3(.8) * smoothstep(.85, 1., n)) * ends * smoothstep(0., .1, t) * (1. - smoothstep(.5, 1., t)) * 1.5;
}
