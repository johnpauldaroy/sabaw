# Dinagyang dancers: three costumes in two poses each, and a drummer. Light enough for a street full of them.
from street import *
ROLE.update({'f1':('#e4322b',.7,0),'f2':('#ffc21f',.7,0),'f3':('#14a08e',.7,0),'f4':('#fff4dc',.7,0),'f5':('#ef4f9a',.7,0),'f6':('#2f62d0',.7,0),'f7':('#f5791f',.7,0),'gold':('#e8b23a',.35,.6),'rope':('#caa264',.8,0),'drum':('#fbf3e2',.6,0),'ti':('#7a5236',.7,0)})
def spin(pr,*a): return lathe([(r,y) for y,r in pr],*a) # profile as (height, radius)
def feather(c,ang,l,w,role,z=.0): # a flat pointed feather from c, turned by ang around the z axis
    d=V((math.sin(ang),math.cos(ang),0));s=V((d.y,-d.x,0));c=V(c)+V((0,0,z));t=.012
    v=[c,c+d*l*.62+s*w,c+d*l,c+d*l*.62-s*w,c+d*l*.55+V((0,0,-t)),c+d*l*.55+V((0,0,t))]
    put(v,[(0,1,4),(1,2,4),(2,3,4),(3,0,4),(1,0,5),(2,1,5),(3,2,5),(0,3,5)],role,0,0)
def dancer(a,b,c,skin,up):
    hands={-1:(-.34,1.62,-.1),1:(.36,1.34,-.2)} if up else {-1:(-.4,1.12,-.22),1:(.3,1.68,-.06)}
    feet={-1:(-.13,.16 if up else 0,-.16 if up else .05),1:(.13,0 if up else .16,.05 if up else -.16)}
    ROLE['shirt']=ROLE[a];ROLE['pants']=ROLE[b];M.pop('shirt',None);M.pop('pants',None)
    person((0,.84,0),.04,hands,feet,1,detail=False,helmet=False,hairstyle=0,skin=skin,grip=True,knee=.3,elbow=(1,-.3,.1))
    # headdress: a fan of feathers with a gold band
    h=(0,1.56,.02)
    for i in range(9): q=(i-4)*.33;feather(h,q,.56-.02*abs(i-4),.062,[a,b,c][i%3],.03)
    for i in range(6): q=(i-2.5)*.4;feather(h,q,.36,.05,[c,a][i%2],-.02)
    spin([(0,.1),(.0,.115),(.05,.118),(.05,.1)],'gold',12,(0,1.53,-.015),'y')
    # collar, skirt of strips, cuffs
    spin([(0,.08),(-.05,.19),(-.09,.235),(-.075,.235),(.0,.1)],b,14,(0,1.36,.0),'y')
    n=16
    for i in range(n):
        t=2*pi*i/n;d=V((math.cos(t),0,math.sin(t)));s=V((-d.z,0,d.x));p=V((0,.93,0))
        v=[p+d*.15-s*.034,p+d*.15+s*.034,V((0,.5,0))+d*.3+s*.062,V((0,.5,0))+d*.3-s*.062];w=[x-d*.012 for x in v]
        put(v+w,[(0,1,2,3),(7,6,5,4),(3,2,6,7)],[a,c,b][i%3],0,0)
    spin([(0,.15),(.05,.155),(.05,.14)],'gold',14,(0,.91,0),'y')
    for s in(-1,1): f=V(feet[s]);[feather(f+V((0,.13,.05)),q+pi,.12,.035,[a,b][k%2]) for k,q in enumerate((-.7,0,.7))]
    # shield on the left hand, stick on the right
    q=V(hands[-1])+V((0,0,-.09));o=spin([(0,0),(.012,.2),(-.0,.215),(-.02,.2),(-.02,0)],a,14,(0,0,0),'y');xf(o,Matrix.Translation(q)@rot(-pi/2,0,0))
    for r,m,z in((.13,c,-.014),(.07,'gold',-.02)): o=spin([(0,0),(.012,r*.7),(0,r)],m,12,(0,0,0),'y');xf(o,Matrix.Translation(q+V((0,0,z)))@rot(-pi/2,0,0))
    p=V(hands[1]);tube([p+V((-.03,-.42,.08)),p+V((.04,.5,-.08))],.014,'rope',5,1);feather(p+V((.04,.46,-.08)),.1,.2,.045,c)
def drummer():
    ROLE['shirt']=ROLE['f1'];ROLE['pants']=ROLE['j1'];M.pop('shirt',None);M.pop('pants',None)
    person((0,.84,0),.0,{-1:(-.2,1.12,-.34),1:(.2,1.02,-.36)},{-1:(-.13,0,-.06),1:(.13,0,.08)},1,detail=False,helmet=False,cap='f2',hairstyle=0,skin='skin',knee=.2,elbow=(1,-.4,.1))
    o=spin([(0,0),(0,.25),(.02,.262),(.04,.255),(.3,.255),(.32,.262),(.34,.25),(.34,0)],'ti',18,(0,0,0),'y');xf(o,Matrix.Translation((0,.62,-.36)))
    for y,m in((.625,'f1'),(.925,'f1')): spin([(0,.262),(.035,.262),(.035,.25),(0,.25)],m,18,(0,y,-.36),'y')
    spin([(0,0),(0,.245)],'drum',18,(0,.966,-.36),'y')
    for s in(-1,1): tube([(s*.2,1.12 if s<0 else 1.02,-.34),(s*.07,1.0,-.42)],.014,'rope',5,1);ball(.03,'drum',(s*.07,1.0,-.42),u=8,v=6);tube([(s*.1,1.3,-.12),(s*.2,.95,-.3)],.018,'f2',5,1)
K=[('f1','f2','f3','skin'),('f6','f7','f2','skin2'),('f5','f3','f2','skin')]
if __name__=='__main__':
    reset();F=[]
    for k,(a,b,c,s) in enumerate(K):
        for u in(1,0): F.append(('d%d%s'%(k,'ab'[1-u]),lambda a=a,b=b,c=c,s=s,u=u:dancer(a,b,c,s,u)))
    F.append(('drum',drummer))
    for n,f in F: grp(n);f();shift(0,0,0,0)
    for i,(n,f) in enumerate(F):
        for o in PARTS[n]: xf(o,Matrix.Translation((i*1.5-4.5,0,0)))
    finish('tribe',{},samples=32,dist=.4,render=[((1.6,2.1,-9),(0,1.0,0),52)])
    for i,(n,f) in enumerate(F):
        o=bpy.data.objects[n];o.data.transform(Matrix.Translation((-(i*1.5-4.5),0,0)));d=o.modifiers.new('d','DECIMATE');d.ratio=min(1,1900/len(o.data.polygons));bake_mods(o);print(n,len(o.data.polygons))
    for o in list(bpy.context.scene.objects):
        if o.name not in [n for n,_ in F]: bpy.data.objects.remove(o)
    bpy.ops.export_scene.gltf(filepath=OUT+'tribe.glb',export_format='GLB',export_yup=True,export_vertex_color='ACTIVE',export_texcoords=False,export_animations=False)
