shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled;
// ink that stands in a pit, seen from the side: waves on top, light that swims in it
uniform sampler2D wav : filter_linear_mipmap, repeat_enable;
uniform vec3 deep : source_color = vec3(.05, .02, .10);
uniform vec3 shine : source_color = vec3(.62, .30, .85);
uniform float tall = 1.;
varying vec3 wp;
void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz; }
void fragment() {
	float up = (1. - UV.y) * tall, top = tall - .12 + sin(wp.x * 2.3 + TIME * 1.7) * .035 + sin(wp.x * 5.1 - TIME * 2.4) * .025; if (up > top) discard;
	float d = top - up, n = texture(wav, vec2(wp.x * .11 + TIME * .02, wp.y * .2 - TIME * .04)).x, m = texture(wav, vec2(wp.x * .19 - TIME * .03, wp.y * .5 + TIME * .02)).x;
	ALBEDO = deep * (.6 + n) + shine * (smoothstep(.09, .03, d) + smoothstep(.62, .72, m) * exp(-d * 2.2) * .55); ALPHA = .93;
}
