# People on the sidewalk: six light figures in one file.
from customers import *
ROLE.update({'w1':('#e9e4d8',.8,0),'w2':('#c8452f',.8,0),'w3':('#2f6a9c',.8,0),'w4':('#e0a93a',.8,0),'w5':('#7d9a6a',.8,0),'w6':('#d98aa6',.8,0),'j1':('#3a4a66',.85,0),'j2':('#4a4038',.85,0),'j3':('#6d6a5e',.85,0),'straw':('#d9bd7a',.8,0),'umb':('#c23a5a',.6,0),'umb2':('#f0d9c0',.6,0),'bag':('#26374f',.7,0)})
def stand(shirt,skin,legc,hair=0,cap=False,step=.16,hands=None,skirt=None,long=False):
    ROLE['shirt']=ROLE[shirt];ROLE['pants']=ROLE[legc];M.pop('shirt',None);M.pop('pants',None)
    person((0,.84,0),.02,hands or {-1:(-.24,.86,-.08),1:(.24,.86,.06)},{-1:(-.09,0,-step),1:(.09,0,step)},1,detail=False,helmet=False,cap=cap,hairstyle=hair,skin=skin,grip=False,knee=.08,elbow=(.25,-.2,1))
    if skirt: dress([(.42,.2,.18,0,.06),(.6,.185,.16,0,.03),(.8,.16,.13,0,0),(.92,.13,.11,0,0)],skirt,20,0,6,sub=0)
    if long: [blob([((x,.8,0),(x,.45,z*.5),.085,.075),((x,.45,z*.5),(x,.08,z),.07,.055)],legc,.025,3,260) for x,z in((-.09,-step),(.09,step))]
def p0(): stand('w2','skin','j1',0,step=.2)
def p1(): stand('w6','skin2','j2',1,skirt='w3')
def p2(): stand('w1','skin','j1',0,long=True,step=.12);blob([((-.08,1.2,.17),(.08,1.2,.17),.09,.09),((-.08,1.02,.18),(.08,1.02,.18),.1,.1)],'bag',.025,3,260)
def p3(): stand('w5','skin','j3',0,long=True,step=.05);lathe([(0,.1),(.09,.095),(.11,.02),(.24,-.02),(.24,-.03),(.1,.0),(0,.0)],'straw',14,(0,1.66,0),'y')
def p4(): stand('w4','skin2','j3',1,skirt='w2',hands={-1:(-.24,.86,-.05),1:(.2,1.2,-.24)});tube([(.2,1.15,-.24),(.1,2.08,-.12)],.012,'steel',5,1);v=[(.1,2.16,-.12)]+[(.1+.58*math.cos(a),1.94-.03*(i%2),-.12+.58*math.sin(a)) for i,a in enumerate([2*pi*j/16 for j in range(16)])];put(v,[(0,1+i,1+(i+1)%16) for i in range(16)]+[(0,1+(i+1)%16,1+i) for i in range(16)],['umb','umb2'],0,0,[(i//2)%2 for i in range(16)]*2)
def p5(): stand('w3','skin','j1',0,cap='w2',step=.03,hands={-1:(-.12,1.12,-.24),1:(.2,.88,.0)})
if __name__=='__main__':
    reset()
    for i,f in enumerate((p0,p1,p2,p3,p4,p5)): grp('p%d'%i);f();shift(0,0,0,0)
    for i in range(6):
        for o in PARTS['p%d'%i]: xf(o,Matrix.Translation((i*1.6-4,0,0)))
    finish('street',{},samples=32,dist=.4,render=[((1.6,1.9,-8),(0,.95,0),52)])
    for i in range(6):
        o=bpy.data.objects['p%d'%i];o.data.transform(Matrix.Translation((-(i*1.6-4),0,0)));d=o.modifiers.new('d','DECIMATE');d.ratio=min(1,1500/len(o.data.polygons));bake_mods(o);print(i,len(o.data.polygons))
    for o in list(bpy.context.scene.objects):
        if not o.name.startswith('p'): bpy.data.objects.remove(o)
    bpy.ops.export_scene.gltf(filepath=OUT+'street.glb',export_format='GLB',export_yup=True,export_vertex_color='ACTIVE',export_texcoords=False,export_animations=False)
