// light as a painter lays it: a lit side, a shaded side, a brush-soft edge between them, and a rim where light comes from behind
#ifndef PAINT
#define PAINT 0.
#endif
#ifndef KNEE
#define KNEE 1.6
#define SOFT .45
#endif
void light() {
	float e = max(LIGHT_COLOR.r, max(LIGHT_COLOR.g, LIGHT_COLOR.b)) * ATTENUATION / PI; vec3 light_c = LIGHT_COLOR / (1. + max(e - KNEE, 0.) * SOFT); // a lamp close by brightens, it does not bleach
	vec3 lamp = mix(light_c, vec3(dot(light_c, vec3(.3, .59, .11))), PAINT);
	float n = dot(NORMAL, LIGHT);
	float s = smoothstep(-.12, .5, n) * .72 + smoothstep(.45, .8, n) * .28;
	DIFFUSE_LIGHT += s * ATTENUATION * lamp / PI;
	float h = pow(max(dot(NORMAL, normalize(LIGHT + VIEW)), 0.), SHINE);
	SPECULAR_LIGHT += h * GLOSS * ATTENUATION * light_c / PI;
	float r = pow(1. - clamp(dot(NORMAL, VIEW), 0., 1.), 3.2);
	float edge = smoothstep(.04, .24, abs(dot(NORMAL, VIEW)));
	SPECULAR_LIGHT += edge * smoothstep(.1, .6, r) * max(dot(-VIEW, LIGHT) * .6 + .5, 0.) * max(n + .25, 0.) * RIM_ * ATTENUATION * light_c / PI;
}
