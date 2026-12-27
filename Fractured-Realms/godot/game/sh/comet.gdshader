shader_type spatial;
render_mode blend_add, unshaded, cull_disabled, depth_draw_never, fog_disabled, shadows_disabled;
// the tail of a shot, turned towards the eye along its own way. still: it hangs there and only breathes
instance uniform vec4 col : source_color, instance_index(0) = vec4(1.);
instance uniform float run : instance_index(1) = 1.;
float h1(vec2 p) { return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); }
float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1., 0.)), f.x), mix(h1(i + vec2(0., 1.)), h1(i + 1.), f.x), f.y); }
void vertex() {
	vec3 o = (MODEL_MATRIX * vec4(0., 0., 0., 1.)).xyz, z = normalize(MODEL_MATRIX[2].xyz), x = normalize(cross(z, CAMERA_POSITION_WORLD - o)); // z: where it goes
	float L = length(MODEL_MATRIX[2].xyz) * mix(.85, 1.25, run); vec3 w = o + z * L * (.16 - UV.y) + x * (UV.x - .5) * length(MODEL_MATRIX[0].xyz); VERTEX = (inverse(MODEL_MATRIX) * vec4(w, 1.)).xyz;
}
void fragment() {
	vec2 u = vec2((UV.x - .5) * 2., UV.y); float t = TIME * mix(.35, 5., run); // y 0: the head
	float n = ns(vec2(u.x * 3., u.y * 5. - t * 1.4)) * .6 + ns(vec2(u.x * 7., u.y * 11. - t * 2.3)) * .4;
	float head = exp(-dot(vec2(u.x, (u.y - .16) * 3.4), vec2(u.x, (u.y - .16) * 3.4)) * 9.);
	float w = mix(.30, .06, smoothstep(.14, 1., u.y)) * smoothstep(.0, .16, u.y), tail = smoothstep(w * (1.25 + n), w * .15, abs(u.x + (n - .5) * u.y * .35)) * smoothstep(1., .12, u.y + (n - .5) * .45) * step(.1, u.y);
	float lick = smoothstep(.62, .9, n) * smoothstep(.55, .1, abs(u.x)) * smoothstep(.95, .3, u.y) * smoothstep(.05, .3, u.y);
	vec3 hot = mix(col.rgb, vec3(1.), .75); ALBEDO = hot * head * 3.2 + mix(col.rgb, hot, smoothstep(.6, .1, u.y) * .55) * tail * 1.7 + col.rgb * lick * 1.2 + col.rgb * exp(-dot(u - vec2(0., .2), u - vec2(0., .2)) * 5.) * .28; ALPHA = col.a;
}
