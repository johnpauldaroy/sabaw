from lib import *
from human import person
from scooter import fender
from trike import star
def trumpet(at): xf(lathe([(0,.25),(.018,.25),(.016,0),(.02,-.08),(.05,-.16),(.075,-.18),(.05,-.165),(.0,-.1)],'chrome',14,axis='z'),Matrix.Translation(at))
def jeep():
    # chassis and tub
    box(1.3,.2,5.5,'dark',(0,.5,.05),.03);box(1.88,.78,4.3,'paintA',(0,.99,.84),.07,seg=3)
    for s in(-1,1):
        tube([(s*.955,1.39,-1.3),(s*.955,1.39,2.98)],.028,'chrome',8);tube([(s*.955,.61,-1.3),(s*.955,.61,2.98)],.02,'chrome',8)
        box(.2,.05,1.5,'chrome',(s*.9,.44,-.55),.015);box(.03,.3,.3,'rubber',(s*.86,.38,2.35),.005)
    # bonnet: rounded, wider at the cab
    loftz([(-2.98,.5,.74,1.36,5),(-2.9,.55,.72,1.42,5),(-2.2,.62,.72,1.5,5),(-1.4,.72,.72,1.56,5)],('paintA','paintB'),24,sub=1,matf=lambda i,j:1 if j in(5,6) else 0)
    for s in(-1,1):
        for i in range(7): xf(box(.02,.2,.035,'chrome',(0,0,0),.008),Matrix.Translation((s*(.6+i*.011),1.18,-2.45+i*.1))@rot(.25))
        # front wings and lamps
        fender((s*.8,.42,-1.95),.47,.185,-1.5,1.62,'paintA',n=18);box(.36,.05,.5,'paintA',(s*.8,.46,-1.28),.015)
        for x,y,r in((.36,1.16,.13),(.79,1.03,.075)): xf(lathe([(0,-.07),(r*.7,-.07),(r*1.12,-.03),(r*1.15,.03),(r*1.0,.05),(r*.95,.03)],'chrome',24,axis='z'),Matrix.Translation((s*x,y,-2.98 if x<.5 else -2.42))@rot(0,pi,0));ball(r*.95,'lens',(s*x,y,-3.0 if x<.5 else -2.45),(1,1,.35),u=18)
        ball(.05,'amber',(s*.8,1.02,-1.95) if 0 else (s*.66,1.44,-2.0),(1,.7,1.4))
    box(.46,.52,.05,'dark',(0,1.05,-2.985),.01)
    for i in range(8): box(.026,.52,.045,'chrome',(-.196+i*.056,1.05,-3.01),.01)
    box(.54,.05,.07,'chrome',(0,1.33,-3.0),.015);box(.54,.05,.07,'chrome',(0,.77,-3.0),.015)
    tube([(-.95,.55,-2.95),(-.8,.55,-3.1),(.8,.55,-3.1),(.95,.55,-2.95)],.06,'chrome',12,5)
    for x in(-.3,.3): tube([(x,.5,-3.12),(x,.78,-3.12)],.03,'chrome',10)
    box(.42,.14,.015,'white',(0,.56,-3.175),.004);text('ILO 67',.12,'dark',(0,.56,-3.184),(0,pi,0))
    # bonnet ornaments
    star(.13,'chrome',(0,1.6,-2.9),'z',.03)
    for s in(-1,1): trumpet((s*.24,1.56,-2.5));tube([(s*.24,1.5,-2.45),(s*.24,1.56,-2.45)],.014,'chrome',6);tube([(s*.42,1.46,-2.75),(s*.42,1.62,-2.75)],.01,'chrome',6);ball(.045,'mirror',(s*.42,1.65,-2.75),(1,1,.5))
    # windscreen frame and glass
    a=-.16
    for x in(-.86,0,.86): xf(box(.07,.86,.06,'paintA',(0,0,0),.02),Matrix.Translation((x,1.91,-1.41))@rot(a))
    for s in(-1,1): [xf(put([(-.4,-.35,q),(.4,-.35,q),(.4,.35,q),(-.4,.35,q)],[(0,3,2,1)] if q<0 else [(0,1,2,3)],'glass',0,0),Matrix.Translation((s*.43,1.92,-1.41))@rot(a)) for q in(-.006,.006)];tube([(s*.3,1.6,-1.5),(s*.55,1.83,-1.46)],.009,'dark',5)
    xf(box(1.8,.09,.07,'paintA',(0,0,0),.02),Matrix.Translation((0,1.55,-1.475))@rot(a))
    # roof, visor sign box, lamps
    loftz([(-1.62,.88,2.32,2.44,6),(-1.5,.95,2.3,2.5,8),(.7,.97,2.3,2.54,8),(2.9,.95,2.3,2.5,8),(3.03,.9,2.32,2.45,6)],('paintA','paintB'),24,sub=1,matf=lambda i,j:1 if abs(math.cos((j+.5)/24*2*pi))>.86 else 0)
    box(1.5,.36,.12,'paintC',(0,2.46,-1.52),.03);tube([(-.735,2.295,-1.58),(.735,2.295,-1.58),(.735,2.625,-1.58),(-.735,2.625,-1.58)],.014,'chrome',6,1,True)
    for i in range(5): ball(.035,['amber','red','amber','red','amber'][i],(-.6+i*.3,2.68,-1.5),u=10,v=8)
    # windows: posts, rails, rolled curtains
    for s in(-1,1):
        for z in(-1.2,-.4,.42,1.25,2.08,2.92): box(.06,.95,.075,'paintA' if z<-1 or z>2.8 else 'chrome',(s*.9,1.86,z),.015)
        tube([(s*.9,2.2,-1.15),(s*.9,2.2,2.9)],.05,'paintC',10);tube([(s*.93,1.62,-1.1),(s*.93,1.62,2.9)],.014,'chrome',6)
        for z in(-.8,0,.84,1.66,2.5): box(.012,.12,.02,'strap',(s*.945,2.18,z),0)
        # benches and mirrors
        box(.42,.09,3.6,'seat',(s*.66,1.36,1.0),.03);tube([(s*.88,1.75,-1.45),(s*1.08,1.8,-1.62),(s*1.14,1.9,-1.62)],.013,'chrome',7);ball(.1,'chrome',(s*1.15,2.02,-1.63),(.75,1.25,.35));ball(.09,'mirror',(s*1.15,2.02,-1.612),(.75,1.25,.25))
        # pennants along the roof edge
        for i in range(12): z=-1.2+i*.35;put([(s*.985,2.32,z-.12),(s*.985,2.32,z+.12),(s*.985,2.14,z)],[(0,1,2),(2,1,0)],['red','white','paintB'][i%3],0,0)
        # roof rack
        tube([(s*.78,2.5,-1.2),(s*.8,2.7,-1.15),(s*.8,2.7,2.65),(s*.78,2.5,2.7)],.018,'chrome',7,4)
        for z in(-.3,.7,1.7): tube([(s*.8,2.5,z),(s*.8,2.7,z)],.012,'chrome',6)
        # rear lamps
        for y,c in((1.18,'red'),(1.02,'amber'),(.88,'white')): lathe([(0,.03),(.045,.028),(.062,.01),(.068,-.01)],c,16,(s*.77,y,2.995),'z');lathe([(.066,.012),(.078,.012),(.078,-.01)],'chrome',16,(s*.77,y,2.995),'z')
    for z in(-1.1,-.3,.6,1.4,2.0,2.62): tube([(-.8,2.7,z),(.8,2.7,z)],.014,'chrome',6)
    box(1.1,.025,1.1,'rubber',(0,2.722,1.9),.01)
    # back door, steps, bumper, ladder
    box(.72,.72,.03,'dark',(0,1.02,3.0),0);box(1.76,.16,.05,'paintA',(0,2.24,2.97),.02)
    for s in(-1,1): tube([(s*.38,.62,3.02),(s*.38,1.4,3.02),(s*.42,2.2,3.0)],.022,'chrome',8)
    for y,z in((.42,3.16),(.62,3.08)): box(.7,.035,.24,'chrome',(0,y,z),.01)
    tube([(-.93,.5,3.0),(-.8,.5,3.1),(-.4,.5,3.1)],.05,'chrome',10);tube([(.4,.5,3.1),(.8,.5,3.1),(.93,.5,3.0)],.05,'chrome',10)
    for x in(.5,.72): tube([(x,1.35,3.05),(x,2.5,3.1),(x,2.66,2.9)],.013,'chrome',6)
    for i in range(5): tube([(.5,1.5+i*.22,3.055+i*.009),(.72,1.5+i*.22,3.055+i*.009)],.011,'chrome',6)
    tube([(-.55,.38,2.4),(-.6,.34,3.05)],.035,'steel',9)
    # steering wheel, driver, passengers facing in
    xf(lathe([(.17,-.012),(.185,0),(.17,.012),(.158,0),(.17,-.012)],'dark',22,axis='z'),Matrix.Translation((-.42,1.72,-1.1))@rot(-.6))
    person((-.42,1.38,-.68),.02,{-1:(-.55,1.74,-1.0),1:(-.29,1.74,-1.0)},{-1:(-.5,.9,-1.1),1:(-.34,.9,-1.1)},1,detail=False,helmet=False,cap='sE',shirt='sA')
    cs=['shirt','sB','sC','sA','sD','sE','sB','shirt']
    for i in range(8):
        s=-1 if i<4 else 1;z=-.0+(i%4)*.78+(.2 if s>0 else 0);n=mark()
        person((0,1.38,0),-.04,{-1:(-.13,1.5,-.32),1:(.13,1.5,-.32)},{-1:(-.1,.85,-.4),1:(.1,.85,-.4)},.98-.05*(i%3),detail=False,helmet=False,hairstyle=i%2,shirt=cs[i],skin='skin' if i%3 else 'skin2',legs=False,look=.12*(i%3-1));shift(n,s*.64,0,z,s*pi/2)
if __name__=='__main__':
    ROLE['paintA']=('#1f9a8c',.22,.2);ROLE['paintB']=('#ffc933',.3,.1);ROLE['paintC']=('#e23a24',.4,.05);reset();jeep()
    for n,z in(('wheelF',-1.95),('wheelR',1.75)):
        grp(n)
        for s in(-1,1): carwheel(.42,.26,(s*.8,.42,z),s=s)
    finish('jeep',{'wheelF':(0,.42,-1.95),'wheelR':(0,.42,1.75)},dist=.9,render=[((4.6,3.1,-6.6),(0,1.35,-.3),38),((-4.4,3.6,7.0),(0,1.4,.3),38),((9.4,1.9,.1),(0,1.4,.0),40)],lo=.22)
