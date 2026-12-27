shader_type spatial;
// the window in the workshop floor: eight panes, lit one by one
uniform sampler2D tex : source_color, filter_linear_mipmap_anisotropic;
uniform int lit = 0;
void fragment() {
	vec2 q = UV * 2. - 1.; float r = length(q); if (r > 1.) discard; float a = atan(q.y, q.x) / TAU + .5; int k = int(floor(a * 8.)) & 7; float on = float((lit >> k) & 1);
	float edge = min(abs(fract(a * 8.) - .5) * -2. + 1., 1.) * r; float lead = smoothstep(.0, .03, edge) * smoothstep(.0, .02, abs(r - .985) );
	vec3 c = texture(tex, UV).rgb; float g = dot(c, vec3(.3, .5, .2)); vec3 dead = vec3(g) * vec3(.10, .14, .15);
	float beat = .85 + .15 * sin(TIME * 1.3 + float(k)); ALBEDO = mix(dead, c * .4, on) * lead; EMISSION = pow(c, vec3(.8)) * on * 3.6 * beat * lead; ROUGHNESS = .12; SPECULAR = .6; METALLIC = 0.;
}
