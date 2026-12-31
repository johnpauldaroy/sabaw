# Nang Baby, Lolo Dado and Sir Boy, with eyes, brows, lids and mouths as separate parts so the game can change their mood.
from human import *
from bpy_extras.object_utils import world_to_camera_view
PIV={}
def part(n,p): grp(n);PIV[n]=tuple(p)
def ring(c,rx,rz,r,role,n=20,ax='y',wave=0,m=0): return tube([(c[0]+rx*math.cos(a)*(1+wave*math.cos(m*a)),c[1],c[2]+rz*math.sin(a)*(1+wave*math.cos(m*a))) if ax=='y' else (c[0]+rx*math.cos(a),c[1]+rz*math.sin(a),c[2]) for a in [2*pi*i/n for i in range(n)]],r,role,7,2,True)
def dress(secs,role,n=56,fold=0,m=11,sub=1): # secs: y, half width, half depth, z offset, fold
    return loft([[(w*math.cos(a)*(1+f*math.cos(m*a)),y,z+d*math.sin(a)*(1+f*math.cos(m*a))) for a in [2*pi*i/n for i in range(n)]] for y,w,d,z,f in secs],role,sub=sub,smooth=180)
def flowers(o,n,seed,cols,ymin,ymax,size=.05,skip=None):
    import random;from mathutils.bvhtree import BVHTree
    R=random.Random(seed);t=BVHTree.FromPolygons([v.co[:] for v in o.data.vertices],[p.vertices[:] for p in o.data.polygons]);got=[]
    for _ in range(n*14):
        if len(got)>=n: break
        a=R.random()*2*pi;y=ymin+R.random()*(ymax-ymin);d=V((math.cos(a),0,math.sin(a)));h,nn,_,_=t.ray_cast(V((0,y,0))+d*2,-d)
        if not h or any((h-g).length<size*2.1 for g in got): continue
        got.append(h);nn=nn if nn.dot(d)>0 else -nn;u=nn.cross(V((0,1,0))).normalized();w=u.cross(nn);s=size*(.75+R.random()*.5);r0=R.random()*6;c=R.choice(cols)
        def disc(cx,cy,rx,ry,role,off,rr=0,k=9):
            P=[(0,0)]+[(rx*math.cos(q)*math.cos(rr)-ry*math.sin(q)*math.sin(rr),rx*math.cos(q)*math.sin(rr)+ry*math.sin(q)*math.cos(rr)) for q in [2*pi*i/k for i in range(k)]];vs=[]
            for x,yy in P:
                p=h+u*(cx+x)+w*(cy+yy);hh,n2,_,_=t.ray_cast(p+nn*.1,-nn);vs.append((hh if hh else p)+nn*off)
            put(vs,[(0,i+1,(i+1)%k+1) for i in range(k)],role,0,180)
        for i in range(2): q=r0+2+i*2.4;disc(math.cos(q)*s*1.05,math.sin(q)*s*1.05,s*.6,s*.26,'leaff',.003,q)
        for i in range(5): q=r0+i*2*pi/5;disc(math.cos(q)*s*.52,math.sin(q)*s*.52,s*.46,s*.36,c,.0045,q)
        disc(0,0,s*.27,s*.27,'fcen',.006)
ROLE.update({'dressb':('#e8618f',.8,0),'fl1':('#ffd75a',.8,0),'fl2':('#fff4e4',.8,0),'fl3':('#ff9d3c',.8,0),'leaff':('#2f8a5d',.8,0),'fcen':('#c2382c',.8,0),'lace':('#fff4e2',.8,0),'roller':('#f58ab4',.45,0),'rollerd':('#d9608f',.6,0),'hairb':('#33211b',.55,0),'grey':('#b9b4ab',.7,0),'greyw':('#ece9e2',.75,0),'gold':('#e0a92a',.22,1),'pearl':('#fdf6ea',.2,0),'eye':('#fbfaf5',.18,0),'iris':('#4a2a1a',.15,0),'pupil':('#0d0807',.08,0),'spark':('#ffffff',.05,0),'lipb':('#b8404a',.4,0),'lipm':('#9a5a4a',.5,0),'mouthin':('#4a1418',.7,0),'teeth':('#fbf7ec',.3,0),'tongue':('#d8636a',.5,0),'skinb':('#cd946a',.5,0),'skind':('#b67c55',.55,0),'skinm':('#dba87e',.5,0),'cheek':('#d98a6c',.6,0),'poloW':('#f6f2e6',.75,0),'camisa':('#f8f3e4',.8,0),'aloha':('#1f8f8a',.75,0),'khaki':('#d9c293',.8,0),'pantsg':('#5f7a55',.85,0),'cap2':('#d8321f',.6,0),'slip':('#ffc933',.6,0),'slip2':('#2f6bc4',.6,0),'towel':('#e04a35',.9,0),'phone':('#1b1d20',.2,.2)})
def hand(wr,d,up,s,k,skin,curl=.35):
    side=d.cross(up).normalized();h=[(wr-d*.012*k,wr+d*.06*k,.031*k,.037*k,(1,1,.75))]
    for f in range(4): o=wr+d*.085*k+side*((f-1.5)*.0205*k);l=[.05,.058,.054,.042][f]*k;h+=[(o,o+d*l*.6+up*.01*k*curl,.0125*k,.0115*k),(o+d*l*.6+up*.01*k*curl,o+d*l+up*.03*k*curl,.0115*k,.0095*k)]
    t=wr+d*.03*k-side*s*.034*k;h.append((t,t+d*.045*k-side*s*.018*k+up*.022*k,.0145*k,.0115*k));blob(h,skin,.006*k,3,1100)
def arm(sh,wr,s,k,skin,r=1,hint=(.8,-.7,.3)):
    sh,wr=V(sh),V(wr);el=ik(sh,wr,.27*k,.25*k,(s*hint[0],hint[1],hint[2]));blob([(sh,el,.058*k*r,.046*k*r),(el,el+(wr-el)*.4,.047*k*r,.047*k*r),(el+(wr-el)*.4,wr,.046*k*r,.03*k)],skin,.011*k,5,1500);return el
def leg(x,s,k,skin,slipper,y0=.5,r=1):
    fo=V((x,.0,-.0));blob([(fo+V((0,y0,0)),fo+V((0,.3,.012)),.062*k*r,.058*k*r),(fo+V((0,.3,.012)),fo+V((0,.1,.02)),.057*k*r,.036*k),(fo+V((0,.09,.02)),fo+V((s*.012,.055,-.1)),.038*k,.038*k),(fo+V((0,.06,.055)),fo+V((s*.01,.052,-.08)),.037*k,.04*k)]+[(fo+V((s*(.012+(i-2)*.018)*k,.045,-.115)),fo+V((s*(.012+(i-2)*.021)*k,.04,-.15+abs(i-1.2)*.008)),.0145*k,.0125*k) for i in range(5)],skin,.0085*k,4,1500)
    o=plate([(-.185,0),(-.16,.05),(-.05,.056),(.07,.045),(.1,0),(.07,-.045),(-.05,-.05),(-.16,-.05)],.03,slipper,(0,0,0),.008,'y');xf(o,Matrix.Translation((x+s*.008,.018,0))@Matrix.Rotation(-pi/2,4,'Y'))
    tube([(x-.052,.03,-.03),(x-.04,.085,-.07),(x+.01*s,.1,-.085),(x+.05,.085,-.07),(x+.058,.03,-.03)],.013,slipper,7,5)
def head(who,hy,k,skin,o):
    """o: options for the face"""
    grp('head');hc=V((0,hy,0));PIV['head']=(0,hy-.12*k,.02);Q=lambda x,y,z:hc+V((x*k,y*k,z*k));B=lambda a,b,ra,rb,s=(1,1,1):(Q(*a),Q(*b),ra*k,rb*k,s)
    ch=o.get('cheek',1);jaw=o.get('jaw',1)
    f=[B((0,.045,.012),(0,.055,.0),.128,.126),B((-.035,-.01,-.03),(.035,-.01,-.03),.103,.103),B((-.036*jaw,-.062,-.03),(.036*jaw,-.062,-.03),.078*jaw,.078*jaw),B((0,-.1,-.058),(0,-.104,-.06),.038*jaw,.034*jaw),
       B((-.066,-.03,-.075),(-.06,-.045,-.074),.043*ch,.04*ch),B((.066,-.03,-.075),(.06,-.045,-.074),.043*ch,.04*ch),
       B((-.045,.058,-.1),(.045,.058,-.1),.027,.027), # brow ridge
       B((0,.02,-.117),(0,-.018,-.138),.0135,.02*o.get('nose',1)),B((0,-.02,-.138),(0,-.022,-.143),.024*o.get('nose',1),.0225*o.get('nose',1)),B((-.022*o.get('nose',1),-.026,-.124),(-.02*o.get('nose',1),-.026,-.126),.0165,.0165),B((.022*o.get('nose',1),-.026,-.124),(.02*o.get('nose',1),-.026,-.126),.0165,.0165),
       B((-.03,-.066,-.1),(.03,-.066,-.1),.028,.028)]
    for s in(-1,1): f+=[B((s*.124,.012,.012),(s*.132,.036,.018),.017,.025,(1,1,1)),B((s*.124,-.008,.01),(s*.127,-.014,.01),.014,.013)]
    if o.get('chin2'): f.append(B((-.04,-.1,-.012),(.04,-.1,-.012),.068,.068))
    blob(f,skin,.0072*k,4,9000)
    for s in(-1,1):
        ball(.027*k*ch,'cheek',Q(s*.073,-.036,-.108),(1.15,.85,.2),(0,-s*.55,0),u=18,v=10) if o.get('blush') else 0
        tube([Q(s*.021,-.035,-.131),Q(s*.04,-.052,-.124),Q(s*.052,-.078,-.108)],lambda t:.0028*k*math.sin(pi*min(1,max(0,t*.92+.04))),'skinline',5,6) if o.get('lines') else 0
    if o.get('mole'): ball(.0055*k,'hairb',Q(.052,-.072,-.115),u=8,v=6)
    ey=.02;ex=.049;ez=-.098;er=.0318*o.get('eye',1)
    for s,n in((-1,'L'),(1,'R')):
        c=Q(s*ex,ey,ez);part('eye'+n,c);ball(er*k,'eye',c,u=28,v=20)
        for r,ro,off in((.0178,'iris',0),(.0096,'pupil',.0011)): # discs lying on the eyeball
            N=22;v=[c+V((0,0,-math.sqrt(er*er-0)-.0008-off))*k*0+V((0,0,-(er+.0009+off)*k))]
            for j in(1,2,3):
                q=r*o.get('eye',1)*j/3
                for i in range(N): a=2*pi*i/N;v.append(c+V((q*math.cos(a),q*math.sin(a),-math.sqrt(er*er-q*q)-.0009-off))*k)
            put(v,[(0,1+i,1+(i+1)%N) for i in range(N)]+[(1+(j-1)*N+i,1+j*N+i,1+j*N+(i+1)%N,1+(j-1)*N+(i+1)%N) for j in(1,2) for i in range(N)],ro,0,180)
        ball(.0036*k,'spark',c+V((.0062*k,.0068*k,-(er-.0008)*k)),(1,1,.5),u=10,v=8)
        # upper lid: a skin shell that swings down over the eye
        part('lid'+n,c);r=(er+.0032)*k;v=[];NN=18;MM=8
        for j in range(MM+1):
            for i in range(NN+1): a=-pi*.5+pi*i/NN;t=-.12+(pi*.5+.2)*j/MM;p=V((math.sin(a)*math.cos(t*0)*1,0,0));el=t;x=math.sin(a);zz=math.cos(a);v.append(c+V((x*r,zz*math.sin(el)*r,-zz*math.cos(el)*r)))
        put(v,[(j*(NN+1)+i,j*(NN+1)+i+1,(j+1)*(NN+1)+i+1,(j+1)*(NN+1)+i) for j in range(MM) for i in range(NN)],skin,0,180,mod=lambda ob:(setattr(ob.modifiers.new('s','SOLIDIFY'),'thickness',.0032*k),bake_mods(ob)))
        tube([c+V((math.sin(-pi*.47+pi*.94*i/12)*r*1.02,math.cos(-pi*.47+pi*.94*i/12)*math.sin(-.12)*r*1.02,-math.cos(-pi*.47+pi*.94*i/12)*math.cos(-.12)*r*1.03)) for i in range(13)],.0021*k,'hairb',5,1)
        if o.get('lash'):
            for i in(0,1,2): a=s*(.75+i*.3);p=c+V((math.sin(a)*r,-.1*r,-math.cos(a)*r));tube([p,p+V((math.sin(a)*.009,.006,-.004*math.cos(a)))*k],.0015*k,'hairb',4,1)
        b=Q(s*.052,.074,-.123);part('brow'+n,b);w=o.get('brow',.0062);tube([Q(s*.022,.067,-.131),Q(s*.045,.079,-.128),Q(s*.07,.077,-.115),Q(s*.086,.064,-.1)],lambda t:w*k*(1-.55*t),o.get('browc','hairb'),7,5)
    # mouths, one part each
    my,mz,L=-.075,-.128,o.get('lip','lipm');m0=Q(0,my,mz)
    def curve(pts,r,ro=L): tube([Q(x,my+y,mz+z) for x,y,z in pts],lambda t:r*k*(.35+.65*math.sin(pi*min(1,max(0,t)))**.7),ro,8,5)
    def lips(w,up,cv,r=.0068): # closed mouth: upper and lower lip following one bend
        z=lambda x:.36*x*x/.05*1.0+.0
        curve([(-w,cv,z(w)),(-w*.5,cv*.35+.003+up,z(w*.5)-.001),(0,.0015+up,-.002),(w*.5,cv*.35+.003+up,z(w*.5)-.001),(w,cv,z(w))],r);curve([(-w*.82,cv*.7-.004,z(w*.82)),(0,-.0085-cv*.12,-.0015),(w*.82,cv*.7-.004,z(w*.82))],r*1.1);tube([Q(-w,my+cv,mz+z(w)-.0045),Q(-w*.5,my+cv*.35-.002+up,mz+z(w*.5)-.0065),Q(0,my-.0035+up,mz-.008),Q(w*.5,my+cv*.35-.002+up,mz+z(w*.5)-.0065),Q(w,my+cv,mz+z(w)-.0045)],.0016*k,'mouthin',5,5)
    def openm(w,h,teeth=True,frown=False):
        N=24;c=[];sg=-1 if frown else 1
        for i in range(N): a=2*pi*i/N;x=w*math.cos(a);y=math.sin(a);yy=(y*h*.28 if y>0 else y*h)*1.0;yy=yy if sg>0 else -yy-h*.6;c.append((x,yy+(sg*.012*(x/w)**2),.36*x*x/.05))
        P=[Q(x,my+y,mz+z-.004) for x,y,z in c];ce=Q(0,my-h*.36*sg-(h*.6 if frown else 0)*0,mz-.001);put([ce]+P,[(0,1+i,1+(i+1)%N) for i in range(N)],'mouthin',0,180);tube(P,.0062*k,L,7,1,True)
        if teeth: tw=w*.8;tt=[Q(-tw+2*tw*i/10,my+(.001 if sg>0 else -h*.62)+.01*((-1+.2*i)**2)*sg*1,mz+.36*(tw*(-1+.2*i))**2/.05-.0062) for i in range(11)];tube(tt,lambda t:.0062*k*(.6+.4*math.sin(pi*t)),'teeth',7,2)
        if h>.02 and not frown: ball(.018*k,'tongue',Q(0,my-h*.72,mz-.001),(1.15,.55,.45),u=16,v=10)
    for n,fn in(('mouth_normal',lambda:lips(.036,0,.002)),('mouth_happy',lambda:openm(.048,.04)),('mouth_sweet',lambda:lips(.05,-.002,.017)),('mouth_meh',lambda:lips(.034,.002,-.0045)),('mouth_side',lambda:lips(.026,.004,-.012,.0078)),('mouth_empty',lambda:openm(.022,.026,False))): part(n,m0);fn()
    grp('head');return Q
ROLE['skinline']=('#8a5638',.7,0)
def baby():
    k=1.0;D=dress([(.3,.4,.36,0,.05),(.42,.385,.345,0,.045),(.62,.345,.315,0,.03),(.82,.305,.29,0,.012),(.98,.285,.28,-.004,0),(1.1,.28,.285,-.022,0),(1.2,.265,.27,-.026,0),(1.3,.23,.205,-.004,0),(1.36,.17,.14,.006,0),(1.39,.115,.105,.006,0)],'dressb')
    flowers(D,95,5,['fl1','fl2','fl3','fl2'],.36,1.3,.044)
    for i,(y,w) in enumerate(((.315,.408),(.29,.412))): tube([(w*math.cos(a)*(1+.05*math.cos(11*a)),y+.007*math.sin(22*a),w*.9*math.sin(a)*(1+.05*math.cos(11*a))) for a in [2*pi*j/176 for j in range(176)]],.013,'lace',6,1,True)
    tube([(.118*math.cos(a),1.392+.004*math.sin(12*a),.006+.108*math.sin(a)) for a in [2*pi*j/72 for j in range(72)]],.013,'lace',6,1,True)
    for i in range(3): y=1.33-i*.075;ball(.0135,'pearl',(0,y,-.143-.0-[.0,.055,.115,.142,.152][i]),(1,1,.6),u=12,v=8)
    for s in(-1,1):
        xf(dress([(-.09,.098,.098,0,.05),(-.05,.112,.112,0,.03),(.0,.1,.1,0,0),(.05,.075,.075,0,0),(.08,.03,.03,0,0)],'dressb',40,0,9),Matrix.Translation((s*.245,1.285,-.005))@rot(0,0,s*.62));c=V((s*.245,1.285,-.005))+rot(0,0,s*.62)@V((0,-.092,0));o=ring((0,0,0),.1,.1,.0105,'lace',36,'y',.05,9);xf(o,Matrix.Translation(c)@rot(0,0,s*.62))
        wr=V((s*.235,.985,-.455));el=arm((s*.262,1.245,-.02),wr,s,1.12,'skinb',1.18,(.75,-.75,.35));hand(wr,(V((s*.13,1.03,-.62))-wr).normalized(),V((0,1,-.1)),s,1.12,'skinb');d=(wr-el).normalized()
        o=lathe([(.043,-.008),(.049,0),(.043,.008),(.038,0),(.043,-.008)],'gold',22,axis='y');q=V((0,1,0)).rotation_difference(d).to_matrix().to_4x4();xf(o,Matrix.Translation(wr-d*.045)@q);o=lathe([(.045,-.005),(.049,0),(.045,.005),(.04,0),(.045,-.005)],'gold',22,axis='y');xf(o,Matrix.Translation(wr-d*.068)@q)
        leg(s*.13,s,1.08,'skinb','slip',.42,1.12)
    blob([((0,1.33,.01),(0,1.5,-.005),.072,.068)],'skinb',.012,3,500)
    for i in range(19): a=pi+pi*i/18*1.0;ball(.0125,'pearl',(.098*math.cos(a+0),1.408+.0-.028*math.sin(pi*i/18),.0+.112*math.sin(a)),u=12,v=8)
    K=1.22;Q=head('baby',1.63,K,'skinb',dict(cheek=1.18,jaw=1.12,nose=1.12,chin2=1,blush=1,lash=1,mole=1,lip='lipb',brow=.0058,lines=1))
    blob([(Q(0,.085,.03),Q(0,.08,.0),.136*K,.128*K),(Q(0,.02,.055),Q(0,.06,.05),.118*K,.13*K)],'hairb',.011*K,4,3000)
    def roll(p,rz,rx=0,l=.075,r=.034):
        pr=[(r*.72,-l),(r,-l),(r*1.08,-l*.92)];n=7
        for i in range(n): y=-l*.86+1.72*l*i/(n-1);pr+=[(r*.98,y-.004),(r*1.05,y)]
        pr+=[(r*1.08,l*.92),(r,l),(r*.72,l)];o=lathe([(a*K,b*K) for a,b in pr],'roller',22,axis='x',smooth=50);h=lathe([(0,-l*K*.99),(r*K*.8,-l*K*.99),(r*K*.8,l*K*.99),(0,l*K*.99)],'hairb',16,axis='x');m=Matrix.Translation(p)@rot(rx,0,rz)
        for q in(o,h): xf(q,m)
        for i in range(5): a=2*pi*i/5;b=tube([V((-l*K*.9,math.cos(a)*r*K*1.03,math.sin(a)*r*K*1.03)),V((l*K*.9,math.cos(a)*r*K*1.03,math.sin(a)*r*K*1.03))],.003*K,'rollerd',5,1);xf(b,m)
    roll(Q(0,.19,-.055),0);roll(Q(0,.218,.03),0);roll(Q(0,.18,.112),0)
    for s in(-1,1): roll(Q(s*.112,.15,-.05),-s*.78);roll(Q(s*.12,.165,.04),-s*.72);roll(Q(s*.148,.065,-.0),-s*1.45,0,.06);roll(Q(s*.142,.055,.085),-s*1.4,0,.06);roll(Q(s*.075,.02,.158),-s*.2,0,.055);ball(.0165*K,'gold',Q(s*.133,-.034,.0),u=14,v=10);ball(.012*K,'pearl',Q(s*.134,-.058,.0),u=14,v=10)
    for s in(-1,1): # glasses
        c=Q(s*.054,.016,-.139);o=lathe([(.0445*K,-.003),(.0475*K,0),(.0445*K,.003),(.0425*K,0),(.0445*K,-.003)],'gold',34,axis='z');xf(o,Matrix.Translation(c)@rot(0,-s*.16,0)@Matrix.Diagonal((1.05,.95,1,1)));tube([Q(s*.1,.024,-.128),Q(s*.12,.03,-.08),Q(s*.132,.03,.0)],.0026*K,'gold',6,4)
    tube([Q(-.009,.024,-.144),Q(0,.029,-.149),Q(.009,.024,-.144)],.0028*K,'gold',6,4)
def torso(role,w=1,belly=0,y0=.8,open_=False): return dress([(y0,.205*w,.155*w,0,.012),(y0+.05,.212*w,.162*w+belly*.4,-belly*.3,.01),(.98,.215*w,.165*w+belly,-belly*.8,.004),(1.1,.218*w,.16*w+belly*.8,-belly*.6,0),(1.22,.225*w,.15*w+belly*.3,-belly*.2,0),(1.32,.205*w,.125*w,0,0),(1.375,.135*w,.09*w,.004,0),(1.395,.09*w,.075*w,.004,0)],role,44,0,9)
def trousers(role,w=1,y1=.42):
    dress([(.76,.2*w,.15*w,0,0),(.8,.207*w,.158*w,0,0),(.88,.205*w,.157*w,0,0)],role,40)
    for s in(-1,1): xf(dress([(y1,.098*w,.098*w,0,.03),(y1+.06,.096*w,.097*w,0,.02),(.62,.1*w,.108*w,0,.01),(.78,.108*w,.13*w,0,0),(.84,.1*w,.13*w,0,0)],role,28,0,7),Matrix.Translation((s*.1*w,0,0)))
def dado():
    T=torso('camisa',.93,.0);trousers('pantsg',.92,.44)
    for i in range(6): ball(.0085,'pearl',(0,1.33-i*.085,-[.118,.146,.153,.153,.153,.153][i]*.95-.004),(1,1,.5),u=10,v=6)
    for s in(-1,1):
        tube([(s*.018,1.37,-.085),(s*.075,1.335,-.115),(s*.095,1.375,-.05)],.0135,'camisa',7,5);[tube([(s*(.07+j*.022),1.24-j*.0,-.139+j*.004),(s*(.07+j*.022),.9,-.15+j*.006)],.0028,'pearl',4,1) for j in range(3)]
        xf(dress([(-.13,.072,.072,0,.03),(-.06,.076,.076,0,0),(.03,.07,.07,0,0),(.06,.03,.03,0,0)],'camisa',28,0,7),Matrix.Translation((s*.215,1.305,0))@rot(.25,0,s*.42));wr=V((s*.225,.985,-.45));arm((s*.225,1.27,-.01),wr,s,1.1,'skind',.88);hand(wr,(V((s*.13,1.03,-.62))-wr).normalized(),V((0,1,-.1)),s,1.08,'skind');leg(s*.1,s,1.02,'skind','slip2',.5,.86)
    # good-morning towel over one shoulder
    tube([(-.13,1.12,-.158),(-.135,1.25,-.14),(-.13,1.365,-.05),(-.13,1.37,.05),(-.135,1.25,.135),(-.14,1.1,.16)],.012,'greyw',6,5)
    st=[(-.135,1.08,-.165),(-.135,1.2,-.152),(-.132,1.325,-.112),(-.13,1.392,-.03),(-.13,1.392,.04),(-.133,1.3,.118),(-.136,1.15,.158),(-.137,1.02,.168)];q=spline(st,5);v=[p+V((x,0,0)) for p in q for x in(-.052,-.034,.034,.052)];put(v,[(i*4+j,i*4+j+1,i*4+5+j,i*4+4+j) for i in range(len(q)-1) for j in range(3)],['greyw','towel'],0,180,[1 if j!=1 else 0 for i in range(len(q)-1) for j in range(3)],mod=lambda ob:(setattr(ob.modifiers.new('s','SOLIDIFY'),'thickness',.012),bake_mods(ob)))
    blob([((0,1.33,.01),(0,1.48,-.005),.064,.058)],'skind',.011,3,500)
    K=1.2;Q=head('dado',1.575,K,'skind',dict(cheek=.86,jaw=.95,nose=1.3,lines=1,brow=.0098,browc='greyw',eye=.94))
    blob([(Q(s*.115,.03,.04),Q(s*.098,.075,.075),.03*K,.036*K) for s in(-1,1)]+[(Q(-.075,.02,.108),Q(.075,.02,.108),.044*K,.044*K),(Q(-.09,.06,.085),Q(.09,.06,.085),.04*K,.04*K),(Q(0,-.03,.09),Q(0,.0,.1),.045*K,.05*K)]+[(Q(s*.128,.05,.0),Q(s*.12,.0,.035),.0155*K,.024*K) for s in(-1,1)],'greyw',.0085*K,3,3500)
    for i in range(7): x=-.06+i*.02;tube([Q(x,.168,.03),Q(x*1.2+.012,.186,.0),Q(x*1.4+.03,.172,-.045)],.0021*K,'greyw',4,4)
    for s in(-1,1): blob([(Q(s*.008,-.048,-.139),Q(s*.034,-.053,-.131),.0125*K,.0125*K),(Q(s*.034,-.053,-.131),Q(s*.056,-.066,-.114),.012*K,.007*K)],'greyw',.0055*K,2,900)
    for y in(.094,.108,.122): tube([Q(-.05,y,-.118+(y-.09)*.55),Q(0,y+.004,-.128+(y-.09)*.55),Q(.05,y,-.118+(y-.09)*.55)],.0016*K,'skinline',4,5)
def boy():
    T=torso('aloha',1.12,.05,.76);trousers('khaki',1.08,.44);flowers(T,46,9,['fl2','fl1','fl3'],.8,1.3,.05)
    for s in(-1,1):
        o=plate([(0,0),(.1,.035),(.115,-.04),(.03,-.075)],.012,'aloha',(0,0,0),.004,'z',raw=True);xf(o,Matrix.Translation((s*.012,1.4,-.105))@rot(.45,0 if s>0 else pi,0));xf(dress([(-.13,.09,.09,0,.03),(-.06,.092,.092,0,0),(.03,.084,.084,0,0),(.07,.035,.035,0,0)],'aloha',28,0,7),Matrix.Translation((s*.248,1.3,0))@rot(.25,0,s*.45));wr=V((s*.235,.985,-.455));arm((s*.26,1.26,-.01),wr,s,1.12,'skinm',1.08);hand(wr,(V((s*.13,1.03,-.62))-wr).normalized(),V((0,1,-.1)),s,1.12,'skinm');leg(s*.115,s,1.06,'skinm','slip2',.5,1.05)
        tube([(s*.03,1.12,-.235),(s*.075,1.25,-.178),(s*.09,1.375,-.075),(s*.07,1.42,.02)],.007,'phone',6,5)
    box(.13,.09,.06,'phone',(0,1.1,-.262),.015);lathe([(0,-.05),(.03,-.05),(.033,-.045),(.033,.0),(0,.0)],'steel',20,(0,1.1,-.292),'z');lathe([(0,0),(.022,0),(.024,.004)],'glass',18,(0,1.1,-.3435),'z')
    blob([((0,1.33,.01),(0,1.5,-.005),.066,.06)],'skinm',.012,3,500)
    K=1.2;Q=head('boy',1.605,K,'skinm',dict(cheek=1.08,jaw=1.08,nose=1.05,chin2=1,brow=.0085,blush=0))
    blob([(Q(0,.05,.045),Q(0,.055,.03),.128*K,.128*K),(Q(0,-.02,.07),Q(0,.02,.06),.085*K,.11*K)]+[(Q(s*.125,.03,-.012),Q(s*.12,.06,.02),.014*K,.026*K) for s in(-1,1)],'hairb',.01*K,3,2200)
    N=36;v=[];c=lambda a,t:Q(0,.062,.012)+V((math.sin(a)*math.sin(t)*.146,math.cos(t)*.138,-math.cos(a)*math.sin(t)*.156))*K
    v=[c(0,0)]+[c(2*pi*i/N,1.52*j/9) for j in range(1,10) for i in range(N)];put(v,[(0,1+i,1+(i+1)%N) for i in range(N)]+[(1+(j-1)*N+i,1+j*N+i,1+j*N+(i+1)%N,1+(j-1)*N+(i+1)%N) for j in range(1,9) for i in range(N)],'cap2',0,180,mod=lambda ob:(setattr(ob.modifiers.new('s','SOLIDIFY'),'thickness',-.008),bake_mods(ob)))
    bl=loft([[Q(math.sin(a)*(.125+.0*r),.068-.016*r-.05*(math.sin(a)**2)*r*.4,-.012-math.cos(a)*(.143+.105*r)) for a in [-1.15+2.3*i/16 for i in range(17)]] for r in(0,.35,.7,1)],'cap2',1,False,180);xf(bl,Matrix.Identity(4))
    ball(.011*K,'greyw',Q(0,.2,.012),u=12,v=8);o2=plate([(-.034,-.02),(.034,-.02),(.04,.022),(-.04,.022)],.012,'greyw',(0,0,0),.004,'z',raw=False);xf(o2,Matrix.Translation(Q(0,.128,-.13))@rot(-.5)@Matrix.Diagonal((K,K,K,1)));
    for i in range(5): pass
    tube([Q(-.03,-.05,-.136),Q(-.012,-.047,-.141),Q(0,-.05,-.142),Q(.012,-.047,-.141),Q(.03,-.05,-.136)],lambda t:.0035*K*math.sin(pi*(.12+.76*t)),'hairb',6,4)
MOOD={'normal':((0,0),0,0,0,'normal'),'sweet':((0,0),.3,.008,-.16,'sweet'),'happy':((0,0),.3,.014,-.1,'happy'),'side':((.42,.02),.36,-.004,.3,'side')}
def pose(objs,mood):
    g,lid,bu,bt,m=MOOD[mood];
    for n,o in objs.items():
        if n.startswith('mouth_'): o.hide_render=n!='mouth_'+m;continue
        p=V(PIV.get(n,(0,0,0)));s=-1 if n.endswith('L') else 1;R=Matrix.Identity(4);T=V((0,0,0))
        if n[:3]=='eye': R=rot(g[1],-g[0],0)
        if n[:3]=='lid': R=rot(-(-.75+1.25*lid) if 0 else (.78-1.5*lid),0,0)
        if n[:4]=='brow': R=rot(0,0,s*bt);T=V((0,bu,0))
        o.matrix_world=AX@Matrix.Translation(p+T)@R@AX.inverted()
if __name__=='__main__':
    which=sys.argv[1:] or ['baby','dado','boy']
    for who in which:
        reset();PIV.clear();{'baby':baby,'dado':dado,'boy':boy}[who]()
        for g in PARTS:
            pass
        sc=bpy.context.scene
        finish(who,{g:PIV[g] for g in PARTS if g in PIV},dist=.35,samples=64)
        O={o.name:o for o in sc.objects if o.type=='MESH'}
        for n,o in O.items():
            a=o.data.color_attributes['Color'];c=np.empty(len(a.data)*4,'f');a.data.foreach_get('color',c);c=c.reshape(-1,4)
            c[:,:3]=.94 if n[:3] in('eye','lid','bro') or n[:5]=='mouth' else np.clip(.5+.55*c[:,:3],0,1) if n=='head' else np.clip(.2+.85*c[:,:3],0,1);a.data.foreach_set('color',c.ravel())
        for n,o in O.items(): o['pivot']=list(PIV.get(n,(0,0,0)))
        bpy.ops.export_scene.gltf(filepath=OUT+who+'.glb',export_format='GLB',export_yup=True,export_vertex_color='ACTIVE',export_texcoords=False,export_animations=False,export_extras=True)
        pose(O,'normal');shot(who,[((.0,1.55,-3.4),(0,1.02,0),40),((-.55,1.72,-1.35),(0,1.66,0),24)],(520,760),40)
        # portraits
        for o in list(sc.objects):
            if o.name.startswith('floor'): bpy.data.objects.remove(o)
        sc.render.film_transparent=True;sc.render.resolution_x=sc.render.resolution_y=240;sc.cycles.samples=48;co=sc.camera;hy={'baby':1.66,'dado':1.585,'boy':1.63}[who];P=AX@V((.32,hy+.1,-2.0));T=AX@V((0,hy,0));co.location=P;co.rotation_euler=(T-P).to_track_quat('-Z','Y').to_euler();co.data.angle=math.radians(16 if who=='baby' else 14)
        for m in MOOD: pose(O,m);sc.render.filepath=f'{OUT}face_{who}_{m}.png';bpy.ops.render.render(write_still=True)
