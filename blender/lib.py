# small modelling kit on top of Blender. Everything is written in game axes: x right, y up, forward is -z.
import bpy,bmesh,math,os,sys,time
import numpy as np
from mathutils import Vector as V,Matrix,Euler,Quaternion
pi=math.pi
HERE=os.path.dirname(os.path.abspath(__file__));OUT=HERE+'/out/'
AX=Matrix.Rotation(pi/2,4,'X') # game -> blender
GROUP=['body'];PARTS={}
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True);PARTS.clear();GROUP[0]='body';M.clear()
def grp(n): GROUP[0]=n
M={}
ROLE={ # name: colour, roughness, metal
'paintA':('#d8321f',.28,.15),'paintB':('#fff3d6',.3,.1),'paintC':('#12707a',.3,.1),'chrome':('#dcdcd8',.16,1),'steel':('#9a9da0',.38,.9),'dark':('#26282b',.55,.1),'rubber':('#1b1b1d',.88,0),'seat':('#2b2422',.62,0),
'glass':('#27363d',.06,.2),'lens':('#fff6d8',.12,0),'red':('#e01b10',.18,0),'amber':('#ff8a14',.18,0),'wood':('#8a5a36',.7,0),'skin':('#a9704a',.55,0),'hair':('#17110f',.6,0),'white':('#f4f1ea',.4,0),'shirt':('#ffc933',.8,0),'trim':('#12707a',.75,0),'pants':('#12707a',.82,0),'sole':('#2f6bc4',.7,0),'helmet':('#0f6670',.2,.05),'strap':('#e9e4d8',.5,0),'lip':('#8a4a3a',.5,0),'sA':('#f4f1ea',.8,0),'sB':('#e5679a',.8,0),'sC':('#3f8f5f',.8,0),'sD':('#5b9bd6',.8,0),'sE':('#d9482f',.8,0),'skin2':('#c08a62',.55,0),'denim':('#34435f',.85,0),'mirror':('#a9c4cc',.05,1)}
def lin(h): return [((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in(1,3,5))]
def mat(n):
    if n not in M:
        c,r,m=ROLE[n];b=bpy.data.materials.new(n);b.use_nodes=True;p=b.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*lin(c),1);p.inputs['Roughness'].default_value=r;p.inputs['Metallic'].default_value=m;M[n]=b
    return M[n]
def put(verts,faces,role,sub=0,smooth=35,mats=None,mod=None):
    me=bpy.data.meshes.new('p');me.from_pydata([tuple(v) for v in verts],[],faces);me.validate()
    names=[role] if isinstance(role,str) else list(role)
    for n in names: me.materials.append(mat(n))
    if mats: me.polygons.foreach_set('material_index',mats)
    return add(me,sub,smooth,mod)
def add(me,sub=0,smooth=35,mod=None):
    if len(me.polygons)>1: b=bmesh.new();b.from_mesh(me);bmesh.ops.recalc_face_normals(b,faces=b.faces);b.to_mesh(me);b.free()
    o=bpy.data.objects.new(GROUP[0],me);bpy.context.scene.collection.objects.link(o)
    if mod: mod(o)
    if sub: m=o.modifiers.new('s','SUBSURF');m.levels=m.render_levels=sub
    bake_mods(o);o.data.shade_smooth()
    if smooth<180:o.data.set_sharp_from_angle(angle=math.radians(smooth))
    PARTS.setdefault(GROUP[0],[]).append(o);return o
def bake_mods(o):
    if not o.modifiers:return
    dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));old=o.data;o.modifiers.clear();o.data=me;bpy.data.meshes.remove(old)
def xf(o,m): o.data.transform(m);return o
def rot(rx=0,ry=0,rz=0): return Euler((rx,ry,rz),'XYZ').to_matrix().to_4x4()
def shift(n0,x=0,y=0,z=0,ry=0):
    for o in PARTS[GROUP[0]][n0:]: xf(o,Matrix.Translation((x,y,z))@rot(0,ry,0))
def mark(): return len(PARTS.get(GROUP[0],[]))
def move(o,x=0,y=0,z=0): return xf(o,Matrix.Translation((x,y,z)))
def mirror(f):
    for s in(-1,1): f(s)
# --- shapes
def se(w,h,n=16,e=2.6,cx=0,cy=0): # superellipse ring
    r=[]
    for i in range(n):
        a=2*pi*(i+.5)/n;c,s=math.cos(a),math.sin(a);r.append((cx+w*math.copysign(abs(c)**(2/e),c),cy+h*math.copysign(abs(s)**(2/e),s)))
    return r
def loft(rings,role,sub=1,cap=True,smooth=50,matf=None,closed=False):
    n=len(rings[0]);v=[p for r in rings for p in r];f=[];mi=[];names=[role] if isinstance(role,str) else list(role);m=len(rings)
    for i in range(m if closed else m-1):
        for j in range(n):
            a=i*n+j;b=i*n+(j+1)%n;c=((i+1)%m)*n+(j+1)%n;d=((i+1)%m)*n+j;f.append((a,b,c,d));mi.append(matf(i,j) if matf else 0)
    if cap and not closed: f.append(tuple(range(n-1,-1,-1)));f.append(tuple(range((m-1)*n,m*n)));mi+=[0,0]
    return put(v,f,names,sub,smooth,mi)
def loftz(secs,role,n=16,e=2.6,**k): # secs: z, half width, y bottom, y top, [exponent, x offset]
    return loft([[(x,y,s[0]) for x,y in se(s[1],(s[3]-s[2])/2,n,s[4] if len(s)>4 else e,s[5] if len(s)>5 else 0,(s[2]+s[3])/2)] for s in secs],role,**k)
def lofty(secs,role,n=16,e=2.6,**k): # secs: y, half width, z front, z back
    return loft([[(x,s[0],z) for x,z in se(s[1],abs(s[3]-s[2])/2,n,s[4] if len(s)>4 else e,s[5] if len(s)>5 else 0,(s[2]+s[3])/2)] for s in secs],role,**k)
def lathe(pr,role,n=24,at=(0,0,0),axis='x',smooth=40,sub=0): # profile: (radius, along)
    v=[];f=[];m=len(pr)
    for i in range(n):
        a=2*pi*i/n
        for r,h in pr:
            c,s=r*math.cos(a),r*math.sin(a);p=(h,c,s) if axis=='x' else (c,h,s) if axis=='y' else (c,s,h);v.append((p[0]+at[0],p[1]+at[1],p[2]+at[2]))
    for i in range(n):
        for j in range(m-1): f.append((i*m+j,((i+1)%n)*m+j,((i+1)%n)*m+j+1,i*m+j+1))
    o=put(v,f,role,sub,smooth);b=bmesh.new();b.from_mesh(o.data);bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-5);bmesh.ops.recalc_face_normals(b,faces=b.faces);b.to_mesh(o.data);b.free();return o
def spline(p,k=6,closed=False):
    p=[V(q) for q in p];n=len(p)
    if n<3 and not closed:return p
    o=[]
    for i in range(n if closed else n-1):
        a,b,c,d=(p[(i-1)%n],p[i],p[(i+1)%n],p[(i+2)%n]) if closed else (p[max(0,i-1)],p[i],p[i+1],p[min(n-1,i+2)])
        for t in range(k): t/=k;o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    if not closed:o.append(p[-1])
    return o
def tube(p,r,role,n=8,k=5,closed=False,cap=True):
    q=spline(p,k,closed);m=len(q);R=r if callable(r) else (lambda t:r);rings=[];up=V((0,1,0));prev=None
    for i in range(m):
        t=(q[(i+1)%m]-q[(i-1)%m]) if closed else (q[min(m-1,i+1)]-q[max(0,i-1)]);t.normalize()
        if prev is None: u=t.cross(V((0,1,0)) if abs(t.y)<.9 else V((1,0,0))).normalized()
        else: u=(prev-t*prev.dot(t)).normalized()
        prev=u;w=t.cross(u);rr=R(i/max(1,m-1));rings.append([tuple(q[i]+(u*math.cos(2*pi*j/n)+w*math.sin(2*pi*j/n))*rr) for j in range(n)])
    return loft(rings,role,0,cap,60,closed=closed)
def box(w,h,d,role,at=(0,0,0),b=.02,r=(0,0,0),seg=2):
    me=bpy.data.meshes.new('b');bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=(w,h,d),verts=bm.verts)
    if b: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(b,min(w,h,d)*.49),segments=seg,profile=.5,affect='EDGES')
    bm.transform(Matrix.Translation(at)@rot(*r));bm.to_mesh(me);bm.free();me.materials.append(mat(role));return add(me,0,40)
def ball(r,role,at=(0,0,0),s=(1,1,1),ro=(0,0,0),u=16,v=10):
    me=bpy.data.meshes.new('b');bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=u,v_segments=v,radius=r);bm.transform(Matrix.Translation(at)@rot(*ro)@Matrix.Diagonal((*s,1))@Matrix.Rotation(-pi/2,4,'X'));bm.to_mesh(me);bm.free();me.materials.append(mat(role));return add(me,0,180)
def plate(pts,w,role,at=(0,0,0),b=.02,axis='x',k=5,raw=False): # flat outline given thickness w; axis x: points are (z,y)
    q=[(p.x,p.y) for p in (spline([(a,c,0) for a,c in pts],k,True) if not raw else [V((*p,0)) for p in pts])]
    me=bpy.data.meshes.new('b');bm=bmesh.new();f=lambda p,h:(h,p[1],p[0]) if axis=='x' else (p[0],p[1],h) if axis=='z' else (p[0],h,p[1])
    vs=[bm.verts.new(f(p,-w/2)) for p in q];fc=bm.faces.new(vs);ex=bmesh.ops.extrude_face_region(bm,geom=[fc]);nv=[g for g in ex['geom'] if isinstance(g,bmesh.types.BMVert)];off=V(f((0,0),w))-V(f((0,0),0));bmesh.ops.translate(bm,verts=nv,vec=off);bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    if b:
        ed=[e for e in bm.edges if len(e.link_faces)==2 and e.calc_face_angle(0)>1.2 and any(len(l.verts)>4 for l in e.link_faces)];bmesh.ops.bevel(bm,geom=ed,offset=b,segments=2,profile=.5,affect='EDGES')
    bmesh.ops.triangulate(bm,faces=[x for x in bm.faces if len(x.verts)>4]);bm.transform(Matrix.Translation(at));bm.to_mesh(me);bm.free();me.materials.append(mat(role));return add(me,0,35)
def blob(caps,role,vox=.012,smooth=6,tri=2500): # organic solid: list of (a, b, ra, rb) limbs melted together
    bm=bmesh.new()
    for c in caps:
        a,b,ra,rb=V(c[0]),V(c[1]),c[2],c[3];s=c[4] if len(c)>4 else (1,1,1);d=b-a;L=d.length;q=V((0,1,0)).rotation_difference(d) if L>1e-6 else Quaternion();n=14;P=[]
        for i in range(6): t=-pi/2+pi/2*i/5;P.append((ra*math.cos(t),ra*math.sin(t)))
        for i in range(6): t=pi/2*i/5;P.append((rb*math.cos(t),L+rb*math.sin(t)))
        rows=[]
        for r,h in P: rows.append([bm.verts.new(a+q@V((r*s[0]*math.cos(2*pi*j/n),h,r*s[2]*math.sin(2*pi*j/n)))) for j in range(n)])
        for i in range(len(rows)-1):
            for j in range(n): bm.faces.new((rows[i][j],rows[i+1][j],rows[i+1][(j+1)%n],rows[i][(j+1)%n]))
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new('b');bm.to_mesh(me);bm.free();me.materials.append(mat(role))
    def mod(o):
        r=o.modifiers.new('r','REMESH');r.mode='VOXEL';r.voxel_size=vox;r.use_smooth_shade=True;m=o.modifiers.new('m','SMOOTH');m.factor=.5;m.iterations=smooth;bake_mods(o)
        c=sum(len(p.vertices)-2 for p in o.data.polygons)
        if c>tri: d=o.modifiers.new('d','DECIMATE');d.ratio=tri/c
    o=add(me,0,180,mod)
    if not o.data.materials:o.data.materials.append(mat(role))
    return o
def text(s,size,role,at,r=(0,0,0),d=.006,onto=None,off=.004):
    c=bpy.data.curves.new('t','FONT');c.body=s;c.size=size;c.align_x='CENTER';c.align_y='CENTER';c.font=bpy.data.fonts.load(HERE+'/lilita.ttf',check_existing=True);c.resolution_u=3;t=bpy.data.objects.new('t',c);bpy.context.scene.collection.objects.link(t)
    dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(t.evaluated_get(dg));bpy.data.objects.remove(t);me.materials.clear();me.materials.append(mat(role))
    if onto: # finer triangles so letters follow a curved surface
        b=bmesh.new();b.from_mesh(me);bmesh.ops.triangulate(b,faces=b.faces);bmesh.ops.subdivide_edges(b,edges=[e for e in b.edges if e.calc_length()>size*.18],cuts=2);bmesh.ops.triangulate(b,faces=b.faces);b.to_mesh(me);b.free()
    me.transform(Matrix.Translation(at)@rot(*r));n=(rot(*r)@V((0,0,1)))
    if onto:
        from mathutils.bvhtree import BVHTree
        t2=BVHTree.FromPolygons([v.co[:] for v in onto.vertices],[p.vertices[:] for p in onto.polygons])
        for v in me.vertices:
            loc,nn,_,_=t2.ray_cast(v.co+n*.5,-n)
            if loc:v.co=loc+n*off
    o=add(me,0,180)
    b=bmesh.new();b.from_mesh(o.data)
    bm_n=sum((f.normal*f.calc_area() for f in b.faces),V())
    if bm_n.dot(n)<0: bmesh.ops.reverse_faces(b,faces=b.faces)
    b.to_mesh(o.data);b.free();return o
def wheel(r,w,at,hub='steel',spokes=5,disc=True,tread=28,fat=.3):
    x,y,z=at;t=r*fat;pr=[(r-t,-w*.42),(r-t*.62,-w*.5),(r-t*.22,-w*.47),(r-t*.04,-w*.28),(r,0),(r-t*.04,w*.28),(r-t*.22,w*.47),(r-t*.62,w*.5),(r-t,w*.42)];lathe(pr,'rubber',32,at,smooth=60)
    R=r-t;lathe([(R*.82,-w*.3),(R*.9,-w*.42),(R*1.02,-w*.44),(R*1.03,-w*.38),(R*.88,-w*.2),(R*.88,w*.2),(R*1.03,w*.38),(R*1.02,w*.44),(R*.9,w*.42),(R*.82,w*.3),(R*.82,-w*.3)],hub,28,at,smooth=35)
    lathe([(0,-w*.52),(R*.16,-w*.52),(R*.22,-w*.4),(R*.22,w*.4),(R*.16,w*.52),(0,w*.52)],'dark',14,at)
    for i in range(spokes):
        a=2*pi*i/spokes;o=box(w*.34,R*.72,R*.17,hub,(0,R*.52,0),.008);xf(o,Matrix.Translation(at)@rot(a))
    if disc: lathe([(R*.3,w*.5),(R*.66,w*.5),(R*.66,w*.56),(R*.3,w*.56)],'chrome',24,at)
    for i in range(tread): # tread blocks
        a=2*pi*i/tread
        for s in(-1,1): o=box(w*.34,.008,r*.13,'rubber',(s*w*.22,r-.0075,0),0,(0,s*.5,0));xf(o,Matrix.Translation(at)@rot(a+(s>0)*pi/tread))
def carwheel(r,w,at,hub='chrome',s=1,holes=6):
    x,y,z=at;lathe([(r*.6,-w*.46),(r*.78,-w*.5),(r*.95,-w*.46),(r,-w*.3),(r,w*.3),(r*.95,w*.46),(r*.78,w*.5),(r*.6,w*.46)],'rubber',30,at,smooth=40)
    lathe([(r*.62,s*w*.47),(r*.57,s*w*.5),(r*.52,s*w*.36),(r*.3,s*w*.2),(r*.26,s*w*.34),(r*.12,s*w*.42),(0,s*w*.44)],hub,24,at,smooth=30);lathe([(0,-s*w*.4),(r*.62,-s*w*.4)],'dark',16,at)
    for i in range(holes): a=2*pi*i/holes;ball(r*.055,'dark',(x+s*w*.3,y+math.cos(a)*r*.41,z+math.sin(a)*r*.41),(.5,1,1),u=8,v=6);ball(r*.03,'steel',(x+s*w*.35,y+math.cos(a+.5)*r*.2,z+math.sin(a+.5)*r*.2),u=6,v=4)
# --- finish: join groups, bake soft shading into vertex colours, save .blend and .glb
def finish(name,pivots={},samples=48,floor=True,render=None,dist=.6,lo=None):
    sc=bpy.context.scene;objs={}
    for g,l in PARTS.items():
        bpy.ops.object.select_all(action='DESELECT')
        for o in l:o.select_set(True)
        bpy.context.view_layer.objects.active=l[0];bpy.ops.object.join();o=l[0];o.name=o.data.name=g;p=V(pivots.get(g,(0,0,0)));o.data.transform(AX@Matrix.Translation(-p));o.matrix_world=Matrix.Translation(AX@p);objs[g]=o
        b=bmesh.new();b.from_mesh(o.data);bmesh.ops.triangulate(b,faces=b.faces);b.to_mesh(o.data);b.free()
        a=o.data.color_attributes.new('Color','BYTE_COLOR','POINT');o.data.color_attributes.active_color=a;a.data.foreach_set('color',[1.0]*(len(a.data)*4))
    sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=samples
    w=bpy.data.worlds.new('w');sc.world=w;w.light_settings.distance=dist
    pl=None
    if floor: me=bpy.data.meshes.new('f');me.from_pydata([(-9,-9,0),(9,-9,0),(9,9,0),(-9,9,0)],[],[(0,1,2,3)]);pl=bpy.data.objects.new('floor',me);sc.collection.objects.link(pl)
    t=time.time()
    for g,o in objs.items():
        bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.bake(type='AO',target='VERTEX_COLORS')
        a=o.data.color_attributes['Color'];n=len(a.data);c=np.empty(n*4,'f');a.data.foreach_get('color',c);c=c.reshape(-1,4);e=np.empty(len(o.data.edges)*2,'i');o.data.edges.foreach_get('vertices',e);e=e.reshape(-1,2)
        x=c[:,0].copy()
        for _ in range(1): s=x.copy();k=np.ones(n);np.add.at(s,e[:,0],x[e[:,1]]);np.add.at(s,e[:,1],x[e[:,0]]);np.add.at(k,e[:,0],1);np.add.at(k,e[:,1],1);x=s/k
        x=np.clip(.22+.86*x**.9,0,1);c[:,:3]=x[:,None];c[:,3]=1;a.data.foreach_set('color',c.ravel())
        print(name,g,'tris',len(o.data.polygons),'verts',n,'ao',round(float(x.min()),2),round(float(x.mean()),2))
    if pl: bpy.data.objects.remove(pl)
    # show the baked shading in Blender too
    for m in M.values():
        nt=m.node_tree;p=nt.nodes['Principled BSDF'];col=p.inputs['Base Color'].default_value[:];vc=nt.nodes.new('ShaderNodeVertexColor');vc.layer_name='Color';mx=nt.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;mx.inputs[6].default_value=col;nt.links.new(vc.outputs[0],mx.inputs[7]);nt.links.new(mx.outputs[2],p.inputs['Base Color'])
    bpy.ops.export_scene.gltf(filepath=OUT+name+'.glb',export_format='GLB',export_yup=True,export_apply=False,export_vertex_color='ACTIVE',export_texcoords=False,export_animations=False,export_materials='EXPORT')
    print(name,'glb KB',os.path.getsize(OUT+name+'.glb')//1024,'bake s',round(time.time()-t));bpy.ops.wm.save_as_mainfile(filepath=OUT+name+'.blend',compress=True)
    if render: shot(name,render)
    if lo: low(name,objs,lo)
def shot(name,views,size=(620,620),samples=24):
    sc=bpy.context.scene;w=sc.world;w.use_nodes=True;bg=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground');bg.inputs[0].default_value=(.62,.74,.9,1);bg.inputs[1].default_value=.75
    if not w.node_tree.nodes.get('World Output'): o=w.node_tree.nodes.new('ShaderNodeOutputWorld');w.node_tree.links.new(bg.outputs[0],o.inputs[0])
    me=bpy.data.meshes.new('f');me.from_pydata([(-30,-30,0),(30,-30,0),(30,30,0),(-30,30,0)],[],[(0,1,2,3)]);f=bpy.data.objects.new('floor',me);sc.collection.objects.link(f);g=bpy.data.materials.new('g');g.use_nodes=True;g.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.32,.31,.3,1);me.materials.append(g)
    l=bpy.data.lights.new('s','SUN');l.energy=3.4;l.angle=.05;l.color=(1,.93,.82);s=bpy.data.objects.new('s',l);sc.collection.objects.link(s);s.rotation_euler=(.75,.35,.6)
    c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);sc.collection.objects.link(co);sc.camera=co;sc.render.resolution_x,sc.render.resolution_y=size;sc.cycles.samples=samples;sc.cycles.use_denoising=True;sc.view_settings.view_transform='AgX'
    for i,(p,t,fv) in enumerate(views):
        P=AX@V(p);T=AX@V(t);co.location=P;co.rotation_euler=(T-P).to_track_quat('-Z','Y').to_euler();c.angle=math.radians(fv);sc.render.filepath=f'{OUT}{name}_{i}.png';bpy.ops.render.render(write_still=True)

def low(name,objs,ratio): # one light copy for street traffic
    for o in list(bpy.context.scene.objects):
        if o not in objs.values(): bpy.data.objects.remove(o)
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs.values(): o.data.transform(o.matrix_world);o.matrix_world=Matrix.Identity(4);o.select_set(True)
    o=objs['body'];bpy.context.view_layer.objects.active=o;bpy.ops.object.join();d=o.modifiers.new('d','DECIMATE');d.ratio=ratio;d.use_collapse_triangulate=True;bake_mods(o);print(name,'lo tris',len(o.data.polygons))
    bpy.ops.export_scene.gltf(filepath=OUT+name+'_lo.glb',export_format='GLB',export_vertex_color='ACTIVE',export_texcoords=False,export_animations=False);print('KB',os.path.getsize(OUT+name+'_lo.glb')//1024)

def decal(pts,role,onto,d,off=.008,cell=.07): # window glass laid on a curved shell; d = direction to look from
    from mathutils.bvhtree import BVHTree
    b=bmesh.new();b.faces.new([b.verts.new(p) for p in pts])
    for ax in(0,1,2):
        q=[p[ax] for p in pts];n=int((max(q)-min(q))/cell)
        for i in range(1,n+1):
            c=[0,0,0];c[ax]=min(q)+(max(q)-min(q))*i/(n+1);no=[0,0,0];no[ax]=1;bmesh.ops.bisect_plane(b,geom=b.verts[:]+b.edges[:]+b.faces[:],plane_co=c,plane_no=no)
    d=V(d).normalized();t=BVHTree.FromPolygons([v.co[:] for v in onto.data.vertices],[p.vertices[:] for p in onto.data.polygons])
    for v in b.verts:
        h,n,_,_=t.ray_cast(v.co+d*2,-d)
        if h:v.co=h+(n if n.dot(d)>0 else -n)*.016
    me=bpy.data.meshes.new('g');b.to_mesh(me);b.free();me.materials.append(mat(role));o=add(me,0,180);b=bmesh.new();b.from_mesh(o.data)
    if sum((f.normal*f.calc_area() for f in b.faces),V()).dot(d)<0: bmesh.ops.reverse_faces(b,faces=b.faces)
    b.to_mesh(o.data);b.free();return o
