shader_type spatial;
render_mode unshaded, blend_add, cull_disabled, shadows_disabled, depth_draw_never, fog_disabled;
// evening light that falls in through a window, with dust in it; or low mist when it lies flat (kind 1)
uniform sampler2D wav : filter_linear_mipmap, repeat_enable;
uniform vec3 col : source_color = vec3(1., .6, .3);
uniform float gain = .3;
uniform float kind = 0.;
varying vec3 wp;
void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz; }
void fragment() {
	float n = texture(wav, vec2(wp.x * .06 + TIME * .012, wp.y * .05 - TIME * .008) + kind * vec2(TIME * .02, 0.)).x, side = smoothstep(0., .3, UV.x) * smoothstep(1., .7, UV.x);
	float a = kind < .5 ? side * smoothstep(1., .1, UV.y) * (.45 + n * .8) : smoothstep(.3, .8, n) * smoothstep(0., .6, UV.y) * smoothstep(1., .85, UV.y) * side;
	ALBEDO = col * a * gain;
}
