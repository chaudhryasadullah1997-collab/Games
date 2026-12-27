shader_type spatial;
render_mode unshaded, blend_mix, cull_disabled, shadows_disabled, depth_draw_never, fog_disabled;
// the ring under a hero, pulled a little towards the eye so that uneven ground does not cover it
uniform vec4 col : source_color = vec4(1., .86, .55, .85);
void vertex() { vec4 v = MODELVIEW_MATRIX * vec4(VERTEX, 1.); v.xyz *= 1. - .3 / length(v.xyz); POSITION = PROJECTION_MATRIX * v; }
void fragment() { ALBEDO = col.rgb * 1.25; ALPHA = col.a; }
