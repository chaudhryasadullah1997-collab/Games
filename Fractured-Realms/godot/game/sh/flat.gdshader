shader_type spatial;
render_mode unshaded, blend_add, cull_disabled, shadows_disabled, depth_draw_never, fog_disabled;
// soft round glow or beam, for lights in the air
instance uniform vec4 col : source_color = vec4(1., .6, .3, 1.);
instance uniform float kind = 0.;
void fragment() {
	vec2 u = UV * 2. - 1.;
	if (kind < .5) ALBEDO = col.rgb * pow(max(0., 1. - length(u)), 2.2) * col.a * 1.15;
	else { // a stroke: thin tail, full towards the front, sharp tip, torn along its length, white heart. 2: a ray, the same from end to end
		float s = kind < 1.5 ? UV.x : .6, wide = kind < 1.5 ? max(.001, smoothstep(0., .7, s) * sqrt(1. - smoothstep(.8, 1., s))) : .85 + .15 * sin(UV.x * 60. - TIME * 60.), y = abs(u.y) / wide;
		float hair = .7 + .3 * sin(u.y * 23. + sin(s * 5. + TIME * 9.) * 1.6), a = pow(max(0., 1. - y), 1.6) * smoothstep(0., .35, s);
		ALBEDO = (col.rgb * a * hair * 2.2 + vec3(1.1) * pow(max(0., 1. - y * 2.6), 2.) * smoothstep(.2, .8, s)) * col.a * (kind < 1.5 ? 1. : smoothstep(0., .06, UV.x) * smoothstep(1., .97, UV.x));
	}
}
