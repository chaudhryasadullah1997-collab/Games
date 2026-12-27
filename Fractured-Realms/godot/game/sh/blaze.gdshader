shader_type spatial;
render_mode unshaded, blend_add, depth_draw_never, cull_disabled, shadows_disabled, fog_disabled;
// one flame of a burning page, turned to the eye, standing upright
uniform sampler2D wav : filter_linear_mipmap, repeat_enable;
varying float s;
void vertex() {
	s = INSTANCE_CUSTOM.r; vec3 o = MODEL_MATRIX[3].xyz, d = normalize(CAMERA_POSITION_WORLD - o), r = normalize(cross(vec3(0., 1., 0.), d)), u = normalize(mix(vec3(0., 1., 0.), cross(d, r), .45)); float k = length(MODEL_MATRIX[1].xyz);
	POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(o + (r * VERTEX.x + u * VERTEX.y) * k, 1.);
}
void fragment() {
	vec2 u = vec2(UV.x - .5, 1. - UV.y); float t = TIME * (1.1 + s * .4), n = texture(wav, vec2(u.x * .32 + s * 3., u.y * .22 - t * .42)).x * .65 + texture(wav, vec2(u.x * .7 + s * 7., u.y * .45 - t * .9)).x * .35;
	u.x += (n - .5) * .75 * u.y; float w = .40 * pow(max(0., 1. - u.y), .7) * smoothstep(-.02, .14, u.y) + .02, f = smoothstep(w, w * .1, abs(u.x)) * smoothstep(.20, .5, n + .36 - u.y * .72) * smoothstep(0., .08, u.y);
	vec3 c = mix(vec3(.60, .035, .002), vec3(.95, .22, .02), smoothstep(.12, .62, f)); c = mix(c, vec3(1., .62, .18), smoothstep(.66, 1., f) * smoothstep(.55, .05, u.y)); ALBEDO = c * f * .62;
}
