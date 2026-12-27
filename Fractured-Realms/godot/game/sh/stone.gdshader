shader_type spatial;
render_mode cull_disabled;
// old stone from three sides: moss where it lies flat, damp low down; it steps aside when it stands between camera and hero
uniform sampler2D tex : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D nrm : hint_normal, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D wav : filter_linear_mipmap, repeat_enable;
uniform float size = .26;
uniform float smoothy = 0.; // 1 for carved stone without joints
uniform vec3 tint : source_color = vec3(1.);
global uniform vec3 hero;
varying vec3 wp; varying vec3 wn;
void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz; wn = normalize(MODEL_NORMAL_MATRIX * NORMAL); }
void fragment() {
	vec3 to = hero + vec3(0., 1., 0.) - CAMERA_POSITION_WORLD, q = wp - CAMERA_POSITION_WORLD;
	float k = dot(q, to) / dot(to, to), off = distance(q, to * k);
	if (k < .92 && off < 3.4) { float a = smoothstep(1.6, 3.4, off), n = fract(52.98 * fract(dot(floor(FRAGCOORD.xy), vec2(.0671, .00583)))); if (n > a) discard; }
	vec3 gn = FRONT_FACING ? wn : -wn, b = pow(abs(gn), vec3(6.)); b /= b.x + b.y + b.z;
#if CURRENT_RENDERER == RENDERER_MOBILE
	// the phone: one side of the stone instead of three, three pictures instead of eight
	vec3 dx = dFdx(wp), dy = dFdy(wp); vec2 u, ux, uy; int side = b.y > max(b.x, b.z) ? 1 : (b.x > b.z ? 0 : 2);
	if (side == 1) { u = wp.xz; ux = dx.xz; uy = dy.xz; } else if (side == 0) { u = vec2(wp.z, -wp.y); ux = vec2(dx.z, -dx.y); uy = vec2(dy.z, -dy.y); } else { u = vec2(wp.x, -wp.y); ux = vec2(dx.x, -dx.y); uy = vec2(dy.x, -dy.y); }
	vec3 c = textureGrad(tex, u * size, ux * size, uy * size).rgb, m = textureGrad(nrm, u * size, ux * size, uy * size).rgb * 2. - 1.;
	vec2 w = texture(wav, wp.xz * .11 + wp.y * .13).xy; float n1 = w.x, n2 = w.y;
	c = mix(c, vec3(.30, .31, .30) * (.7 + n1 * .5 + n2 * .35), smoothy);
	float moss = smoothstep(.35, .8, gn.y + (n1 + n2 - 1.) * .9) + smoothstep(.62, .8, n1 + (n2 - .5) * .5) * .5;
	c = mix(c, vec3(.075, .10, .042) * (.6 + n2 * 1.1), clamp(moss, 0., 1.) * .6);
	ALBEDO = c * tint * COLOR.rgb;
	vec3 n = normalize((side == 1 ? vec3(m.x, 0., -m.y) : (side == 0 ? vec3(0., m.y, m.x) : vec3(m.x, m.y, 0.))) * mix(1., .35, smoothy) + gn);
	NORMAL = normalize((VIEW_MATRIX * vec4(n, 0.)).xyz);
#else
	vec2 x = wp.zy * vec2(1., -1.) * size, y = wp.xz * size, z = wp.xy * vec2(1., -1.) * size;
	vec3 c = texture(tex, x).rgb * b.x + texture(tex, y).rgb * b.y + texture(tex, z).rgb * b.z;
	float n1 = texture(wav, wp.xz * .11 + wp.y * .13).x, n2 = texture(wav, wp.zy * .37 + wp.x * .3).x;
	c = mix(c, vec3(.30, .31, .30) * (.7 + n1 * .5 + n2 * .35), smoothy);
	float moss = smoothstep(.35, .8, gn.y + (n1 + n2 - 1.) * .9) + smoothstep(.62, .8, n1 + (n2 - .5) * .5) * .5;
	c = mix(c, vec3(.075, .10, .042) * (.6 + n2 * 1.1), clamp(moss, 0., 1.) * .6);
	ALBEDO = c * tint * COLOR.rgb;
	vec3 nx = texture(nrm, x).rgb * 2. - 1., ny = texture(nrm, y).rgb * 2. - 1., nz = texture(nrm, z).rgb * 2. - 1.;
	vec3 n = normalize((vec3(0., nx.y, nx.x) * b.x + vec3(ny.x, 0., -ny.y) * b.y + vec3(nz.x, nz.y, 0.) * b.z) * mix(1., .35, smoothy) + gn);
	NORMAL = normalize((VIEW_MATRIX * vec4(n, 0.)).xyz);
#endif
	ROUGHNESS = .8 - .3 * smoothstep(.55, .75, n1); SPECULAR = .35;
}
