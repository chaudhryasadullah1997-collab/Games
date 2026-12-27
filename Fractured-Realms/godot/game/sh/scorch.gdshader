shader_type spatial;
render_mode unshaded, blend_premul_alpha, cull_disabled, shadows_disabled, depth_draw_never, fog_disabled;
// a burst on the floor: soot, and cracks that glow and cool
instance uniform float t = 0.;
instance uniform vec4 col : source_color = vec4(1., .5, .2, 1.);
varying float seed;
vec2 h2(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
void vertex() { seed = floor(MODEL_MATRIX[3].x * 3.) + floor(MODEL_MATRIX[3].z * 3.) * 7.; vec4 v = MODELVIEW_MATRIX * vec4(VERTEX, 1.); v.xyz *= 1. - .3 / length(v.xyz); POSITION = PROJECTION_MATRIX * v; }
void fragment() {
	vec2 u = UV * 2. - 1.; float r = length(u); if (r > 1.) discard; float an = atan(u.y, u.x); vec2 p = u * 3.2 + seed, i = floor(p), f = fract(p); float a = 9., b = 9.;
	for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)); float d = length(g + h2(i + g) - f); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
	float ray = .62 + .38 * sin(an * 7. + seed) * sin(an * 3. - seed), k = smoothstep(ray, ray * .25, r), crack = smoothstep(.09, .0, b - a) * k; float heat = exp(-t * 5.), fade = smoothstep(1., .7, t);
	ALBEDO = col.rgb * crack * heat * 2.4 + col.rgb * smoothstep(.5, 0., r) * heat * heat * .4; ALPHA = (k * .42 + crack * .4) * fade;
}
