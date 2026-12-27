shader_type spatial;
// white stone, drawn with a pen: thin cracks, and hatching that shows where no light falls
uniform sampler2D grain : repeat_enable, filter_linear_mipmap_anisotropic;
uniform vec3 tint = vec3(.80, .79, .76);
uniform float size = .11;
uniform float ink = 1.;
uniform bool touch = false;
instance uniform vec4 beam = vec4(0.); // light of a window on the steps: colour and how much
instance uniform float lane = 0.;
varying vec3 w; varying vec3 n; varying vec3 o;
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz; n = normalize((MODEL_MATRIX * vec4(NORMAL, 0.)).xyz); o = VERTEX; }
varying float hatch;
void fragment() {
	vec3 a = abs(n); vec2 q = a.y > .6 ? w.xz : (a.x > a.z ? w.zy : w.xy);
	vec3 g = texture(grain, q * size).rgb; hatch = texture(grain, q * .42).b;
	vec3 c = tint * (.90 + .16 * g.g); c = mix(c, vec3(.05), g.r * .75 * ink); hatch *= .46 * ink;
	if (beam.a > 0.) { // slanting panes of colour
		float x = o.x + o.z * .55 - lane, y = o.z + o.y * .8; float f = abs(fract(y * .42) - .5) * 2., s = abs(fract(x * .9) - .5) * 2.;
		float m = smoothstep(2.7, 2.2, abs(x)) * smoothstep(.05, .2, f) * smoothstep(.04, .14, s) * step(.3, n.y + .15 * step(.5, a.z)); m *= .75 + .5 * g.g; vec3 b = pow(beam.rgb, vec3(2.2)); c = mix(c, c * b * 1.25 + b * .14, m * beam.a); EMISSION = b * m * beam.a * .10;
	}
	ALBEDO = c * (1. - hatch); ROUGHNESS = .95; SPECULAR = .1;
}
void light() { DIFFUSE_LIGHT += clamp(dot(NORMAL, LIGHT), 0., 1.) * ATTENUATION * LIGHT_COLOR / PI / (1. - hatch); }
