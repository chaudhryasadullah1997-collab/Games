shader_type spatial;
render_mode unshaded, blend_add, cull_disabled, shadows_disabled, fog_disabled;
void vertex() { MODELVIEW_MATRIX = VIEW_MATRIX * mat4(INV_VIEW_MATRIX[0], INV_VIEW_MATRIX[1], INV_VIEW_MATRIX[2], MODEL_MATRIX[3]); }
void fragment() {
	vec2 u = UV * 2. - 1.; u.x = abs(u.x) - .5; u.y += u.x * .35; float blink = smoothstep(.0, .06, abs(fract(TIME * .13 + COLOR.r * 7.) - .5)); float a = smoothstep(1., .2, length(u * vec2(3., 6. / max(blink, .05)))); ALBEDO = vec3(1., .82, .45) * a * 1.3 * COLOR.g;
}
