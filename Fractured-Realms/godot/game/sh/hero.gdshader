shader_type spatial;
render_mode cull_disabled, fog_disabled;
#define PAINT .6 // how much the paint keeps its own colour under coloured lamps
#define SHINE 22.
#define GLOSS .06
#define RIM_ .45
uniform sampler2D tex : source_color, filter_linear_mipmap_anisotropic;
instance uniform vec4 flash : source_color, instance_index(0) = vec4(1., 1., 1., 0.);
instance uniform float gone : instance_index(1) = 0.; // 0 there, 1 not there
// what the pane makes of you, see form.gd. 0: yourself
uniform int form = 0;
uniform vec3 form_c = vec3(1.);
varying vec3 rest;
void vertex() { rest = CUSTOM0.xyz; }
vec3 deep(vec3 c) { return pow(c, vec3(2.2)); } // a colour as it is meant, not washed out
vec3 h3(vec3 p) { p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6))); return fract(sin(p) * 43758.5453); }
vec4 cell(vec3 p) { vec3 i = floor(p), f = fract(p), w = vec3(0.); float a = 9., b = 9.; for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 g = vec3(float(x), float(y), float(z)); float d = length(g + h3(i + g) - f); if (d < a) { b = a; a = d; w = i + g; } else if (d < b) b = d; } return vec4(b - a, h3(w)); }
void fragment() {
	vec4 t = texture(tex, UV);
	if (gone > 0. && fract(sin(dot(floor(FRAGCOORD.xy), vec2(12.9, 78.2))) * 43758.5) < gone) discard;
	float l = dot(t.rgb, vec3(.3, .59, .11)); t.rgb = max(mix(vec3(l), t.rgb, 1.45), 0.) * mix(.6, 1.05, smoothstep(.0, .25, l)); // the colours and the dark lines of the painting
	ALBEDO = t.rgb * 1.2;
	ROUGHNESS = .6;
	float f = pow(1. - min(abs(dot(NORMAL, VIEW)), 1.), 3.); EMISSION = vec3(1., .55, .22) * f * .55 + t.rgb * (.3 + (1. - t.a) * 3.6) + flash.rgb * flash.a;
	if (form > 0) {
		float face = smoothstep(.30, .38, rest.y) * smoothstep(.0, .05, rest.z), low = 1. - smoothstep(-.35, .25, rest.y); vec3 c = ALBEDO, e = EMISSION, fc = deep(form_c); float g = dot(c, vec3(.3, .59, .11)), k = (1. - face * .75) * mix(.2, .85, low); // the face stays yours, and most of your coat
		if (form == 1) { vec4 v = cell(rest * 15.); float crust = step(.55, v.y) * (.35 + .65 * low); c = mix(c, mix(vec3(.05, .20, .19), vec3(.42, .20, .17), step(.86, v.z)) * (.5 + v.x * 1.6), crust * k * .85); e += fc * smoothstep(.07, .0, v.x) * crust * k * .55; ROUGHNESS = .28; }
		else if (form == 2) { vec4 v = cell(rest * 8.); vec3 w = vec3(.80, .81, .84) * mix(.16, 1.0, smoothstep(.01, .34, g)); c = mix(c, w, k * .92); float cr = smoothstep(.035, .0, v.x) * step(.4, v.y); c *= 1. - cr * k * .9; e = mix(e, w * .10, k); ROUGHNESS = .22; }
		else if (form == 3) { vec4 v = cell(rest * 38.); float st = step(.62, v.y) * smoothstep(.30, .55, v.x) * v.y; vec3 neb = mix(vec3(.012, .02, .075), vec3(.085, .03, .19), smoothstep(-.4, .45, rest.y + .2 * sin(rest.x * 14. + rest.z * 9.))); vec3 si = mix(neb * 1.6, vec3(.72, .80, 1.), smoothstep(.02, .26, g)); c = mix(c, si, k * .86); e = mix(e, si * .42, k * .8) + (vec3(1., .95, .85) * st * (2.4 + 1.6 * sin(TIME * 3. + v.z * 40.)) + fc * pow(1. - min(abs(dot(NORMAL, VIEW)), 1.), 2.) * .9) * k; }
		else if (form == 4) { float ln = smoothstep(.012, .004, abs(fract(rest.y * 5.5 + .06 * sin(rest.x * 20.)) - .5) * .18) * step(abs(rest.x), .4); c = mix(c, c * vec3(.42, .46, .62), k); e += mix(fc, vec3(.15, .85, 1.), step(.12, rest.y)) * ln * k * 1.2; float s = pow(1. - min(abs(dot(NORMAL, VIEW)), 1.), 2.5); e += (NORMAL.x > 0. ? vec3(.1, .7, 1.) : vec3(1., .15, .6)) * s * .8; ROUGHNESS = .2; }
		else if (form == 5) { vec4 v = cell(rest * 11.); float hot = smoothstep(.10, .0, v.x) * (.25 + .75 * low) * k; c = mix(c, vec3(.05, .042, .045) * (.6 + v.y + g * 3.), k * (.35 + .5 * low)); e = mix(e, e * .5, k) + mix(vec3(1., .12, .02), vec3(1., .55, .12), hot) * hot * (1.9 + .8 * sin(TIME * 2.2 + v.z * 9.)) + fc * pow(1. - min(abs(dot(NORMAL, VIEW)), 1.), 2.) * 1.5; }
		else if (form == 6) { float ha = step(.5, fract((rest.x + rest.y) * 62.)), t2 = smoothstep(.05, .07, g), t3 = smoothstep(.17, .2, g); vec3 p = mix(vec3(.10, .07, .06), mix(mix(vec3(.38, .27, .20), fc * .85, ha), fc, t3), t2); c = mix(c, p, k * .85); e = mix(e, p * .3, k); ROUGHNESS = .95; }
		else if (form == 7) { float r = .5 + .5 * sin(rest.y * 90. + sin(rest.x * 40.) * 2.); vec3 au = deep(vec3(.95, .62, .22)) * (.5 + g * 2.6); float gild = smoothstep(.10, .30, g) * (.55 + .45 * r); c = mix(c, au, gild * k * .8); e += fc * gild * k * .28 + fc * pow(1. - min(abs(dot(NORMAL, VIEW)), 1.), 2.5) * .7; ROUGHNESS = .3; }
		else if (form == 9) { vec4 v = cell(rest * 10.); float seam = smoothstep(.05, .015, v.x), riv = smoothstep(.30, .40, v.x) * step(.6, v.y); vec3 au = mix(vec3(.10, .045, .01), deep(vec3(1., .74, .36)), smoothstep(.02, .5, g + .16 * v.z)); vec3 en = vec3(.008, .018, .10) + g * vec3(.12, .18, .55); c = mix(c, mix(au, en, step(.62, v.z)), k * .82) * (1. - seam * k * .75) + riv * k * vec3(.4, .28, .12); e = mix(e, e * .6, k) + fc * seam * k * (.10 + .30 * pow(.5 + .5 * sin(TIME * 7.), 8.)) + fc * pow(1. - min(abs(dot(NORMAL, VIEW)), 1.), 3.) * .35; ROUGHNESS = .3; }
		else if (form == 11) { vec2 q = vec2(atan(rest.x, rest.z) * 5.5, rest.y * 26.); float row = floor(q.y), hh = fract(sin(row * 17.3 + floor(q.x * 3.) * 7.1) * 437.5), pen = abs(fract(q.y) - .5 - .22 * sin(q.x * 21. + row * 5.) * step(.22, hh) - .10 * sin(q.x * 53.)), ws = smoothstep(.13, .04, pen) * step(.30, hh) * smoothstep(.5, .3, abs(fract(q.y) - .5)); vec3 le = mix(vec3(.012, .009, .014), deep(vec3(.62, .40, .24)) * .8, smoothstep(.05, .5, g)); c = mix(c, le, k * .85); float run = .45 + .55 * pow(.5 + .5 * sin(TIME * 1.6 - rest.y * 6.), 3.); e = mix(e, e * .5, k) + mix(vec3(1., .34, .05), fc, .5) * ws * k * run * 1.5 + fc * pow(1. - min(abs(dot(NORMAL, VIEW)), 1.), 3.) * .7; ROUGHNESS = .5; }
		else if (form == 12) { float sh = 1. - smoothstep(.015, .30, g), d1 = abs(fract((rest.y + rest.x * .7) * 44. + .25 * sin(rest.y * 60.)) - .5), d2 = abs(fract((rest.y - rest.x * .8) * 38.) - .5); float pen = max(smoothstep(.02, .0, d1 - .30 * sh), smoothstep(.02, .0, d2 - .34 * (sh - .45))); float mx = max(c.r, max(c.g, c.b)), sat = (mx - min(c.r, min(c.g, c.b))) / (mx + .01); vec3 pa = mix(vec3(.80, .79, .76), vec3(.010, .009, .012), clamp(pen, 0., 1.)); pa = mix(pa, c * 1.6, smoothstep(.62, .85, sat) * smoothstep(.12, .3, mx) * .8); c = mix(c, pa, k * .96); e = mix(e, e * .6, k); ROUGHNESS = .9; }
		else if (form == 13) { vec4 v = cell(rest * 7.5); float seam = smoothstep(.035, .008, v.x), f = pow(1. - clamp(dot(NORMAL, VIEW), 0., 1.), 2.2); vec3 ir = .5 + .5 * cos(6.283 * (NORMAL.x * .5 + NORMAL.y * .7 + v.z + vec3(0., .33, .67))); vec3 si = mix(vec3(.030, .040, .062), vec3(.52, .60, .72), smoothstep(.03, .5, g + .12 * v.z)) * mix(vec3(1.), .5 + ir, .35); c = mix(c, si, k * .86); e = mix(e, si * .18, k) + (vec3(.7, .85, 1.) * .6 + ir * .4) * (f * .9 + seam * .55 * k) + fc * step(.80, v.y) * pow(.5 + .5 * sin(TIME * 1.4 + v.z * 30.), 6.) * .5 * k; ROUGHNESS = .12; }
		else if (form == 10) { vec4 v = cell(rest * vec3(9., 15., 9.)); float seam = smoothstep(.06, .01, v.x); vec3 am = mix(vec3(.045, .008, .002), vec3(.85, .22, .02), smoothstep(.02, .42, g + .14 * v.z)); float k2 = min(1., k * 1.25); c = mix(c, am * (.55 + .6 * v.y), k2 * .94) * (1. - seam * k * .7); e = mix(e, am * .30, k2) + fc * (pow(1. - min(abs(dot(NORMAL, VIEW)), 1.), 3.) * 1.3 + .10 * smoothstep(.2, .5, g)) * k; ROUGHNESS = .55; }
		else { vec4 v = cell(rest * 13.); vec3 gl = v.y < .3 ? vec3(.05, .42, .46) : v.y < .5 ? vec3(.55, .06, .14) : v.y < .7 ? vec3(.62, .36, .06) : v.y < .86 ? vec3(.26, .10, .48) : vec3(.10, .34, .16); gl *= .7 + .6 * v.z; float lead = smoothstep(.035, .07, v.x); c = mix(c, gl * (.22 + g * 2.6) * lead, k * .8); e = mix(e, gl * lead * (.3 + g + .15 * sin(TIME + v.z * 9.)), k * .8); ROUGHNESS = .12; }
		ALBEDO = c; EMISSION = e + flash.rgb * flash.a;
	}
	float edge = mix(.12, 1., smoothstep(.04, .24, abs(dot(NORMAL, VIEW)))); ALBEDO *= edge; EMISSION *= edge; // seen edge-on it goes dark, so the ink line has nothing bright to break up against
	if (!FRONT_FACING) { ALBEDO *= .5; EMISSION *= .5; }
}
#include "toon.gdshaderinc"
