from lib import *
from human import person
from scooter import fender
def under(x): # the motorbike side
    n=mark();f=(0,.29,-.8);r=(0,.29,.66)
    loftz([(-.44,.06,.8,.92),(-.36,.125,.72,1.0),(-.16,.15,.68,1.03),(.04,.13,.7,.98),(.16,.08,.72,.9)],('paintA','paintB'),16,2.5,sub=1,matf=lambda i,j:1 if abs(math.cos((j+.5)/16*2*pi))>.85 and i in(1,2) else 0);lathe([(0,.01),(.03,.01),(.035,0)],'chrome',14,(0,1.03,-.18),'y')
    loftz([(.06,.09,.78,.87),(.16,.14,.77,.89),(.45,.145,.77,.9),(.72,.12,.8,.93),(.82,.07,.83,.92)],'seat',14,sub=1);loftz([(.2,.12,.58,.76),(.5,.12,.6,.77),(.78,.07,.68,.79)],'paintA',12,sub=1)
    box(.22,.24,.3,'steel',(0,.42,0),.04);box(.19,.2,.17,'dark',(0,.6,-.12),.02,(-.2,0,0))
    for i in range(5): xf(box(.21,.01,.19,'steel',(0,0,0),.003),Matrix.Translation((0,.53+i*.034,-.1-i*.006))@rot(-.2))
    for s in(-1,1): lathe([(0,s*.13),(.075,s*.13),(.09,s*.11)],'chrome',18,(0,.4,.02));tube([(s*.075,.29,.66),(s*.08,.68,.56)],.022,'chrome',9);tube([(s*.06,.3,.15),(s*.075,.29,.66)],.02,'dark',7);tube([(s*.06,.32,.1),(s*.2,.32,.12)],.012,'rubber',7)
    tube([(0,.5,-.24),(0,.3,-.3),(-.08,.22,-.1),(-.13,.24,.2)],.02,'chrome',8);tube([(-.13,.24,.2),(-.14,.3,.6),(-.14,.33,.85)],lambda t:.03+.014*min(1,t*2),'chrome',12,4)
    tube([(0,.62,-.42),(0,.4,-.32),(0,.3,-.05)],.022,'dark',8);tube([(0,.9,-.52),(0,.74,.1),(0,.7,.6)],.022,'dark',8)
    fender(r,.31,.06,-.5,1.5,'chrome');fender(f,.31,.055,-.7,1.35,'chrome')
    for s in(-1,1): tube([(s*.08,.29,-.8),(s*.08,.62,-.68)],.022,'steel',9);tube([(s*.08,.58,-.695),(s*.08,.98,-.55)],.028,'chrome',9)
    xf(lathe([(0,.04),(.075,.035),(.095,.01),(.1,-.02),(.08,-.12),(.03,-.15),(0,-.15)],'chrome',22,axis='z'),Matrix.Translation((0,.93,-.68))@rot(0,pi,0));xf(ball(.09,'lens',(0,0,0),(1,1,.35)),Matrix.Translation((0,.93,-.715)))
    tube([(-.33,1.08,-.38),(-.24,1.09,-.5),(0,1.04,-.55),(.2,1.08,-.5),(.26,1.08,-.4)],.013,'chrome',8,5)
    for s,a in((-1,.33),(1,.27)): tube([(s*(a-.09),1.085,-.45),(s*a,1.078,-.37)],.021,'rubber',9)
    tube([(-.2,1.08,-.5),(-.27,1.28,-.52),(-.31,1.32,-.5)],.007,'chrome',6);ball(.055,'chrome',(-.34,1.33,-.5),(1.1,1,.4));ball(.05,'mirror',(-.34,1.33,-.488),(1.1,1,.3))
    ball(.045,'red',(0,.78,.9),(1.5,.8,.6));box(.17,.1,.01,'white',(0,.6,.95),.004,(-.2,0,0));shift(n,x)
def star(r,role,at,ax='x',t=.012): return plate([((r if i%2==0 else r*.45)*math.sin(i*pi/5),(r if i%2==0 else r*.45)*math.cos(i*pi/5)) for i in range(10)],t,role,at,0,ax,raw=True)
def side():
    # tub: rounded nose, belt line, open right side
    cx=.36
    def m(i,j): a=(j+.5)/20*2*pi;return 1 if -.1<math.sin(a)<.55 else 0
    loftz([(-1.02,.3,.42,.72,3,cx),(-.95,.42,.33,.82,4,cx),(-.72,.5,.27,.9,5,cx),(.5,.51,.26,.92,6,cx),(.92,.5,.28,.92,6,cx),(.98,.46,.32,.88,6,cx)],('paintA','paintB'),20,sub=1,matf=m)
    for y in(.44,.86): tube([(cx-.51,y,.9),(cx-.51,y,-.6),(cx-.4,y,-.93),(cx,y,-1.01-.01*(y<.6)),(cx+.4,y,-.93),(cx+.515,y,-.6),(cx+.515,y,.9)],.012,'chrome',6,6)
    for z,rr in((-.42,.085),(-.08,.105),(.26,.085)): star(rr,'white' if z!=-.08 else 'red',(cx+.518,.66,z+.05))
    text('LA PAZ',.2,'white',(cx,.62,.99),d=.01);text('ILO 0067',.075,'dark',(cx,.375,1.004));box(.34,.1,.01,'white',(cx,.375,.995),.004)
    # pillars, roof, roof rails
    for x in(cx-.47,cx+.47):
        tube([(x,.88,-.62),(x,1.5,-.66),(x*1.0,1.84,-.62)],.017,'chrome',8);tube([(x,.88,.9),(x,1.84,.92)],.017,'chrome',8);tube([(x,1.12,-.6),(x,1.12,.9)],.012,'chrome',6)
    loftz([(-1.0,.36,1.83,1.87,3,cx),(-.92,.5,1.82,1.9,5,cx),(-.6,.55,1.82,1.925,6,cx),(.85,.55,1.82,1.925,6,cx),(1.02,.52,1.82,1.9,5,cx),(1.06,.45,1.83,1.87,4,cx)],('paintA','paintB'),20,sub=1,matf=lambda i,j:1 if abs(math.cos((j+.5)/20*2*pi))>.8 else 0)
    for i in range(9): z=-.78+i*.21;[put([(x,1.81,z-.1),(x,1.81,z+.1),(x,1.68,z)],[(0,1,2),(2,1,0)],['red','white','paintB'][i%3],0,0) for x in(cx+.555,)]
    for x in(cx-.4,cx+.4): tube([(x,1.92,-.6),(x,1.975,-.56),(x,1.975,.8),(x,1.92,.84)],.012,'chrome',6,3)
    for z in(-.5,-.05,.35,.78): tube([(cx-.4,1.975,z),(cx+.4,1.975,z)],.01,'chrome',6)
    box(.6,.02,.6,'rubber',(cx-.04,1.988,.2),.008)
    # windscreen, curved
    g=[];N=10
    for y,q in((.9,0),(1.3,-.05),(1.72,.02)): g.append([(cx-.45+.9*i/N,y,-.9+q-.09*math.sin(pi*i/N)+.24*abs(-1+2*i/N)**3) for i in range(N+1)])
    v=[p for r in g for p in r];put(v,[(j*(N+1)+i,j*(N+1)+i+1,(j+1)*(N+1)+i+1,(j+1)*(N+1)+i) for j in range(2) for i in range(N)],'glass',0,60,mod=lambda o:(setattr(o.modifiers.new('s','SOLIDIFY'),'thickness',.008),bake_mods(o)))
    for r in(g[0],g[2]): tube([r[i] for i in(0,2,5,8,10)],.014,'chrome',6,4)
    for i in(0,10): tube([g[0][i],g[1][i],g[2][i]],.014,'chrome',6,4)
    # name sign over the screen, lamps, bumper, horn
    box(.78,.17,.04,'paintC',(cx,1.79,-1.0),.012);text('HALONG KAMO',.105,'white',(cx,1.79,-1.0225),(0,pi,0))
    for s in(-1,1): lathe([(.0,-.05),(.055,-.05),(.075,-.04),(.075,.03),(0,.05)],'chrome',18,(cx+s*.24,.66,-1.0),'z');ball(.06,'lens',(cx+s*.24,.66,-1.045),(1,1,.35));ball(.026,'amber',(cx+s*.4,.7,-.94));box(.09,.12,.02,'red',(cx+s*.42,.7,.985),.008);box(.09,.05,.02,'amber',(cx+s*.42,.6,.985),.006)
    tube([(cx-.4,.34,-.98),(cx-.25,.33,-1.08),(cx+.25,.33,-1.08),(cx+.4,.34,-.98)],.024,'chrome',9,5);tube([(cx-.42,.27,1.05),(cx+.42,.27,1.05)],.022,'chrome',8)
    star(.07,'chrome',(cx,.8,-.985),'z',.02)
    for q in(-1,1): tube([(cx+q*.25,.33,-1.07),(cx+q*.25,.4,-.9)],.016,'chrome',7);tube([(cx+q*.35,.27,1.05),(cx+q*.35,.36,.9)],.016,'chrome',7)
    box(.84,.012,1.0,'rubber',(cx,.925,-.1),.004)
    # bench, floor, passenger, wheel guard, frame to the bike
    box(.86,.1,.4,'seat',(cx,.98,.5),.04);box(.86,.5,.09,'seat',(cx,1.2,.74),.04,(-.12,0,0));box(.12,.03,.1,'chrome',(cx+.56,.34,.2),.01)
    for z in(-.55,.55): tube([(cx-.5,.34,z),(-.45,.34,z*.45)],.02,'dark',7)
    tube([(cx-.47,.95,-.35),(-.47,.86,-.2)],.016,'dark',7);tube([(cx-.47,.95,.7),(-.44,.74,.6)],.016,'dark',7)
    fender((cx+.5,.27,.35),.29,.075,-1.35,1.35,'paintA')
if __name__=='__main__':
    ROLE['paintA']=('#1f8a5b',.25,.15);ROLE['paintB']=('#ffc933',.3,.1);reset();under(-.5);side()
    person((.24,1.05,.48),-.12,{-1:(.12,1.07,.2),1:(.4,1.07,.2)},{-1:(.14,.62,.0),1:(.34,.62,.0)},.98,detail=False,helmet=False,hairstyle=1,shirt='sB',skin='skin2',grip=False,knee=.05,elbow=(.7,-.7,.4))
    grp('wheelF');wheel(.29,.085,(-.5,.29,-.8),'chrome',8,tread=0);grp('wheelR');wheel(.29,.095,(-.5,.29,.66),'chrome',8,tread=0,disc=False);grp('wheelS');wheel(.27,.09,(.86,.27,.35),'chrome',8,tread=0,disc=False)
    grp('rider');person((-.5,.97,.28),.05,{-1:(-.83,1.1,-.28),1:(-.24,1.1,-.31)},{-1:(-.7,.345,.1),1:(-.3,.345,.1)},1.08,tri=.55,helmet=False,cap='sE',shirt='sA',knee=.35)
    finish('trike',{'wheelF':(-.5,.29,-.8),'wheelR':(-.5,.29,.66),'wheelS':(.86,.27,.35)},render=[((3.1,1.9,-3.6),(.1,.95,-.05),36),((-2.6,2.4,3.6),(.1,1,.1),36),((4.6,1.3,.1),(0,.95,.05),36)],lo=.3)
