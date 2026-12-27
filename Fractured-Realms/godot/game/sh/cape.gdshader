shader_type spatial;
render_mode cull_disabled;
// heavy cloth with a stitched edge; some of it has stars or embers in it
#define SHINE 14.
#define GLOSS .1
#define RIM_ 1.2
uniform vec4 col : source_color = vec4(.3, .1, .05, 1.);
uniform vec4 rim_col : source_color = vec4(1., .6, .3, 1.);
uniform float star = 0.;
float h1(vec2 p) { return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); }
void fragment() {
	vec2 u = UV; float torn = .93 + .07 * sin(u.x * 23.) * sin(u.x * 11. + 2.); if (u.y > torn) discard;
	float fold = .72 + .28 * sin(u.x * 26. + sin(u.y * 5.)), weave = .9 + .2 * h1(floor(u * vec2(130., 200.))), e = min(min(u.x, 1. - u.x) * 1.1, (torn - u.y) * 1.2), hem = smoothstep(.075, .055, e) * smoothstep(.03, .045, e);
	vec3 c = col.rgb * fold * weave * mix(1.15, .65, u.y); ALBEDO = mix(c, rim_col.rgb * .7, hem); ROUGHNESS = .8;
	vec2 g = u * vec2(15., 18.), i = floor(g); float s = step(.86, h1(i)) * smoothstep(.22, .0, length(fract(g) - .5)) * (.6 + .4 * sin(TIME * (1. + h1(i + 3.) * 3.)));
	EMISSION = rim_col.rgb * (hem * .22 + s * star * 1.6) + c * .1; if (dot(NORMAL, VIEW) < 0.) NORMAL = -NORMAL; if (!(dot(NORMAL, NORMAL) > .01)) NORMAL = VIEW; // where a fold turns over there is no normal at all
}
#include "toon.gdshaderinc"
