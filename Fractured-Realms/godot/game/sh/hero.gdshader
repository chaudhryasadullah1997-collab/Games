shader_type spatial;
render_mode cull_disabled, fog_disabled;
#define PAINT .6 // how much the paint keeps its own colour under coloured lamps
#define SHINE 22.
#define GLOSS .06
#define RIM_ .3
uniform sampler2D tex : source_color, filter_linear_mipmap_anisotropic;
instance uniform vec4 flash : source_color, instance_index(0) = vec4(1., 1., 1., 0.);
instance uniform float gone : instance_index(1) = 0.; // 0 there, 1 not there
void fragment() {
	vec4 t = texture(tex, UV);
	if (gone > 0. && fract(sin(dot(floor(FRAGCOORD.xy), vec2(12.9, 78.2))) * 43758.5) < gone) discard;
	float l = dot(t.rgb, vec3(.3, .59, .11)); t.rgb = max(mix(vec3(l), t.rgb, 1.45), 0.) * mix(.6, 1.05, smoothstep(.0, .25, l)); // the colours and the dark lines of the painting
	ALBEDO = t.rgb;
	ROUGHNESS = .6;
	EMISSION = t.rgb * (.2 + (1. - t.a) * 3.6) + flash.rgb * flash.a;
	if (!FRONT_FACING) NORMAL = -NORMAL;
}
#include "toon.gdshaderinc"
