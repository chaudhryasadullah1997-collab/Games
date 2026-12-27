shader_type spatial;
render_mode unshaded, blend_add, cull_disabled, shadows_disabled, depth_draw_never, fog_disabled;
// one soft point of light, always facing the camera
void vertex() { MODELVIEW_MATRIX = VIEW_MATRIX * mat4(INV_VIEW_MATRIX[0] * length(MODEL_MATRIX[0]), INV_VIEW_MATRIX[1] * length(MODEL_MATRIX[1]), INV_VIEW_MATRIX[2], MODEL_MATRIX[3]); }
void fragment() { float r = length(UV * 2. - 1.), a = max(0., 1. - r); ALBEDO = COLOR.rgb * COLOR.a * (a * a * 1.6 + smoothstep(.45, .1, r) * .8) * 2.; }
