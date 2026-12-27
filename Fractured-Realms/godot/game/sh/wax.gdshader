shader_type spatial;
#include "see.gdshaderinc"
// the three candles of candle_triple: pale wax that lets the light of its own flame through
const vec3 WICK[3] = { vec3(0., .55, 0.), vec3(.18, .49, .12), vec3(.21, .71, -.04) };
varying vec3 at; varying vec3 wp;
void vertex() { at = VERTEX; wp = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz; }
void fragment() {
	if (away(wp, CAMERA_POSITION_WORLD, FRAGCOORD.xy)) discard;
	float d = 9.; for (int i = 0; i < 3; i++) d = min(d, length((at - WICK[i]) * vec3(.8, 1., .8)));
	float wax = smoothstep(.2, .35, COLOR.r), low = smoothstep(.75, .0, at.y);
	ALBEDO = mix(vec3(.012), vec3(.62, .56, .46) * mix(1., .62, low), wax);
	EMISSION = wax * (vec3(1., .47, .15) * exp(-d * 8.) * .85 + vec3(1., .62, .3) * exp(-d * 24.) * 1.2) + (1. - wax) * vec3(1., .25, .04) * smoothstep(.05, .0, d);
	ROUGHNESS = .42; RIM = .2;
}
