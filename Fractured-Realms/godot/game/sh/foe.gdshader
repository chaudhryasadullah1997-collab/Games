shader_type spatial;
render_mode cull_disabled;
#define SHINE 24.
#define GLOSS .09
#define RIM_ .45
#define KNEE .8 // the hero's own light must not bleach whoever stands before them
#define SOFT 1.
#include "move.gdshaderinc"
uniform sampler2D tex : source_color, filter_linear_mipmap_anisotropic;
instance uniform vec4 flash : source_color, instance_index(0) = vec4(1., 1., 1., 0.);
instance uniform float gone : instance_index(1) = 0.;
uniform vec3 tint = vec3(1.);
uniform float glow = 0.;
uniform float grim = 0.; // bosses: darker, deeper colours
uniform int eyed = 0; uniform vec4 eyes[5]; uniform vec3 eye_c : source_color = vec3(1., .16, .05); uniform float stare = 1.; // where they burn, and how wide
global uniform vec4 foe_rim : source_color; // the colour that stands out most in this realm
uniform vec4 burn : source_color = vec4(1., .6, .3, 1.);
float hh(vec3 p) { return fract(sin(dot(p, vec3(12.9, 78.2, 37.7))) * 43758.5); }
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); return mix(mix(mix(hh(i), hh(i + vec3(1., 0., 0.)), f.x), mix(hh(i + vec3(0., 1., 0.)), hh(i + vec3(1., 1., 0.)), f.x), f.y), mix(mix(hh(i + vec3(0., 0., 1.)), hh(i + vec3(1., 0., 1.)), f.x), mix(hh(i + vec3(0., 1., 1.)), hh(i + vec3(1.)), f.x), f.y), f.z); }
void vertex() { local = VERTEX; VERTEX = mv(VERTEX); }
void fragment() {
	if (dot(NORMAL, VIEW) < 0.) NORMAL = -NORMAL; // some bodies have their skin on inside out: what you see always faces you
	float side = (dot(local.xy - vec2(0., low + tall * .5), cut.xy)) * cut.z;
	if (cut.w > .5 && side < 0.) discard;
	float rim_ = 0.; if (gone > 0.) { vec3 q = local / tall; float nn = n3(q * 9.) * .65 + n3(q * 23.) * .35 + .02; if (nn < gone * 1.05) discard; rim_ = smoothstep(.13, .0, nn - gone * 1.05); } // it burns away from the inside
	vec4 t = texture(tex, UV);
	t.rgb *= tint * mix(1., .10, smoothstep(.0, .3, gone)); /* charred where it dies */ if (grim > 0.) { float gl = dot(t.rgb, vec3(.3, .55, .15)); t.rgb = mix(t.rgb, mix(vec3(gl), t.rgb, 1.15) * smoothstep(-.12, .55, gl) * .8, grim); } ALBEDO = t.rgb * 1.22;
	ROUGHNESS = .6;
	SPECULAR = .4;
	float edge = cut.w > .5 ? exp(-side * 26.) * 5. : 0.;

	float f = pow(1. - clamp(dot(NORMAL, VIEW), 0., 1.), 4.);
	EMISSION = burn.rgb * rim_ * 4. + t.rgb * (.3 + .3 * grim + glow + (1. - t.a) * 3.) + mix(burn.rgb, vec3(.5, .75, .8), .5) * f * .2 + vec3(1., .55, .2) * edge + flash.rgb * flash.a * step(gone, .02) + foe_rim.rgb * pow(1. - clamp(dot(NORMAL, VIEW), 0., 1.), 5.) * .8 /* only the edge: wider, and it covers the painting */ * step(gone, .02);
	for (int i = 0; i < eyed; i++) { float q = length((local - eyes[i].xyz) * vec3(1., 1., .6)) / eyes[i].w; EMISSION += eye_c * stare * step(gone, .5) * (exp(-q * q * 1.6) * 5. + vec3(1., .75, .5) * smoothstep(.55, .1, q) * 4. + exp(-q * 1.5) * .3); }
}
#include "toon.gdshaderinc"
