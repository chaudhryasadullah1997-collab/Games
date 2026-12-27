shader_type spatial;
render_mode cull_disabled;
#define SHINE 40.
#define GLOSS .8
#define RIM_ .6
// worn metal and wood: the colours of the browser version, taken back
void fragment() { vec3 c = mix(vec3(dot(COLOR.rgb, vec3(.33))), COLOR.rgb, mix(.35, 1., COLOR.a)) * mix(.62, 1., COLOR.a); ALBEDO = c; EMISSION = c * (.05 + COLOR.a * 4.5); ROUGHNESS = .3; if (!FRONT_FACING) NORMAL = -NORMAL; }
#include "toon.gdshaderinc"
