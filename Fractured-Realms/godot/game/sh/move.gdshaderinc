// how a monster without a skeleton moves: legs by kind, step phase, bend and twist of the body
uniform float kind = 0.;
uniform float low = -.5;
uniform float tall = 1.;
instance uniform vec4 gait : instance_index(2) = vec4(0.); // phase, how strong, bend, twist
instance uniform vec4 reach : instance_index(3) = vec4(0.); // arms up, time, -, the blow: -1 drawn back, 1 thrown forward
instance uniform vec4 cut : instance_index(4) = vec4(0.);  // a plane it was cut along, and which side is left
varying vec3 local;
vec3 mv(vec3 p) {
	if (kind < 0.) return p; // this one has a real skeleton
	float h = (p.y - low) / tall, s = smoothstep(-.06, .06, p.x) * 2. - 1., g = gait.y, tm = reach.y;
	float hit_ = reach.w, back = min(hit_, 0.), out_ = max(hit_, 0.);
	if (kind < .5) { float l = 1. - smoothstep(0., .5, h), lo = 1. - smoothstep(0., .28, h), up = max(0., cos(gait.x) * s); p.z += (sin(gait.x) * s * l * .21 - up * lo * .05) * g; p.y += up * lo * .13 * g; // the knee
		float a = smoothstep(.13, .27, abs(p.x)) * smoothstep(.15, .4, h) * (1. - smoothstep(.78, .95, h)); p.z -= sin(gait.x) * s * a * .14 * g; p.y += a * (reach.x * .22 - out_ * .26); p.z += a * (reach.x * .1 + back * .22 + out_ * .34);
		p.y += (abs(sin(gait.x)) - .5) * .045 * g * smoothstep(.2, .5, h); }
	else if (kind < 1.5) { float l = 1. - smoothstep(0., .55, h), f = gait.x + s * 1.2 + (p.z > 0. ? 0. : 3.1); p.z += sin(f) * l * .13 * g; p.y += max(0., cos(f)) * l * .1 * g; float fr = smoothstep(0., .4, p.z); p.y += fr * (reach.x * .14 - out_ * .1); p.z += fr * (back * .1 + out_ * .2); p.y -= smoothstep(.2, .6, h) * -back * .08; p.y += sin(gait.x * .5 + p.z * 2.5) * .05 * g * smoothstep(.2, .5, h); }
	else if (kind > 5.5) { float l = 1. - smoothstep(.1, .45, h); p.z += sin(tm * .23 + p.x * 8.) * l * .04 * step(kind, 6.5); } // 6: stone in a robe, 7: solid iron. nothing on it flaps
	else if (kind > 3.5) { float l = 1. - smoothstep(.2, .7, h); p.x += sin(tm * .28 + p.y * 9.) * l * .1; p.z += cos(tm * .23 + p.y * 8.) * l * .1; p.xz *= 1. + .1 * sin(tm * .4) * smoothstep(.55, .8, h); }
	else { float w = smoothstep(.05, .2, abs(p.x)) * smoothstep(.36, .55, h), a = (sin(tm) * .75 - .1) * w; p.y += abs(p.x) * sin(a); p.x *= 1. - .5 * (1. - cos(a)); float l = 1. - smoothstep(.1, .45, h); p.z += sin(tm * .23 + p.x * 8.) * l * .04; }
	float b = (gait.z + back * .12 + out_ * .34) * h * h, Y = p.y - low, Z = p.z; p.y = low + Y * cos(b) - Z * sin(b); p.z = Z * cos(b) + Y * sin(b);
	float t = gait.w * h + (kind < .5 ? sin(gait.x) * .17 * g * smoothstep(.35, .7, h) : 0.); p.xz = vec2(p.x * cos(t) + p.z * sin(t), p.z * cos(t) - p.x * sin(t));
	return p;
}
