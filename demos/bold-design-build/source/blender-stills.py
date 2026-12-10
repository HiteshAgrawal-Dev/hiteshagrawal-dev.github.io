import bpy
sc=bpy.context.scene
sc.frame_set(96)
sc.animation_data.action=None
cove=bpy.data.materials['cove']; em=[n for n in cove.node_tree.nodes if n.type=='EMISSION'][0]
if cove.node_tree.animation_data: cove.node_tree.animation_data.action=None
furn_names=('mid_century','modern_coffee','dining_chair','nettle','modern_ceiling','rug','tv','art','curtain','dtable','dleg')
furn=[o for o in bpy.data.objects if o.name.startswith(furn_names)]
def hide(o,v):
    o.hide_render=v
    for c in o.children_recursive: c.hide_render=v
for name,edge,show,glow in (('still-old',-1.0,False,0),('still-new',8.0,True,10)):
    sc['reno_edge']=edge; em.inputs['Strength'].default_value=glow
    for o in furn: hide(o, not show)
    sc.render.filepath='//test/'+name+'.jpg'
    bpy.ops.render.render(write_still=True)
print('STILLS OK')
