# HDB living + open kitchen, "renovation wave": old finishes turn new as an edge sweeps across the room.
# Run: blender -b --factory-startup --python scene.py -- <assets_dir> <out_blend>
import bpy, sys, os, math
from mathutils import Vector
A = sys.argv[sys.argv.index('--') + 1]; OUT = sys.argv[sys.argv.index('--') + 2]
T = lambda n: os.path.join(A, 'tex', n)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc['reno_edge'] = -1.0
L, Wd, H = 7.0, 4.2, 2.6   # room size (m)

def driver_to_edge(sock):
    d = sock.driver_add('default_value').driver; d.type = 'AVERAGE'
    v = d.variables.new(); v.type = 'SINGLE_PROP'
    v.targets[0].id_type = 'SCENE'; v.targets[0].id = sc; v.targets[0].data_path = '["reno_edge"]'

def tex_bsdf(nt, base, scale=1.0, tint=None, rough=None, x=0):
    n = nt.nodes; l = nt.links
    tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale, scale, scale)
    l.new(tc.outputs['Object'], mp.inputs['Vector'])
    b = n.new('ShaderNodeBsdfPrincipled')
    im = n.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(T(base + '_diff.jpg'), check_existing=True); im.projection = 'BOX'; im.projection_blend = .2
    l.new(mp.outputs['Vector'], im.inputs['Vector'])
    col = im.outputs['Color']
    if tint:
        mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 1
        l.new(col, mx.inputs['A']); mx.inputs['B'].default_value = (*tint, 1); col = mx.outputs['Result']
    l.new(col, b.inputs['Base Color'])
    if os.path.exists(T(base + '_rough.jpg')) and rough is None:
        r = n.new('ShaderNodeTexImage'); r.image = bpy.data.images.load(T(base + '_rough.jpg'), check_existing=True); r.image.colorspace_settings.name = 'Non-Color'; r.projection = 'BOX'
        l.new(mp.outputs['Vector'], r.inputs['Vector']); l.new(r.outputs['Color'], b.inputs['Roughness'])
    elif rough is not None: b.inputs['Roughness'].default_value = rough
    if os.path.exists(T(base + '_nor.jpg')):
        nm = n.new('ShaderNodeTexImage'); nm.image = bpy.data.images.load(T(base + '_nor.jpg'), check_existing=True); nm.image.colorspace_settings.name = 'Non-Color'; nm.projection = 'BOX'
        nn = n.new('ShaderNodeNormalMap'); nn.inputs['Strength'].default_value = .6
        l.new(mp.outputs['Vector'], nm.inputs['Vector']); l.new(nm.outputs['Color'], nn.inputs['Color']); l.new(nn.outputs['Normal'], b.inputs['Normal'])
    return b

def plain_bsdf(nt, color, rough=.5, metal=0):
    b = nt.nodes.new('ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    return b

def reno_mat(name, make_old, make_new):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    old = make_old(nt); new = make_new(nt)
    # factor: world X vs moving edge, with noisy organic border
    geo = nt.nodes.new('ShaderNodeNewGeometry'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(geo.outputs['Position'], sep.inputs['Vector'])
    noi = nt.nodes.new('ShaderNodeTexNoise'); noi.inputs['Scale'].default_value = 2.5
    nt.links.new(geo.outputs['Position'], noi.inputs['Vector'])
    add = nt.nodes.new('ShaderNodeMath'); add.operation = 'MULTIPLY_ADD'; add.inputs[1].default_value = .35
    nt.links.new(noi.outputs['Fac'], add.inputs[0]); nt.links.new(sep.outputs['X'], add.inputs[2])
    mr = nt.nodes.new('ShaderNodeMapRange'); mr.interpolation_type = 'SMOOTHSTEP'
    nt.links.new(add.outputs['Value'], mr.inputs['Value'])
    sub = nt.nodes.new('ShaderNodeMath'); sub.operation = 'SUBTRACT'; driver_to_edge(sub.inputs[0]); sub.inputs[1].default_value = .12
    nt.links.new(sub.outputs['Value'], mr.inputs['From Min'])
    add2 = nt.nodes.new('ShaderNodeMath'); add2.operation = 'ADD'; driver_to_edge(add2.inputs[0]); add2.inputs[1].default_value = .12
    nt.links.new(add2.outputs['Value'], mr.inputs['From Max'])
    mr.inputs['To Min'].default_value = 1; mr.inputs['To Max'].default_value = 0   # x < edge -> new (1)
    mix = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(mr.outputs['Result'], mix.inputs['Fac']); nt.links.new(old.outputs[0], mix.inputs[1]); nt.links.new(new.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs['Surface'])
    return m

def box(name, loc, size, mat):
    bpy.ops.mesh.primitive_cube_add(location=loc); o = bpy.context.object; o.name = name
    o.scale = (size[0] / 2, size[1] / 2, size[2] / 2); bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(mat); return o

# --- materials (old -> new) ---
M = {}
M['floor'] = reno_mat('floor', lambda nt: tex_bsdf(nt, 'floor_tiles_06', 1.1, (0.93, 0.88, 0.76)), lambda nt: tex_bsdf(nt, 'laminate_floor_02', .7, (1.0, .95, .88)))
M['wall'] = reno_mat('wall', lambda nt: tex_bsdf(nt, 'beige_wall_002', 1.0, (0.92, 0.84, 0.66)), lambda nt: plain_bsdf(nt, (0.86, 0.84, 0.8), .85))
M['ceil'] = reno_mat('ceil', lambda nt: plain_bsdf(nt, (0.72, 0.68, 0.6), .9), lambda nt: plain_bsdf(nt, (0.9, 0.89, 0.86), .9))
M['cab'] = reno_mat('cab', lambda nt: plain_bsdf(nt, (0.36, 0.13, 0.07), .35), lambda nt: plain_bsdf(nt, (0.56, 0.6, 0.53), .55))       # cherry laminate -> sage microcement
M['oak'] = reno_mat('oak', lambda nt: plain_bsdf(nt, (0.55, 0.42, 0.3), .4), lambda nt: tex_bsdf(nt, 'laminate_floor_03', 1.6, (1.0, .9, .78), .45))
M['top'] = reno_mat('top', lambda nt: tex_bsdf(nt, 'granite_tile', 2.0, (0.7, 0.6, 0.55), .25), lambda nt: tex_bsdf(nt, 'marble_01', .8, (1, 1, 1), .15))
M['splash'] = reno_mat('splash', lambda nt: tex_bsdf(nt, 'dirty_tiles', 4.0, (0.9, 0.9, 0.86), .25), lambda nt: tex_bsdf(nt, 'marble_01', .8, (1, 1, 1), .12))
M['steel'] = bpy.data.materials.new('steel'); M['steel'].use_nodes = True
pb = M['steel'].node_tree.nodes['Principled BSDF']; pb.inputs['Base Color'].default_value = (.6, .6, .62, 1); pb.inputs['Metallic'].default_value = 1; pb.inputs['Roughness'].default_value = .3
M['black'] = bpy.data.materials.new('black'); M['black'].use_nodes = True; M['black'].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.02, .02, .02, 1)
glow = bpy.data.materials.new('cove'); glow.use_nodes = True; nt = glow.node_tree; nt.nodes.clear()
em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (1, .78, .55, 1); em.inputs['Strength'].default_value = 0
nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(em.outputs[0], nt.nodes['Material Output'].inputs['Surface']); M['cove'] = glow

# --- shell ---
box('floor', (L / 2, Wd / 2, -.05), (L, Wd, .1), M['floor'])
box('ceiling', (L / 2, Wd / 2, H + .05), (L, Wd, .1), M['ceil'])
box('wall_back', (L / 2, -.05, H / 2), (L, .1, H), M['wall'])          # kitchen wall (y=0)
box('wall_front', (L / 2, Wd + .05, H / 2), (L, .1, H), M['wall'])
box('wall_entry', (-.05, Wd / 2, H / 2), (.1, Wd, H), M['wall'])
# window wall (x=L) with opening 0.6..3.6 (y) and 0.75..2.3 (z)
box('ww_l', (L + .05, .3, H / 2), (.1, .6, H), M['wall']); box('ww_r', (L + .05, (3.6 + Wd) / 2, H / 2), (.1, Wd - 3.6, H), M['wall'])
box('ww_b', (L + .05, 2.1, .375), (.1, 3.0, .75), M['wall']); box('ww_t', (L + .05, 2.1, (2.3 + H) / 2), (.1, 3.0, H - 2.3), M['wall'])
for y in (0.6, 1.6, 2.6, 3.6): box('mull', (L + .02, y, 1.525), (.06, .05, 1.55), M['black'])
box('sill', (L + .02, 2.1, .76), (.08, 3.0, .04), M['black']); box('head', (L + .02, 2.1, 2.29), (.08, 3.0, .04), M['black'])
# cove strip
box('cove', (L / 2, Wd / 2, H - .02), (L - 1, .05, .02), M['cove'])

# --- kitchen run on y=0, x 3.4..6.6 ---
k0, k1 = 4.2, 6.6
box('base', ((k0 + k1) / 2, .3, .43), (k1 - k0, .6, .86), M['cab'])
box('kick', ((k0 + k1) / 2, .52, .05), (k1 - k0, .05, .1), M['black'])
box('top', ((k0 + k1) / 2, .31, .88), (k1 - k0 + .02, .64, .04), M['top'])
box('splash', ((k0 + k1) / 2, .015, 1.2), (k1 - k0, .03, .6), M['splash'])
box('wall_cab', ((k0 + k1 - .9) / 2, .18, 1.95), (k1 - k0 - .9, .36, .7), M['oak'])
box('hood', (k1 - .45, .25, 1.95), (.8, .5, .3), M['steel'])
for i in range(3): box('door_line', (k0 + .64 * (i + 1), .605, .45), (.006, .01, .8), M['black'])
box('sink', (5.0, .32, .885), (.7, .42, .02), M['steel'])

# --- furniture (Poly Haven CC0) ---
def imp(name, loc, rot=0, s=1.0, fit=None):
    bpy.ops.import_scene.gltf(filepath=os.path.join(A, 'mod', name, name + '.gltf'))
    objs = bpy.context.selected_objects
    root = [o for o in objs if o.parent is None]
    emp = bpy.data.objects.new(name, None); sc.collection.objects.link(emp)
    for o in root: o.parent = emp
    if fit:
        bpy.context.view_layer.update()
        xs, ys = [], []
        for o in objs:
            if o.type == 'MESH':
                for c in o.bound_box:
                    w = o.matrix_world @ Vector(c); xs.append(w.x); ys.append(w.y)
        cur = max(max(xs) - min(xs), max(ys) - min(ys)) or 1
        s = fit / cur
    emp.location = loc; emp.rotation_euler[2] = math.radians(rot); emp.scale = (s, s, s)
    return emp
rug = bpy.data.materials.new('rug'); rug.use_nodes = True; rnt = rug.node_tree; rnt.nodes.clear()
rb = tex_bsdf(rnt, 'curly_teddy_natural', 3.0, (0.95, 0.92, 0.86), .95); ro = rnt.nodes.new('ShaderNodeOutputMaterial'); rnt.links.new(rb.outputs[0], ro.inputs['Surface'])
r = box('rug', (2.4, 2.6, .006), (2.4, 1.7, .012), rug)
cons = box('tv_console', (2.4, .22, .25), (2.2, .42, .4), M['oak'])
tv = box('tv', (2.4, .04, 1.25), (1.45, .04, .82), M['black'])
art = box('art', (2.4, 4.17, 1.6), (1.1, .03, .7), M['black'])
curt = bpy.data.materials.new('curtain'); curt.use_nodes = True; cp = curt.node_tree.nodes['Principled BSDF']; cp.inputs['Base Color'].default_value = (.82, .78, .7, 1); cp.inputs['Roughness'].default_value = 1
cp.inputs['Transmission Weight'].default_value = .35
c1 = box('curtain_l', (L - .12, .45, 1.3), (.06, .55, 2.5), curt); c2 = box('curtain_r', (L - .12, 3.8, 1.3), (.06, .6, 2.5), curt)
tbl_top = box('dtable_top', (5.5, 2.6, .74), (1.6, .9, .04), M['oak'])
legs = [box('dleg', (5.5 + dx, 2.6 + dy, .36), (.04, .04, .72), M['black']) for dx in (-.72, .72) for dy in (-.37, .37)]
furn = [imp('mid_century_lounge_chair', (2.9, 3.45, 0), -150, fit=.85), imp('modern_coffee_table_01', (2.4, 2.55, 0), 0, fit=.9),
        imp('dining_chair_02', (5.5, 2.0, 0), 0, fit=.5), imp('dining_chair_02', (5.5, 3.2, 0), 180, fit=.5),
        imp('nettle_plant', (6.55, 3.8, 0), 0, fit=.6), imp('modern_ceiling_lamp_01', (5.5, 2.6, H - .02), 0, fit=.5), tbl_top, *legs, r, cons, tv, art, c1, c2]
# furniture pops in when the wave passes its x
for f in furn:
    f.keyframe_insert('scale', frame=1)
    s0 = f.scale.copy(); f.scale = (0.001, 0.001, 0.001); f.keyframe_insert('scale', frame=1)
    fr = int(10 + (f.location.x + .5) / (L + 1) * 70)
    f.keyframe_insert('scale', frame=fr); f.scale = s0; f.keyframe_insert('scale', frame=fr + 8)

# --- animate edge + cove ---
sc['reno_edge'] = -1.0; sc.keyframe_insert('["reno_edge"]', frame=8)
sc['reno_edge'] = L + 1.0; sc.keyframe_insert('["reno_edge"]', frame=82)
em.inputs['Strength'].keyframe_insert('default_value', frame=70); em.inputs['Strength'].default_value = 10; em.inputs['Strength'].keyframe_insert('default_value', frame=90)

for (x, y) in [(1.2, 1.2), (1.2, 3.0), (3.4, 1.2), (3.4, 3.0), (4.8, .6), (6.0, .6)]:
    bpy.ops.mesh.primitive_cylinder_add(radius=.05, depth=.01, location=(x, y, H - .006)); d = bpy.context.object; d.data.materials.append(M['cove'])
# --- lights + world ---
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes['Background']; env = w.node_tree.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(os.path.join(A, 'hdri', 'sky_2k.hdr'))
w.node_tree.links.new(env.outputs['Color'], bg.inputs['Color']); bg.inputs['Strength'].default_value = 1.2
bpy.ops.object.light_add(type='SUN', location=(12, 3, 8)); sun = bpy.context.object; sun.data.energy = 3.5; sun.rotation_euler = (math.radians(55), 0, math.radians(100)); sun.data.angle = math.radians(3)
bpy.ops.object.light_add(type='AREA', location=(L - .15, 2.1, 1.5)); ar = bpy.context.object; ar.data.shape = 'RECTANGLE'; ar.data.size = 3.0; ar.data.size_y = 1.5; ar.data.energy = 650; ar.rotation_euler = (0, math.radians(-90), 0); ar.data.color = (.92, .96, 1)
bpy.ops.object.light_add(type='AREA', location=(1.5, 2.1, H - .1)); fill = bpy.context.object; fill.data.size = 2.5; fill.data.energy = 120; fill.data.color = (1, .9, .8)

# --- camera dolly ---
bpy.ops.object.camera_add(location=(0.25, 2.05, 1.45)); cam = bpy.context.object; sc.camera = cam; cam.data.lens = 16
def look(o, tgt): o.rotation_euler = (Vector(tgt) - o.location).to_track_quat('-Z', 'Y').to_euler()
look(cam, (6.8, 1.9, 1.05)); cam.keyframe_insert('location', frame=1); cam.keyframe_insert('rotation_euler', frame=1)
cam.location = (1.15, 1.75, 1.42); look(cam, (6.8, 1.45, 1.0)); cam.keyframe_insert('location', frame=96); cam.keyframe_insert('rotation_euler', frame=96)
# --- render settings ---
sc.render.engine = 'CYCLES'; sc.cycles.device = 'GPU'
p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'OPTIX'; p.get_devices()
for d in p.devices: d.use = d.type == 'OPTIX'
sc.cycles.samples = 22; sc.cycles.use_adaptive_sampling = True; sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPTIX'
sc.cycles.max_bounces = 5; sc.cycles.diffuse_bounces = 3; sc.cycles.glossy_bounces = 2; sc.cycles.transparent_max_bounces = 4; sc.render.resolution_x = 1152; sc.render.resolution_y = 648; sc.render.fps = 30
sc.frame_start = 1; sc.frame_end = 96
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .15
sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 88
bpy.ops.wm.save_as_mainfile(filepath=OUT)
print('SAVED', OUT)
