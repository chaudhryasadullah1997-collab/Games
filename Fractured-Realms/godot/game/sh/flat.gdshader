shader_type spatial;
render_mode unshaded, blend_add, cull_disabled, shadows_disabled, depth_draw_never, fog_disabled;
// soft round glow or beam, for lights in the air
instance uniform vec4 col : source_color = vec4(1., .6, .3, 1.);
instance uniform float kind = 0.;
void fragment() { vec2 u = UV * 2. - 1.; float a = kind < .5 ? pow(max(0., 1. - length(u)), 2.2) : pow(max(0., 1. - abs(u.y)), 2.) * 1.6 ; ALBEDO = col.rgb * a * col.a * (kind < .5 ? 1.15 : 2.); }
