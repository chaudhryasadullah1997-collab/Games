shader_type spatial;
render_mode unshaded, cull_disabled, fog_disabled, shadows_disabled, depth_draw_never;
// a cut-out painting between the far picture and the floor. air: how much of the distance lies over it, more of it low down
uniform sampler2D tex : source_color, filter_linear_mipmap, repeat_disable;
uniform vec4 air : source_color = vec4(.8, .62, .45, .3);
void fragment() { vec4 c = texture(tex, UV); ALBEDO = mix(c.rgb, air.rgb, air.a * (.55 + .8 * UV.y * UV.y)); ALPHA = c.a; }
