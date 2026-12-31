from lib import *
def ik(a,b,l1,l2,hint): # elbow or knee
    a,b=V(a),V(b);d=b-a;L=min(d.length,(l1+l2)*.999);u=d.normalized();x=(l1*l1-l2*l2+L*L)/(2*L);h=math.sqrt(max(0,l1*l1-x*x));w=V(hint)-u*V(hint).dot(u);return a+u*x+w.normalized()*h
def person(hip,lean,hands,feet,k=1.0,detail=True,helmet=True,print_=None,look=.0,knee=.35,grip=True,elbow=(.9,-.55,.25),shoes=True,hairstyle=0,tri=1,shirt='shirt',legs=True,cap=False,skin='skin'):
    """hip: seat point. lean: radians forward. hands/feet: dict side->point"""
    H=V(hip);R=Matrix.Rotation(-lean,3,'X') # forward is -z
    P=lambda x,y,z:tuple(H+R@V((x*k,y*k,z*k)))
    T=lambda n:int(n*tri*(1 if detail else .3));vx=(.013 if detail else .024)*k
    # jersey
    j=blob([(P(-.05,.07,0),P(-.085,.36,0),.12*k,.125*k,(1,1,.92)),(P(.05,.07,0),P(.085,.36,0),.12*k,.125*k,(1,1,.92)),(P(0,.05,.0),P(0,.38,0),.13*k,.13*k),(P(-.12,.43,.005),P(.12,.43,.005),.078*k,.078*k),(P(-.085,.4,-.02),P(.085,.4,-.02),.105*k,.105*k)],shirt,vx,10,T(1900))
    if detail:
        n=P(0,.512,.0);tube([V(n)+R@V((math.cos(a)*.078*k,(-.018*math.sin(a)-.006)*k,math.sin(a)*.066*k)) for a in [2*pi*i/12 for i in range(12)]],.011*k,'trim',6,3,True)
        for s in(-1,1):
            c=V(P(s*.168,.435,.004));tube([c+R@V((s*(.012*math.cos(a)+.004)*k,math.cos(a)*.082*k,math.sin(a)*.07*k)) for a in [2*pi*i/12 for i in range(12)]],.01*k,'trim',6,3,True)
        if print_:
            for q,(t,sz,y,ro) in enumerate(print_): text(t,sz*k,ro,P(0,y,.2),(-lean,0,0),onto=j.data)
    # skin
    sk=[(P(0,.46,.0),P(0,.56,-.015),.054*k,.05*k)]
    for s in(-1,1):
        sh=V(P(s*.178,.445,.005));ha=V(hands[s]);el=ik(sh,ha,.285*k,.265*k,(s*elbow[0],elbow[1],elbow[2]));wr=ha
        arm=[(sh,el,.058*k,.043*k),(V(P(s*.15,.455,.005)),sh,.05*k,.056*k),(sh+(el-sh)*.35,sh+(el-sh)*.7,.05*k,.047*k),(el,el+(wr-el)*.35,.044*k,.046*k),(el+(wr-el)*.35,wr,.045*k,.029*k)];blob(arm,skin,vx*.85,5,T(1500))
        d=(wr-el).normalized();side=V((1,0,0)) if grip else d.cross(V((0,1,0))).normalized();up=side.cross(d).normalized()
        h=[(wr-d*.01*k,wr+d*.06*k,.031*k,.036*k)]
        for f in range(4):
            o=side*((f-1.5)*.021*k)+wr+d*.075*k
            h+=[(o,o+d*.03*k-up*.012*k*0+V((0,.012*k,0)),.0125*k,.0125*k),(o+d*.03*k+V((0,.012*k,0)),o+d*.05*k-V((0,.02*k,0)),.0125*k,.011*k)] if grip else [(o-d*.01*k,o+d*.06*k,.0125*k,.01*k)]
        h.append((wr+d*.02*k-side*s*.02*k,wr+d*.055*k-side*s*.045*k-V((0,.012*k,0)),.014*k,.011*k));blob(h,skin,(.0075 if detail else .015)*k,3,T(900))
        if not legs: continue
        # legs
        hp=V(P(s*.085,.03,-.01));fo=V(feet[s]);an=fo+V((0,.075*k,.05*k));kn=ik(hp,an,.41*k,.4*k,(s*knee,.7,-1));blob([(hp+(kn-hp)*.5,kn,.074*k,.055*k),(kn,kn+(an-kn)*.32,.054*k,.056*k),(kn+(an-kn)*.32,an,.056*k,.034*k),(an,fo+V((0,.045*k,.075*k)),.034*k,.034*k),(an-V((0,.02*k,0)),fo+V((0,.042*k,-.06*k)),.036*k,.032*k,(1,1,.9)),(fo+V((0,.036*k,-.05*k)),fo+V((s*.008*k,.03*k,-.125*k)),.036*k,.024*k)],skin,vx*.85,5,T(1900))
        # shorts
        m=hp+(kn-hp)*.78;blob([(V(P(s*.03,.055,0)),hp,.105*k,.112*k),(hp,m,.112*k,.098*k)],'pants',vx,5,T(1300))
        if detail: dd=(kn-hp).normalized();u=dd.cross(V((1,0,0))).normalized();c=m+dd*.072*k;w=u.cross(dd);tube([c+(u*math.cos(a)+w*math.sin(a))*.083*k for a in [2*pi*i/14 for i in range(14)]],.0085*k,'trim' if 0 else 'strap',6,2,True)
        if shoes:
            o=plate([(-.145,-.0),(-.12,.045),(-.03,.05),(.07,.04),(.108,0),(.07,-.036),(-.03,-.036),(-.12,-.046)],.024*k,'sole',(0,0,0),.006,'y');xf(o,Matrix.Translation(fo)@Matrix.Scale(k,4)@rot(0,pi/2 if 0 else 0,0)@Matrix(((0,0,0,0),(0,0,0,0),(0,0,0,0),(0,0,0,1))) if 0 else Matrix.Translation(fo)@Matrix.Scale(k,4)@Matrix.Rotation(-pi/2,4,'Y'))
            if detail:
                for q in(-1,1): tube([fo+V((s*.006*k,.05*k,-.085*k)),fo+V((q*.03*k,.068*k,-.045*k)),fo+V((q*.042*k,.018*k,.01*k))],.009*k,'strap',6,4)
    blob(sk+[],skin,vx,3,T(400))
    # head
    hc=V(P(0,.662,-.02));L=rot(look);Q=lambda x,y,z:hc+(L@V((x*k,y*k,z*k)))
    blob([(Q(0,.03,.02),Q(0,.05,.0),.094*k,.094*k),(Q(0,-.03,-.035),Q(0,-.065,-.045),.066*k,.05*k),(Q(-.025,-.02,-.04),Q(.025,-.02,-.04),.062*k,.062*k),(Q(0,.005,-.098),Q(0,-.022,-.112),.01*k,.017*k),(Q(-.013,-.026,-.1),Q(.013,-.026,-.1),.011*k,.011*k),(Q(-.092,.0,.01),Q(-.1,.02,.014),.014*k,.018*k),(Q(.092,.0,.01),Q(.1,.02,.014),.014*k,.018*k),(Q(-.03,.035,-.085),Q(.03,.035,-.085),.014*k,.014*k)],skin,(.0085 if detail else .017)*k,3,T(2600))
    if detail:
        for s in(-1,1):
            ball(.0165*k,'white',Q(s*.034,.014,-.088),(1,.72,.6),u=10,v=8);ball(.0085*k,'hair',Q(s*.034,.0145,-.0975),(1,1,.5),u=8,v=6);tube([Q(s*.013,.036,-.101),Q(s*.034,.044,-.1),Q(s*.055,.036,-.087)],.0055*k,'hair',5,3)
        tube([Q(-.026,-.05,-.092),Q(0,-.056,-.1),Q(.026,-.05,-.092)],.0055*k,'lip',5,3)
    if helmet: hel(Q,k,detail)
    elif cap:
        blob([(Q(0,.07,.02),Q(0,.075,-.01),.1*k,.098*k),(Q(0,.05,-.09),Q(0,.045,-.17),.05*k,.045*k,(1.4,1,.25))],cap,vx,3,T(900));blob([(Q(0,.02,.05),Q(0,.05,.04),.08*k,.085*k)],'hair',vx,3,T(400))
    else:
        v=[(Q(0,.075,.02),Q(0,.075,-.02),.088*k,.084*k),(Q(0,.03,.055),Q(0,.06,.04),.078*k,.085*k)]
        if hairstyle==1: v+=[(Q(0,-.05,.075),Q(0,.02,.07),.06*k,.07*k),(Q(0,-.16,.08),Q(0,-.05,.08),.04*k,.055*k)]
        blob(v,'hair',vx,4,T(900))
def hel(Q,k,detail):
    n=28 if detail else 14;m=14 if detail else 7;r=.142*k;v=[];f=[]
    c=lambda a,t:Q(0,.045,.012)+V((math.sin(a)*math.sin(t)*r*.96,math.cos(t)*r*1.02,-math.cos(a)*math.sin(t)*r*1.12))
    end=lambda a:1.95-.62*max(0,math.cos(a))**1.2 if math.cos(a)>0 else 1.95+.06*(-math.cos(a))
    v=[tuple(c(0,0))]
    for j in range(1,m+1):
        for i in range(n): a=2*pi*i/n;v.append(tuple(c(a,end(a)*j/m)))
    f=[(0,1+i,1+(i+1)%n) for i in range(n)]+[(1+(j-1)*n+i,1+j*n+i,1+j*n+(i+1)%n,1+(j-1)*n+(i+1)%n) for j in range(1,m) for i in range(n)]
    def mod(o): s=o.modifiers.new('s','SOLIDIFY');s.thickness=.014*k;s.offset=1;bake_mods(o)
    put(v,f,'helmet',0,60,mod=mod);tube([c(2*pi*i/n,end(2*pi*i/n)+.02) for i in range(n)],.0095*k,'strap',6,2,True)
    tube([c(0,.55),c(0,.25),c(0,0)+V((0,0,0)),c(pi,.3),c(pi,.8),c(pi,1.3),c(pi,1.8)] and [c(0,1.25)*1+V((0,.012*k,0)),c(0,.7)+V((0,.014*k,0)),c(0,.02)+V((0,.014*k,0)),c(pi,.7)+V((0,.012*k,.006*k)),c(pi,1.3)+V((0,.002,.014*k)),c(pi,1.8)+V((0,0,.012*k))],.012*k,'shirt',6,5)
    if detail:
        # raised visor and chin strap
        vs=[];fs=[];N=14
        for j in range(5):
            for i in range(N+1): a=-1.15+2.3*i/N;t=.86+.42*j/4;q=c(a,t);o=(q-c(0,0)*0-Q(0,.045,.012)).normalized();vs.append(tuple(q+o*.024*k+V((0,.012*k,-.01*k))))
        for j in range(4):
            for i in range(N): fs.append((j*(N+1)+i,j*(N+1)+i+1,(j+1)*(N+1)+i+1,(j+1)*(N+1)+i))
        put(vs,fs,'glass',0,60,mod=lambda o:(setattr(o.modifiers.new('s','SOLIDIFY'),'thickness',.005*k),bake_mods(o)))
        for s in(-1,1): ball(.016*k,'strap',c(s*1.2,1.12)+V((s*.016*k,.004,0)),(.6,1,1),u=10,v=8);tube([Q(s*.108,-.03,.0),Q(s*.078,-.085,-.03),Q(0,-.118,-.045)],.007*k,'dark',5,4)
