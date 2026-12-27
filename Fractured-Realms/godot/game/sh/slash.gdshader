shader_type spatial;
render_mode unshaded, blend_add, cull_disabled, shadows_disabled, depth_draw_never, fog_disabled;
// the trail of a blow. UV.x runs along the swing, UV.y from the inside out
instance uniform float t = 0.;
instance uniform vec4 col : source_color = vec4(1., .55, .2, 1.);
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); vec4 h = fract(sin(vec4(dot(i, vec2(12.9, 78.2)), dot(i + vec2(1., 0.), vec2(12.9, 78.2)), dot(i + vec2(0., 1.), vec2(12.9, 78.2)), dot(i + 1., vec2(12.9, 78.2)))) * 43758.5); return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y); }
void fragment() {
	float head = t * 1.9 + .06, x = UV.x, back = head - x - abs(UV.y - .93) * .3, on = smoothstep(0., .07, back) * exp(-back * 2.6); // the front runs to a point at the edge of the blade
	float y = UV.y, thin = smoothstep(0., .25, x) * smoothstep(1.02, .9, x);
	float in_ = 1. - .92 * pow(max(sin(clamp(x, 0., 1.) * 3.14159), 0.), .7); // a crescent: thin at both ends
	float body = smoothstep(in_, in_ + .45, y) * pow(clamp(y, 0., 1.), 2.) * smoothstep(1., .96, y) + smoothstep(.05, 0., abs(y - .93)) * 1.7;
	float streak = .55 + .75 * n2(vec2(x * 5. - t * 6., y * 22.));
	float a = body * streak * on * thin * (1. - smoothstep(.55, 1., t));
	ALBEDO = mix(col.rgb, vec3(1.), smoothstep(.75, 1., y) * .45 * on) * a * 2.2;
}
