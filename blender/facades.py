# Building fronts, shopfronts and leaves, modelled and rendered in Blender, then used as textures in the game.
from lib import *
import random
def setup(w,h,px,py,cx,cy,sun=2.2,sky=1.0,alpha=False,samples=72):
    for l in PARTS.values():
        for o in l: xf(o,AX)
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=samples;sc.cycles.use_denoising=True;sc.render.resolution_x,sc.render.resolution_y=px,py;sc.view_settings.view_transform='Standard';sc.render.film_transparent=alpha
    wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;nt=wd.node_tree;bg=nt.nodes.get('Background') or nt.nodes.new('ShaderNodeBackground');bg.inputs[0].default_value=(.93,.96,1,1);bg.inputs[1].default_value=sky;o=nt.nodes.get('World Output') or nt.nodes.new('ShaderNodeOutputWorld');nt.links.new(bg.outputs[0],o.inputs[0])
    if sun: l=bpy.data.lights.new('s','SUN');l.energy=sun;l.angle=.12;l.color=(1,.95,.86);s=bpy.data.objects.new('s',l);sc.collection.objects.link(s);d=AX@V((.45,-.8,.9)) if 0 else AX.to_3x3()@V((-.42,-.62,-.66));s.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=max(w,h*px/py if px>=py else h) if px>=py else h;co=bpy.data.objects.new('c',c);sc.collection.objects.link(co);sc.camera=co;co.location=AX@V((cx,cy,12));co.rotation_euler=((AX@V((cx,cy,0)))-co.location).to_track_quat('-Z','Y').to_euler();c.clip_end=50
    sc.render.pixel_aspect_x=1;sc.render.pixel_aspect_y=1
def go(name): sc=bpy.context.scene;sc.render.filepath=f'{OUT}f_{name}.png';bpy.ops.render.render(write_still=True)
def noisy(role,col,rough=.85,amt=.12,scale=3,stain=0): # wall plaster with stains running down
    m=mat(role);nt=m.node_tree;p=nt.nodes['Principled BSDF'];p.inputs['Roughness'].default_value=rough
    tc=nt.nodes.new('ShaderNodeNewGeometry');mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(scale*2.2,1,scale*.28 if stain else scale*2);nt.links.new(tc.outputs['Position'],mp.inputs[0]);n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=1.4;n.inputs['Detail'].default_value=7;nt.links.new(mp.outputs[0],n.inputs['Vector'])
    r=nt.nodes.new('ShaderNodeValToRGB');c=lin(col);r.color_ramp.elements[0].position=.3;r.color_ramp.elements[1].position=.62;r.color_ramp.elements[0].color=(*[q*(1-amt*2.2) for q in c],1);r.color_ramp.elements[1].color=(*c,1);nt.links.new(n.outputs[0],r.inputs[0]);nt.links.new(r.outputs[0],p.inputs['Base Color'])
ROLE.update({'wall':('#efece4',.85,0),'trimw':('#f6f3ec',.7,0),'alum':('#d9dcdc',.35,.6),'pane':('#3f5661',.08,.35),'curt':('#d9cbb0',.9,0),'curt2':('#a9b9b0',.9,0),'iron':('#ecebe4',.5,0),'acw':('#e8e6df',.5,0),'acd':('#4b4f50',.6,0),'timber':('#6a4a34',.7,0),'capiz':('#e2dbc4',.3,0),'capiz2':('#c9c0a4',.3,0),'pot':('#b0573a',.8,0),'leafa':('#4c7a35',.6,0),'leafb':('#6f9c46',.6,0),'dimw':('#8c867a',.9,0),'warm':('#ffd99a',.6,0),'shut':('#b3bab8',.45,.5),'cream':('#f1e2c2',.8,0),'blue':('#2f66b0',.5,0),'green':('#2f8a5a',.5,0),'yel':('#f2bd2e',.5,0),'tile':('#c9b49a',.6,0),'inner':('#7d6a55',.9,0)})
def base(): reset();random.seed(7)
def wallp(w,h,holes,role='wall',z=0,t=.25): # wall with window holes: built from strips
    xs=sorted({-w/2,w/2,*[q for a in holes for q in(a[0],a[2])]});ys=sorted({0,h,*[q for a in holes for q in(a[1],a[3])]})
    for i in range(len(xs)-1):
        for j in range(len(ys)-1):
            cx,cy=(xs[i]+xs[i+1])/2,(ys[j]+ys[j+1])/2
            if not any(a[0]<cx<a[2] and a[1]<cy<a[3] for a in holes): box(xs[i+1]-xs[i],ys[j+1]-ys[j],t,role,(cx,cy,z-t/2),0)
def window(x0,y0,x1,y1,n=2,curt=True,frame='alum',grille=False,jal=False,z=-.16):
    w=x1-x0;h=y1-y0;cx=(x0+x1)/2;cy=(y0+y1)/2;box(w,h,.02,'pane',(cx,cy,z-.05),0);
    if curt:
        for s in(-1,1):
            q=random.choice(['curt','curt2']);k=w*(.18+random.random()*.22);n2=8;pts=[(x0 if s<0 else x1-k)+k*i/n2 for i in range(n2+1)];put([(p,y,z-.032+(.006 if i%2 else -.006)) for y in(y0,y1) for i,p in enumerate(pts)],[(i,i+1,n2+2+i,n2+1+i) for i in range(n2)],q,0,180)
    f=.045
    for X in[x0+f/2+(w-f)*i/n for i in range(n+1)]: box(f,h,.05,frame,(X,cy,z),.005)
    for Y in(y0+f/2,y1-f/2): box(w,f,.05,frame,(cx,Y,z),.005)
    if jal:
        for i in range(int(h/.075)): box(w-.06,.062,.008,'alum',(cx,y0+.05+i*.075,z+.02),0,(.7,0,0))
    box(w+.14,.06,.2,'trimw',(cx,y0-.03,.0),.01)
    if grille:
        for i in range(int(w/.13)+1): tube([(x0+i*.13+.02,y0,.06),(x0+i*.13+.02,y1,.06)],.008,'iron',5)
        for i in range(4): tube([(x0,y0+h*i/3,.065),(x1,y0+h*i/3,.065)],.008,'iron',5)
def acu(x,y): box(.66,.44,.4,'acw',(x,y,.16),.03);lathe([(0,.0),(.17,0),(.18,.01)],'acd',20,(x-.1,y,.365),'z');[lathe([(.03+i*.03,.0),(.036+i*.03,.004),(.042+i*.03,0)],'acw',20,(x-.1,y,.37),'z') for i in range(5)];[box(.14,.012,.01,'acd',(x+.21,y-.13+i*.04,.365),0) for i in range(7)];box(.7,.03,.36,'steel',(x,y-.24,.18),0)
def plant(x,y,z,s=.2):
    lathe([(0,0),(s*.5,0),(s*.62,s*.75),(s*.68,s*.8),(s*.5,s*.8),(0,s*.7)],'pot',14,(x,y,z),'y')
    for i in range(26): a=random.random()*6.28;e=.3+random.random()*1.0;l=s*(1+random.random()*1.1);c,sn=math.cos(a),math.sin(a);p=V((x,y+s*.75,z));q=p+V((c*l*math.cos(e),l*math.sin(e),sn*l*math.cos(e)));w=V((-sn,0,c))*s*.13;m=(p+q)/2+V((0,s*.15,0));put([p,m+w,q,m-w],[(0,1,2,3)],random.choice(['leafa','leafb']),0,180)
def tiles(f,nx=(-1,0,1),ny=(-1,0,1)):
    for i in nx:
        for j in ny:
            n=mark();random.seed(11);f();shift(n,i*3.2,j*3.2,0)
def t0(): wallp(3.2,3.2,[(-1.15,.95,1.15,2.35)]);window(-1.15,.95,1.15,2.35,4);box(2.75,.1,.6,'trimw',(0,2.55,.25),.015);box(3.2,.16,.08,'trimw',(0,.02,.02),.01)
def t1(): wallp(3.2,3.2,[(-1.3,.9,.25,2.35),(.7,1.65,1.3,2.35)]);window(-1.3,.9,.25,2.35,2,grille=True);window(.7,1.65,1.3,2.35,1,False,jal=True);acu(.98,1.05);box(3.2,.12,.06,'trimw',(0,.02,.02),.01);tube([(1.52,-.1,.05),(1.52,3.3,.05)],.035,'iron',8)
def t2():
    wallp(3.2,3.2,[(-1.45,.12,1.45,2.75)],t=.2);box(3.2,3.2,.05,'dimw',(0,1.6,-1.25),0);box(3.2,.12,1.7,'trimw',(0,.06,-.35),.01);window(-1.2,.15,-.1,2.35,2,z=-1.18);window(.25,.95,1.25,2.25,2,z=-1.18)
    for i in range(20): tube([(-1.4+i*.1475,.14,.36),(-1.4+i*.1475,.98,.36)],.011,'iron',6)
    tube([(-1.45,1.0,.36),(1.45,1.0,.36)],.025,'iron',8);tube([(-1.45,.2,.36),(1.45,.2,.36)],.014,'iron',6);box(3.1,.13,.9,'trimw',(0,.03,.02),.02)
    for x,s in((-1.2,.24),(-.75,.2),(1.15,.26)): plant(x,.12,.2,s)
def t3():
    box(3.2,3.2,.2,'timber',(0,1.6,-.2),0)
    for i in range(12): box(3.2,.075,.03,'timber',(0,.05+i*.08,-.08),.008,(-.12,0,0))
    for i in range(16):
        for j in range(8): box(.15,.15,.012,random.choice(['capiz','capiz','capiz2']),(-1.43+i*.19,1.17+j*.185,-.05),.003)
    for i in range(5): box(.07,1.62,.1,'timber',(-1.52+i*.76,1.82,0),.008)
    for y in(1.03,2.66): box(3.2,.09,.16,'timber',(0,y,0),.01)
    box(3.2,.1,.6,'timber',(0,2.95,.18),.01);[box(.07,.12,.56,'timber',(-1.4+i*.56,2.84,.16),.01) for i in range(6)]
    for i in range(13): lathe([(0,0),(.03,0),(.016,.06),(.032,.14),(.016,.22),(.03,.27),(0,.27)],'timber',8,(-1.45+i*.24,.72,.0),'y')
def t4():
    wallp(3.2,3.2,[(-.75,.45,.75,2.55)],'wall');N=16
    r=[(-.75*math.cos(pi*i/N),1.75+.75*math.sin(pi*i/N)) for i in range(N+1)];put([(x,y,.0) for x,y in r]+[(x,2.55,.0) for x,_ in r],[(i,i+1,N+2+i,N+1+i) for i in range(N)],'wall',0,180);tube([(x*1.12,(y-1.75)*1.12+1.75,.03) for x,y in r],.055,'trimw',8,1);box(1.5,2.1,.02,'pane',(0,1.5,-.18),0)
    for x in(-.7,-.35,0,.35,.7): box(.05,2.1,.05,'cream',(x,1.5,-.14),.004)
    for y in(.5,1.1,1.72): box(1.5,.05,.05,'cream',(0,y,-.14),.004)
    box(.18,.32,.14,'trimw',(0,2.62,.06),.02)
    for x in(-1.42,1.42): box(.34,3.2,.12,'trimw',(x,1.6,.05),.02);box(.42,.16,.2,'trimw',(x,2.86,.07),.02)
    box(3.2,.16,.26,'trimw',(0,3.08,.1),.02);box(3.2,.08,.36,'trimw',(0,3.0-.0,.1),.02);box(1.9,.1,.3,'trimw',(0,.4,.1),.02);[lathe([(0,0),(.05,0),(.025,.06),(.055,.15),(.025,.25),(.05,.3),(0,.3)],'trimw',10,(-.7+i*.2,.06,.12),'y') for i in range(8)]
def t5():
    box(3.2,3.2,.03,'pane',(0,1.6,-.1),0);box(3.2,.75,.2,'trimw',(0,.375,0),.01);[box(.05,2.45,.12,'alum',(-1.6+i*.8,1.98,0),.006) for i in range(5)];box(3.2,.05,.1,'alum',(0,1.35,-.01),.005);box(3.2,.05,.1,'alum',(0,3.17,-.01),.005)
def t6(): wallp(3.2,3.2,[(-.45,1.45,.45,2.2)]);window(-.45,1.45,.45,2.2,2,jal=True);box(3.2,.1,.03,'trimw',(0,.02,.0),.005);tube([(-1.35,-.1,.05),(-1.35,3.3,.05)],.04,'iron',8)
def room(c='inner',d=2.6): box(4.5,3.1,.05,c,(0,1.55,-d),0);box(4.5,.05,d,'tile',(0,0,-d/2),0);box(4.5,.05,d,'dimw',(0,3.0,-d/2),0);[box(.05,3.1,d,c,(s*2.2,1.55,-d/2),0) for s in(-1,1)]
def posts(): [box(.22,3.2,.3,'wall',(s*2.16,1.55,0),.01) for s in(-1,1)];box(4.5,.3,.3,'wall',(0,2.98,.012),.01)
def glow(x,y,z,w=1.2,e=9): l=bpy.data.lights.new('l','AREA');l.energy=e*4;l.size=w;l.color=(1,.88,.66);o=bpy.data.objects.new('l',l);bpy.context.scene.collection.objects.link(o);o.location=AX@V((x,y,z))
GOODS=['red','yel','green','blue','white','sB','amber','paintC']
def shelf(x0,x1,y,z,step=.13,h=(.12,.24)):
    box(x1-x0,.03,.34,'timber',((x0+x1)/2,y,z),0);x=x0+.08
    while x<x1-.05:
        q=random.choice(GOODS);hh=random.uniform(*h)
        for d in(0,1): (box if random.random()<.6 else lambda w,h,dd,r,at,b:lathe([(0,0),(w/2,0),(w/2,h*.8),(w*.25,h),(0,h)],r,10,(at[0],at[1]-h/2,at[2]),'y'))(step*.8,hh,.1,q,(x,y+.015+hh/2,z+.1-d*.12),.008)
        x+=step
def s0(): # sari-sari store behind a grille
    room();[shelf(-2,2,.75+i*.5,-1.0) for i in range(4)];box(4.1,.9,.3,'cream',(0,.45,-.05),.01);box(4.2,.05,.5,'timber',(0,.92,.02),.01);[tube([(-2.05+i*.145,.95,-.02),(-2.05+i*.145,2.85,-.02)],.009,'iron',5) for i in range(29)];[tube([(-2.05,y,-.02),(2.05,y,-.02)],.009,'iron',5) for y in(1.5,2.2)]
    for i in range(22): x=-1.95+i*.185;[box(.13,.17,.015,random.choice(GOODS),(x,2.72-j*.2,.08+random.random()*.02),.004) for j in range(random.randint(1,4))]
    text('LOAD',.3,'red',(-1.2,.48,.12));text('ICE',.3,'blue',(1.2,.48,.12));posts();glow(0,2.8,-.7)
def s1(): # roll-up shutter
    [xf(lathe([(0,-2.05),(.05,-2.05),(.05,2.05),(0,2.05)],'shut',10),Matrix.Translation((0,.05+i*.092,-.12))) for i in range(29)];box(4.1,.35,.3,'steel',(0,2.8,-.02),.02);box(4.1,.1,.1,'steel',(0,.05,-.05),.01);text('NO PARKING',.42,'red',(0,1.45,-.062));posts()
def s2(): # bakery
    room('cream');[shelf(-2,2,1.35+i*.45,-1.5,.2,(.1,.2)) for i in range(3)];box(3.7,.55,.6,'white',(-.0,.28,-.25),.02);box(3.7,.62,.02,'mirror' if 0 else 'white',(0,.3,.06),.01);
    for j in range(2):
        box(3.6,.02,.5,'alum',(0,.62+j*.33,-.25),0)
        for i in range(17): ball(.085,random.choice(['amber','wood','tile','yel']),(-1.65+i*.206,.69+j*.33,-.12-random.random()*.12),(1.1,.65,1),u=10,v=7)
    [box(.03,.72,.03,'alum',(x,.93,.04),0) for x in(-1.83,-.6,.6,1.83)];box(3.75,.03,.6,'alum',(0,1.29,-.25),.005);text('HOT PANDESAL',.26,'red',(0,.3,.075));posts();glow(0,2.8,-.8,1.5,12)
def s3(): # eatery
    room('green',3);[box(1.3,.05,.7,'red',(x,.76,z),.02) for x in(-1.2,1.0) for z in(-.8,-2.0)];[box(.05,.75,.05,'steel',(x+q*.55,.38,z),0) for x in(-1.2,1.0) for z in(-.8,-2.0) for q in(-1,1)]
    for x in(-1.75,-1.2,-.65,.45,1.0,1.55): lathe([(0,0),(.17,0),(.13,.42),(.16,.45),(0,.45)],random.choice(['blue','red','white']),12,(x,0,-.25),'y')
    for x in(-1.3,1.1): lathe([(0,0),(.09,0),(.13,.07),(.12,.07),(0,.03)],'white',14,(x,.79,-.75),'y');box(.09,.2,.09,'red',(x+.35,.9,-.8),.02)
    box(1.5,.6,.02,'warm',(-.9,2.2,-2.9),0);text('BATCHOY',.27,'red',(-.9,2.3,-2.88));text('MAINIT PA',.17,'green',(-.9,2.03,-2.88));box(1.2,.8,.02,'white',(1.1,2.1,-2.9),0);[box(.9,.05,.01,'dark',(1.1,2.35-i*.13,-2.88),0) for i in range(5)];posts();glow(0,2.8,-1.2,1.6,16)
def s4(): # ukay-ukay
    room('dimw')
    for z,y in((-.35,1.75),(-1.4,2.3)):
        tube([(-2,y,z),(2,y,z)],.02,'chrome',8)
        for i in range(24): x=-1.9+i*.163;c=random.choice(['sA','sB','sC','sD','sE','denim','yel','paintC','white']);h=.75+random.random()*.3;put([(x-.02,y-.06,z-.24),(x+.03,y-.06,z+.24),(x+.05,y-h,z+.27),(x-.03,y-h,z-.27)],[(0,1,2,3)],c,0,180);put([(x+.05,y-.06,z+.24),(x+.16,y-.12,z+.22),(x+.15,y-h,z+.25),(x+.05,y-h,z+.27)],[(0,1,2,3)],c,0,180)
    box(1.6,.6,.8,'timber',(.9,.3,-.4),.02);[ball(.16,random.choice(['sB','sD','yel','sE','white']),(.3+i*.2,.66,-.35+random.random()*.2),(1,.6,1),u=10,v=6) for i in range(7)];posts();glow(0,2.8,-.7)
def s5(): # glass front pharmacy
    room('white',2.4);[shelf(-1.9,1.9,.5+i*.45,-1.9,.11,(.12,.22)) for i in range(5)];box(3.9,1.0,.5,'white',(0,.5,-1.2),.02);box(4.1,.5,.06,'green',(0,2.72,.0),.01);text('BOTIKA',.34,'white',(0,2.72,.04));[box(.06,2.45,.08,'alum',(x,1.22,-.05),.005) for x in(-2.03,-.68,.68,2.03)];box(4.1,.06,.08,'alum',(0,.05,-.05),.005);[box(1.2,.3,.01,'red',(x,1.0,-.03),0) for x in(-1.35,1.35)];text('10% OFF',.17,'white',(-1.35,1.0,-.02));text('OPEN',.2,'white',(1.35,1.0,-.02));posts();glow(0,2.8,-1.0,2,20)
def s6(): # vulcanizing / hardware
    room('dimw');[lathe([(.2,-.08),(.33,-.09),(.36,-.05),(.36,.05),(.33,.09),(.2,.08)],'rubber',22,(-1.6+(i%4)*.35,.36+(i//4)*.38,-.35-(i//4)*.1)) for i in range(11)];[shelf(0,2,.9+i*.5,-1.6,.17) for i in range(4)];[xf(lathe([(.2,-.08),(.33,-.09),(.36,0),(.33,.09),(.2,.08),(.2,-.08)],'rubber',22,axis='z'),Matrix.Translation((-1.3+i*.75,2.45,.02))) for i in range(3)];box(1.4,.75,.6,'blue',(1.1,.38,-.4),.02);posts();glow(0,2.8,-.8)
def s7(): # green gate of a house
    box(4.5,3.1,.1,'dimw',(0,1.55,-1.4),0);[box(1.95,2.3,.05,'green',(s*1.0,1.2,-.05),.01) for s in(-1,1)];[box(1.75,.09,.03,'green',(s*1.0,.35+i*.21,.0),.015) for s in(-1,1) for i in range(9)];[box(.06,2.35,.08,'green',(x,1.2,.0),.01) for x in(-1.95,-.03,.03,1.95)];ball(.05,'yel',(.12,1.2,.05));[lathe([(0,0),(.025,0),(0,.25)],'green',8,(-1.9+i*.2,2.36,-.03),'y') for i in range(20)];posts()
def leaves(): # four leafy clusters on one sheet
    base();ROLE_=['lf0','lf1','lf2','lf3'];ROLE.update(lf0=('#7f9a5c',.5,0),lf1=('#93ad66',.5,0),lf2=('#a9bf78',.5,0),lf3=('#6b8850',.5,0))
    for c in range(4):
        random.seed(c+3);cx,cy=(c%2)*2-1,(c//2)*2-1;v=[];f=[];mi=[]
        for i in range(330):
            a=random.random()*6.283;d=math.sqrt(random.random())*(.72+.12*math.sin(a*3+c));z=random.random()*.5*(1-d);l=.1+random.random()*.09;t=a+(random.random()-.5)*2;p=V((cx+math.cos(a)*d,cy+math.sin(a)*d,z));u=V((math.cos(t),math.sin(t),(random.random()-.35)*.8)).normalized();w=u.cross(V((random.random()*.7-.35,random.random()*.7-.35,1))).normalized();n=u.cross(w);b=len(v)
            for q,k in((0,0),(.3,.26),(.65,.24),(1,0)): v+=[p+u*l*(q*2-1)+w*l*k+n*l*.12,p+u*l*(q*2-1)-n*l*.03*(1 if k else 0),p+u*l*(q*2-1)-w*l*k+n*l*.12]
            for j in range(3): f+=[(b+j*3,b+j*3+1,b+j*3+4,b+j*3+3),(b+j*3+1,b+j*3+2,b+j*3+5,b+j*3+4)]
            m=random.randrange(4);mi+=[m]*6
        put(v,f,ROLE_,0,60,mi)
    setup(4,4,512,512,0,0,sun=2.6,sky=.9,alpha=True);go('leaf')
if __name__=='__main__':
    which=sys.argv[1:]
    for i,t in enumerate([t0,t1,t2,t3,t4,t5,t6]):
        if which and f't{i}' not in which: continue
        base();noisy('wall','#f3f0e9',.9,.07,2.4,1);noisy('timber','#6e4d36',.7,.2,5);tiles(t);setup(3.2,3.2,512,512,0,1.6,sun=1.35,sky=.72);go(f't{i}')
    for i,t in enumerate([s0,s1,s2,s3,s4,s5,s6,s7]):
        if which and f's{i}' not in which: continue
        base();noisy('wall','#e9e5db',.9,.1,2.4,1);t();setup(4.5,3.1,512,353,0,1.55,sun=.9,sky=.7);go(f's{i}')
    if not which or 'leaf' in which: leaves()
