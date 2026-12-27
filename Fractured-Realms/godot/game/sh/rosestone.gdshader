shader_type spatial;
// carved stone of the theatre: warm, a little dusty, light where a window falls on it
uniform sampler2D marble : repeat_enable, filter_linear_mipmap_anisotropic;
uniform vec3 tint = vec3(.40, .31, .29);
uniform float size = .16;
uniform float plank = 0.; // 1: wood
uniform vec2 cold = vec2(0.); // where the glass stands, and on which side it is cold
varying vec3 w; varying vec3 n; varying vec3 o;
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz; n = normalize((MODEL_MATRIX * vec4(NORMAL, 0.)).xyz); o = VERTEX; }
void fragment() {
	vec3 a = abs(n); vec2 q = a.y > .6 ? w.xz : (a.x > a.z ? w.zy : w.xy); vec3 g = texture(marble, q * size).rgb, h = texture(marble, q * size * 3.7 + .4).rgb;
	vec3 c = tint * (.62 + .50 * g.g + .28 * h.g); c = mix(c, c * .45, h.r * .35); c *= mix(.62, 1.06, smoothstep(-.2, 3.4, w.y)); // darker towards the floor
	if (plank > .5) { float r = texture(marble, vec2(o.x * .06, o.y * 1.4 + o.z * 1.4)).g; c = tint * (.45 + .9 * r); }
	else c += vec3(.5, .33, .22) * tint * smoothstep(.55, 1., n.y) * .35; // dust on whatever lies flat
	float ice = smoothstep(-.15, .15, (w.x - cold.x) * sign(cold.y)) * abs(cold.y); c = mix(c, vec3(dot(c, vec3(.36))) * vec3(.80, 1.02, 1.36), ice * .88);
	ALBEDO = c; ROUGHNESS = plank > .5 ? .45 : .85; SPECULAR = .25;
	float f = pow(1. - min(abs(dot(NORMAL, VIEW)), 1.), 4.); EMISSION = c * f * .25 + vec3(.012, .020, .034) * ice;
}
