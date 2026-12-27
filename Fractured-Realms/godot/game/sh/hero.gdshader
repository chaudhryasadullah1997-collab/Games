shader_type spatial;
render_mode cull_disabled, fog_disabled;
#define PAINT .6 // how much the paint keeps its own colour under coloured lamps
#define SHINE 22.
#define GLOSS .06
#define RIM_ .8
uniform sampler2D tex : source_color, filter_linear_mipmap_anisotropic;
instance uniform vec4 flash : source_color, instance_index(0) = vec4(1., 1., 1., 0.);
instance uniform float gone : instance_index(1) = 0.; // 0 there, 1 not there
// what the pane makes of you, see form.gd. 0: yourself
uniform int form = 0;
uniform vec3 form_c = vec3(1.);
varying vec3 rest;
void vertex() { rest = CUSTOM0.xyz; }
vec3 h3(vec3 p) { p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6))); return fract(sin(p) * 43758.5453); }
vec4 cell(vec3 p) { vec3 i = floor(p), f = fract(p), w = vec3(0.); float a = 9., b = 9.; for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 g = vec3(float(x), float(y), float(z)); float d = length(g + h3(i + g) - f); if (d < a) { b = a; a = d; w = i + g; } else if (d < b) b = d; } return vec4(b - a, h3(w)); }
void fragment() {
	vec4 t = texture(tex, UV);
	if (gone > 0. && fract(sin(dot(floor(FRAGCOORD.xy), vec2(12.9, 78.2))) * 43758.5) < gone) discard;
	float l = dot(t.rgb, vec3(.3, .59, .11)); t.rgb = max(mix(vec3(l), t.rgb, 1.45), 0.) * mix(.6, 1.05, smoothstep(.0, .25, l)); // the colours and the dark lines of the painting
	ALBEDO = t.rgb;
	ROUGHNESS = .6;
	float f = pow(1. - clamp(dot(NORMAL, VIEW), 0., 1.), 3.); EMISSION = vec3(1., .72, .45) * f * .38 + t.rgb * (.2 + (1. - t.a) * 3.6) + flash.rgb * flash.a;
	if (form > 0) {
		float face = smoothstep(.30, .38, rest.y) * smoothstep(.0, .05, rest.z), low = 1. - smoothstep(-.35, .25, rest.y); vec3 c = ALBEDO, e = EMISSION; float g = dot(c, vec3(.3, .59, .11)), k = 1. - face * .75; // the face stays yours
		if (form == 1) { vec4 v = cell(rest * 15.); float crust = step(.55, v.y) * (.35 + .65 * low); c = mix(c, mix(vec3(.05, .20, .19), vec3(.42, .20, .17), step(.86, v.z)) * (.5 + v.x * 1.6), crust * k * .85); e += form_c * smoothstep(.07, .0, v.x) * crust * k * .55; ROUGHNESS = .28; }
		else if (form == 2) { vec4 v = cell(rest * 8.); vec3 w = vec3(.80, .81, .84) * mix(.16, 1.0, smoothstep(.01, .34, g)); c = mix(c, w, k * .92); float cr = smoothstep(.035, .0, v.x) * step(.4, v.y); c *= 1. - cr * k * .9; e = mix(e, w * .10, k); ROUGHNESS = .22; }
		else if (form == 3) { vec4 v = cell(rest * 38.); float st = step(.62, v.y) * smoothstep(.30, .55, v.x) * v.y; vec3 neb = mix(vec3(.012, .02, .075), vec3(.085, .03, .19), smoothstep(-.4, .45, rest.y + .2 * sin(rest.x * 14. + rest.z * 9.))); vec3 si = mix(neb * 1.6, vec3(.72, .80, 1.), smoothstep(.02, .26, g)); c = mix(c, si, k * .86); e = mix(e, si * .42, k * .8) + (vec3(1., .95, .85) * st * (2.4 + 1.6 * sin(TIME * 3. + v.z * 40.)) + form_c * pow(1. - clamp(dot(NORMAL, VIEW), 0., 1.), 2.) * .9) * k; }
		else if (form == 4) { float ln = smoothstep(.012, .004, abs(fract(rest.y * 5.5 + .06 * sin(rest.x * 20.)) - .5) * .18) * step(abs(rest.x), .4); c = mix(c, c * vec3(.42, .46, .62), k); e += mix(form_c, vec3(.15, .85, 1.), step(.12, rest.y)) * ln * k * 1.2; float s = pow(1. - clamp(dot(NORMAL, VIEW), 0., 1.), 2.5); e += (NORMAL.x > 0. ? vec3(.1, .7, 1.) : vec3(1., .15, .6)) * s * .8; ROUGHNESS = .2; }
		else if (form == 5) { vec4 v = cell(rest * 11.); float hot = smoothstep(.10, .0, v.x) * (.25 + .75 * low) * k; c = mix(c, vec3(.05, .042, .045) * (.6 + v.y + g * 3.), k * (.35 + .5 * low)); e = mix(e, e * .5, k) + mix(vec3(1., .12, .02), vec3(1., .55, .12), hot) * hot * (1.9 + .8 * sin(TIME * 2.2 + v.z * 9.)) + form_c * pow(1. - clamp(dot(NORMAL, VIEW), 0., 1.), 2.) * 1.5; }
		else if (form == 6) { float ha = step(.5, fract((rest.x + rest.y) * 62.)), t2 = smoothstep(.05, .07, g), t3 = smoothstep(.17, .2, g); vec3 p = mix(vec3(.10, .07, .06), mix(mix(vec3(.38, .27, .20), form_c * .85, ha), form_c, t3), t2); c = mix(c, p, k * .85); e = mix(e, p * .3, k); ROUGHNESS = .95; }
		else if (form == 7) { float r = .5 + .5 * sin(rest.y * 90. + sin(rest.x * 40.) * 2.); vec3 au = vec3(.95, .62, .22) * (.35 + g * 2.2); float gild = smoothstep(.10, .30, g) * (.55 + .45 * r); c = mix(c, au, gild * k * .8); e += form_c * gild * k * .28 + form_c * pow(1. - clamp(dot(NORMAL, VIEW), 0., 1.), 2.5) * .7; ROUGHNESS = .3; }
		else { vec4 v = cell(rest * 13.); vec3 gl = v.y < .3 ? vec3(.05, .42, .46) : v.y < .5 ? vec3(.55, .06, .14) : v.y < .7 ? vec3(.62, .36, .06) : v.y < .86 ? vec3(.26, .10, .48) : vec3(.10, .34, .16); gl *= .7 + .6 * v.z; float lead = smoothstep(.035, .07, v.x); c = mix(c, gl * (.22 + g * 2.6) * lead, k * .8); e = mix(e, gl * lead * (.3 + g + .15 * sin(TIME + v.z * 9.)), k * .8); ROUGHNESS = .12; }
		ALBEDO = c; EMISSION = e + flash.rgb * flash.a;
	}
	if (!FRONT_FACING) NORMAL = -NORMAL;
}
#include "toon.gdshaderinc"
