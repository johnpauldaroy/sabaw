import bpy,math,sys
sys.path.insert(0,'.')
from mathutils import Vector as V,Matrix
AX=Matrix.Rotation(math.pi/2,4,'X')
C={'scooter':((2.6,1.7,-2.7),(0,.97,-.06),1.02),'bike':((2.6,1.7,-2.7),(0,1.0,0),1.06),'bigbike':((2.6,1.7,-2.7),(0,.95,.0),1.04),'trike':((3.3,2.0,-3.6),(.12,.98,0),1.18),'jeep':((6.2,3.3,-8),(0,1.33,-.05),2.62)}
for n,(p,t,r) in C.items():
    bpy.ops.wm.open_mainfile(filepath=f'out/{n}.blend');sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=40;sc.cycles.use_denoising=True;sc.render.film_transparent=True;sc.render.resolution_x=320;sc.render.resolution_y=280;sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA';sc.view_settings.view_transform='Standard'
    w=sc.world;w.use_nodes=True;nt=w.node_tree;bg=nt.nodes.get('Background') or nt.nodes.new('ShaderNodeBackground');bg.inputs[0].default_value=(.8,.86,.95,1);bg.inputs[1].default_value=.75
    o=nt.nodes.get('World Output') or nt.nodes.new('ShaderNodeOutputWorld');nt.links.new(bg.outputs[0],o.inputs[0])
    l=bpy.data.lights.new('s','SUN');l.energy=3;l.color=(1,.94,.84);s=bpy.data.objects.new('s',l);sc.collection.objects.link(s);s.rotation_euler=(.8,.35,.5)
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=r*2.3;co=bpy.data.objects.new('c',c);sc.collection.objects.link(co);sc.camera=co;P=AX@V(p);T=AX@V(t);co.location=P;co.rotation_euler=(T-P).to_track_quat('-Z','Y').to_euler();sc.render.filepath=f'out/th_{n}.png';bpy.ops.render.render(write_still=True)
