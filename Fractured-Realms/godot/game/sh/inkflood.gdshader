shader_type spatial;
render_mode unshaded, cull_disabled, fog_disabled, shadows_disabled;
// spilled ink that runs after you: its right edge boils, fingers reach out of it
uniform sampler2D wav : filter_linear_mipmap, repeat_enable;
uniform float gone = 0.;
varying vec3 wp;
void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz; }
void fragment() {
	float n = texture(wav, vec2(wp.y * .014, TIME * .07)).x, m = texture(wav, vec2(wp.x * .05 - TIME * .16, wp.y * .09 + TIME * .05)).x, f = texture(wav, vec2(wp.y * .045, TIME * .12 + .4)).x;
	float w = (1. - UV.x) * 40.; float edge = w - 1.2 - n * 3.6 - pow(f, 3.) * 3.2 - (UV.y - .5) * 1.6; edge -= gone * 40.; // metres inside the ink
	float a = smoothstep(-.05, .12, edge); float rim = smoothstep(.9, .0, edge), wet = smoothstep(.60, .74, m) * smoothstep(.2, 2., edge);
	ALBEDO = mix(vec3(.012, .010, .020), vec3(.20, .06, .05), rim * .8) + vec3(.16, .15, .24) * wet; ALPHA = a * (.90 + .1 * smoothstep(0., 3., edge));
}
