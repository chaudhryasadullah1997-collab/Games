class_name Main_env
# light and air of the whole place. q 0 low, 1 medium, 2 high
static func make(q: int) -> WorldEnvironment:
	var w := WorldEnvironment.new(); var e := Environment.new(); w.environment = e; var s := Sky.new(); var m := ShaderMaterial.new(); m.shader = load("res://sh/night.gdshader"); var t := NoiseTexture2D.new(); t.width = 512; t.height = 512; t.seamless = true; var f := FastNoiseLite.new(); f.frequency = .009; f.fractal_octaves = 5; t.noise = f; m.set_shader_parameter("wav", t); s.sky_material = m; s.radiance_size = Sky.RADIANCE_SIZE_128; s.process_mode = Sky.PROCESS_MODE_QUALITY; e.sky = s
	var d := DirectionalLight3D.new(); d.light_color = Color(.58, .84, .84); d.light_energy = .95; d.shadow_enabled = true; d.directional_shadow_max_distance = 46; d.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS; d.shadow_blur = 1.6; d.light_angular_distance = 1.2; d.light_volumetric_fog_energy = 1.1; w.add_child(d); d.look_at_from_position(Vector3.ZERO, Vector3(-.42, -.95, .62)); d.sky_mode = DirectionalLight3D.SKY_MODE_LIGHT_ONLY
	set_q(e, q); return w
static func set_q(e: Environment, q: int) -> void:
	e.background_mode = Environment.BG_SKY; e.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR; e.ambient_light_color = Color(.5, .6, .63); e.ambient_light_energy = .42 if q < 2 else .34; e.reflected_light_source = Environment.REFLECTION_SOURCE_SKY
	e.tonemap_mode = Environment.TONE_MAPPER_FILMIC; e.tonemap_exposure = 1.12; e.tonemap_white = 5.0; e.glow_enabled = true; e.glow_intensity = .5; e.glow_bloom = .02; e.glow_hdr_threshold = 1.2; e.glow_blend_mode = Environment.GLOW_BLEND_MODE_SCREEN
	e.ssao_enabled = q > 0; e.ssao_radius = 1.2; e.ssao_intensity = 2.6; e.ssil_enabled = q > 1; e.ssr_enabled = q > 0; e.ssr_max_steps = 40 if q < 2 else 72; e.ssr_fade_in = .1; e.ssr_fade_out = 2.0; e.ssr_depth_tolerance = .5
	e.volumetric_fog_enabled = q > 0; e.volumetric_fog_density = .004; e.volumetric_fog_albedo = Color(.6, .9, .88); e.volumetric_fog_length = 60; e.volumetric_fog_ambient_inject = .25; e.volumetric_fog_anisotropy = .3
	e.fog_enabled = true; e.fog_light_color = Color(.036, .085, .088); e.fog_density = .0065; e.fog_height = -.6; e.fog_height_density = .12; e.fog_sky_affect = .15; e.fog_aerial_perspective = .0
	e.adjustment_enabled = true; e.adjustment_contrast = 1.08; e.adjustment_saturation = .92

# every pane has its own air
static func mood(w: WorldEnvironment, id: String) -> void:
	var e := w.environment; var d: DirectionalLight3D = w.get_child(0); var M: Dictionary = {page = [Color(.74, .56, .58), .72, Color(1, .7, .46), 1.5, Color(.5, .3, .26), .0, 0.0], quiet = [Color(.6, .62, .66), .5, Color(.95, .97, 1), 1.25, Color(.12, .125, .13), .012, .006], fall = [Color(.5, .66, .72), .6, Color(.7, .9, 1), 1.0, Color(.03, .09, .11), .002, 0.0], window = [Color(.6, .55, .72), .4, Color(.8, .75, 1), .8, Color(.05, .04, .09), .006, .009], space = [Color(.42, .44, .68), .42, Color(.72, .78, 1), 1.25, Color(.012, .012, .035), .0015, 0.0], city = [Color(.46, .52, .68), .62, Color(.55, .66, .9), .5, Color(.03, .036, .052), .010, .010], forge = [Color(.62, .42, .34), .42, Color(1, .62, .4), .55, Color(.11, .035, .015), .009, .006], hub = [Color(.62, .56, .5), .5, Color(.58, .84, .84), .7, Color(.04, .07, .075), .006, .004]}
	var m: Array = M.get(id, [Color(.5, .6, .63), .34, Color(.58, .84, .84), .95, Color(.036, .085, .088), .0065, .004]); e.ambient_light_color = m[0]; e.ambient_light_energy = m[1]; d.light_color = m[2]; d.light_energy = m[3]; d.light_specular = {space = 0.0, city = 0.0, forge = .2, quiet = .08, drowned = .1, window = .1}.get(id, .5); e.fog_light_color = m[4]; e.fog_density = m[5]; e.volumetric_fog_density = m[6]; e.fog_height_density = .12 if m[6] > 0 else 0.0
	var sky: ShaderMaterial = e.sky.sky_material; sky.shader = load("res://sh/%s.gdshader" % ("void" if id == "space" else "night")); e.fog_sky_affect = 0.0 if id == "space" else .15
	if id in ["page", "fall"]: d.look_at_from_position(Vector3.ZERO, Vector3(.45, -.8, -.7))
	else: d.look_at_from_position(Vector3.ZERO, Vector3(-.42, -.95, .62))
