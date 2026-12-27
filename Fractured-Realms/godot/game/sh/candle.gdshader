shader_type spatial;
render_mode unshaded, blend_add, cull_disabled, shadows_disabled, depth_draw_never, fog_disabled;
// the small flame of a candle: a drop that leans and breathes, with a soft light round it. It stands on its lowest point
varying float seed;
void vertex() {
	vec3 o = MODEL_MATRIX[3].xyz; seed = fract(sin(dot(o, vec3(12.9, 78.2, 37.7))) * 4375.8) * 60.; float s = length(MODEL_MATRIX[0].xyz);
	vec3 r = normalize(cross(vec3(0., 1., 0.), CAMERA_POSITION_WORLD - o)); VERTEX = (inverse(MODEL_MATRIX) * vec4(o + (r * VERTEX.x + vec3(0., 1., 0.) * (VERTEX.y + .45)) * s, 1.)).xyz;
}
void fragment() {
	vec2 p = vec2(UV.x * 2. - 1., 1. - UV.y * 2. + .45); float T = TIME + seed, tall = .82 + .06 * sin(T * 7.) + .05 * sin(T * 11.7), h = clamp(p.y / tall, 0., 1.);
	p.x -= (sin(T * 2.3) * .05 + sin(T * 5.1) * .03) * h * h * 2.;
	float w = .21 * sqrt(h) * pow(1. - h, .75) * 1.9 + .001, in_ = smoothstep(w, w * .35, abs(p.x)) * step(.0, p.y) * step(p.y, tall);
	float r = length((p - vec2(0., .3)) * vec2(1., .8)), halo = pow(max(0., 1. - r / 1.05), 3.) * .30;
	ALBEDO = mix(vec3(1., .30, .04), vec3(1., .80, .42) * 1.5, smoothstep(.0, .8, in_) * smoothstep(1., .45, h)) * in_ * 1.6 * mix(.35, 1., smoothstep(.0, .3, h)) + vec3(1., .42, .12) * halo;
}
