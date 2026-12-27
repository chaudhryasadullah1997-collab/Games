shader_type spatial;
render_mode unshaded, shadows_disabled, fog_disabled;
// something thrown: a small white heart, a body in its own colour, a dark edge so it stands out on any floor
instance uniform vec4 col : source_color = vec4(.4, 1., .9, 1.);
void fragment() { float f = clamp(dot(NORMAL, VIEW), 0., 1.); vec3 body = col.rgb * (.55 + .75 * f); ALBEDO = mix(mix(col.rgb * .12, body, smoothstep(.22, .42, f)), vec3(1.4), smoothstep(.86, .97, f)); }
