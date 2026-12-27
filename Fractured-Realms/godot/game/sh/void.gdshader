shader_type sky;
// outside of everything: stars, burning dust, a world with a ring
uniform sampler2D wav : filter_linear_mipmap, repeat_enable;
float h1(vec3 p) { return fract(sin(dot(p, vec3(12.9, 78.2, 37.7))) * 43758.5); }
void sky() {
	vec3 d = EYEDIR; vec2 u = d.xz / (1.2 + abs(d.y)) , v = d.xy / (1.2 + abs(d.z)); float a = texture(wav, u * .5).x, b = texture(wav, v * 1.1 + .2).x, c = texture(wav, u * 2.7).x;
	vec3 col = vec3(.004, .005, .014) + vec3(.30, .06, .42) * pow(smoothstep(.38, .82, a * .7 + c * .3), 2.) + vec3(.03, .26, .36) * pow(smoothstep(.42, .85, b * .7 + c * .3), 2.) + vec3(.7, .25, .1) * pow(smoothstep(.55, .9, a * .5 + b * .5), 3.);
	vec3 g = d * 90., i = floor(g); float h = h1(i); col += step(.985, h) * smoothstep(.45, .0, length(fract(g) - .5)) * 2.5 * mix(vec3(.6, .8, 1.), vec3(1., .7, .5), fract(h * 991.));
	vec3 P = normalize(vec3(-.45, .30, -.84)); float k = dot(d, P), rr = .23; vec3 e = d - P * k; float r = length(e) / rr; vec3 X = normalize(cross(P, vec3(.35, 1., 0.))), Y = cross(X, P); vec2 q = vec2(dot(e, X), dot(e, Y)) / rr;
	if (k > 0.) {
		if (r < 1.) { vec3 n = vec3(q, sqrt(1. - r * r)); float li = max(0., dot(n, normalize(vec3(.7, .45, .35)))); float bands = texture(wav, vec2(q.x * .05, q.y * .55 + c * .04)).x; col = mix(vec3(.75, .42, .22), vec3(.25, .30, .55), bands) * (li * 1.4 + .015) + vec3(.3, .5, 1.) * pow(r, 7.) * li * .7; } else col += vec3(.2, .35, .8) * exp(-(r - 1.) * 9.) * .5;
		vec2 z = vec2(q.x, q.y * 3.6); float rz = length(z); if (rz > 1.35 && rz < 2.25 && !(r < 1. && q.y > 0.)) col = mix(col, vec3(.85, .68, .5) * (.4 + .9 * texture(wav, vec2(rz * .9, .1)).x), .75 * smoothstep(1.35, 1.42, rz) * smoothstep(2.25, 2.1, rz) * step(.12, abs(rz - 1.86)));
	}
	COLOR = col;
}
