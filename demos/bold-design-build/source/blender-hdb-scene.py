# HDB living room in 3 states (old / works / new), same room + same camera.
# Run: blender -b --factory-startup --python scene2.py -- <assets_dir> <out_blend>
import bpy, sys, os, math
from mathutils import Vector
argv = sys.argv[sys.argv.index('--') + 1:]
A, OUT = argv[0], argv[1]
T = lambda n: os.path.join(A, 'tex', n)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
L, W, H = 6.4, 4.3, 2.62           # room: x = depth (camera -> window), y = width, z = height
WIN = (0.55, 3.75, 0.85, 2.35)      # window opening on x=L wall: y0, y1, z0, z1

# ---------- collections ----------
def coll(name):
    c = bpy.data.collections.new(name); sc.collection.children.link(c); return c
C = {k: coll(k) for k in ('common', 'old', 'mid', 'new')}
def link(o, c):
    for uc in list(o.users_collection): uc.objects.unlink(o)
    C[c].objects.link(o)

# ---------- material helpers ----------
def new_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial'); b = nt.nodes.new('ShaderNodeBsdfPrincipled')
    nt.links.new(b.outputs[0], out.inputs['Surface']); return m, nt, b

def img(nt, path, nonc=False):
    i = nt.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(path, check_existing=True)
    if nonc: i.image.colorspace_settings.name = 'Non-Color'
    i.projection = 'BOX'; i.projection_blend = .25; return i

def tex_mat(name, base, scale=1.0, sat=1.0, val=1.0, hue=.5, rough=None, rough_mul=1.0, nstr=.7, coord='Object', rot=0.0, metal=0.0, coat=0.0):
    m, nt, b = new_mat(name); n, l = nt.nodes, nt.links
    tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (scale, scale, scale); mp.inputs['Rotation'].default_value = (0, 0, rot)
    l.new(tc.outputs[coord], mp.inputs['Vector'])
    d = img(nt, T(base + '_diff.jpg')); l.new(mp.outputs[0], d.inputs[0])
    hs = n.new('ShaderNodeHueSaturation'); hs.inputs['Hue'].default_value = hue
    hs.inputs['Saturation'].default_value = sat; hs.inputs['Value'].default_value = val
    l.new(d.outputs['Color'], hs.inputs['Color']); l.new(hs.outputs[0], b.inputs['Base Color'])
    if rough is not None: b.inputs['Roughness'].default_value = rough
    elif os.path.exists(T(base + '_rough.jpg')):
        r = img(nt, T(base + '_rough.jpg'), True); l.new(mp.outputs[0], r.inputs[0])
        mm = n.new('ShaderNodeMath'); mm.operation = 'MULTIPLY'; mm.inputs[1].default_value = rough_mul; mm.use_clamp = True
        l.new(r.outputs['Color'], mm.inputs[0]); l.new(mm.outputs[0], b.inputs['Roughness'])
    if os.path.exists(T(base + '_nor.jpg')) and nstr > 0:
        nm = img(nt, T(base + '_nor.jpg'), True); l.new(mp.outputs[0], nm.inputs[0])
        nn = n.new('ShaderNodeNormalMap'); nn.inputs['Strength'].default_value = nstr
        l.new(nm.outputs['Color'], nn.inputs['Color']); l.new(nn.outputs[0], b.inputs['Normal'])
    b.inputs['Metallic'].default_value = metal
    if coat: b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .25
    return m

def flat(name, color, rough=.5, metal=0., emit=None, estr=0., trans=0., alpha=1.):
    m, nt, b = new_mat(name)
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = estr
    if trans: b.inputs['Transmission Weight'].default_value = trans
    if alpha < 1: b.inputs['Alpha'].default_value = alpha
    return m

def emission(name, color, strength):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    e = nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*color, 1); e.inputs[1].default_value = strength
    o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], o.inputs[0]); return m

def sheer(name, color):
    m, nt, b = new_mat(name)
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = .8
    b.inputs['Transmission Weight'].default_value = .55; b.inputs['Subsurface Weight'].default_value = 0
    b.inputs['Alpha'].default_value = .78
    return m

# ---------- geometry helpers ----------
def box(name, c, loc, size, mat, bevel=.006, seg=3, rotz=0.0):
    bpy.ops.mesh.primitive_cube_add(location=loc); o = bpy.context.object; o.name = name
    o.scale = (size[0] / 2, size[1] / 2, size[2] / 2); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.location = loc; o.rotation_euler.z = rotz
    if mat: o.data.materials.append(mat)
    if bevel:
        b = o.modifiers.new('bev', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'
    bpy.ops.object.shade_smooth_by_angle() if hasattr(bpy.ops.object, 'shade_smooth_by_angle') else None
    link(o, c); return o

def cyl(name, c, loc, r, h, mat, verts=64, bevel=.004):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=loc); o = bpy.context.object; o.name = name
    o.data.materials.append(mat)
    if bevel:
        b = o.modifiers.new('bev', 'BEVEL'); b.width = bevel; b.segments = 3; b.limit_method = 'ANGLE'
    bpy.ops.object.shade_smooth_by_angle() if hasattr(bpy.ops.object, 'shade_smooth_by_angle') else None
    link(o, c); return o

def cushion(name, c, loc, size, mat, rotx=0.0, puff=.035):
    o = box(name, c, loc, size, mat, bevel=0)
    sub = o.modifiers.new('sub', 'SUBSURF'); sub.levels = 3; sub.render_levels = 3
    # rounded pillow: bevel first so subsurf keeps the block shape
    bv = o.modifiers.new('bev', 'BEVEL'); bv.width = min(size) * .32; bv.segments = 2
    o.modifiers.move(1, 0)
    o.rotation_euler.x = rotx
    return o

def imp(name, c, loc, rotz=0.0, s=1.0, mat_override=None, ztop=None, keep=None):
    bpy.ops.object.select_all(action='DESELECT')
    bpy.ops.import_scene.gltf(filepath=os.path.join(A, 'mod', name, name + '.gltf'))
    objs = list(bpy.context.selected_objects)
    if keep:
        for o in list(objs):
            if o.type == 'MESH' and not any(k in o.name for k in keep):
                objs.remove(o); bpy.data.objects.remove(o, do_unlink=True)
    emp = bpy.data.objects.new(name + '_root', None); sc.collection.objects.link(emp); link(emp, c)
    for o in objs:
        link(o, c)
        if o.parent is None: o.parent = emp
        if mat_override and o.type == 'MESH':
            o.data.materials.clear(); o.data.materials.append(mat_override)
    bpy.context.view_layer.update()
    # put the model's lowest point on the floor (or at ztop), centred on loc
    pts = [o.matrix_world @ Vector(v) for o in objs if o.type == 'MESH' for v in o.bound_box]
    mn = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    mx = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    ctr = (mn + mx) / 2
    emp.scale = (s, s, s); emp.rotation_euler.z = math.radians(rotz)
    off = Vector((-ctr.x, -ctr.y, -mn.z)) * s
    off.rotate(emp.rotation_euler)
    emp.location = Vector(loc) + off
    if ztop is not None: emp.location.z = ztop - (mx.z - mn.z) * s + 0  # hang from ceiling
    return emp, (mx - mn) * s

def boxes_mesh(name, c, items, mat):
    """items: (center, size, rot_y_rad). Builds one mesh with all boxes, no operators."""
    from mathutils import Matrix
    vs, fs = [], []
    F = [(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    for (cen, sz, ry) in items:
        R = Matrix.Rotation(ry, 3, 'Y'); b = len(vs)
        for i in range(8):
            v = Vector(((i >> 2 & 1) - .5, (i >> 1 & 1) - .5, (i & 1) - .5))
            v = Vector((v.x * sz[0], v.y * sz[1], v.z * sz[2]))
            vs.append(tuple(R @ v + Vector(cen)))
        fs += [tuple(b + k for k in f) for f in F]
    me = bpy.data.meshes.new(name); me.from_pydata(vs, [], fs); me.update()
    o = bpy.data.objects.new(name, me); C[c].objects.link(o); me.materials.append(mat)
    return o

def curtain(name, c, x, ya, yb, z0, z1, mat, folds=9, depth=.05):
    """sheer curtain hanging at x between ya..yb, folds along y (sine), slight sway."""
    nu, nv = 160, 40; vs, fs = [], []
    for j in range(nv + 1):
        zz = z0 + (z1 - z0) * j / nv
        for i in range(nu + 1):
            t = i / nu; yy = ya + (yb - ya) * t
            xx = x + depth * math.sin(t * folds * 2 * math.pi) * (.75 + .25 * (j / nv)) + .015 * math.sin(zz * 3 + t * 5)
            vs.append((xx, yy, zz))
    for j in range(nv):
        for i in range(nu):
            a = j * (nu + 1) + i; fs.append((a, a + 1, a + nu + 2, a + nu + 1))
    me = bpy.data.meshes.new(name); me.from_pydata(vs, [], fs); me.update()
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(name, me); C[c].objects.link(o); me.materials.append(mat)
    so = o.modifiers.new('solid', 'SOLIDIFY'); so.thickness = .002
    return o

def plank_mat(name, base, val=1.0, sat=.8):
    """oak planks: brick pattern gives each plank its own piece of veneer + thin seams."""
    m, nt, b = new_mat(name); n, l = nt.nodes, nt.links
    tc = n.new('ShaderNodeTexCoord')
    br = n.new('ShaderNodeTexBrick'); br.offset = .37; br.offset_frequency = 1; br.squash = 1
    br.inputs['Scale'].default_value = 1.0; br.inputs['Brick Width'].default_value = 1.2; br.inputs['Row Height'].default_value = .19
    br.inputs['Mortar Size'].default_value = .0012; br.inputs['Mortar Smooth'].default_value = .3; br.inputs['Bias'].default_value = 0
    br.inputs['Color1'].default_value = (0, 0, 0, 1); br.inputs['Color2'].default_value = (1, 1, 1, 1)
    sxyz = n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Object'], sxyz.inputs[0])
    cmb = n.new('ShaderNodeCombineXYZ'); l.new(sxyz.outputs['Y'], cmb.inputs['X']); l.new(sxyz.outputs['X'], cmb.inputs['Y'])
    l.new(cmb.outputs[0], br.inputs['Vector'])                       # planks run along room depth (x)
    off = n.new('ShaderNodeVectorMath'); off.operation = 'MULTIPLY_ADD'
    l.new(br.outputs['Color'], off.inputs[0]); off.inputs[1].default_value = (7.3, 3.1, 0); l.new(cmb.outputs[0], off.inputs[2])
    mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.7, .7, .7); mp.inputs['Rotation'].default_value = (0, 0, math.radians(90))
    l.new(off.outputs[0], mp.inputs[0])
    d = n.new('ShaderNodeTexImage'); d.image = bpy.data.images.load(T(base + '_diff.jpg'), check_existing=True); l.new(mp.outputs[0], d.inputs[0])
    hs = n.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = sat; hs.inputs['Value'].default_value = val
    l.new(d.outputs['Color'], hs.inputs['Color'])
    # per-plank brightness jitter
    jit = n.new('ShaderNodeMapRange'); l.new(br.outputs['Color'], jit.inputs['Value']); jit.inputs['To Min'].default_value = .9; jit.inputs['To Max'].default_value = 1.08
    mul = n.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs[0].default_value = 1
    l.new(hs.outputs[0], mul.inputs[6]); l.new(jit.outputs[0], mul.inputs[7])
    seam = n.new('ShaderNodeMix'); seam.data_type = 'RGBA'; seam.blend_type = 'MULTIPLY'
    inv = n.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1; l.new(br.outputs['Fac'], inv.inputs[1])
    l.new(br.outputs['Fac'], seam.inputs[0]); l.new(mul.outputs[2], seam.inputs[6]); seam.inputs[7].default_value = (.35, .3, .25, 1)
    l.new(seam.outputs[2], b.inputs['Base Color'])
    r = n.new('ShaderNodeTexImage'); r.image = bpy.data.images.load(T(base + '_rough.jpg'), check_existing=True); r.image.colorspace_settings.name = 'Non-Color'
    l.new(mp.outputs[0], r.inputs[0]); rr = n.new('ShaderNodeMapRange'); l.new(r.outputs['Color'], rr.inputs['Value'])
    rr.inputs['To Min'].default_value = .28; rr.inputs['To Max'].default_value = .5; l.new(rr.outputs[0], b.inputs['Roughness'])
    bump = n.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = .35; bump.inputs['Distance'].default_value = .002
    l.new(br.outputs['Fac'], bump.inputs['Height']); l.new(bump.outputs[0], b.inputs['Normal'])
    return m

def paint_mat(name, color, bump=.04):
    m, nt, b = new_mat(name); n, l = nt.nodes, nt.links
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = .88
    nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 180; nz.inputs['Detail'].default_value = 8
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; l.new(nz.outputs['Fac'], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
    return m

# ---------- shell (one per state, same geometry) ----------
def shell(c, floor, wall, ceil, winframe):
    box(c + '_floor', c, (L / 2, W / 2, -.05), (L + .4, W + .4, .1), floor, bevel=0)
    box(c + '_ceil', c, (L / 2, W / 2, H + .05), (L + .4, W + .4, .1), ceil, bevel=0)
    box(c + '_wR', c, (L / 2, -.06, H / 2), (L + .4, .12, H + .2), wall, bevel=0)        # right wall (y=0)
    box(c + '_wL', c, (L / 2, W + .06, H / 2), (L + .4, .12, H + .2), wall, bevel=0)     # left wall
    box(c + '_wB', c, (-.06, W / 2, H / 2), (.12, W + .4, H + .2), wall, bevel=0)        # behind camera
    y0, y1, z0, z1 = WIN; t = .2
    box(c + '_ww1', c, (L + t / 2, y0 / 2, H / 2), (t, y0, H), wall, bevel=0)
    box(c + '_ww2', c, (L + t / 2, (y1 + W) / 2, H / 2), (t, W - y1, H), wall, bevel=0)
    box(c + '_ww3', c, (L + t / 2, (y0 + y1) / 2, z0 / 2), (t, y1 - y0, z0), wall, bevel=0)
    box(c + '_ww4', c, (L + t / 2, (y0 + y1) / 2, (z1 + H) / 2), (t, y1 - y0, H - z1), wall, bevel=0)
    # window frame + mullions
    for yy in (y0, (y0 + y1) / 2 - .5, (y0 + y1) / 2 + .5, y1):
        box(c + '_mull', c, (L + .1, yy, (z0 + z1) / 2), (.05, .045, z1 - z0), winframe, bevel=.003)
    box(c + '_sill', c, (L + .1, (y0 + y1) / 2, z0), (.06, y1 - y0, .04), winframe, bevel=.003)
    box(c + '_head', c, (L + .1, (y0 + y1) / 2, z1), (.06, y1 - y0, .04), winframe, bevel=.003)
    glass = flat(c + '_glass', (1, 1, 1), 0.02, trans=1.0)
    # no glass pane: Cycles glass blocks the sun (no caustics); open window reads the same from inside
    # skirting
    return

# ---------- NEW materials ----------
oakfloor = plank_mat('oak_floor', 'white_oak_veneer', val=1.15, sat=.7)
plaster = paint_mat('plaster_new', (.80, .77, .72))
ceil_new = flat('ceil_new', (.86, .85, .82), .9)
oak = tex_mat('oak', 'white_oak_veneer', scale=1.4, sat=.8, val=1.0, rough_mul=.8, nstr=.3, coat=.15)
linen = tex_mat('linen', 'rough_linen', scale=3.0, sat=.18, val=1.9, hue=.08, rough=.92, nstr=.8)
linen2 = tex_mat('linen_dark', 'rough_linen', scale=3.0, sat=.25, val=1.05, hue=.08, rough=.92, nstr=.8)
boucle = tex_mat('boucle', 'curly_teddy_natural', scale=2.5, sat=.4, val=1.5, rough=.95, nstr=1.0)
rugm = tex_mat('rug', 'dirty_carpet', scale=1.2, sat=.12, val=3.2, hue=.1, rough=.98, nstr=1.0)
travertine = tex_mat('travertine', 'marble_01', scale=.9, sat=.5, val=1.05, hue=.53, rough=.35, nstr=.2)
black_gloss = flat('tv_black', (.01, .01, .011), .08)
alu_black = flat('alu_black', (.03, .03, .03), .35, metal=.6)
brass = flat('brass', (.75, .55, .3), .3, metal=1.0)
paper = [flat('book%d' % i, c, .7) for i, c in enumerate([(.62, .55, .45), (.2, .22, .2), (.75, .7, .62), (.45, .32, .22), (.55, .58, .5)])]
sheer_new = sheer('sheer_new', (.95, .93, .88))
cove = emission('cove', (1, .82, .6), 18.0)
downl = emission('downlight', (1, .9, .78), 20.0)

shell('new', oakfloor, plaster, ceil_new, alu_black)
c = 'new'
# false ceiling border with hidden cove LED (perimeter, 0.35 m wide, 0.12 m drop)
fc = flat('fceil', (.86, .85, .82), .9)
z = H - .14
for (loc, size) in [((L / 2, .2, z), (L, .4, .06)), ((L / 2, W - .2, z), (L, .4, .06)), ((.2, W / 2, z), (.4, W, .06))]:
    box('fceil', c, loc, size, fc, bevel=.002)
box('cove1', c, (L / 2, .42, z + .045), (L - .6, .02, .02), cove, bevel=0)
box('cove2', c, (L / 2, W - .42, z + .045), (L - .6, .02, .02), cove, bevel=0)
# skirting
for y in (.008, W - .008):
    box('skirt', c, (L / 2, y, .04), (L, .016, .08), fc, bevel=.002)
# fluted oak feature wall on right wall (y=0), TV + floating console
fx0, fx1 = 2.0, 5.2
nfl = int((fx1 - fx0) / .045)
for i in range(nfl):
    o = cyl('flute', c, (fx0 + .0225 + i * .045, .025, H / 2 - .07), .021, H - .14, oak, verts=16, bevel=0)
    o.scale.y = .55
box('flute_back', c, ((fx0 + fx1) / 2, .006, H / 2), (fx1 - fx0, .012, H), oak, bevel=0)
box('console', c, (3.6, .26, .42), (2.6, .42, .34), oak, bevel=.006)
box('console_gap', c, (3.6, .475, .42), (2.58, .01, .006), alu_black, bevel=0)
box('tv', c, (3.6, .085, 1.38), (1.45, .03, .83), black_gloss, bevel=.004)
# decor on console
imp('ceramic_vase_03', c, (2.6, .27, .59), s=1.0)
imp('wooden_bowl_01', c, (4.55, .27, .59), s=1.0)
y = .26
for i, (w, h) in enumerate([(.03, .25), (.025, .23), (.035, .26), (.028, .22)]):
    box('book', c, (4.15 + i * .033, y, .59 + h / 2), (w, .17, h), paper[i % len(paper)], bevel=.002)
for i in range(3):
    box('bookflat', c, (3.0, y, .6 + i * .03), (.26 - i * .03, .19, .028), paper[(i + 2) % len(paper)], bevel=.002)

# rug + sofa on the left wall (facing -y)
box('rug', c, (3.55, 2.25, .008), (3.0, 2.1, .016), rugm, bevel=.006)
sx, sy = 3.6, W - .52
box('sofa_base', c, (sx, sy, .24), (2.2, .94, .3), linen, bevel=.04)
for i in range(3):
    cushion('seat', c, (sx - .82 + i * .82, sy - .06, .45), (.8, .86, .16), linen)
    cushion('back', c, (sx - .82 + i * .82, sy + .33, .72), (.8, .22, .5), linen, rotx=math.radians(-10))
for k in (-1, 1):
    box('arm', c, (sx + k * 1.18, sy, .42), (.16, .98, .52), linen, bevel=.05)
imp('throw_pillows_01', c, (sx - .95, sy + .1, .52), rotz=180, s=1.0, mat_override=boucle)
imp('throw_pillows_01', c, (sx + .95, sy + .1, .52), rotz=180, s=1.0, mat_override=linen2)
# coffee table pair (oak + travertine) on rug
cyl('ct1', c, (3.35, 2.15, .19), .45, .38, oak, bevel=.01)
cyl('ct2', c, (4.05, 2.55, .15), .3, .3, travertine, bevel=.008)
imp('ceramic_vase_01', c, (3.3, 2.1, .38), s=.55)
for i in range(3):
    box('ctbook', c, (3.55, 2.3, .395 + i * .028), (.24 - i * .02, .18, .026), paper[i], bevel=.002, rotz=.3)
# side table + rattan pendant at sofa end (near window)
cyl('side', c, (5.15, W - .45, .27), .22, .54, oak, bevel=.008)
pend, psz = imp('wicker_basket_02', c, (5.15, W - .45, 0), s=1.25)
pend.rotation_euler.x = math.pi; pend.location.z = 1.62 + psz.z   # upside-down basket = woven pendant shade
bpy.ops.object.light_add(type='POINT', location=(5.15, W - .45, 1.62 + psz.z * .55)); lt = bpy.context.object
lt.data.energy = 70; lt.data.color = (1, .72, .45); lt.data.shadow_soft_size = .06; link(lt, c)
box('cord', c, (5.15, W - .45, (H + 1.62 + psz.z) / 2), (.006, .006, H - 1.62 - psz.z), alu_black, bevel=0)
# plants
imp('pachira_aquatica_01', c, (L - .5, W - .5, 0), s=1.05, keep=['_d'])
imp('potted_plant_02', c, (5.45, .45, 0), s=1.25)
imp('calathea_orbifolia_01', c, (1.6, .4, 0), s=1.0, keep=['_a'])
# timber venetian blinds (top 55% of window, slats tilted), + sheer curtain on the left
y0, y1, z0, z1 = WIN
bl = tex_mat('blind_oak', 'white_oak_veneer', scale=2, sat=.85, val=1.35, rough=.6, nstr=.2)
items = []; zb = z1 - .03
while zb > z0 + (z1 - z0) * .5:
    items.append(((L + .03, (y0 + y1) / 2, zb), (.05, y1 - y0 - .06, .0035), math.radians(38))); zb -= .042
boxes_mesh('blind_slats', c, items, bl)
box('blind_rail', c, (L + .03, (y0 + y1) / 2, z1 - .005), (.06, y1 - y0 - .04, .045), bl, bevel=.004)
box('blind_bottom', c, (L + .03, (y0 + y1) / 2, zb + .01), (.055, y1 - y0 - .06, .02), bl, bevel=.003)
curtain('sheer_l', c, L - .12, y1 - .1, W - .06, .02, H - .16, sheer_new, folds=7)
curtain('sheer_r', c, L - .12, .06, y0 + .25, .02, H - .16, sheer_new, folds=6)
box('track', c, (L - .12, W / 2, H - .15), (.03, W - .1, .02), alu_black, bevel=0)
tx = bpy.data.textures.new('wave', 'WOOD')
# downlights
for (x, y) in [(1.6, 1.4), (3.2, 1.4), (4.8, 1.4), (1.6, 2.9), (3.2, 2.9), (4.8, 2.9)]:
    cyl('dl', c, (x, y, H - .002), .045, .004, downl, bevel=0)
    bpy.ops.object.light_add(type='SPOT', location=(x, y, H - .02)); sp = bpy.context.object
    sp.data.energy = 12; sp.data.spot_size = math.radians(95); sp.data.spot_blend = .9; sp.data.color = (1, .86, .7); sp.data.shadow_soft_size = .03; link(sp, c)

# ---------- OLD (1990s HDB) ----------
c = 'old'
tiles = tex_mat('tiles_old', 'floor_tiles_08', scale=.55, sat=.6, val=1.25, rough_mul=.55, nstr=.6, coat=.2)
yellow = tex_mat('wall_old', 'yellow_plaster', scale=.5, sat=.75, val=1.55, hue=.48, rough=.9, nstr=.35)
ceil_old = flat('ceil_old', (.66, .63, .56), .9)
alu = flat('alu_old', (.62, .62, .6), .35, metal=.8)
shell('old', tiles, yellow, ceil_old, alu)
# window grille
y0, y1, z0, z1 = WIN
for i in range(12):
    box('grille', c, (L - .03, y0 + .15 + i * (y1 - y0 - .3) / 11, (z0 + z1) / 2), (.015, .015, z1 - z0), alu, bevel=0)
for zz in (z0 + .5, z0 + 1.0):
    box('grilleh', c, (L - .03, (y0 + y1) / 2, zz), (.015, y1 - y0, .015), alu, bevel=0)
plaid = tex_mat('plaid', 'rough_linen', scale=2.0, sat=1.1, val=.8, hue=.44, rough=.9, nstr=.6)
curtain('old_curtain', c, L - .1, .06, y0 + .6, .05, z1 + .12, plaid, folds=5, depth=.06)
curtain('old_curtain2', c, L - .1, y1 - .5, W - .06, .05, z1 + .12, plaid, folds=5, depth=.06)
imp('sofa_03', c, (3.5, W - .55, 0), rotz=0)
imp('round_wooden_table_01', c, (3.4, 2.3, 0), s=.85)
imp('painted_wooden_cabinet', c, (3.4, .32, 0), rotz=180, s=1.0)
imp('television_02', c, (3.4, .34, 0), rotz=180, s=1.0)
imp('vintage_cabinet_01', c, (5.35, .35, 0), rotz=180, s=.9)
imp('wall_clock', c, (2.2, .03, 1.95), rotz=180, s=1.0)
imp('plastic_monobloc_chair_01', c, (5.6, 2.6, 0), rotz=120)
imp('mounted_fluorescent_lights', c, (3.2, 2.15, 0), s=.7)
# lift TV onto cabinet and tube light to ceiling (done after import using bounds)
def bounds(emp):
    bpy.context.view_layer.update()
    pts = [o.matrix_world @ Vector(v) for o in emp.children_recursive if o.type == 'MESH' for v in o.bound_box]
    return Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts))), Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
tube = bpy.data.objects['mounted_fluorescent_lights_root']; tv = bpy.data.objects['television_02_root']
cab = bpy.data.objects['painted_wooden_cabinet_root']
cmn, cmx = bounds(cab); tmn, tmx = bounds(tv); tv.location.z += cmx.z - tmn.z
umn, umx = bounds(tube); tube.location.z += (H - .005) - umx.z
for o in tube.children_recursive:
    if o.type == 'MESH':
        for i, ms in enumerate(o.data.materials):
            if ms and ('tube' in ms.name.lower() or 'light' in ms.name.lower() or 'glass' in ms.name.lower()):
                pass
bpy.ops.object.light_add(type='AREA', location=(3.2, 2.15, H - .08)); tl = bpy.context.object
tl.data.shape = 'RECTANGLE'; tl.data.size = 1.2; tl.data.size_y = .08; tl.data.energy = 120; tl.data.color = (.86, .93, 1.0); link(tl, 'old')

# ---------- MID (works in progress) ----------
c = 'mid'
screed = tex_mat('screed', 'scuffed_cement', scale=.5, sat=.4, val=1.05, rough=.85, nstr=.6)
patch = tex_mat('patchwall', 'concrete_floor_worn_001', scale=.35, sat=.3, val=1.25, rough=.9, nstr=.8)
conc = tex_mat('ceil_mid', 'scuffed_cement', scale=.4, sat=.2, val=1.5, rough=.9, nstr=.3)
shell('mid', screed, patch, conc, alu)
imp('wooden_ladder', c, (3.3, 2.0, 0), rotz=25, s=1.0)
imp('cement_bag', c, (4.6, .55, 0), rotz=10)
imp('cement_bag', c, (4.95, .6, 0), rotz=-8)
imp('cement_bag', c, (4.78, .58, .16), rotz=95)
imp('flood_lights', c, (5.2, 2.95, 0), rotz=200, s=1.0, keep=['standing_double_a'])
imp('metal_toolbox', c, (2.5, 3.6, 0), rotz=30)
imp('plastic_crate_01', c, (2.1, .55, 0), rotz=-15)
imp('plastic_crate_01', c, (2.1, .55, .3), rotz=5)
imp('trashbag', c, (1.6, 3.8, 0), rotz=40)
imp('plastic_broom', c, (5.9, .25, 0), rotz=0)
# protective sheet on floor + light from work lamp
sheet = flat('pe_sheet', (.85, .87, .9), .35, trans=.3, alpha=.85)
box('sheet', c, (3.6, 2.4, .003), (2.2, 1.6, .002), sheet, bevel=0)
bpy.ops.object.light_add(type='AREA', location=(5.1, 2.7, 1.6)); wl = bpy.context.object
wl.data.energy = 260; wl.data.size = .3; wl.data.color = (1, .93, .82); wl.rotation_euler = (math.radians(70), 0, math.radians(110)); link(wl, c)

# ---------- world, sun, camera ----------
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; wn = w.node_tree
bg = wn.nodes['Background']; et = wn.nodes.new('ShaderNodeTexEnvironment'); et.image = bpy.data.images.load(os.path.join(A, 'hdri', 'sky_2k.hdr'))
mpw = wn.nodes.new('ShaderNodeMapping'); tcw = wn.nodes.new('ShaderNodeTexCoord'); mpw.inputs['Rotation'].default_value = (0, 0, math.radians(200))
wn.links.new(tcw.outputs['Generated'], mpw.inputs[0]); wn.links.new(mpw.outputs[0], et.inputs[0]); wn.links.new(et.outputs[0], bg.inputs[0])
bg.inputs['Strength'].default_value = 1.0
bpy.ops.object.light_add(type='SUN', location=(10, 2, 6)); sun = bpy.context.object; sun.name = 'sun'
sun.data.energy = 11; sun.data.angle = math.radians(1.2); sun.data.color = (1, .88, .72)
sun.rotation_euler = (math.radians(66), 0, math.radians(80))   # low afternoon sun coming through the window
link(sun, 'common')
cd = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cd); sc.collection.objects.link(cam); sc.camera = cam
cd.lens = 20; cd.sensor_width = 36; cd.clip_start = .05
cam.location = (.32, 1.55, 1.22)
cam.rotation_euler = (math.radians(90), 0, math.radians(-90 + 14))   # level camera (straight verticals), yawed left
cd.shift_y = -.04
cd.dof.use_dof = True; cd.dof.focus_distance = 3.4; cd.dof.aperture_fstop = 5.6

r = sc.render; r.engine = 'CYCLES'; r.resolution_x = 1920; r.resolution_y = 1080; r.resolution_percentage = 100
cy = sc.cycles; cy.device = 'GPU'; cy.samples = 384; cy.adaptive_threshold = .012; cy.use_denoising = True
cy.max_bounces = 10; cy.diffuse_bounces = 6; cy.glossy_bounces = 4; cy.transmission_bounces = 8; cy.transparent_max_bounces = 16
cy.caustics_reflective = False; cy.caustics_refractive = False; cy.blur_glossy = 1.0
sc.view_settings.exposure = .45; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
r.image_settings.file_format = 'PNG'; r.image_settings.color_depth = '16'
pref = bpy.context.preferences.addons['cycles'].preferences
for t in ('OPTIX', 'CUDA'):
    try:
        pref.compute_device_type = t; pref.get_devices()
        for d in pref.devices: d.use = d.type != 'CPU'
        break
    except Exception: pass
bpy.ops.wm.save_as_mainfile(filepath=OUT)
print('SAVED', OUT)
