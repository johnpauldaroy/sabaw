# Lighter copies of the street people and the dancers, for anyone further than about 25 m away.
import bpy,sys,os
O=os.path.dirname(os.path.abspath(__file__))+'/out/'
for n,t in(('street',420),('tribe',620)):
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=O+n+'.glb')
    for o in list(bpy.context.scene.objects):
        if o.type!='MESH': continue
        o.data.color_attributes.active_color_index=0;bpy.context.view_layer.objects.active=o
        b=__import__('bmesh').new();b.from_mesh(o.data);__import__('bmesh').ops.remove_doubles(b,verts=b.verts,dist=.0005);b.to_mesh(o.data);b.free()
        m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,t/len(o.data.polygons));bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier='d');print('LO',o.name,len(o.data.polygons))
    bpy.ops.export_scene.gltf(filepath=O+n+'_xs.glb',export_format='GLB',export_yup=True,export_vertex_color='ACTIVE',export_texcoords=False,export_animations=False)
