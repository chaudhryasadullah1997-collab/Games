shader_type spatial;
render_mode unshaded, depth_test_disabled, depth_draw_never, cull_disabled, fog_disabled, shadows_disabled;
// a pen goes along every edge the camera sees. On a flat face depth runs straight over the screen: where it bends there is an edge
uniform sampler2D depth : hint_depth_texture, repeat_disable, filter_nearest;
uniform sampler2D grain : repeat_enable, filter_linear;
uniform float wide = 1.25;
void vertex() { POSITION = vec4(VERTEX.xy, 1., 1.); }
float at(ivec2 p) { return texelFetch(depth, p, 0).r; }
void fragment() {
	ivec2 z_ = textureSize(depth, 0); int o = max(1, int(floor(wide * float(z_.y) / 1080. + .5))); vec2 k = SCREEN_UV * VIEWPORT_SIZE / VIEWPORT_SIZE.y; // whole squares of the picture, or a slanting floor is full of steps
	ivec2 p = ivec2(SCREEN_UV * vec2(z_) + (texture(grain, k * .7 + floor(TIME * 5.) * vec2(.31, .17)).g - .5) * 3.2 * float(o)); // the hand is never quite still
	float c = at(p), e = abs(at(p + ivec2(o, 0)) + at(p - ivec2(o, 0)) - 2. * c) + abs(at(p + ivec2(0, o)) + at(p - ivec2(0, o)) - 2. * c);
	float a = 2. / abs(PROJECTION_MATRIX[1][1]) * float(o) / float(z_.y); e /= (c + 1e-7) * a; vec4 v = INV_PROJECTION_MATRIX * vec4(SCREEN_UV * 2. - 1., c, 1.); float z = -v.z / v.w;
	ALBEDO = vec3(.012, .010, .014); ALPHA = c < 1e-6 ? 0. : smoothstep(.45, 1.3, e) * mix(.90, .30, smoothstep(20., 60., z));
}
