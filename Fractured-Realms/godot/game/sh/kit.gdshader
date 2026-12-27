shader_type spatial;
#include "see.gdshaderinc"
// small things that stand about: their colour is in the corners, age and dirt are added here
uniform sampler2D wav : filter_linear_mipmap, repeat_enable;
uniform vec3 tint : source_color = vec3(1.);
uniform float dull = .55;  // how much colour time has taken
uniform float moss = .5;
uniform float glow = 3.;   // flames and lit glass
uniform float shine = 0.;  // paint of a car, wet from the rain
varying vec3 wp; varying vec3 wn;
void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz; wn = normalize(MODEL_NORMAL_MATRIX * NORMAL); }
void fragment() {
	if (away(wp, CAMERA_POSITION_WORLD, FRAGCOORD.xy)) discard;
	vec3 c = COLOR.rgb; float l = dot(c, vec3(.3, .59, .11));
	float fire = smoothstep(.55, .8, c.r) * smoothstep(.22, .45, c.g) * smoothstep(.32, .12, c.b) * step(.01, glow);
	float n1 = texture(wav, wp.xz * .23 + wp.y * .19).x, n2 = texture(wav, wp.zy * .71 + wp.x * .6).x, n3 = texture(wav, wp.xy * 1.9 + wp.z * 1.3).x;
	c = mix(c, vec3(l), dull) * tint; c *= .45 + n1 * .55 + n2 * .45 + (n3 - .5) * .5;
	float m = smoothstep(.45, .9, wn.y + (n1 + n2 - 1.) * 1.1) * moss; c = mix(c, vec3(.07, .10, .042) * (.6 + n2), m * .75);
	c *= mix(1., .55, smoothstep(.5, .0, wp.y - floor(wp.y / 40.) * 40.) * .4);
	ALBEDO = mix(c, vec3(1., .75, .4), fire); EMISSION = fire * vec3(1., .5, .15) * glow;
	ROUGHNESS = mix(.86 - n2 * .2, .16 + n3 * .2, shine); SPECULAR = mix(.3, .6, shine); METALLIC = shine * .15;
	RIM = .25; RIM_TINT = .3;
}
