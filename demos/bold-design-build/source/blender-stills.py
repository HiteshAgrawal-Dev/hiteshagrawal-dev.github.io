# Render one state. blender -b hdb2.blend --python render2.py -- <state> <out.png> <samples> <pct> [depth]
import bpy, sys, math
a = sys.argv[sys.argv.index('--') + 1:]
state, out, spp, pct = a[0], a[1], int(a[2]), int(a[3]); depth = len(a) > 4 and a[4] == 'depth'
sc = bpy.context.scene; vl = sc.view_layers[0]
for lc in vl.layer_collection.children:
    lc.exclude = lc.name not in ('common', state)
sun = bpy.data.objects['sun']; w = sc.world.node_tree.nodes['Background']
if state == 'old': sun.data.energy = 5; sun.data.color = (1, .95, .88); w.inputs['Strength'].default_value = .8
if state == 'mid': sun.data.energy = 9; w.inputs['Strength'].default_value = 1.0
sc.cycles.samples = spp; sc.render.resolution_percentage = pct
if depth:
    m = bpy.data.materials.new('dep'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    cdn = nt.nodes.new('ShaderNodeCameraData'); e = nt.nodes.new('ShaderNodeEmission'); o = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(cdn.outputs['View Distance'], e.inputs['Strength']); nt.links.new(e.outputs[0], o.inputs[0])
    vl.material_override = m; sc.world = None
    for ob in bpy.data.objects:
        if ob.type == 'LIGHT': ob.hide_render = True
    sc.cycles.samples = 8; sc.cycles.use_denoising = False; sc.render.filter_size = .01
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '32'
    sc.camera.data.dof.use_dof = False
sc.render.filepath = out
bpy.ops.render.render(write_still=True)
print('DONE', out)
