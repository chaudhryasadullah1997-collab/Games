shader_type canvas_item;
// how a pane remembers: in squares on paper, or without colour
uniform sampler2D scr : hint_screen_texture, repeat_disable, filter_linear;
uniform float px = 0.;    // size of a square on the screen, 0 is off
uniform float paper = 0.; // how much of it is ink on paper
uniform float grey = 0.;  // how much colour is forgotten
uniform float warmth = .3; // how far colour spreads round the hero
uniform vec2 who = vec2(.5);
uniform float drawn = 0.; // 1 black figures on white, 2 the same on black
uniform vec2 drawn_at = vec2(.5);
uniform float seed = 0.;
uniform vec3 pen_pale : source_color = vec3(.98, .975, .965);
uniform vec3 pen_dark : source_color = vec3(.15);
uniform vec3 pen_hot : source_color = vec3(.94, .29, .25);
float h1(float n) { return fract(sin(n * 91.7 + seed) * 4375.5); }
uniform vec4 quake[4]; // where on the screen, how wide, how strong
const mat4 B = mat4(vec4(0., 8., 2., 10.), vec4(12., 4., 14., 6.), vec4(3., 11., 1., 9.), vec4(15., 7., 13., 5.));
void fragment() {
	vec2 sz = 1. / SCREEN_PIXEL_SIZE; vec2 uv = SCREEN_UV; vec3 c; vec2 split = vec2(0.);
	if (drawn > .5) uv = drawn_at + (uv - drawn_at) * (drawn < 1.5 ? .9 : .95); // a step closer, for as long as it lasts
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
	if (drawn > .5) {
		vec2 q = (uv - drawn_at) * vec2(sz.x / sz.y, 1.); float r = length(q), a = (atan(q.y, q.x) / 6.28318 + .5), ink = smoothstep(.5, .62, pow(l, .7)); // the pale monsters become the ink
		float n = 34., s = floor(a * n), f = abs(fract(a * n) - .5) * 2., from = .2 + .3 * h1(s), spike = step(from, r) * step(f, clamp((r - from) * (.7 + 1.5 * h1(s + 7.)), 0., .62)) * step(.35, h1(s + 3.));
		float red = step(.72, h1(s + 11.)), near = 1. - smoothstep(.2, .34, r); ink = max(ink * max(near, .55 * step(.5, ink)), 0.);
		vec3 paper_ = pen_pale, black = pen_dark, blood = pen_hot;
		c = drawn < 1.5 ? mix(paper_, black, ink) : mix(black, paper_, ink); c = mix(c, red > .5 ? blood : (drawn < 1.5 ? black : paper_), spike);
	}
	COLOR = vec4(c, 1.);
}
