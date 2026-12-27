shader_type spatial;
// one book: boards and spine in the colour of the instance, gold bands across the spine, the edges of its pages between them
uniform sampler2D wav : filter_linear_mipmap, repeat_enable;
varying vec3 p; varying vec3 n; varying vec3 k;
void vertex() { p = VERTEX; n = NORMAL; k = vec3(length(MODEL_MATRIX[0].xyz), length(MODEL_MATRIX[1].xyz), length(MODEL_MATRIX[2].xyz)); }
void fragment() {
	vec3 q = p * k; float w = texture(wav, q.yz * .7 + q.x + COLOR.rg * 3.).x; vec3 c;
	if (abs(p.x) < .42 && p.z > -.44) { float l = texture(wav, vec2(p.x * k.x * 2.2, .3 + COLOR.r)).x; c = vec3(.50, .39, .25) * (.62 + .5 * l) * (.6 + w * .7); ROUGHNESS = .95; } // paper, seen from its edge
	else {
		c = COLOR.rgb * (.55 + w * .9); float g = 0.;
		if (p.z < -.49) { float y = abs(p.y); g = smoothstep(.016, .010, abs(y - .38)) + smoothstep(.016, .010, abs(y - .22)) + smoothstep(.012, .006, abs(y - .43)); g += step(y, .15) * step(abs(p.x), .26) * smoothstep(.35, .6, sin(p.y * 90. + COLOR.r * 40.) * .5 + .5) * .7; } // the title
		else if (abs(n.x) > .5) { vec2 e = vec2(.5) - abs(p.yz); float d = min(e.x, e.y); g = smoothstep(.008, .003, abs(d - .07)) + smoothstep(.02, .01, abs(length(p.yz) - .16)) * .8; }
		g = min(g, 1.); c = mix(c, vec3(.62, .36, .09), g * .85); METALLIC = g * .4; ROUGHNESS = mix(.62, .38, g);
	}
	ALBEDO = c; SPECULAR = .35; EMISSION = c * .06;
}
