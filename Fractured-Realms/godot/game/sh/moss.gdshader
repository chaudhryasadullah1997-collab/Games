shader_type spatial;
render_mode cull_disabled;
// ragged strands that hang from ledges
uniform sampler2D wav : filter_linear_mipmap, repeat_enable;
global uniform vec3 hero;
varying vec3 wp;
void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz; VERTEX.x += sin(TIME * .8 + wp.x * 2. + wp.z) * .05 * UV.y; }
void fragment() {
	vec3 to = hero + vec3(0., 1., 0.) - CAMERA_POSITION_WORLD, q = wp - CAMERA_POSITION_WORLD; float k = dot(q, to) / dot(to, to); if (k < .92 && distance(q, to * k) < 3.) discard;
	float a = texture(wav, vec2(wp.x * .9 + wp.z * .8, wp.y * .05)).x, b = texture(wav, vec2(wp.x * 2.7 + wp.z * 2.3, wp.y * .22)).x;
	float end = a * .95 + b * .45 - .22; if (UV.y > end || b < .36 + UV.y * .16) discard;
	ALBEDO = mix(vec3(.10, .125, .045), vec3(.035, .05, .03), UV.y) * (.55 + b * 1.1); ROUGHNESS = .95; BACKLIGHT = vec3(.05, .09, .06);
	if (!FRONT_FACING) NORMAL = -NORMAL;
}
