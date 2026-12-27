shader_type spatial;
render_mode unshaded, blend_add, cull_disabled, shadows_disabled, depth_draw_opaque;
// someone who drowned: only the edge of a person, and what rises off them
uniform vec3 tint : source_color = vec3(.35, .85, 1.);
uniform sampler2D tex : source_color, filter_linear_mipmap;
uniform float gone = 0.;
varying vec3 w;
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz; }
void fragment() {
	float rim = pow(1. - min(abs(dot(normalize(NORMAL), VIEW)), 1.), 1.6); float band = .75 + .25 * sin(w.y * 9. - TIME * 2.2 + sin(w.x * 5.) * .6);
	float up = fract(sin(dot(floor(w.xy * 34.), vec2(12.9, 78.2))) * 43758.5); float a = step(gone, up * .98 + .01);
	ALBEDO = tint * (rim * 1.1 + .06 + dot(texture(tex, UV).rgb, vec3(.4, .5, .3)) * 1.1) * band * a; ALPHA = a * (1. - gone);
}
