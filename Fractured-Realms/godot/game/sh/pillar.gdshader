shader_type spatial;
render_mode unshaded, blend_add, cull_disabled, shadows_disabled, depth_draw_never, fog_disabled;
// a shaft of light that shoots up and thins out. UV.y from the floor to the top
instance uniform float t = 0.;
instance uniform vec4 col : source_color = vec4(1., .7, .4, 1.);
float h1(float p) { return fract(sin(p * 91.7) * 43758.5); }
void vertex() { VERTEX.xz *= mix(1., .55, t); }
void fragment() { float a = UV.x * 26., s = mix(h1(floor(a)), h1(floor(a) + 1.), fract(a)), y = 1. - UV.y; float up = smoothstep(t * 3.2, t * 3.2 - .5, UV.y); ALBEDO = col.rgb * (y * y * (.25 + s * .8) + exp(-UV.y * 14.) * .8) * up * (1. - t) * (1. - t) * 1.5; }
