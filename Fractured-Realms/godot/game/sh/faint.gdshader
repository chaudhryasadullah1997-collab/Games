shader_type spatial;
render_mode unshaded, blend_add, cull_back, depth_draw_never, shadows_disabled, fog_disabled;
// somebody who is only there on the other side of the glass
instance uniform float on = 1.;
uniform vec3 col = vec3(.35, .55, .8);
void fragment() { float f = pow(1. - clamp(dot(NORMAL, VIEW), 0., 1.), 1.6); ALBEDO = col * (f * .85 + .05) * on * (.85 + .15 * sin(TIME * 5. + FRAGCOORD.y * .2)); }
