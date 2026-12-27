shader_type spatial;
render_mode unshaded, blend_add, cull_disabled, shadows_disabled, depth_draw_never, fog_disabled;
// what a swung weapon leaves in the air. UV.x: how old, UV.y: from the hand to the tip
uniform vec4 col : source_color = vec4(1., .6, .3, 1.);
float h1(float p) { return fract(sin(p * 91.7) * 43758.5); }
// UV runs a hair past 0 and 1 at the edges, so it is clamped
void fragment() { float a = pow(clamp(1. - UV.x, 0., 1.), 1.5), y = clamp(UV.y, 0., 1.); float line = mix(h1(floor(y * 13.)), h1(floor(y * 13.) + 1.), fract(y * 13.)); float body = pow(y, 1.6) * (.35 + .75 * line) + smoothstep(.12, 0., abs(y - .94)) * 1.3; ALBEDO = mix(col.rgb, vec3(1.), smoothstep(.8, 1., y) * a * .7) * a * body * COLOR.r * 2.6; }
