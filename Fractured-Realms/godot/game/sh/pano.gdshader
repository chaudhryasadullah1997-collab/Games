shader_type sky;
// a painting all the way round: a third of the circle each, every other one mirrored. It reaches far below the horizon, because you look down over the edge
uniform sampler2D tex : source_color, filter_linear_mipmap, repeat_disable;
uniform float line = .36; // where the horizon is in the picture
uniform float gain = 1.;
void sky() {
	vec3 d = EYEDIR; float az = atan(d.x, -d.z) / PI, el = degrees(asin(clamp(d.y, -1., 1.)));
	float u = az * 180. / 117. + .5; u = 1. - abs(mod(u, 2.) - 1.); float v = line - (el + 13.) / 50.;
	vec3 c = textureLod(tex, vec2(clamp(u, .002, .998), clamp(v, .004, .996)), max(0., max(-v, v - 1.) * 40.)).rgb;
	c *= 1. - .85 * smoothstep(0., .5, max(-v, v - 1.)); COLOR = c * c * .35 * gain + c * .75 * gain; // the lights of the painting glow
}
