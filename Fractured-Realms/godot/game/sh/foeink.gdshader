shader_type spatial;
render_mode cull_front, unshaded, shadows_disabled;
#include "move.gdshaderinc"
global uniform vec4 foe_rim : source_color;
uniform float thick = .0014; // not "w": the engine would put it in place of the w inside mv()
instance uniform float gone : instance_index(1) = 0.;
void vertex() {
	local = VERTEX; vec3 n = normalize(NORMAL); VERTEX = mv(VERTEX);
	VERTEX += n * thick * length((MODELVIEW_MATRIX * vec4(VERTEX, 1.)).xyz) / length(MODEL_MATRIX[1].xyz);
}
void fragment() { if (gone > .02 || cut.w > .5) discard; ALBEDO = foe_rim.rgb * .55; }
