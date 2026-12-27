shader_type spatial;
render_mode cull_disabled;
#define SHINE 40.
#define GLOSS .7
#define RIM_ .7
// painted weapons and furniture. alpha of the picture: 1 plain, 0 glowing
uniform sampler2D tex : source_color, filter_linear_mipmap_anisotropic;
uniform float glow = 4.;
uniform float base = .07;
instance uniform vec4 flash : source_color, instance_index(0) = vec4(1., 1., 1., 0.);
void fragment() { vec4 t = texture(tex, UV); ALBEDO = t.rgb * 1.08; EMISSION = t.rgb * (base + (1. - t.a) * glow) + flash.rgb * flash.a; ROUGHNESS = .42; SPECULAR = .5; float edge = mix(.12, 1., smoothstep(.04, .24, abs(dot(NORMAL, VIEW)))); ALBEDO *= edge; EMISSION *= edge; }
#include "toon.gdshaderinc"
