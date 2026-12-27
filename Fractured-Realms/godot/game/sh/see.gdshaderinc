// what stands between camera and hero steps aside
global uniform vec3 hero;
bool away(vec3 wp, vec3 cam, vec2 dot_) {
	vec3 to = hero + vec3(0., 1., 0.) - cam, q = wp - cam; float k = dot(q, to) / dot(to, to), off = distance(q, to * k);
	return k < .92 && wp.y > hero.y + .25 && off < 3.4 && fract(52.98 * fract(dot(floor(dot_), vec2(.0671, .00583)))) > smoothstep(1.6, 3.4, off);
}
