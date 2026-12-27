shader_type spatial;
render_mode unshaded, blend_add, cull_disabled, shadows_disabled, depth_draw_never, fog_disabled;
instance uniform vec4 col : source_color = vec4(1.);
// one soft point of light, always facing the camera
void vertex() { MODELVIEW_MATRIX = VIEW_MATRIX * mat4(INV_VIEW_MATRIX[0] * length(MODEL_MATRIX[0]), INV_VIEW_MATRIX[1] * length(MODEL_MATRIX[1]), INV_VIEW_MATRIX[2], MODEL_MATRIX[3]); }
void fragment() { float r = length(UV * 2. - 1.), a = max(0., 1. - r); ALBEDO = COLOR.rgb * COLOR.a * col.rgb * (a * a * 1.3 + smoothstep(.4, .1, r) * .8) * 1.7; }
