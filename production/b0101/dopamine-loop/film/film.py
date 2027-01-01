"""Dopamine Loop, 'nothing new': every shot of the film (same cast, face look, camera and render code as the 30 Dec film). usage: film.py cast.blend LIB OUTDIR RESX SPP frames(list: 0-20,30,40-60:5) [tracks]"""
import bpy,sys,os,math,json,random,time,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mathutils import Vector,Matrix,Quaternion
CAST,LIB,OUT,RESX,SPP,FR=sys.argv[1:7]; RESX=int(RESX); SPP=int(SPP); os.makedirs(OUT,exist_ok=True)
FPS=24; END=990
bpy.ops.wm.open_mainfile(filepath=CAST)
import sets as St; from rig import *
O=bpy.data.objects; sc=bpy.context.scene; BVH=f"{LIB}/bvh"
# ---------------- faces: 'sculpt' = one smooth matte material, no painted eyes/brows/teeth; 'natural' = painted skin without the heavy lash line
import rig as _rig
LOOK=os.environ.get('LOOK','natural'); PEOPLE=("man","woman","x1","x2","x3")
def matte(m,rough=1.,spec=0.):
    for n in (m.node_tree.nodes if m and m.use_nodes else []):
        if n.type=='BSDF_PRINCIPLED':
            for k,v in (('Roughness',rough),('Specular IOR Level',spec),('Coat Weight',0.),('Sheen Weight',0.)):
                if k in n.inputs:
                    for l in list(n.inputs[k].links): m.node_tree.links.remove(l)
                    n.inputs[k].default_value=v
clay=bpy.data.materials.new("clay"); clay.use_nodes=True; _b=clay.node_tree.nodes["Principled BSDF"]; _b.inputs['Base Color'].default_value=(.50,.27,.17,1); _b.inputs['Roughness'].default_value=.62; _b.inputs['Specular IOR Level'].default_value=.25
drop=("eyelash","teeth","tongue","eyebrow") if LOOK=='sculpt' else ("eyelash",)
for p in PEOPLE:
    for o in list(O[p].children):
        n=o.name.lower(); print("FRAME NAME",o.name,flush=True)
        if any(k in n for k in drop): bpy.data.objects.remove(o,do_unlink=True); continue
        if any(k in n for k in ("long0","short0")):
            for sl in o.material_slots: matte(sl.material,.85,.08)
        elif LOOK=='sculpt' and any(k in n for k in ("body","high-poly")):
            for sl in o.material_slots: sl.material=clay
_face=_rig.Actor.face
def _calm(self,**kw):
    kw.pop("mouth-part-later",None); kw.pop("mouth-open",None)
    if "mouth-corner-puller" in kw: kw["mouth-corner-puller"]*=.45
    return _face(self,**kw)
_rig.Actor.face=_calm
W=St.build(LIB)
GX,CX=St.GX,St.CX
man,wom=Actor(O["man"],BVH),Actor(O["woman"],BVH)
ex={n:Actor(O[n],BVH) for n in("x1","x2","x3")}
END=990
S=dict(s1=0,s2=100,s3=190,s4=290,s5=400,s6=490,s7=610,s8=660,s9=760,s10=840,end=END)   # frame starts, cut on the narration
if os.environ.get('SHOTS'): S.update(json.load(open(os.environ['SHOTS']))); END=S['end']   # cuts follow the recorded take
ease=lambda x: (lambda u:u*u*u*(u*(6*u-15)+10))(max(0.,min(1.,x)))
eo=lambda x: 1-(1-max(0.,min(1.,x)))**3
def lerp(a,b,k): return a+(b-a)*k
def V(*a): return Vector(a)
rx=lambda a: Matrix.Rotation(a,3,'X'); rz=lambda a: Matrix.Rotation(a,3,'Z'); I3=Matrix.Identity(3)
def hand(t,k=1.): return V(.010*math.sin(t*1.7)+.006*math.sin(t*4.1+1),.008*math.sin(t*1.3+2),.009*math.sin(t*2.2+.5)+.004*math.sin(t*5.3))*k
def blink(f,ts):
    for b in ts:
        u=f-b
        if 0<=u<6: return [.5,1.,1.,.7,.35,.1][int(u)]
    return 0.
def bl(f,seed): return blink((f+seed*37)%83,(0,))
# ---------------- poses on the mocap rig: world-space bone rotations, standing arms from CMU 18_08
TORSO=("root","spine05","spine04","pelvis.L","pelvis.R"); CHEST=("spine03","spine02","spine01")
_base={}
def base(a):
    if a.o.name not in _base: _base[a.o.name]=a.pose("18_08",150,facing=(0,150))
    return _base[a.o.name]
def pose(a,hip,pelvis,chest,neck,thigh,shin,splay=0.,foot=0.,arm=None):
    b=base(a); r={k:v.copy() for k,v in b['rot'].items()}; arm=pelvis if arm is None else arm
    for k in r:
        if k in TORSO: r[k]=rx(pelvis)
        elif k in CHEST: r[k]=rx(chest)
        elif k.startswith(("neck","head")): r[k]=rx(neck)
        elif k.startswith(("upperleg","lowerleg","foot")):
            sd=1 if k.endswith('.L') else -1; i=0 if sd>0 else 1
            th=thigh[i] if isinstance(thigh,tuple) else thigh; sh=shin[i] if isinstance(shin,tuple) else shin
            r[k]=rz(sd*splay)@rx(th if k.startswith("upperleg") else sh if k.startswith("lowerleg") else foot)
        else: r[k]=rx(arm)@r[k]
    return dict(rot=r,hip=V(0,0,hip),k=b['k'])
def place(a,p,x,y,yaw=0.,look=None,look_w=1.,eye=None,blinkv=0.,hands=None,breath=0.,curl=.32,z=0.):
    """hands: {'L'/'R': local wrist target (character space), weight}. Character faces -Y before yaw; .L is +X."""
    B=rz(yaw); loc=V(x,y,z); arm=None
    if hands: arm={s:(loc+B@V(*h[0]),h[1],(.75 if s=='L' else -.75,.55,-.35)) for s,h in hands.items()}
    a.apply(p,loc,look=look,look_w=look_w,eye_t=eye or look,blink=blinkv,arm=arm,basis=B,breath=breath,curl=curl,ground=False)
def lap(j=0.): return {'L':((.10,-.27,.66+j),1.),'R':((-.10,-.25,.66+j),1.)}
def sit(a,x,y=.55,t=0.,lean=.04,yaw=0.,look=None,eye=None,look_w=1.,blinkv=0.,hands=None,nk=.06,z=0.,splay=.10):
    place(a,pose(a,.565,-.14,lean,nk,-1.50,.06,splay=splay),x,y,yaw,look,look_w,eye,blinkv,hands if hands is not None else lap(),math.sin(t*2.),z=z)
def floor_sit(a,x,y,yaw,t,lean=.16,look=None,look_w=1.,blinkv=0.,eye=None,seed=0,hands=None):
    """kneeling back on the heels, hands on the thighs"""
    p=pose(a,.235,-.04,lean,lean*.3,-1.34,1.62,splay=.16,foot=1.3)
    place(a,p,x,y,yaw,look,look_w,eye,blinkv,hands or {'L':((.13,-.24,.30),1.),'R':((-.13,-.24,.30),1.)},math.sin(t*5.+seed))
def crawl(a,x,y,t,ph,look=None,look_w=.8,blinkv=0.,eye=None,amp=1.):
    s=math.sin(ph); c=math.cos(ph)
    p=pose(a,.50+.012*math.sin(2*ph),1.22+.03*s*amp,1.40,.62,(-.16+.22*s*amp,-.16-.22*s*amp),(1.52,1.52),splay=.04,foot=1.35,arm=0.)
    h={'L':((.17,-.55+.13*c*amp,.085+.07*max(0,-s)*amp),1.),'R':((-.17,-.55-.13*c*amp,.085+.07*max(0,s)*amp),1.)}
    place(a,p,x,y,0.,look,look_w,eye,blinkv,h,math.sin(t*7.),.15)
def mood(a,smile=0.,sad=0.,wide=0.,laugh=0.):
    a.face(**{"mouth-corner-puller":smile+1.1*laugh,"mouth-elevation":.5*laugh,"eyebrows-left-inner-up":sad,"eyebrows-right-inner-up":sad,"eyebrows-left-up":.4*wide+.3*laugh,"eyebrows-right-up":.4*wide+.3*laugh,"eye-left-opened-up":.5*wide,"eye-right-opened-up":.5*wide})
def W_(a,bone): return a.o.matrix_world@a.last[bone].translation
# ---------------- the glowing chest (same shader as the bridge film, on both of them)
def glow(a):
    nodes=[]
    for o in a.o.children:
        if any(x in o.name for x in("casualsuit","elegantsuit","body")):
            for s_ in o.material_slots:
                nt=s_.material.node_tree; out=next(n for n in nt.nodes if n.type=='OUTPUT_MATERIAL' and n.is_active_output); src=out.inputs[0].links[0].from_socket
                g=nt.nodes.new("ShaderNodeNewGeometry"); d=nt.nodes.new("ShaderNodeVectorMath"); d.operation='DISTANCE'; nt.links.new(g.outputs['Position'],d.inputs[0])
                def M(op,x,y=None):
                    n=nt.nodes.new("ShaderNodeMath"); n.operation=op
                    for i,v in enumerate((x,y)):
                        if v is None: continue
                        if isinstance(v,(int,float)): n.inputs[i].default_value=v
                        else: nt.links.new(v,n.inputs[i])
                    return n
                core=M('EXPONENT',M('MULTIPLY',M('POWER',d.outputs['Value'],2.).outputs[0],-150.).outputs[0]); a1=M('MULTIPLY',core.outputs[0],0.)
                e=nt.nodes.new("ShaderNodeEmission"); e.inputs[0].default_value=(1,.085,.02,1); nt.links.new(a1.outputs[0],e.inputs[1]); ad=nt.nodes.new("ShaderNodeAddShader"); nt.links.new(src,ad.inputs[0]); nt.links.new(e.outputs[0],ad.inputs[1]); nt.links.new(ad.outputs[0],out.inputs[0]); nodes.append((d,a1))
    return nodes
GL={man:glow(man),wom:glow(wom)}
def heart(a,k):
    p=W_(a,'spine02')+a.o.matrix_world.to_3x3()@V(.04,-.12,.06)
    for d,a1 in GL[a]: d.inputs[1].default_value=p; a1.inputs[1].default_value=k
def beat(f,bpm=72):
    u=(f/FPS*bpm/60.)%1.; return math.exp(-u*7)+(.6*math.exp(-(u-.22)*9) if u>.22 else 0)
# ---------------- props: velcro straps, the pillow, the ball
orange=St.plain("velcro",(.95,.32,.015),.85,bump=.003,bscale=500); ticking=St.plain("pillow",(.80,.74,.62),.95,bump=.012,bscale=70); red=St.plain("ball",(.55,.03,.02),.35)
straps=[(St.cyl(f"cufa{i}",(0,0,0),.052,.075,orange),St.cyl(f"cufb{i}",(0,0,0),.052,.075,orange),St.box(f"band{i}",(0,0,0),(1,.045,.022),orange,.006)) for i in range(2)]
pillow=St.cyl("pillow",(0,0,0),.105,.80,ticking,40,bevel=.085)
for z_ in(-.28,-.22,.22,.28): o_=St.cyl("stripe",(0,0,z_),.108,.03,orange,40); o_.parent=pillow
bpy.ops.mesh.primitive_uv_sphere_add(radius=.13,segments=32,ring_count=16); ball=bpy.context.object; ball.data.materials.append(red); bpy.ops.object.shade_smooth()
def strap(i,a0,a1,b0,b1):
    A=a0.lerp(a1,.08); B=b0.lerp(b1,.08); ca,cb,bd=straps[i]
    for c,p,q in((ca,a0,a1),(cb,b0,b1)):
        c.location=p.lerp(q,.10); c.rotation_mode='QUATERNION'; c.rotation_quaternion=(q-p).to_track_quat('Z','Y')
    d=cb.location-ca.location; bd.location=(ca.location+cb.location)/2; bd.rotation_mode='QUATERNION'; bd.rotation_quaternion=d.to_track_quat('X','Z'); bd.scale=(max(.01,d.length-.07),1,1)
def tie():
    strap(0,W_(wom,'wrist.L'),W_(wom,'lowerarm01.L'),W_(man,'wrist.R'),W_(man,'lowerarm01.R'))
    strap(1,W_(wom,'foot.L'),W_(wom,'lowerleg01.L'),W_(man,'foot.R'),W_(man,'lowerleg01.R'))
def carry():
    a=W_(wom,'upperarm01.L'); b=W_(man,'upperarm01.R'); pillow.location=(a+b)/2+V(0,.16,.15); pillow.rotation_euler=(0,math.pi/2,.06*math.sin(a.y*9))
# ---------------- MANY: 123 sofas, each with a couple and a warm light on the floor
def freeze(a,name):
    dg=bpy.context.evaluated_depsgraph_get(); out=[]
    for o in a.o.children:
        if o.type!='MESH' or any(x in o.name for x in("teeth","tongue","pillow")): continue
        me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); q=O.new(f"{name}-{o.name}",me); q.matrix_world=a.o.matrix_world.inverted()@o.matrix_world; out.append((q,a.o.matrix_world.copy()))
    return out
VAR=[]
for i,(a,b,tn) in enumerate([(wom,"x1",(1,1,1)),(wom,"x2",(.35,.55,1.0)),(wom,"x3",(.6,1.0,.75)),(wom,man,(1,.45,.5))]):
    m_=b if b is man else ex[b]
    sit(a,-.40,0,lean=.02+.05*(i%2),look=V(-.4+.5*(i%3-1),-3,1.1),look_w=.6); sit(m_,.40,0,lean=.10-.04*(i%2),look=V(.4-.6*(i%2),-3,.9),look_w=.6)
    bpy.context.view_layer.update(); g=freeze(a,f"va{i}")+freeze(m_,f"vb{i}")
    VAR.append((g,tn))
for n in("x1","x2","x3"):
    for o in [O[n]]+list(O[n].children): o.hide_render=True
sofadata=[o for o in W['home'] if o.name.startswith('s') and o.name[1:].rstrip('.0123456789') in('base','cush','back','frame','arm')]
pools=[St.plain(f"pool{i}",(.02,.02,.02),1.,emit=(1.,.46,.13),es=e) for i,e in enumerate((.55,.05))]
r_=random.Random(3); slots=[(i,j) for j in range(12) for i in range(11)]
for k in r_.sample([s for s in slots if abs(s[0]-5)>2 or s[1]>2],9): slots.remove(k)
assert len(slots)==123
order=[s for s in slots if s!=(5,0)]; r_.shuffle(order); DIM={s:i for i,s in enumerate(order)}; POOL={}
tints={}
for n,(i,j) in enumerate(slots):
    x=CX+(i-5)*3.1+(0 if (i,j)==(5,0) else r_.uniform(-.25,.25)); y=j*3.4+(0 if (i,j)==(5,0) else r_.uniform(-.25,.25))
    for o in sofadata:
        q=o.copy(); bpy.context.scene.collection.objects.link(q); q.location=o.location+V(x,y-.62+.07,0); W['many'].append(q)
    d=St.cyl(f"pool{n}",(x,y,-.022),1.2,.002,pools[0],28); d.data.materials[0]=pools[0]; d.scale=(1,.75,1); W['many'].append(d); POOL[(i,j)]=d
    if (i,j)==(5,0): continue
    g,tn=VAR[(i*3+j*5)%len(VAR)]
    for q,mw in g:
        c=q.copy(); c.matrix_world=Matrix.Translation((x,y-.07+.0,0))@q.matrix_world; bpy.context.scene.collection.objects.link(c); W['many'].append(c)
        if 'elegantsuit' in c.name and tn!=(1,1,1):
            for si,sl in enumerate(c.material_slots):
                key=(sl.material.name,tn)
                if key not in tints:
                    m=sl.material.copy(); nt=m.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); src=b.inputs['Base Color'].links[0].from_socket
                    mx=nt.nodes.new("ShaderNodeMix"); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; mx.inputs[7].default_value=(*tn,1); nt.links.new(src,mx.inputs[6]); nt.links.new(mx.outputs[2],b.inputs['Base Color']); tints[key]=m
                sl.link='OBJECT'; sl.material=tints[key]
def pools_upd(f):
    u=(f-S['s3'])/max(1,S['s4']-S['s3'])
    for s,d in POOL.items():
        dim=s in DIM and DIM[s]<len(DIM)*.45*ease((u-.55)/.4)
        d.material_slots[0].link='OBJECT'; d.material_slots[0].material=pools[1 if dim else 0]
for d in POOL.values(): d.data=d.data.copy()
# ---------------- camera
cd=bpy.data.cameras.new("cam"); cam=O.new("cam",cd); sc.collection.objects.link(cam); sc.camera=cam; cd.clip_end=4000; cd.clip_start=.03; cd.sensor_fit='VERTICAL'; cd.sensor_height=36
def camset(p,t,lens,roll=0.,focus=None,fstop=None):
    q=(Vector(t)-Vector(p)).to_track_quat('-Z','Y'); q=q@Quaternion((0,0,1),roll); cam.location=p; cam.rotation_mode='QUATERNION'; cam.rotation_quaternion=q; cd.lens=lens
    cd.dof.use_dof=fstop is not None
    if fstop is not None: cd.dof.focus_distance=focus; cd.dof.aperture_fstop=fstop
def shoot(p,tg,lens,fs=None,foc=None,roll=0.):
    camset(p,tg,lens,roll,focus=(Vector(foc if foc is not None else tg)-Vector(p)).length if fs else None,fstop=fs)
kl=St.light("key",'AREA',(0,0,3),(1.,.70,.42),0,1.2); fl=St.light("fill",'AREA',(0,0,3),(.62,.76,1.),0,2.4); rim=St.light("rim",'AREA',(0,0,3),(1.,.62,.30),0,.8)
def aim(o,p,t,e): o.location=p; o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler(); o.data.energy=e
wn=bpy.context.scene.world.node_tree.nodes; BG=wn["Background"].inputs[1]; ROT=wn["rot"].inputs['Rotation']; SAT=wn["sat"].inputs['Saturation']
lamp=next(o for o in W['home'] if o.name.startswith('lamp'))
def vis(m,w,ext=False,tied=False,pil=False,bal=False):
    for a,on in((man,m),(wom,w),(ex['x1'],ext),(ex['x3'],ext)):
        for o in [a.o]+list(a.o.children): o.hide_render=not on
    for g in straps:
        for o in g: o.hide_render=not tied
    pillow.hide_render=not pil; ball.hide_render=not bal
    for o_ in pillow.children: o_.hide_render=not pil
def home_light(t,warm=1.,day=0.):
    St.show(W,'home'); BG.default_value=.16+1.5*day; ROT.default_value=(0,0,math.radians(100)); SAT.default_value=1.; lamp.data.energy=80*warm
    aim(kl,(-1.9,-1.7,2.2),(0,.5,.9),40*warm+6); aim(fl,(2.3,-1.3,1.9),(0,.5,.9),10+55*day); aim(rim,(1.5,1.4,2.2),(0,.4,.9),30)
def hall_light():
    St.show(W,'hall'); BG.default_value=.35; SAT.default_value=.8; kl.data.energy=0; fl.data.energy=0; rim.data.energy=0
HIP=.55
def setup(f):
    t=f/FPS; h=hand(t); ball.hide_render=True
    for g in GL.values():
        for d,a1 in g: a1.inputs[1].default_value=0
    prog=lambda a,b: (f-S[a])/max(1,S[b]-S[a])
    if f<S['s2']:      # S1: her face, him out of focus beside her; the warmth in her chest gutters
        u=prog('s1','s2'); vis(True,True); home_light(t,.9)
        sit(wom,-.42,t=t,lean=.06,look=V(-.62+.9*ease((u-.62)/.3),-1.5,.95+.15*ease(u*2)),eye=V(-.5+2.2*ease((u-.6)/.25),-1.2+1.7*ease((u-.6)/.25),.8+.35*ease(u*1.6)),look_w=.85,blinkv=blink(f,(18,71)))
        sit(man,.50,t=t,lean=.10,look=V(2.2,-.6,.8),look_w=.9,blinkv=bl(f,3)); mood(wom,smile=.15*(1-u),sad=.35+.45*ease(u*1.4)); mood(man,smile=0,sad=.1)
        H=wom.headpos(); e=ease(u); p=H+V(lerp(-.42,-.22,e),lerp(-1.75,-1.42,e),lerp(.10,.04,e))+h*.6
        shoot(p,H+V(.04,0,-.17),55,1.8,H)
        k=max(0,1-ease((u-.35)/.6)); heart(wom,(1.5*beat(f)+.5)*k*(1 if math.sin(f*1.9)>-.7*u else .35))
    elif f<S['s3']:    # S2: both on one sofa, a gap between them
        u=prog('s2','s3'); k=f-S['s2']; vis(True,True); home_light(t,.9)
        tr=ease((u-.18)/.25); sit(wom,-.46,t=t,look=V(-.46,-2,1.0).lerp(V(.5,.4,1.12),tr),look_w=.85,blinkv=blink(f,(S['s2']+30,)))
        sit(man,.50,t=t,lean=.12,look=V(2.4,-.3,.9),hands={'L':((.16,-.27,.70),1.),'R':((-.06,-.27,.70),1.)},blinkv=bl(f,3)); mood(wom,sad=.7); mood(man,sad=.15)
        e=ease(u); shoot(V(lerp(.30,-.15,e),lerp(-2.75,-3.75,e),lerp(1.10,1.38,e))+h,V(0,.55,lerp(1.05,.98,e)),lerp(40,34,e),4.,V(0,.4,.9))
        heart(wom,.35*beat(f)*(1-u)); heart(man,.3*beat(f+5)*(1-u))
    elif f<S['s4']:    # S3: one hundred and twenty-three couples
        u=prog('s3','s4'); vis(True,True); St.show(W,'many'); BG.default_value=.10; SAT.default_value=.6
        pools_upd(f); y=0.
        sit(wom,CX-.40,y-.07,t=t,look=V(CX-.4,-3,1.05),blinkv=bl(f,1),lean=.02); sit(man,CX+.40,y-.07,t=t,look=V(CX+.3,-3,.9),blinkv=bl(f,5),lean=.08); mood(wom,sad=.4); mood(man,sad=.2)
        aim(kl,(CX-2.5,-3.5,3.2),(CX,0,.8),90); aim(fl,(CX+3,-2.5,2.0),(CX,0,.8),40); aim(rim,(CX+1,2.0,2.6),(CX,0,.8),30)
        e=ease(max(0,u-.06)/.9); R=math.exp(lerp(math.log(4.2),math.log(38.),e)); el=lerp(.07,.88,eo(e)); tg=V(CX,lerp(0,14.5,e),lerp(.9,0,e))
        shoot(tg+V(R*.12*math.sin(e*2.6),-R*math.cos(el),R*math.sin(el))+h,tg,lerp(36,27,e),None)
    elif f<S['s5']:    # S4: the years go by on the same sofa; the light leaves them
        u=prog('s4','s5'); vis(True,True); cyc=u*2.5; day=(.5-.5*math.cos(2*math.pi*cyc))*.42*(1-.3*u)
        home_light(t,lerp(1.,.45,ease(u)),day); ROT.default_value=(0,0,math.radians(100+u*30)); SAT.default_value=lerp(1.,.25,ease(u))
        d=ease((u-.1)/.75); xw=lerp(-.33,-.56,d); xm=lerp(.35,.60,d)
        sit(wom,xw,t=t,lean=lerp(.02,.14,d),look=V(xw+.7,-.2,1.05).lerp(V(xw-.9,-1.0,.55),ease((u-.35)/.3)),blinkv=bl(f,2),nk=lerp(0,.18,d))
        sit(man,xm,t=t,lean=lerp(.05,.18,d),look=V(xm-.7,-.2,1.12).lerp(V(2.6,0,1.0),ease((u-.25)/.3)),blinkv=bl(f,9),nk=.08)
        mood(wom,smile=.5*(1-d),sad=.7*d); mood(man,smile=.4*(1-d),sad=.3*d)
        e=ease(u); shoot(V(lerp(-.35,.10,e),lerp(-4.2,-3.3,e),lerp(1.55,1.18,e))+h*.6,V(0,.55,.95),36,4.,V(0,.4,.9))
        heart(wom,(1.1*beat(f,80-30*u)+.3)*(1-d)); heart(man,(1.1*beat(f+4,80-30*u)+.3)*(1-d))
    elif f<S['s6']:    # S5: strapped together, wrist and ankle
        u=prog('s5','s6'); vis(True,True,False,ease(u*3)>0,False); hall_light()
        xw,xm=GX-.285,GX+.285; y=1.3; look=ease((u-.40)/.22)
        crawl(wom,xw,y,t,0.,amp=0.,look=V(GX+.5,y-1.6,.2).lerp(V(xm,y-.75,.78),look),blinkv=blink(f,(S['s5']+36,)))
        crawl(man,xm,y,t,0.,amp=0.,look=V(GX-.5,y-1.6,.2).lerp(V(xw,y-.75,.76),look),blinkv=blink(f,(S['s5']+60,)))
        mood(wom,smile=.2+.8*look,wide=.4*look); mood(man,smile=.1+.7*look,wide=.7*(1-look)+.2); tie()
        w=(W_(wom,'wrist.L')+W_(man,'wrist.R'))/2; e=ease((u-.06)/.6)
        p=(w+V(.32,-1.05,.50)).lerp(V(GX+.05,y-2.75,.98),e); tg=w.lerp(V(GX,y-.35,.52),e)
        shoot(p+h*.5,tg,lerp(50,40,e),lerp(2.0,3.5,e),tg)
    elif f<S['s7']:    # S6: across the mats with the pillow between them
        u=prog('s6','s7'); vis(True,True,False,True,True); hall_light()
        k=f-S['s6']; y=1.3-k/FPS*.36; ph=k/FPS*2*math.pi*.85
        side=u>=.52
        crawl(wom,GX-.285,y,t,ph,look=V(GX+(.25 if not side else .1),y-1.8,.72),blinkv=blink(f,(S['s6']+22,S['s6']+80)))
        crawl(man,GX+.285,y,t,ph,look=V(GX-.25,y-1.8,.70) if not side else V(GX-.3,y-.8,.7),blinkv=blink(f,(S['s6']+50,)))
        lf=ease((u-.2)/.3); mood(wom,smile=.6,laugh=lf,wide=.2); mood(man,smile=.5,laugh=ease((u-.45)/.3),wide=.3); tie(); carry()
        if not side:
            v=u/.52; p=V(GX+lerp(-.55,-.12,v),y-lerp(2.55,2.05,v),lerp(.80,.66,v)); tg=V(GX,y-.35,.54); shoot(p+h,tg,lerp(40,46,ease(v)),3.2,V(GX,y-.55,.7))
        else:
            v=(u-.52)/.48; a=lerp(-1.15,-.55,ease(v)); R=lerp(3.3,2.9,v); tg=V(GX,y-.15,.46); shoot(V(GX+R*math.sin(a),y-R*math.cos(a),lerp(1.45,1.05,v))+h,tg,40,4.,tg)
        heart(wom,.9*beat(f,118)*ease(u*2)); heart(man,.9*beat(f+6,118)*ease(u*2))
    elif f<S['s8']:    # S7: the other condition: just rolling a ball
        u=prog('s7','s8'); vis(False,False,True,bal=True); hall_light(); SAT.default_value=.4
        bx=GX-.78+1.56*ease(1-abs((u*1.3)%2-1))
        for a,x,yaw in((ex['x1'],GX-1.02,math.pi/2),(ex['x3'],GX+1.02,-math.pi/2)):
            p=pose(a,.14,-.05,.30,.28,-1.52,-1.50,splay=.38,foot=-1.2)
            place(a,p,x,-.6,yaw,V(bx,-.6,.12),.6,None,bl(f,int(x*3)),{'L':((.17,-.40,.20),1.),'R':((-.17,-.40,.20),1.)})
        ball.location=(bx,-.6,.16); ball.rotation_euler=(0,(bx-GX)/.13,0); ball.hide_render=False
        shoot(V(GX+lerp(.25,-.15,u),-5.2,1.55)+h*.4,V(GX,-.6,.40),44,4.5,V(GX,-.6,.4))
    elif f<S['s9']:    # S8: seven minutes later, sitting on the mats, still tied, laughing
        u=prog('s8','s9'); vis(True,True,False,False,False); hall_light()
        xw,xm=GX-.40,GX+.40; y=-1.2; hw=wom.headpos() if hasattr(wom,'last') else V(xw,y,.9)
        floor_sit(wom,xw,y,.85,t,lean=.20,look=V(xm,y-.35,.86).lerp(V(xw+.3,y-1.2,.4),ease((u-.45)/.2)*(1-ease((u-.75)/.2))),blinkv=blink(f,(S['s8']+30,S['s8']+70)))
        floor_sit(man,xm,y,-.85,t,lean=.16,look=V(xw,y-.35,.86),blinkv=blink(f,(S['s8']+48,)),seed=2)
        mood(wom,smile=.5,laugh=.9); mood(man,smile=.6,laugh=.7*ease(u*2)+.2)
        hw=wom.headpos(); hm=man.headpos(); e=ease((u-.38)/.5)
        p=(hw+V(.55,-1.35,.06)).lerp(V(GX-.15,y-3.2,1.45),e); tg=(hw+V(0,0,-.12)).lerp(V(GX,y-.15,.66),e)
        shoot(p+h*.6,tg,lerp(55,38,e),lerp(1.8,3.5,e),hw.lerp(tg,e))
        aim(kl,(GX-1.6,y-2.0,2.0),(GX,y,.6),30); 
        heart(wom,(1.4*beat(f,96)+.5)*ease(u*1.6)); heart(man,(1.4*beat(f+5,96)+.5)*ease(u*1.6))
    elif f<S['s10']:   # S9: one short lab test
        u=prog('s9','s10'); vis(True,True); hall_light()
        xw,xm=GX-.40,GX+.40; y=-1.2
        floor_sit(wom,xw,y,.85,t,lean=.24,look=V(xm,y-.35,.86),blinkv=blink(f,(S['s9']+25,))); floor_sit(man,xm,y,-.85,t,lean=.22,look=V(xw,y-.35,.86),blinkv=blink(f,(S['s9']+50,)),seed=2)
        mood(wom,smile=lerp(.9,.35,u),sad=.15*u); mood(man,smile=lerp(.8,.3,u),sad=.1*u)
        e=ease(u); a=lerp(-.15,.62,e); R=lerp(3.5,4.4,e); tg=V(GX,y,.55); shoot(V(GX+R*math.sin(a),y-R*math.cos(a),lerp(1.15,2.0,e))+h,tg,40,5.,tg)
        heart(wom,.6*beat(f)*(1-.6*u)); heart(man,.6*beat(f+5)*(1-.6*u))
    else:              # S10: home again: is it them, or is nothing new
        u=prog('s10','end'); k=f-S['s10']; vis(True,True); home_light(t,1.)
        tw=ease((u-.06)/.22); sit(man,.40,t=t,look=V(2.2,-.5,.9).lerp(V(-.40,.40,1.12),ease((u-.20)/.22)),yaw=-.28*tw,blinkv=blink(f,(S['s10']+38,)))
        c=ease((u-.66)/.2); sit(wom,-.40,t=t,yaw=.28*tw*(1-c),look=V(.40,.42,1.14).lerp(V(-.35,-2.2,1.08),c),blinkv=blink(f,(S['s10']+20,S['s10']+100)))
        mood(wom,smile=.15+.4*ease((u-.4)/.3)*(1-c*.5),sad=.5*(1-tw)+.2*c,wide=.2); mood(man,smile=.5*ease((u-.4)/.3),sad=.25)
        H=wom.headpos(); e=ease(u/.6); g=ease((u-.62)/.36)
        p=V(lerp(.15,0,e),lerp(-3.5,-2.6,e),lerp(1.35,1.15,e)); tg=V(0,.5,1.02)
        p=p.lerp(H+V(-.22,-1.45,.04),g); tg2=tg.lerp(H+V(.03,0,-.16),g)
        shoot(p+h*.6,tg2,lerp(38,55,g),lerp(3.5,1.8,g),V(0,.45,1.05).lerp(H,g))
        k_=ease((u-.3)/.4); heart(wom,(1.0*beat(f)+.2)*k_*(1-.6*ease((u-.8)/.2))); heart(man,(1.0*beat(f+5)+.2)*k_*(1-g))
    bpy.context.view_layer.update()
def frames(s):
    out=[]
    for q in s.split(","):
        st=1
        if ":" in q: q,st=q.split(":"); st=int(st)
        a,b=(q.split("-")+[q])[:2] if "-" in q else (q,q); out+=list(range(int(a),min(int(b),END-1)+1,st))
    return out
r=sc.render; r.engine="CYCLES"; r.resolution_x=RESX; r.resolution_y=RESX*16//9; r.use_persistent_data=True; cy=sc.cycles; cy.samples=SPP; cy.use_denoising=True; cy.max_bounces=5; cy.diffuse_bounces=2; cy.glossy_bounces=2; cy.transmission_bounces=2; cy.transparent_max_bounces=12; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.03; cy.sample_clamp_indirect=4; cy.caustics_reflective=False; cy.caustics_refractive=False
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.45; r.image_settings.file_format='PNG'; r.fps=FPS
for f in frames(FR):
    a=time.time(); setup(f); r.filepath=f"{OUT}/f{f:04d}.png"; bpy.ops.render.render(write_still=True); print("FRAME",f,round(time.time()-a,1),flush=True)
