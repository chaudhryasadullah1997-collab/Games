shader_type spatial;
render_mode cull_disabled;
// dry grass and reeds that lean away from whoever runs through
uniform vec3 low : source_color = vec3(.05, .06, .03);
uniform vec3 high : source_color = vec3(.24, .25, .12);
global uniform vec3 hero;
varying float h;
void vertex() { vec3 w = (MODEL_MATRIX * vec4(0., 0., 0., 1.)).xyz; h = UV.y; vec2 a = w.xz - hero.xz; float d = length(a); vec3 o = vec3(sin(TIME * 1.6 + w.x * .7) * .12, 0., cos(TIME * 1.3 + w.z * .6) * .08); o.xz += normalize(a + .001) * smoothstep(1.3, .2, d) * .55; vec3 v = (MODEL_MATRIX * vec4(VERTEX, 1.)).xyz + o * h * h; VERTEX = (inverse(MODEL_MATRIX) * vec4(v, 1.)).xyz; NORMAL = vec3(0., 1., 0.); }
void fragment() { ALBEDO = mix(low, high, h) * COLOR.rgb; ROUGHNESS = .9; SPECULAR = .1; }
