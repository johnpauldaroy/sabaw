from lib import *
for n,t in(('jeep',2400),('trike',1700),('car',1100),('van',1100)):
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=OUT+n+'_lo.glb');o=[q for q in bpy.context.scene.objects if q.type=='MESH'][0]
    b=bmesh.new();b.from_mesh(o.data);bmesh.ops.remove_doubles(b,verts=b.verts,dist=.012);b.to_mesh(o.data);b.free();o.data.attributes.remove(o.data.attributes['custom_normal']) if 'custom_normal' in o.data.attributes else 0
    d=o.modifiers.new('d','DECIMATE');d.ratio=min(1,t/sum(len(p.vertices)-2 for p in o.data.polygons));bake_mods(o);o.data.shade_flat() if 0 else o.data.shade_smooth();o.data.set_sharp_from_angle(angle=.8);print(n,len(o.data.polygons),[a.name for a in o.data.color_attributes]);bpy.ops.export_scene.gltf(filepath=OUT+n+'_xs.glb',export_format='GLB',export_vertex_color='ACTIVE',export_texcoords=False)
