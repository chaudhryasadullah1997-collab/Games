shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled, fog_disabled;
// a tall window, coloured in by hand. hue 3: white, 4: red round white, 5: yellow, 6: blue
uniform sampler2D tex : repeat_disable, filter_linear_mipmap_anisotropic;
instance uniform float hue = 0.; instance uniform float on = 1.;
vec3 dye(float h) { return h < .5 ? vec3(.78, .02, .02) : (h < 1.5 ? vec3(.02, .19, .72) : vec3(.93, .60, .02)); }
void fragment() {
	vec3 t = texture(tex, UV).rgb; vec3 pale = vec3(.86, .87, .90); vec3 b = hue > 2.5 && hue < 3.5 ? pale : dye(mod(hue, 4.)); float in_ = smoothstep(.12, .5, UV.x) * smoothstep(.12, .5, 1. - UV.x);
	vec3 c = b * (.55 + .95 * t.g) + pale * pow(t.g, 5.) * .35; c = mix(c, c * 1.35 + .05, t.b * .6); if (hue > 3.5) c = mix(c, pale * (.8 + .3 * t.g), step(.02, t.b) + step(.2, in_) * step(UV.y, .74) * .85 * (1. - step(.02, t.b))); c = mix(pale * (.8 + .2 * t.g), c, on);
	ALBEDO = mix(c * 1.12, vec3(.012), smoothstep(.35, .65, t.r));
}
