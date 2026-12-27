shader_type canvas_item;
// how a pane remembers: in squares on paper, or without colour
uniform sampler2D scr : hint_screen_texture, repeat_disable, filter_linear;
uniform float px = 0.;    // size of a square on the screen, 0 is off
uniform float paper = 0.; // how much of it is ink on paper
uniform float grey = 0.;  // how much colour is forgotten
uniform float warmth = .3; // how far colour spreads round the hero
uniform vec2 who = vec2(.5);
uniform vec4 quake[4]; // where on the screen, how wide, how strong
const mat4 B = mat4(vec4(0., 8., 2., 10.), vec4(12., 4., 14., 6.), vec4(3., 11., 1., 9.), vec4(15., 7., 13., 5.));
void fragment() {
	vec2 sz = 1. / SCREEN_PIXEL_SIZE; vec2 uv = SCREEN_UV; vec3 c; vec2 split = vec2(0.);
	for (int i = 0; i < 4; i++) if (quake[i].w > .001) {
		vec2 q = (uv - quake[i].xy) * vec2(sz.x / sz.y, 1.); float l = length(q) + .0001, b = (l - quake[i].z) / .07, k = exp(-b * b) * quake[i].w; vec2 d = q / l * vec2(sz.y / sz.x, 1.); uv -= d * k * .035 * sign(b + .001) * min(1., abs(b) * 1.5); split += d * k * .006;
	}
	if (px > 1.01) {
		vec2 cell = floor(uv * sz / px); vec2 a = (cell + .5) * px / sz, o = px * .25 / sz;
		c = (texture(scr, a + vec2(o.x, o.y)).rgb + texture(scr, a + vec2(-o.x, o.y)).rgb + texture(scr, a + vec2(o.x, -o.y)).rgb + texture(scr, a - vec2(o.x, o.y)).rgb) * .25;
		float d = (B[int(cell.x) % 4][int(cell.y) % 4] / 16. - .47) * .075;
		vec3 s = pow(c, vec3(1. / 1.6)) + d; s = floor(s * 9. + .5) / 9.; c = mix(c, pow(max(s, 0.), vec3(1.6)), min(1., px / 2.));
	} else { c = texture(scr, uv).rgb; if (dot(split, split) > 1e-8) { c.r = texture(scr, uv + split).r; c.b = texture(scr, uv - split).b; } }
	float l = dot(c, vec3(.3, .55, .15));
	if (paper > 0.) c = mix(c, mix(vec3(l), c, .62) * vec3(1.08, 1., .84), paper);
	if (grey > 0.) {
		float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)); float sat = (mx - mn) / (mx + .001);
		float warm = smoothstep(.45, .75, sat) * smoothstep(.0, .12, c.r - c.b) * smoothstep(.25, .5, c.r);
		vec2 q = (uv - who) * vec2(sz.x / sz.y, 1.); float near = 1. - smoothstep(warmth * .55, warmth, length(q));
		float g = smoothstep(.0, .85, pow(l, .85) * 1.25); g = mix(l, g * g * (3. - 2. * g), .7);
		c = mix(c, mix(vec3(g), c, clamp(max(warm, near * .9), 0., 1.)), grey);
	}
	COLOR = vec4(c, 1.);
}
