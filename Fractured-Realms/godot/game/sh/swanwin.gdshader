shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled, fog_disabled;
// evening behind pale glass
uniform sampler2D tex : source_color, repeat_disable, filter_linear_mipmap_anisotropic;
void fragment() { vec4 t = texture(tex, UV); float u = abs(UV.x - .5) * 2.; float l = mix(1.30, .62, smoothstep(.0, 1., UV.y)) * (1.12 - .3 * u); ALBEDO = t.rgb * mix(vec3(1.), vec3(1.10, .92, .84), UV.y) * l * mix(.35, 1.15, t.a); }
