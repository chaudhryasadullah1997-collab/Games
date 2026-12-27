shader_type spatial;
render_mode cull_disabled;
// cloth, sheets of paper and ivy that hang from above: they move in the wind and give way to whoever runs past
uniform sampler2D tex : source_color, filter_linear_mipmap, repeat_enable;
uniform float sheet = 0.; // 1: a page out of the picture, 0: cloth with a hem
uniform vec3 hem : source_color = vec3(.75, .5, .2);
global uniform vec3 hero;
varying float seed;
void vertex() {
	vec3 o = (MODEL_MATRIX * vec4(0., 0., 0., 1.)).xyz; seed = fract(o.x * .37 + o.y * .71); vec3 w = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz; float h = UV.y;
	w.x += sin(TIME * 1.3 + o.x + h * 2.6) * .09 * h; w.z += sin(TIME * 2.1 + o.x * 1.7 + h * 4.) * .16 * h;
	w.x += sign(w.x - hero.x + .01) * smoothstep(1.4, .2, length(w.xy - hero.xy - vec2(0., 1.))) * .5 * h;
	VERTEX = (inverse(MODEL_MATRIX) * vec4(w, 1.)).xyz;
}
void fragment() {
	float rag = 1. - .10 * abs(sin(UV.x * 9. + seed * 40.)) - .07 * abs(sin(UV.x * 23. + seed * 9.)); if (sheet < .5 && UV.y > rag) discard;
	vec3 c = COLOR.rgb; float edge = step(min(UV.x, 1. - UV.x), .09); vec2 q = abs(UV - vec2(.5, .42)) * vec2(1., 1.5); float mark = step(q.x + q.y, .24) * step(.13, q.x + q.y);
	if (sheet < .5) c = mix(c, hem, max(edge, mark)) * (.62 + .38 * sin(UV.x * 14. + sin(TIME * 1.3 + UV.y * 3. + seed * 6.) * 1.2));
	else c *= texture(tex, (UV + floor(vec2(seed * 4., fract(seed * 7.) * 2.))) * vec2(.25, .5)).rgb;
	ALBEDO = c; ROUGHNESS = .95; SPECULAR = .1; BACKLIGHT = c * .5;
}
