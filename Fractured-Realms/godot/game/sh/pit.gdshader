shader_type spatial;
render_mode cull_disabled;
// a shaft in the floor: rough courses of stone going down into whatever glows below
uniform vec3 glow = vec3(.1, .6, .6);
uniform vec3 rock = vec3(.10, .12, .12);
uniform sampler2D wav : filter_linear_mipmap, repeat_enable;
varying vec3 lp;
void vertex() { lp = VERTEX; }
void fragment() {
	float d = clamp((3. - lp.y) / 6., 0., 1.), a = atan(lp.z, lp.x), row = (3. - lp.y) * 1.6, id = floor(row);
	float n = texture(wav, vec2(a * .4 + id * .37, lp.y * .15)).x, seam = min(smoothstep(0., .1, fract(row)), smoothstep(0., .05, abs(fract(a * 2.2 + id * .5) - .5)));
	float flow = texture(wav, vec2(a * .3 + TIME * .03, lp.y * .12 + TIME * .05)).x;
	ALBEDO = rock * (.5 + n) * (.35 + .65 * seam) * (1. - d); ROUGHNESS = .8;
	EMISSION = glow * (pow(d, 2.2) * (.5 + flow) + (1. - seam) * d * .3);
	if (lp.y < -2.95) { EMISSION = glow * (.7 + 1.2 * smoothstep(.35, .75, texture(wav, lp.xz * .16 + vec2(TIME * .02, TIME * .013)).x)); }
	if (!FRONT_FACING) NORMAL = -NORMAL;
}
