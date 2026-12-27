shader_type spatial;
// blue marble with brass laid into it. The rim is the clock: it fills with light until the next stroke
uniform sampler2D tex : source_color, filter_linear_mipmap_anisotropic; // a: where the brass is
uniform sampler2D nrm : hint_normal, filter_linear_mipmap_anisotropic;
uniform sampler2D wav : filter_linear_mipmap, repeat_enable;
uniform vec4 mid = vec4(0., 0., 16., 0.);
uniform float lit = 0.;
uniform float hour = 0.; // 0 just struck, 1 about to strike
uniform float beat = 0.; // while time runs
uniform vec4 pits[24];
uniform vec4 wave = vec4(0., 0., 0., 99.);
uniform vec3 wave_col = vec3(1., .6, .3);
uniform sampler2D glass : source_color, filter_linear_mipmap, repeat_disable;
uniform vec4 pane = vec4(2.5, 8.6, 1.3, 0.); // the windows: half as wide, how high to the arch, how high they begin, which colour first
varying vec3 wp;
vec3 win(int i, float x, float y, float lod) { // what light comes through window i, at x across and y up
	float w = pane.x, top = pane.y + w * 1.732; y -= pane.z; float ar = y < pane.y ? w : sqrt(max(0., 4. * w * w - (y - pane.y) * (y - pane.y))) - w, soft = .05 + lod * .09;
	int c = (i + int(pane.w)) % 3; float in_ = smoothstep(soft, -soft, abs(x) - ar) * smoothstep(-soft, soft, y) * smoothstep(top + soft, top - soft, y);
	return textureLod(glass, vec2((float(c) + clamp(x / w * .5 + .5, .02, .98)) / 3., clamp(1. - y / top, 0., 1.)), lod).rgb * in_;
}
void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz; }
void fragment() {
	for (int i = 0; i < 24 && pits[i].z > 0.; i++) if (distance(wp.xz, pits[i].xy) < pits[i].z) discard;
	vec2 q = wp.xz - mid.xy; float R = length(q) / mid.z, an = atan(q.x, -q.y) / TAU + (q.x < 0. ? 1. : 0.);
	vec2 u = q / (2. * mid.z * 1.004) + .5; vec4 t = texture(tex, u); float b = smoothstep(.35, .75, t.a);
	float n1 = texture(wav, wp.xz * .09).x, n2 = texture(wav, wp.xz * .43).x, n3 = texture(wav, wp.xz * 1.7).x;
	vec3 m = pow(t.rgb, vec3(1.15)) * vec3(.62, .78, 1.25) * (.55 + n1 * .5 + n2 * .35); float vein = smoothstep(.035, .0, abs(n1 + n2 * .45 + n3 * .12 - .80)); m += vec3(.16, .2, .3) * vein * .5;
	vec3 g = t.rgb * vec3(1.5, 1.22, .82) * (.8 + n3 * .45);
	ALBEDO = mix(m, g, b); METALLIC = b * .55; ROUGHNESS = mix(.13 + n2 * .12, .36 + n3 * .14, b); SPECULAR = .62;
	vec3 nn = texture(nrm, u).xyz * 2. - 1.; NORMAL_MAP = vec3(nn.x, -nn.y, nn.z) * .5 + .5; NORMAL_MAP_DEPTH = .8 * b + .2;
	// the windows lie on the floor in light, and stand in it as in a mirror
	vec3 day = vec3(0.), V = normalize(wp - CAMERA_POSITION_WORLD); vec2 rd = V.xz / max(.08, -V.y);
	for (int i = 0; i < 7; i++) { float a = -PI / 2. + TAU * float(i) / 7.; vec2 d = vec2(cos(a), sin(a)); float far = pane.w > -1. ? mid.w - dot(q, d) : 0., x = dot(q, vec2(-d.y, d.x)); day += win(i, x * .92, far * .62, 4.4); }
	float A = dot(rd, rd), B = dot(q, rd), C = dot(q, q) - mid.w * mid.w, th = (-B + sqrt(max(0., B * B - A * C))) / max(A, 1e-4); vec2 hit = q + rd * th; float ha = atan(hit.y, hit.x) + PI / 2., wi = floor(ha / TAU * 7. + .5); vec2 rip2 = (vec2(n2, n3) - .5) * .5;
	vec3 mir = win(int(mod(wi, 7.)), (ha - wi * TAU / 7.) * mid.w + rip2.x, th + rip2.y, 2.8) * (.25 + .75 * pow(1. + V.y, 1.5));
	float r0 = distance(wp.xz, wave.xy) - wave.w * 11., ring = .7 * exp(-r0 * r0 * (r0 > 0. ? 160. : 14.)) * max(0., 1. - wave.w * .9) * wave.z;
	float rim = smoothstep(.012, .004, abs(R - .975)), on = step(an, hour), tip = exp(-abs(an - hour) * 90.) * rim; float tick = step(.86, abs(fract(an * 12. + .5) - .5) * 2.) * step(.93, R) * step(R, .965);
	vec3 gold = vec3(1., .68, .26); EMISSION = gold * (rim * (on * (.35 + hour * hour * 1.0) + .04) + tip * 3. + tick * (on * .7 + .08)) + gold * b * (.05 + lit * .16 + beat * .22 * smoothstep(1., .2, R)) + ring * wave_col * .5 * (1. + b) + day * smoothstep(.35, .75, R) * mix(vec3(.10), t.rgb * .5, b) + mir * mix(.8, .3, b);
}
