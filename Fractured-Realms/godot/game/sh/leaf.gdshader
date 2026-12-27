shader_type spatial;
render_mode cull_disabled;
// a written page. page: which of the eight; INSTANCE_CUSTOM.b > 0: it drifts through the air
uniform sampler2D tex : source_color, filter_linear_mipmap_anisotropic;
instance uniform float page = 0.;
varying float id; varying float hot; varying float kin;
void vertex() {
	id = page; hot = 0.; kin = UV2.x;
	if (UV2.x > 0. || INSTANCE_CUSTOM.a > 0.) { id = mod(INSTANCE_CUSTOM.r + UV2.x, 8.); hot = INSTANCE_CUSTOM.a; }
	if (INSTANCE_CUSTOM.b > .5) {
		id = floor(INSTANCE_CUSTOM.r + .5); float s = INSTANCE_CUSTOM.g, t = TIME * (.25 + s * .2) + s * 40., y = mod(s * 53. - TIME * (.22 + s * .2), 10.); vec3 o = MODEL_MATRIX[3].xyz;
		float a = sin(t * 2.1) * .9, b = t * 1.3; VERTEX.y += sin(VERTEX.x * 6. + t * 5.) * .05; mat3 rx = mat3(vec3(1., 0., 0.), vec3(0., cos(a), sin(a)), vec3(0., -sin(a), cos(a))), ry = mat3(vec3(cos(b), 0., -sin(b)), vec3(0., 1., 0.), vec3(sin(b), 0., cos(b)));
		VERTEX = ry * rx * VERTEX * smoothstep(0., .8, y) * smoothstep(10., 9., y); NORMAL = ry * rx * NORMAL; VERTEX += vec3(sin(t) * 1.6, y, cos(t * .8) * 1.6);
	}
}
void fragment() {
	float big = step(.5, kin); vec2 u = clamp(mix(UV, UV * vec2(.42, .30) + vec2(.12 + .3 * fract(id * .37), .22 + .4 * fract(id * .61)), big), .01, .99); u.x += mod(id, 4.); u.y += floor(id / 4.); vec3 c = texture(tex, u / vec2(4., 2.)).rgb; vec2 e = min(UV, 1. - UV);
	ALBEDO = c * mix(vec3(.74, .62, .46), vec3(.90, .84, .72), big) * mix(.55 + .45 * smoothstep(0., .12, min(e.x, e.y)), (.04 + .96 * smoothstep(.022, .05, min(e.x, e.y))) * mix(2.3, .85, UV.y), big); ROUGHNESS = .95; SPECULAR = .1; if (!FRONT_FACING) NORMAL = -NORMAL; EMISSION = vec3(1., .26, .04) * hot * (.35 + 1.6 * smoothstep(.22, .0, min(e.x, e.y))); BACKLIGHT = vec3(.25, .18, .1);
}
