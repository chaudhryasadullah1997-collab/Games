shader_type spatial;
render_mode cull_back, unshaded, blend_add, shadows_disabled, depth_draw_always, fog_disabled;
// the pale sea-green dead: jellyfish, and the echoes of the hero
#include "move.gdshaderinc"
uniform sampler2D tex : source_color, filter_linear_mipmap;
uniform vec3 tint = vec3(1.);
uniform bool bends = false;
instance uniform vec4 flash : source_color, instance_index(0) = vec4(1., 1., 1., 0.);
instance uniform float gone : instance_index(1) = 0.;
void vertex() { local = VERTEX; if (bends) VERTEX = mv(VERTEX); }
void fragment() {
	if (cut.w > .5 && dot(local.xy - vec2(0., low + tall * .5), cut.xy) * cut.z < 0.) discard;
	float f = pow(1. - min(abs(dot(NORMAL, VIEW)), 1.), 1.6); vec3 t = texture(tex, UV).rgb; float l = dot(t, vec3(.33));
	vec3 c = mix(vec3(.05, .34, .36), vec3(.62, 1., .94), clamp(f * 1.1 + l * .35, 0., 1.));
	ALBEDO = (c * tint * 1.5 * (.16 + f * 1.25 + l * l * .5) + flash.rgb * flash.a * .6) * (1. - gone);
}
