shader_type canvas_item;
// the painting of the main screen, awake: mist drifts, water moves, the lantern and the window breathe, the hero stands nearer than the wall
uniform vec2 eye = vec2(0.);
uniform sampler2D wav : repeat_enable, filter_linear_mipmap;
void fragment() {
	vec2 u = UV; float near = smoothstep(1.15, .35, length((u - vec2(.722, .53)) * vec2(1.78 / .24, 1. / .40))); // where the hero stands
	u = (u - .5) * .955 + .5 + eye * mix(.006, .016, near);
	float wet = smoothstep(.80, .90, u.y) * (1. - smoothstep(.12, .0, abs(u.x - .73) - .2) * smoothstep(.97, .86, u.y));
	float r1 = texture(wav, vec2(u.x * 1.5, u.y * 7. - TIME * .035)).x + texture(wav, vec2(u.x * 2.3 + .4, u.y * 11. + TIME * .05)).x - 1.;
	vec3 c = texture(TEXTURE, u + vec2(r1 * .008, r1 * .004) * wet).rgb; c += c * r1 * wet * .5;
	float fl = .5 + .5 * sin(TIME * 7.3 + sin(TIME * 3.1) * 2.) * .5 + .25 * sin(TIME * 17.); vec2 l = (u - vec2(.667, .532)) * vec2(1.78, 1.);
	c += vec3(1., .5, .16) * exp(-dot(l, l) * 90.) * (.10 + .30 * fl) + vec3(1., .42, .12) * exp(-dot(l, l) * 9.) * .06 * fl;
	vec2 w = (u - vec2(.732, .24)) * vec2(1.78, 1.); float g = exp(-dot(w, w) * 11.), pulse = .5 + .5 * sin(TIME * .7); c *= 1. + g * (.02 + .16 * pulse) * (1. - near * .6);
	float a = atan(w.y, w.x), ray = texture(wav, vec2(a * .7 + TIME * .008, .3)).x * texture(wav, vec2(a * 1.6 - TIME * .011, .7)).x; c += vec3(.55, .66, .8) * pow(ray, 1.6) * exp(-length(w) * 2.6) * .5 * (1. - near);
	float m = texture(wav, u * vec2(.8, 1.3) + vec2(TIME * .012, 0.)).x * texture(wav, u * vec2(1.7, 2.6) - vec2(TIME * .02, TIME * .004)).x; c += vec3(.16, .23, .26) * smoothstep(.16, .6, m) * smoothstep(.35, .85, u.y) * (1. - near * .8) * .9;
	COLOR = vec4(c * smoothstep(1.25, .45, length((UV - .5) * vec2(1.05, 1.1))), COLOR.a);
}
