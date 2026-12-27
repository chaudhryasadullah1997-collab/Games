shader_type spatial;
render_mode unshaded, cull_disabled, fog_disabled, shadows_disabled;
// a painted backdrop, paled by the air in front of it
uniform sampler2D tex : source_color, filter_linear_mipmap;
uniform float dusk = 0.; // 1: the sun is going down behind it
uniform vec4 air : source_color = vec4(.8, .75, .6, .5);
void fragment() { vec3 c = texture(tex, UV).rgb; vec3 a = mix(air.rgb, mix(vec3(1., .5, .22), vec3(.36, .2, .42), smoothstep(.62, .05, UV.y)), dusk); c = mix(c, a, air.a);
	float l = dot(c, vec3(.3, .59, .11)); c = mix(c, a * (.12 + l * l * 1.5), dusk * .72); ALBEDO = c; }
