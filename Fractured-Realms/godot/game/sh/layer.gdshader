shader_type spatial;
render_mode unshaded, cull_disabled, fog_disabled, shadows_disabled, depth_draw_never;
// a cut-out painting between the far picture and the floor. air: how much of the distance lies over it, more of it low down
uniform sampler2D tex : source_color, filter_linear_mipmap, repeat_disable;
uniform vec4 air : source_color = vec4(.8, .62, .45, .3);
uniform float soft = 0.; // out of focus
uniform float lamps = 0.; // how bright the windows burn, the rest is then a dark shape against the sky
void fragment() { vec4 c = texture(tex, UV, soft); float a = air.a * (.55 + .8 * UV.y * UV.y), lit = lamps * smoothstep(.34, .55, c.r - c.b); ALBEDO = mix(c.rgb * mix(1., .42, min(lamps, 1.)), air.rgb, a) + lit * vec3(1., .52, .16); ALPHA = c.a; }
