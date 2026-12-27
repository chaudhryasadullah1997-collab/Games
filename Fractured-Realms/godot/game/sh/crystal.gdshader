shader_type spatial;
render_mode cull_back, depth_draw_always;
#define SHINE 60.
#define GLOSS 1.2
#define RIM_ 1.4
#include "move.gdshaderinc"
uniform sampler2D tex : source_color, filter_linear_mipmap_anisotropic;
instance uniform vec4 flash : source_color, instance_index(0) = vec4(1., 1., 1., 0.);
instance uniform float gone : instance_index(1) = 0.;
uniform vec3 tint = vec3(1.);
uniform float glow = 0.;
uniform float thin = .5; // how much you see through it
uniform vec4 burn : source_color = vec4(1., .6, .3, 1.);
float hh(vec3 p) { return fract(sin(dot(p, vec3(12.9, 78.2, 37.7))) * 43758.5); }
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); return mix(mix(mix(hh(i), hh(i + vec3(1., 0., 0.)), f.x), mix(hh(i + vec3(0., 1., 0.)), hh(i + vec3(1., 1., 0.)), f.x), f.y), mix(mix(hh(i + vec3(0., 0., 1.)), hh(i + vec3(1., 0., 1.)), f.x), mix(hh(i + vec3(0., 1., 1.)), hh(i + vec3(1.)), f.x), f.y), f.z); }
varying vec3 wn;
void vertex() { local = VERTEX; VERTEX = mv(VERTEX); wn = (MODEL_MATRIX * vec4(NORMAL, 0.)).xyz; }
void fragment() {
	float rim_ = 0.; if (gone > 0.) { vec3 q = local / tall; float nn = n3(q * 9.) * .65 + n3(q * 23.) * .35 + .02; if (nn < gone * 1.05) discard; rim_ = smoothstep(.13, .0, nn - gone * 1.05); }
	float side = (dot(local.xy - vec2(0., low + tall * .5), cut.xy)) * cut.z; if (cut.w > .5 && side < 0.) discard;
	vec3 t = texture(tex, UV).rgb; float l = dot(t, vec3(.333)); float f = pow(1. - clamp(dot(NORMAL, VIEW), 0., 1.), 2.2); vec3 q = normalize(wn);
	vec3 ir = .5 + .5 * cos(6.283 * (q.x * .7 + q.y * .9 + q.z * .5 + f * .9 + vec3(0., .33, .67))); // a rainbow that is hardly there
	vec3 c = mix(vec3(.10, .15, .22), vec3(.70, .80, .90), smoothstep(.15, .95, l)) * mix(vec3(1.), .55 + ir * .9, .42) * tint; float dark = 1. - smoothstep(.02, .2, l);
	ALBEDO = c * .75; ROUGHNESS = .12; SPECULAR = .8; EMISSION = c * (.20 + glow) + (vec3(.75, .88, 1.) * .55 + ir * .45) * f * (.75 + glow) + burn.rgb * rim_ * 4. + flash.rgb * flash.a;
	ALPHA = clamp(max(mix(1. - thin, 1., f) + (l - .7) * .35, dark) + flash.a + rim_, 0., 1.);
}
#include "toon.gdshaderinc"
