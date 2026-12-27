// light as a painter lays it: a lit side, a shaded side, a brush-soft edge between them, and a rim where light comes from behind
#ifndef PAINT
#define PAINT 0.
#endif
void light() {
	vec3 lamp = mix(LIGHT_COLOR, vec3(dot(LIGHT_COLOR, vec3(.3, .59, .11))), PAINT);
	float n = dot(NORMAL, LIGHT);
	float s = smoothstep(-.12, .5, n) * .72 + smoothstep(.45, .8, n) * .28;
	DIFFUSE_LIGHT += s * ATTENUATION * lamp / PI;
	float h = pow(max(dot(NORMAL, normalize(LIGHT + VIEW)), 0.), SHINE);
	SPECULAR_LIGHT += h * GLOSS * ATTENUATION * LIGHT_COLOR / PI;
	float r = pow(1. - clamp(dot(NORMAL, VIEW), 0., 1.), 3.2);
	SPECULAR_LIGHT += smoothstep(.1, .6, r) * max(dot(-VIEW, LIGHT) * .6 + .5, 0.) * max(n + .25, 0.) * RIM_ * ATTENUATION * LIGHT_COLOR / PI;
}
