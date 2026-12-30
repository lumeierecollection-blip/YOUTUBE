"""Dopamine Loop, 'afraid of falling': every shot of the film. usage: film.py cast.blend LIB OUTDIR RESX SPP frames(list: 0-20,30,40-60:5) [tracks]"""
import bpy,sys,os,math,json,random,time,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mathutils import Vector,Matrix,Quaternion
CAST,LIB,OUT,RESX,SPP,FR=sys.argv[1:7]; TRACK=len(sys.argv)>7; RESX=int(RESX); SPP=int(SPP); os.makedirs(OUT,exist_ok=True)
FPS=24; END=713
bpy.ops.wm.open_mainfile(filepath=CAST)
import world as Wd; from rig import *
O=bpy.data.objects; sc=bpy.context.scene; BVH=f"{LIB}/bvh"
# ---------------- faces: 'sculpt' = one smooth matte material, no painted eyes/brows/teeth; 'natural' = painted skin without the heavy lash line
import rig as _rig
LOOK=os.environ.get('LOOK','sculpt'); PEOPLE=("man","woman","x1","x2","x3")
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
rest=Wd.build(LIB,cheap=os.environ.get("CHEAP")=="1")
man,wom=Actor(O["man"],BVH),Actor(O["woman"],BVH)
S=dict(s1=0,s3=104,s4=203,s5=258,s6=328,s7=399,s8=480,s9=537,s10=575,s11=626,end=END)   # frame starts, cut on the narration
if os.environ.get('SHOTS'): S.update(json.load(open(os.environ['SHOTS']))); END=S['end']   # cuts follow the recorded take
ease=lambda x: (lambda u:u*u*u*(u*(6*u-15)+10))(max(0.,min(1.,x)))
eo=lambda x: 1-(1-max(0.,min(1.,x)))**3
ein=lambda x: max(0.,min(1.,x))**2.2
def lerp(a,b,k): return a+(b-a)*k
def V(*a): return Vector(a)
# ---------------- crowd: posed men frozen to static meshes, instanced along the bridges
def freeze(a,name):
    dg=bpy.context.evaluated_depsgraph_get(); out=[]
    for o in a.o.children:
        if o.type!='MESH' or any(x in o.name for x in("teeth","tongue")): continue
        me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); q=O.new(f"{name}-{o.name}",me); q.matrix_world=a.o.matrix_world.inverted()@o.matrix_world; out.append(q)
    return out
ex={n:Actor(O[n],BVH) for n in("x1","x2","x3")}; ex["m"]=man; VAR=[]
for i,(n,cl,f) in enumerate([("x1","40_10",240),("m","18_08",330),("x2","40_10",50),("x3","18_08",20),("x1","18_08",380),("x2","18_08",200),("x3","40_10",360),("m","40_10",200)]):
    a=ex[n]; a.apply(a.pose(cl,f,facing=(0,f)),(0,0,0),look=(0,-6,1.7),look_w=.7); bpy.context.view_layer.update(); VAR.append(freeze(a,f"v{i}"))
for n in("x1","x2","x3"):
    for o in [O[n]]+list(O[n].children): o.hide_render=True; o.hide_viewport=True
amber=bpy.data.materials.new("amber"); amber.use_nodes=True; nt=amber.node_tree; nt.nodes.clear(); ou=nt.nodes.new("ShaderNodeOutputMaterial"); em=nt.nodes.new("ShaderNodeEmission"); em.inputs[0].default_value=(1,.46,.11,1); em.inputs[1].default_value=3.2; nt.links.new(em.outputs[0],ou.inputs[0])
class Crowd:
    def __init__(s,n,lit,place,seed):
        r=random.Random(seed); s.p=[]; s.place=place
        for i in range(n):
            e=O.new(f"c{seed}-{i}",None); sc.collection.objects.link(e); kids=[]
            for q in VAR[(i*5+seed)%len(VAR)]:
                k=O.new(f"c{seed}-{i}-{q.name}",q.data); k.matrix_local=q.matrix_world.copy(); k.parent=e; sc.collection.objects.link(k); kids.append(k)
            bpy.ops.mesh.primitive_torus_add(major_radius=.46,minor_radius=.034,major_segments=40,minor_segments=6); ring=bpy.context.object; ring.data.materials.append(amber); ring.parent=e; ring.location=(0,0,.03)
            l=bpy.data.lights.new("glow",'POINT'); l.color=(1,.56,.22); l.energy=0; l.shadow_soft_size=.25; lo=O.new("glow",l); lo.parent=e; lo.location=(0,-.55,1.9); sc.collection.objects.link(lo)
            s.p.append((e,kids,ring,l,r.uniform(-.25,.25)))
        s.lit=lit   # {index: frame}
    def show(s,on): 
        for e,k,r,l,y in s.p:
            for o in k+[r]: o.hide_render=not on
            if not on: l.energy=0
            for c in e.children: c.hide_render=not on
    def upd(s,f,t):
        for i,(e,k,r,l,yw) in enumerate(s.p):
            pos,B=s.place(i,t); e.matrix_world=Matrix.Translation(pos)@(B@Matrix.Rotation(yw,3,'Z')).to_4x4()
            g=0.
            if i in s.lit: u=(f-s.lit[i])/7.; g=0 if u<0 else (1.6-.6*min(1,(u-.5)/2) if u>.5 else u*3.2) 
            r.hide_render=r.hide_render or g<=0; r.scale=(max(.01,min(1,g)),)*3; l.energy=42*g
def hi_place(i,t): y=1.1+i*1.42; return Wd.deck(y,t,1.,.34*(-1)**i,0),Wd.deck_basis(y,t)
CL=Wd.rc(Wd.LOWX); LZ=Wd.ZR+3.2
def lo_place(i,t): return V(Wd.LOWX+.52*(-1)**i,CL-9.0+i*1.42,LZ),Matrix.Identity(3)
def beats(a,b,n): return [int(round(lerp(a,b,i/(n-1)))) for i in range(n)]
LIT9=dict(zip([0,3,4,7,9,10,13,15,16],beats(300,322,9))); LIT2={2:366,9:373}   # nine/eighteen and two/sixteen as reported
c18=Crowd(18,LIT9,hi_place,1); c16=Crowd(16,LIT2,lo_place,2)
# ---------------- heartbeat glow in his chest (shirt + skin)
HB=[]
for o in O["man"].children:
    if any(x in o.name for x in("casualsuit","body")):
        for s_ in o.material_slots:
            nt=s_.material.node_tree; out=next(n for n in nt.nodes if n.type=='OUTPUT_MATERIAL' and n.is_active_output); src=out.inputs[0].links[0].from_socket
            g=nt.nodes.new("ShaderNodeNewGeometry"); d=nt.nodes.new("ShaderNodeVectorMath"); d.operation='DISTANCE'; nt.links.new(g.outputs['Position'],d.inputs[0])
            def M(op,a,b=None,c=None):
                n=nt.nodes.new("ShaderNodeMath"); n.operation=op
                for i,x in enumerate((a,b,c)):
                    if x is None: continue
                    if isinstance(x,(int,float)): n.inputs[i].default_value=x
                    else: nt.links.new(x,n.inputs[i])
                return n
            core=M('EXPONENT',M('MULTIPLY',M('POWER',d.outputs['Value'],2.).outputs[0],-240.).outputs[0]); a1=M('MULTIPLY',core.outputs[0],0.)
            rg=M('SUBTRACT',d.outputs['Value'],0.); ring=M('EXPONENT',M('MULTIPLY',M('POWER',M('ABSOLUTE',rg.outputs[0]).outputs[0],2.).outputs[0],-420.).outputs[0]); a2=M('MULTIPLY',ring.outputs[0],0.)
            tot=M('ADD',a1.outputs[0],a2.outputs[0]); e=nt.nodes.new("ShaderNodeEmission"); e.inputs[0].default_value=(1,.055,.02,1); nt.links.new(tot.outputs[0],e.inputs[1]); ad=nt.nodes.new("ShaderNodeAddShader"); nt.links.new(src,ad.inputs[0]); nt.links.new(e.outputs[0],ad.inputs[1]); nt.links.new(ad.outputs[0],out.inputs[0]); HB.append((d,a1,rg,a2))
BEATS=[413,425,436,446,455,463,471,479]     # accelerating, S7
def heart(f):
    p=(man.last["spine02"].translation+V(.045,-.12,.05)) if hasattr(man,'last') else V(0,0,0); p=man.o.matrix_world@p; s=r=a=0.
    if S['s7']<=f<S['s8']+4:
        for b in BEATS:
            u=(f-b)/FPS
            if 0<=u<.5: s+=math.exp(-u*7)*1.9+ (math.exp(-(u-.17)*9)*1.1 if u>.17 else 0); r=u*1.5; a=.32*math.exp(-u*5)
    for d,a1,rg,a2 in HB: d.inputs[1].default_value=p; a1.inputs[1].default_value=s; rg.inputs[1].default_value=r; a2.inputs[1].default_value=a
# ---------------- props
def quad(name,w,h,m): return Wd.mesh(name,[(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)],[(0,1,2,3)],m)
pm=bpy.data.materials.new("paper"); pm.use_nodes=True; pm.node_tree.nodes["Principled BSDF"].inputs['Base Color'].default_value=(.86,.80,.66,1); slip=quad("slip",.075,.115,pm)
im=bpy.data.materials.new("ink"); im.use_nodes=True; im.node_tree.nodes["Principled BSDF"].inputs['Base Color'].default_value=(.05,.08,.25,1)
ink=[]
for k in range(3):   # scribbled digits: illegible strokes, no real number shown
    pts=[(-.026+.052*i/24,-.0009,.022-.026*k+.006*math.sin(i*1.9+k*2.1)) for i in range(25)]; q=Wd.mesh(f"ink{k}",[p for a in pts for p in((a[0],a[1],a[2]-.0011),(a[0],a[1],a[2]+.0011))],[(2*i,2*i+2,2*i+3,2*i+1) for i in range(24)],im); q.parent=slip; ink.append(q)
bm=bpy.data.materials.new("board"); bm.use_nodes=True; bm.node_tree.nodes["Principled BSDF"].inputs['Base Color'].default_value=(.16,.085,.04,1)
kl=bpy.data.lights.new("key",'AREA'); kl.color=(1,.70,.42); kl.size=1.4; kl.energy=0; ko=O.new("key",kl); sc.collection.objects.link(ko)
fl=bpy.data.lights.new("fill",'AREA'); fl.color=(.70,.84,1.); fl.size=2.4; fl.energy=0; fo=O.new("fill",fl); sc.collection.objects.link(fo)
def aim(o,p,t): o.location=p; o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler()
# ---------------- camera
cd=bpy.data.cameras.new("cam"); cam=O.new("cam",cd); sc.collection.objects.link(cam); sc.camera=cam; cd.clip_end=4000; cd.clip_start=.03; cd.sensor_fit='VERTICAL'; cd.sensor_height=36
def camset(p,t,lens,roll=0.,focus=None,fstop=None):
    q=(Vector(t)-Vector(p)).to_track_quat('-Z','Y'); q=q@Quaternion((0,0,1),roll); cam.location=p; cam.rotation_mode='QUATERNION'; cam.rotation_quaternion=q; cd.lens=lens
    cd.dof.use_dof=fstop is not None
    if fstop is not None: cd.dof.focus_distance=focus; cd.dof.aperture_fstop=fstop
def hand(t,k=1.): return V(.010*math.sin(t*1.7)+.006*math.sin(t*4.1+1),.008*math.sin(t*1.3+2),.009*math.sin(t*2.2+.5)+.004*math.sin(t*5.3))*k
def blink(f,ts):
    for b in ts:
        u=f-b
        if 0<=u<6: return [.5,1.,1.,.7,.35,.1][int(u)]
    return 0.
MY,WY=.53,-.53     # where he and she stand on the deck
def eyes_w(t): return Wd.deck(WY,t,1.,0,1.575)
def eyes_m(t): return Wd.deck(MY,t,1.,0,1.665)
def stand_w(f,t,arm=None,smile=.45,look=None,eye=None,bl=()):
    p=wom.pose("18_08",150+(f%200)*.8,facing=(math.pi,150)); wom.apply(p,Wd.deck(WY,t),look=look or eyes_m(t),eye_t=eye or eyes_m(t),blink=blink(f,bl),arm=arm,basis=Wd.deck_basis(WY,t),breath=math.sin(t*2.),curl=.32)
    wom.face(**{"mouth-corner-puller":smile,"eyebrows-left-up":.25+.2*smile,"eyebrows-right-up":.25+.2*smile,"mouth-part-later":.15*smile})
def stand_m(f,t,arm=None,fear=.6,smile=0.,look=None,eye=None,bl=(),clipf=40,look_w=1.):
    p=man.pose("18_08",clipf+(f%200)*.5,facing=(0,clipf)); man.apply(p,Wd.deck(MY,t),look=look or eyes_w(t),look_w=look_w,eye_t=eye or eyes_w(t),blink=blink(f,bl),arm=arm,basis=Wd.deck_basis(MY,t),breath=1.4*math.sin(t*4.),curl=.32)
    man.face(**{"eye-left-opened-up":.55*fear,"eye-right-opened-up":.55*fear,"eyebrows-left-inner-up":.8*fear,"eyebrows-right-inner-up":.8*fear,"mouth-part-later":.5*fear,"nose-left-dilatation":.6*fear,"nose-right-dilatation":.6*fear,"mouth-corner-puller":smile})
def rail(y,t,side=-1): return Wd.deck(y,t,1.,side*.80,1.20)
C0,C1=12,48
def walk(fr,y0,t):
    """looping slow walk from y0 towards -Y; returns y under the hips"""
    n,par,G,P=clip("07_04",BVH); k=man.leg/np.linalg.norm(P[0,n.index("LeftUpLeg")]-P[0,n.index("LeftFoot")]); adv=(P[C0,0,1]-P[C1,0,1])*k; q=fr/(C1-C0); cyc=int(q//1); u=(q-cyc)*(C1-C0); y=y0-cyc*adv-(P[C0,0,1]-(P[C0+int(u),0,1]*(1-u%1)+P[C0+int(u)+1,0,1]*(u%1)))*k
    p=man.pose("07_04",C0+u,facing=(0,None))
    if u>C1-C0-7: 
        b=man.pose("07_04",C0+u-(C1-C0),facing=(0,None)) if C0+u-(C1-C0)>=1 else p; w=(u-(C1-C0-7))/7.; p=blendp(p,b,w)
    return p,y
def blendp(a,b,w): return dict(rot={k:a['rot'][k].to_quaternion().slerp(b['rot'][k].to_quaternion(),w).to_matrix() for k in a['rot']},hip=a['hip'].lerp(b['hip'],w),k=a['k'])
def vis(m,w,s=False):
    for a,on in((man,m),(wom,w)):
        for o in a.o.children: o.hide_render=not on
    slip.hide_render=not s
    for q in ink: q.hide_render=not s
def setup(f):
    t=f/FPS; amp=1.; c18.show(False); c16.show(False); kl.energy=0; kl.size=1.4; fl.energy=0; Wd.update(rest,t,amp); h=hand(t)
    if f<S['s3']:      # S1+S2: his eyes on her, then the look goes over the rope and falls
        vis(False,True); stand_w(f,t,smile=lerp(.35,.8,ease(f/40)),bl=(27,))
        u=ease((f-44)/26); d=ein((f-58)/46.); hd=eyes_m(t)+h; W0=wom.headpos()
        p=hd.lerp(W0,.10+.16*ease(f/44)); p=p.lerp(Wd.deck(MY-.25,t,1.,1.25,1.62),u)+V(1.6*d,-1.5*d,-34*d)
        tg=W0+V(0,0,-.10); tg=tg.lerp(V(5.5,-9,-70),ease((f-44)/24)); camset(p,tg,lerp(37,20,u),roll=lerp(.03*math.sin(t*2),-.42,ease((f-50)/50)),focus=lerp((p-W0).length-.06,30,u),fstop=lerp(1.8,8,u))
        aim(kl and ko,Wd.deck(WY+1.2,t,1.,.9,2.3),eyes_w(t)); kl.energy=16*(1-u); 
    elif f<S['s4']:    # S3: the bridge, the drop, one man walking out
        k=(f-S['s3']); u=k/(S['s4']-S['s3']); vis(True,True); stand_w(f,t,smile=.2)
        p,y=walk(k*1.,7.2,t); man.apply(p,Wd.deck(y,t),look=Wd.deck(y-5,t,1.,.5,.3),look_w=.6,basis=Wd.deck_basis(y,t),arm={'R':(rail(y-.22,t,-1),.95,(-.6,.5,-.8)),'L':(rail(y-.10,t,1),.95,(.6,.5,-.8))},curl=.7); man.face(**{"eyebrows-left-inner-up":.7,"eyebrows-right-inner-up":.7})
        e=ease(u*.94+.03); a=lerp(-.55,.02,e); R=lerp(44,7.0,e**.8); z=lerp(8,2.6,e); c=Wd.deck(lerp(4,y,e),t,0.,0,.7)
        camset(V(R*math.cos(a),c.y+R*math.sin(a),z)+h,c+V(0,0,lerp(-14,-1.1,e)),lerp(24,34,e),roll=.05*(1-e))
    elif f<S['s5']:    # S4: he reaches her; the slip of paper
        k=f-S['s4']; n=S['s5']-S['s4']; vis(True,True,True); reach=ease((k-14)/14); take=ease((k-22)/12)
        meet=Wd.deck(-.02,t,1.,-.12,1.16); wr={'R':(meet+V(.02,-.20,-.01),reach,(-.5,-.6,-.7))}
        stand_w(f,t,arm=wr,smile=.65,bl=(S['s4']+38,))
        w=ease((k-2)/16); p,y=walk(k*.9,1.18,t); y=lerp(y,MY+.04,ease(k/20)); q=man.pose("18_08",60+k*.5,facing=(0,60)); ps=blendp(p,q,w)
        man.apply(ps,Wd.deck(y,t),look=eyes_w(t) if k>8 else eyes_w(t),eye_t=eyes_w(t) if k<18 or k>44 else meet,basis=Wd.deck_basis(y,t),arm={'R':(meet+V(-.02,.19,-.015),take,(-.6,.5,-.8))},curl=.45,breath=1.3*math.sin(t*4)); man.face(**{"eyebrows-left-inner-up":.5,"eyebrows-right-inner-up":.5,"mouth-part-later":.4})
        slip.matrix_world=Matrix.Translation(wom.o.matrix_world@wom.last['wrist.R'].translation+ (V(-.02,.215,.02) ))@Matrix.Rotation(1.15,4,'Z')@Matrix.Rotation(-.35,4,'X')
        slip.hide_render=reach<.15
        for i in ink: i.hide_render=reach<.15
        e=ease(k/n); c=V(0,0,0); p0=Wd.deck(2.35,t,1.,.62,1.92); p1=Wd.deck(.62,t,1.,-1.22,1.50); camset(p0.lerp(p1,e)+V(-.5*math.sin(math.pi*e)*0,0,.12*math.sin(math.pi*e))+h,eyes_w(t).lerp(meet+V(0,-.06,.14),ease((k-8)/22)),lerp(34,44,e),focus=(p0.lerp(p1,e)-eyes_w(t).lerp(meet,ease((k-8)/22))).length,fstop=3.2)
        aim(ko,Wd.deck(1.,t,1.,-1.6,2.4),meet+V(0,-.2,.2)); kl.energy=14
    elif f<S['s6']:    # S5: eighteen men took the number; nine called
        k=f-S['s5']; u=k/(S['s6']-S['s5']); vis(False,True); stand_w(f,t,smile=.2); c18.show(True); c18.upd(f,t)
        e=eo(u); dv=ein((f-(S['s6']-7))/9.); camset(V(lerp(1.5,-.5,e),lerp(-3.4,-6.2,e),lerp(2.5,8.6,e))+h+V(2.5*dv,2*dv,-1.5*dv),V(0,lerp(5.0,9.6,e),lerp(.9,.1,e))+V(1.5*dv,0,-4*dv),lerp(30,31,e),roll=.03*math.sin(t)-.1*dv)
    elif f<S['s7']:    # S6: down the canyon to the low, solid bridge
        k=f-S['s6']; u=k/(S['s7']-S['s6']); vis(False,False); c16.show(True); c16.upd(f,t); e=eo(u*1.15); m=V(Wd.LOWX,CL,LZ); xx=Wd.LOWX+lerp(-70,-2.6,e)
        camset(V(xx,lerp(Wd.rc(xx),CL-17.5,e**2),LZ+lerp(40,5.6,e))+h,m+V(0,lerp(0,-1.6,e),.3),lerp(24,32,e),roll=lerp(-.16,0,e)); aim(ko,V(Wd.LOWX-9,CL-14,LZ+12),m); kl.size=6; kl.energy=2600*e
        # her stand-in at the head of the line is not needed: the count is the point
    elif f<S['s8']:    # S7: the heart
        k=f-S['s7']; u=k/(S['s8']-S['s7']); vis(True,True); stand_w(f,t,smile=.3); fr=ease((k-20)/30); stand_m(f,t,fear=lerp(.35,1.,fr),bl=(S['s7']+18,),look=Wd.deck(-1.0,t,1.,1.2,lerp(1.3,.2,fr)),eye=V(4,-4,lerp(0,-40,fr)),arm={'R':(rail(MY-.10,t,-1),1.,(-.6,.6,-.7))})
        e=ease(u); H0=man.headpos(); hp=H0+V(.02,0,-.36); p=Wd.deck(MY-lerp(1.75,.92,e),t,1.,lerp(.55,.30,e),lerp(1.02,1.40,e))
        bt=max([math.exp(-(f-b)/3.) for b in BEATS if f>=b] or [0]); camset(p+h+V(0,.022*bt,0),hp.lerp(H0,.10+.42*e),lerp(38,41,e)+1.1*bt,focus=(p-hp).length-.08,fstop=2.2)
        aim(fo,Wd.deck(-1.6,t,1.,1.5,2.2),hp); fl.energy=20
    elif f<S['s9']:    # S8: the mind looks for a reason
        k=f-S['s8']; vis(True,False); a=ease((k-3)/5); b=ease((k-19)/6); c=ease((k-37)/8); dn=V(6,-5,-55); sd=V(-14,-3,3.); her=eyes_w(t)
        ey=her.lerp(dn,a).lerp(sd,b).lerp(her,c); hk=her.lerp(Wd.deck(-.9,t,1.,.9,.7),ease((k-5)/8)).lerp(Wd.deck(-1.2,t,1.,-1.1,1.6),ease((k-21)/8)).lerp(her,ease((k-38)/9))
        stand_m(f,t,fear=lerp(1.,.25,ease((k-42)/12)),smile=.35*ease((k-44)/12),look=hk,look_w=.55,eye=ey,bl=(S['s8']+17,S['s8']+36)); e=ease(k/57.); H0=man.headpos()
        p=H0+V(lerp(-.24,.13,e),-lerp(.86,.66,e),.0); camset(p+h*.5,H0+V(0,0,-.03),58,focus=(p-H0).length-.05,fstop=1.8); 
        aim(fo,Wd.deck(-1.4,t,1.,1.4,2.2),eyes_m(t)); fl.energy=14; aim(ko,Wd.deck(-1.3,t,1.,-1.2,1.9),eyes_m(t)); kl.energy=lerp(0,26,ease((k-38)/14))
    elif f<S['s10']:   # S9: and there she was (focus finds her)
        k=f-S['s9']; vis(False,True); g=ease((k-3)/13); stand_w(f,t,smile=lerp(.25,.9,ease((k-10)/16)),bl=(S['s9']+7,)); W0=wom.headpos(); p=eyes_m(t).lerp(W0,.06+.24*ease(k/38.))+h
        camset(p,W0+V(.0,0,-.055),42,focus=math.exp(lerp(math.log(40.),math.log((p-W0).length-.05),g)),fstop=1.25,roll=.05*(1-g)*math.sin(t*3)); aim(ko,Wd.deck(WY+1.3,t,1.,1.,2.1),eyes_w(t)); kl.energy=lerp(3,34,g)
    elif f<S['s11']:   # S10: still debated (slow orbit, two people, one bridge)
        k=f-S['s10']; u=k/(S['s11']-S['s10']); vis(True,True); stand_w(f,t,smile=.5,bl=(S['s10']+20,)); stand_m(f,t,fear=.3,smile=.25,bl=(S['s10']+33,),arm={'L':(rail(MY,t,1),1.,(.6,.6,-.7))})
        a=lerp(-.95,-.38,u*.75+.25*ease(u)); R=lerp(4.6,3.9,u); camset(V(R*math.cos(a),R*math.sin(a),lerp(2.3,1.85,u))+h,Wd.deck(0,t,.6,0,1.12),31,focus=R,fstop=5.6)
    else:              # S11: them, or the bridge
        k=f-S['s11']; vis(True,True); o=ease((f-(S['end']-41))/40.); o2=max(0.,(f-(S['end']-41))/40.); stand_w(f,t,smile=.6,bl=(S['s11']+12,)); stand_m(f,t,fear=.25,smile=.35,bl=(S['s11']+27,),arm={'L':(rail(MY,t,1),1.,(.6,.6,-.7))})
        R=2.75-.35*ease(k/44); R=math.exp(lerp(math.log(R),math.log(78.),o)); a=lerp(-.06,-.30,o); z=lerp(1.50,9.,o); camset(V(R*math.cos(a),R*math.sin(a),z)+h,Wd.deck(0,t,1.-o,0,1.48).lerp(V(0,0,-13),o),lerp(46,23,ease(o2*1.4)),focus=R,fstop=lerp(2.8,16,o))
        aim(fo,Wd.deck(0,t,1.,3.5,2.6),Wd.deck(0,t,1.,0,1.5)); fl.energy=18*(1-o)
    heart(f); bpy.context.view_layer.update()
def frames(s):
    out=[]
    for q in s.split(","):
        st=1
        if ":" in q: q,st=q.split(":"); st=int(st)
        a,b=(q.split("-")+[q])[:2] if "-" in q else (q,q); out+=list(range(int(a),min(int(b),END-1)+1,st))
    return out
r=sc.render; r.engine="CYCLES"; r.resolution_x=RESX; r.resolution_y=RESX*16//9; r.use_persistent_data=True; cy=sc.cycles; cy.samples=SPP; cy.use_denoising=True; cy.max_bounces=5; cy.diffuse_bounces=2; cy.glossy_bounces=2; cy.transmission_bounces=2; cy.transparent_max_bounces=12; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.03; cy.sample_clamp_indirect=4; cy.caustics_reflective=False; cy.caustics_refractive=False
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.45; r.image_settings.file_format='PNG'; r.fps=FPS
from bpy_extras.object_utils import world_to_camera_view as w2c
TR={}
for f in frames(FR):
    a=time.time(); setup(f)
    if TRACK:
        t=f/FPS; g=lambda p:[round(x,4) for x in w2c(sc,cam,Vector(p))]
        TR[f]=dict(deck=g(Wd.deck(2,t,1.,0,-.2)),river=g((0,2,Wd.ZR)),her=g(eyes_w(t)),him=g(eyes_m(t))); continue
    r.filepath=f"{OUT}/f{f:04d}.png"; bpy.ops.render.render(write_still=True); print("FRAME",f,round(time.time()-a,1),flush=True)
if TRACK: json.dump(TR,open(f"{OUT}/tracks.json","w"))
