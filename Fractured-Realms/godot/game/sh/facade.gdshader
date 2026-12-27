shader_type spatial;
#include "see.gdshaderinc"
// a house front in the real world: bricks, window frames, some of them awake
uniform sampler2D wav : filter_linear_mipmap, repeat_enable;
uniform vec3 wall : source_color = vec3(.32, .2, .16);
varying vec3 wp; varying vec3 wn; varying flat float id;
float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz; wn = normalize(MODEL_NORMAL_MATRIX * NORMAL); id = floor(MODEL_MATRIX[3].x * 3.1 + MODEL_MATRIX[3].z * 7.7); }
void fragment() {
	if (away(wp, CAMERA_POSITION_WORLD, FRAGCOORD.xy)) discard;
	if (wn.y > .6) { ALBEDO = vec3(.035) * (.6 + texture(wav, wp.xz * .3).x); ROUGHNESS = .5; }
	else {
		vec2 side = normalize(vec2(-wn.z, wn.x) + .00001); vec2 u = vec2(dot(wp.xz, side), wp.y); float n1 = texture(wav, u * .07 + id).x, n2 = texture(wav, u * .5).x;
		vec3 base = mix(wall, vec3(.30, .29, .28), step(.6, h1(vec2(id, 3.)))) * (.55 + .8 * h1(vec2(id, 1.)));
		vec2 b = vec2(u.x * 3.2 + .5 * mod(floor(u.y * 9.), 2.), u.y * 9.), bf = fract(b); float mortar = smoothstep(.0, .09, bf.x) * smoothstep(.0, .16, bf.y); vec3 c = base * mix(.55, .8 + .4 * h1(floor(b)), mortar) * (.55 + n1 * .8);
		vec2 cell = vec2(2.7, 3.3), g = (u - vec2(0., 3.9)) / cell, i = floor(g), f = fract(g); vec3 em = vec3(0.); float rough = .85;
		if (u.y > 3.9) {
			vec2 w = abs(f - vec2(.5, .52)) - vec2(.27, .33); float d = max(w.x, w.y);
			if (d < .0) {
				float on = step(.52, h1(i + id * 1.7)), warm = h1(i * 3.3 + id); vec3 col = mix(vec3(1., .62, .28), vec3(.55, .75, 1.), step(.8, warm)); float cross_ = min(abs(f.x - .5), abs(f.y - .62));
				float cur = smoothstep(.06, .20, abs(f.x - .5) + h1(i + 9.) * .08 - .06) * .7; em = on * col * (1.1 - cur) * (.35 + .9 * f.y) * (.5 + warm * .8) * step(.022, cross_); c = vec3(.02, .026, .034); rough = .06; if (cross_ < .022) { c = vec3(.25); em *= 0.; rough = .6; }
			} else if (d < .045) c = vec3(.34, .33, .31) * (.6 + n2 * .6); else if (w.y < .1 && f.y < .2 && w.x < .06) c = vec3(.3) * (.6 + n2 * .6);
		} else if (u.y > 3.4) c = vec3(.09, .085, .08); else {
			float s = floor(u.x / 5.4), fx = fract(u.x / 5.4); vec3 neon = .5 + .5 * cos(6.283 * (h1(vec2(s, id)) + vec3(0., .33, .67))); float open_ = step(.35, h1(vec2(s, id + 4.)));
			if (fx > .06 && fx < .94 && u.y > .7 && u.y < 2.9) { c = vec3(.02); rough = .05; em = open_ * mix(vec3(1., .72, .42), neon, .3) * (.35 + .6 * smoothstep(.7, 2.9, u.y)) * (.55 + .6 * n1); if (abs(fx - .5) < .012) { em *= .0; c = vec3(.1); } }
			else if (u.y > 2.9 && u.y < 3.35) { c = neon * .12; em = neon * open_ * smoothstep(.12, .0, abs(u.y - 3.12)) * 1.8; } else c *= .5;
		}
		ALBEDO = c * mix(1., .55, smoothstep(6., .0, u.y) * n1); EMISSION = em; ROUGHNESS = rough; SPECULAR = .5;
	}
}
