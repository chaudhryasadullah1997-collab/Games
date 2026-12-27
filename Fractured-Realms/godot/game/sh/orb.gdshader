shader_type spatial;
render_mode unshaded, shadows_disabled;
instance uniform vec4 col : source_color = vec4(.4, 1., .9, 1.);
void fragment() { float f = clamp(dot(NORMAL, VIEW), 0., 1.); ALBEDO = mix(col.rgb * 1.6, vec3(1.), smoothstep(.55, .95, f)) * (.35 + f); }
