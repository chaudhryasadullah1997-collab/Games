shader_type spatial;
render_mode cull_front, unshaded, shadows_disabled;
#include "move.gdshaderinc"
uniform float w = .0011;
instance uniform float gone : instance_index(1) = 0.;
void vertex() {
	local = VERTEX; vec3 n = normalize(NORMAL); VERTEX = mv(VERTEX);
	VERTEX += n * w * length((MODELVIEW_MATRIX * vec4(VERTEX, 1.)).xyz) / length(MODEL_MATRIX[1].xyz);
}
void fragment() { if (gone > .02 || cut.w > .5) discard; ALBEDO = vec3(.012, .012, .03); }
