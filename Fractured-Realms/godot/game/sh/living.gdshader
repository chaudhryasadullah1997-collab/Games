shader_type spatial;
render_mode unshaded, blend_premul_alpha, cull_disabled, shadows_disabled, depth_draw_never, fog_disabled;
// simulated fire (tools/fire3.py): a sheet of 6 x 6 pictures, red is heat, green how thick it is, blue the light on its smoke. The colour is mixed here, so every hero's fire uses the same sheets
uniform sampler2D sheet : filter_linear_mipmap;
uniform vec2 pivot = vec2(0.); // where in the picture the thing itself is
uniform float loop_ = 0.;
instance uniform vec4 col : source_color = vec4(1., .48, .18, 1.);
instance uniform vec3 dir = vec3(0.); // which way it flies; nothing: upright
instance uniform float t = 0.; // 0 to 1, or where the loop begins
instance uniform float turn = 0.;
instance uniform float smoke = 1.;
global uniform vec3 hero;
varying float f_; varying vec3 v_;
void vertex() {
	float s = length(MODEL_MATRIX[0].xyz); vec3 at = (VIEW_MATRIX * vec4(MODEL_MATRIX[3].xyz, 1.)).xyz; vec2 x = vec2(cos(turn), sin(turn)); float along = 1.;
	if (dot(dir, dir) > .01) { vec3 d = (VIEW_MATRIX * vec4(normalize(dir), 0.)).xyz; along = max(.35, length(d.xy)); x = d.xy / max(.001, length(d.xy)); }
	vec2 p = VERTEX.xy - pivot; p.x *= along; p = x * p.x + vec2(-x.y, x.x) * p.y; vec3 v = at + vec3(p * s, 0.);
	// fire lies behind whoever stands in it, so it never hides the fight: at most its own size further away, and never behind the floor
	POSITION = PROJECTION_MATRIX * vec4(v, 1.); vec4 own = PROJECTION_MATRIX * vec4(v + normalize(v) * min(s, 2.5), 1.); float z = own.z / own.w;
	if (abs(INV_VIEW_MATRIX[2].y) > .15) { vec3 d = mat3(INV_VIEW_MATRIX) * (v / -v.z); z = max(z, -PROJECTION_MATRIX[2][2] - PROJECTION_MATRIX[3][2] * d.y / max(.5, CAMERA_POSITION_WORLD.y - hero.y - .12)); }
	POSITION.z = z * POSITION.w;
	v_ = v; f_ = loop_ > .5 ? fract(TIME * loop_ / 36. + t) * 36. : min(t, .999) * 36.;
}
vec3 cell(vec2 uv, float i, vec2 dx, vec2 dy) { i = mod(floor(i), 36.); return textureGrad(sheet, (clamp(uv, .008, .992) + vec2(mod(i, 6.), floor(i / 6.))) / 6., dx / 6., dy / 6.).rgb; }
void fragment() {
	vec2 dx = dFdx(UV), dy = dFdy(UV); vec3 a = mix(cell(UV, f_, dx, dy), cell(UV, f_ + (loop_ > .5 ? 1. : min(1., 35. - floor(f_))), dx, dy), fract(f_));
	vec3 h = (VIEW_MATRIX * vec4(hero + vec3(0., .9, 0.), 1.)).xyz; float off = length((v_.xy / v_.z - h.xy / h.z) * h.z);
	float life = loop_ > .5 ? 1. : smoothstep(1., .55, t) * mix(.12, 1., smoothstep(.5, 1.7, off)), // it opens round your hero, so that you never lose yourself
		 heat = clamp(a.r * (loop_ > .5 ? 1.5 : 1.22), 0., 1.);
	vec3 c = pow(max(col.rgb, vec3(.004)), vec3(mix(1.7, .36, smoothstep(.15, .95, heat)))) * mix(.5, 2., heat * heat) * smoothstep(.02, .3, heat); // deep red, orange, yellow, nearly white
	float cover = clamp(max(a.g * mix(smoke * .8, 1., smoothstep(.05, .4, heat)), 0.) * life, 0., .94);
	ALBEDO = (c * life + (vec3(.06, .057, .068) * smoothstep(.3, .0, heat) + col.rgb * heat * .15) * a.b * smoke * life) * col.a; ALPHA = cover * col.a; PREMUL_ALPHA_FACTOR = 1.;
}
