"""One connected 3D place: a 70 m deep forested river canyon, a swaying 137 m suspension bridge across it, and a low solid bridge upstream.
Bridge runs along Y (centre 0), river along X, water at z=-70. All assets CC0 (Poly Haven) or built here."""
import bpy,math,random,numpy as np,os
from mathutils import Vector,Matrix,Quaternion,noise
L=68.5; ZR=-70.0; LOWX=118.0
FOG=(.60,.635,.63); FOGD=430.
O=bpy.data.objects
def sway(y,t,amp=1.):
    e=max(0.,1-(y/L)**2)**.8
    x=amp*e*(.13*math.sin(2*math.pi*.30*t+y*.035)+.045*math.sin(2*math.pi*.71*t+y*.11+1.))
    z=3.6*(y/L)**2+amp*e*(.055*math.sin(2*math.pi*.52*t+y*.16)+.02*math.sin(2*math.pi*1.1*t+y*.4))
    r=amp*e*(.050*math.sin(2*math.pi*.30*t+y*.05+.9)+.018*math.sin(2*math.pi*.9*t+y*.2))
    return x,z,r
def deck(y,t,amp=1.,x=0.,h=0.):
    cx,cz,r=sway(y,t,amp); return Vector((cx+x*math.cos(r)+h*math.sin(r),y,cz-x*math.sin(r)+h*math.cos(r)))
def deck_basis(y,t,amp=1.,k=.6):
    return Matrix.Rotation(sway(y,t,amp)[2]*k,3,'Y')
def rc(x): return 26*math.sin(x/95.)*min(1,abs(x)/60.)   # river centre line: straight under the bridge, bends out of sight both ways
def ground(x,y):
    c=rc(x); d=y-c; s=1 if d>0 else -1; a=abs(d); w=11+2.5*noise.noise((x*.03,s*7,0))+9*math.exp(-((x-LOWX)/20.)**2)
    n=noise.fractal((x*.018,y*.018,s*3.1),1,2,5); n2=noise.fractal((x*.07,y*.07,1.7),1,2,4)
    if a<w: return ZR-1.2+.9*n2*(a/w)
    u=(a-w)/(60-min(w,14)+7*noise.noise((x*.02,s*5,9)))
    if u<1: h=ZR+72*(u**.8)*(.93+.0*n)+ (6*math.sin(u*9+3*n)*(1-abs(2*u-1))) + 3*n2*min(1,u*4)
    else: h=ZR+67+4*n+ (a-60)*.16+ 34*max(0,min(1,(a-85)/150.))**1.2
    if abs(x)<5 and 55<a<86: k=min(1,(a-55)/8.); h=h*(1-k)+(3.4+(a-L)*.05)*k
    h+=max(0,min(1,(abs(x)-150)/200))*26
    return h
def fogify(m,dens=1.):
    nt=m.node_tree; out=next(n for n in nt.nodes if n.type=='OUTPUT_MATERIAL' and n.is_active_output); 
    if not out.inputs[0].links: return
    src=out.inputs[0].links[0].from_socket; cam=nt.nodes.new("ShaderNodeCameraData"); mt=nt.nodes.new("ShaderNodeMath"); mt.operation='MULTIPLY'; mt.inputs[1].default_value=-dens/FOGD
    ex=nt.nodes.new("ShaderNodeMath"); ex.operation='EXPONENT'; sb=nt.nodes.new("ShaderNodeMath"); sb.operation='SUBTRACT'; sb.inputs[0].default_value=1
    lp=nt.nodes.new("ShaderNodeLightPath"); ml=nt.nodes.new("ShaderNodeMath"); ml.operation='MULTIPLY'
    em=nt.nodes.new("ShaderNodeEmission"); em.inputs[0].default_value=(*FOG,1); em.inputs[1].default_value=.52; mx=nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(cam.outputs['View Distance'],mt.inputs[0]); nt.links.new(mt.outputs[0],ex.inputs[0]); nt.links.new(ex.outputs[0],sb.inputs[1]); nt.links.new(sb.outputs[0],ml.inputs[0]); nt.links.new(lp.outputs['Is Camera Ray'],ml.inputs[1])
    nt.links.new(ml.outputs[0],mx.inputs[0]); nt.links.new(src,mx.inputs[1]); nt.links.new(em.outputs[0],mx.inputs[2]); nt.links.new(mx.outputs[0],out.inputs[0])
def tex(nt,lib,name,kind,scale,box=True,coord=None,noncol=False):
    im=nt.nodes.new("ShaderNodeTexImage"); im.image=bpy.data.images.load(f"{lib}/ph/tex/{name}_{kind}.jpg",check_existing=True); 
    if kind!="diff": im.image.colorspace_settings.name='Non-Color'
    if box: im.projection='BOX'; im.projection_blend=.3
    mp=nt.nodes.new("ShaderNodeMapping"); mp.inputs['Scale'].default_value=(scale,)*3 if not isinstance(scale,tuple) else scale; nt.links.new(coord,mp.inputs[0]); nt.links.new(mp.outputs[0],im.inputs[0]); return im
def mat(name):
    m=bpy.data.materials.new(name); m.use_nodes=True; return m,m.node_tree,m.node_tree.nodes["Principled BSDF"]
def mesh(name,v,f,m=None,uv=None,smooth=False):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in v],[],f); me.update()
    if uv is not None: l=me.uv_layers.new(); l.data.foreach_set("uv",np.asarray(uv,dtype=np.float32).ravel())
    if smooth: me.polygons.foreach_set("use_smooth",[True]*len(f))
    if m: me.materials.append(m)
    o=O.new(name,me); bpy.context.scene.collection.objects.link(o); return o
CUBE=np.array([(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)])*.5
CF=[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
class Boxes:
    def __init__(s): s.v=[];s.f=[];s.uv=[]
    def add(s,c,d,u=None,rot=None):
        k=len(s.v); q=CUBE*np.array(d); q=q@rot.T if rot is not None else q; s.v+=list(q+np.array(c)); s.f+=[tuple(i+k for i in f) for f in CF]; r=random.random(),random.random()
        ax=int(np.argmax(d)); o=[i for i in range(3) if i!=ax]
        for f in CF:
            for i in f: p=CUBE[i]*np.array(d); s.uv.append((r[0]+p[ax]*.5,r[1]+(p[o[0]]+p[o[1]])*.5))
def build(lib,cheap=False):
    random.seed(7); sc=bpy.context.scene
    # ---------- sky
    W=bpy.data.worlds.new("sky"); sc.world=W; W.use_nodes=True; nt=W.node_tree; bg=nt.nodes["Background"]; bg.inputs[1].default_value=.62
    tc=nt.nodes.new("ShaderNodeTexCoord"); mp=nt.nodes.new("ShaderNodeMapping"); mp.inputs['Rotation'].default_value=(0,0,math.radians(200)); en=nt.nodes.new("ShaderNodeTexEnvironment"); en.image=bpy.data.images.load(f"{lib}/ph/hdri/cloudy_cliffside_road.hdr")
    sx=nt.nodes.new("ShaderNodeSeparateXYZ"); mr=nt.nodes.new("ShaderNodeMapRange"); mr.inputs[1].default_value=.16; mr.inputs[2].default_value=.45; mx=nt.nodes.new("ShaderNodeMix"); mx.data_type='RGBA'; mx.inputs[6].default_value=(*[c*.86 for c in FOG],1)
    for a,b in((tc.outputs['Generated'],mp.inputs[0]),(mp.outputs[0],en.inputs[0]),(tc.outputs['Generated'],sx.inputs[0]),(sx.outputs[2],mr.inputs[0]),(mr.outputs[0],mx.inputs[0]),(en.outputs[0],mx.inputs[7]),(mx.outputs[2],bg.inputs[0])): nt.links.new(a,b)
    s=bpy.data.lights.new("sun",'SUN'); s.energy=6.5; s.color=(1.,.70,.42); s.angle=math.radians(2.5); so=O.new("sun",s); sc.collection.objects.link(so); so.rotation_euler=Vector((.52,.62,-.62)).to_track_quat('-Z','Y').to_euler()
    # ---------- terrain
    xs=np.arange(-330,331,4.0); ys=np.arange(-300,301,1.0); ys=np.unique(np.concatenate([np.arange(-300,-90,8.),np.arange(-90,90.1,2.),np.arange(96,301,8.)]))
    H=np.array([[ground(x,y) for y in ys] for x in xs]); V=[(x+1.2*noise.noise((x*.1,y*.1,H[i,j]*.1)),y+1.6*noise.noise((x*.13,y*.13,5+H[i,j]*.1)),H[i,j]) for i,x in enumerate(xs) for j,y in enumerate(ys)]; n=len(ys)
    F=[(i*n+j,(i+1)*n+j,(i+1)*n+j+1,i*n+j+1) for i in range(len(xs)-1) for j in range(n-1)]
    m,nt,b=mat("ground"); tc=nt.nodes.new("ShaderNodeTexCoord").outputs['Object']; ge=nt.nodes.new("ShaderNodeNewGeometry"); sx=nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(ge.outputs['Normal'],sx.inputs[0])
    nz=nt.nodes.new("ShaderNodeTexNoise"); nz.inputs['Scale'].default_value=.25; ad=nt.nodes.new("ShaderNodeMath"); ad.operation='ADD'; nt.links.new(sx.outputs[2],ad.inputs[0]); sc2=nt.nodes.new("ShaderNodeMath"); sc2.operation='MULTIPLY_ADD'; sc2.inputs[1].default_value=.7; sc2.inputs[2].default_value=-.35; nt.links.new(nz.outputs[0],sc2.inputs[0]); nt.links.new(sc2.outputs[0],ad.inputs[1])
    mr=nt.nodes.new("ShaderNodeMapRange"); mr.inputs[1].default_value=.58; mr.inputs[2].default_value=.72; nt.links.new(ad.outputs[0],mr.inputs[0])
    r1=tex(nt,lib,"cliff_side","diff",.11,coord=tc); g1=tex(nt,lib,"aerial_grass_rock" if os.path.exists(f"{lib}/ph/tex/aerial_grass_rock_diff.jpg") else "forrest_ground_01","diff",.18,coord=tc)
    gg=nt.nodes.new("ShaderNodeMix"); gg.data_type='RGBA'; gg.blend_type='MULTIPLY'; gg.inputs[0].default_value=1; gg.inputs[7].default_value=(.42,.62,.34,1); nt.links.new(g1.outputs[0],gg.inputs[6])
    rr=nt.nodes.new("ShaderNodeMix"); rr.data_type='RGBA'; rr.blend_type='MULTIPLY'; rr.inputs[0].default_value=1; rr.inputs[7].default_value=(.60,.64,.62,1); hr=nt.nodes.new('ShaderNodeHueSaturation'); hr.inputs['Saturation'].default_value=.28; nt.links.new(r1.outputs[0],hr.inputs['Color']); nt.links.new(hr.outputs[0],rr.inputs[6])
    mx=nt.nodes.new("ShaderNodeMix"); mx.data_type='RGBA'; nt.links.new(mr.outputs[0],mx.inputs[0]); nt.links.new(rr.outputs[2],mx.inputs[6]); nt.links.new(gg.outputs[2],mx.inputs[7]); nt.links.new(mx.outputs[2],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.95; b.inputs['Specular IOR Level'].default_value=.2
    bu=nt.nodes.new("ShaderNodeBump"); bu.inputs['Distance'].default_value=.8; bu.inputs['Strength'].default_value=.8; nt.links.new(mx.outputs[2],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal'])
    mesh("terrain",V,F,m,smooth=True); fogify(m)
    # ---------- river
    m,nt,b=mat("river"); b.inputs['Roughness'].default_value=.12; tc=nt.nodes.new("ShaderNodeTexCoord").outputs['Object']; mp=nt.nodes.new("ShaderNodeMapping"); mp.name="flow"; mp.inputs['Scale'].default_value=(.35,1.,1.); nt.links.new(tc,mp.inputs[0])
    n1=nt.nodes.new("ShaderNodeTexNoise"); n1.inputs['Scale'].default_value=1.1; n1.inputs['Detail'].default_value=11; n1.inputs['Roughness'].default_value=.68; n1.inputs['Distortion'].default_value=.55; nt.links.new(mp.outputs[0],n1.inputs[0])
    cr=nt.nodes.new("ShaderNodeValToRGB"); cr.color_ramp.elements[0].position=.42; cr.color_ramp.elements[0].color=(.012,.085,.082,1); cr.color_ramp.elements[1].position=.74; cr.color_ramp.elements[1].color=(.75,.84,.84,1); e=cr.color_ramp.elements.new(.60); e.color=(.03,.15,.13,1); nt.links.new(n1.outputs[0],cr.inputs[0]); nt.links.new(cr.outputs[0],b.inputs['Base Color'])
    bu=nt.nodes.new("ShaderNodeBump"); bu.inputs['Distance'].default_value=.25; nt.links.new(n1.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal']); fogify(m)
    xs=np.arange(-330,331,6.); V=[];F=[]
    for i,x in enumerate(xs): V+=[(x,rc(x)-34,ZR),(x,rc(x)+34,ZR)]
    mesh("river",V,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(len(xs)-1)],m)
    # ---------- imported nature, instanced
    src={}
    for a in ["fir_sapling_medium","mountainside","rock_face_01","coast_rocks_05"]:
        if cheap and a=="coast_rocks_05": continue
        old=set(O); bpy.ops.import_scene.gltf(filepath=f"{lib}/ph/models/{a}/{a}.gltf"); 
        for o in set(O)-old:
            if o.type!='MESH': continue
            for u in list(o.users_collection): u.objects.unlink(o)
            src.setdefault(a,[]).append(o)
            for mm in o.data.materials:
                if mm and not mm.get("fog"): mm["fog"]=1; mm.use_nodes=True; tone(mm,a); fogify(mm)
    for k in src: src[k].sort(key=lambda o:o.name)
    def inst(o,loc,rot,sc3,name):
        i=O.new(name,o.data); i.location=loc; i.rotation_mode='QUATERNION'; i.rotation_quaternion=rot; i.scale=sc3; sc.collection.objects.link(i)
    N=0
    while N<(1500 if cheap else 2600):
        x=random.uniform(-250,250); y=random.uniform(-190,190); c=rc(x); a=abs(y-c)
        if a<17 or (abs(x)<6 and 40<a<84) or (a<34 and random.random()<.55) or (abs(x-LOWX)<26 and a<40): continue
        if abs(x)>120 and random.random()<.35: continue
        h=ground(x,y); sl=abs(ground(x,y+1.5)-ground(x,y-1.5))/3
        if sl>2.0: continue
        k=random.uniform(1.6,3.7)*(1. if a>55 else .75); near=abs(x)<16
        if near: k*=.7
        inst(src["fir_sapling_medium"][random.randrange(3)],(x,y,h-.6),Quaternion((0,0,1),random.uniform(0,6.28)),(k*random.uniform(.8,1.05),k*random.uniform(.8,1.05),k),"tree"); N+=1
    for i in range(130):
        x=random.uniform(-200,230); s=random.choice((-1,1)); a=random.uniform(20,56); y=rc(x)+s*a
        if abs(x)<4 and a>46: continue
        k=random.uniform(1.1,2.6); inst(src["mountainside"][0],(x,y+s*1.5*k,ground(x,y)-5.5*k),Quaternion((0,0,1),(0 if s>0 else math.pi)+random.uniform(-.5,.5)),(k,k,k*random.uniform(.8,1.1)),"cliff")
    if "coast_rocks_05" in src:
        for i in range(60):
            x=random.uniform(-120,190); s=random.choice((-1,1)); y=rc(x)+s*random.uniform(7,14); k=random.uniform(.8,2.4)
            if abs(x-LOWX)<24: continue
            inst(src["coast_rocks_05"][0],(x,y,ZR-.6*k),Quaternion((0,0,1),random.uniform(0,6.28)),(k,k,k*1.3),"rock")
    # ---------- the swaying bridge (rest coordinates; bent every frame by update())
    wood,nt,b=mat("deckwood"); uv=nt.nodes.new("ShaderNodeTexCoord").outputs['UV']
    d=tex(nt,lib,"weathered_planks","diff",(1.6,.8,1),False,uv); no=tex(nt,lib,"weathered_planks","nor",(1.6,.8,1),False,uv); nm=nt.nodes.new("ShaderNodeNormalMap"); nm.inputs[0].default_value=.8; nt.links.new(no.outputs[0],nm.inputs[1]); nt.links.new(nm.outputs[0],b.inputs['Normal'])
    ge=nt.nodes.new("ShaderNodeNewGeometry"); hs=nt.nodes.new("ShaderNodeHueSaturation"); mr=nt.nodes.new("ShaderNodeMapRange"); mr.inputs[3].default_value=.55; mr.inputs[4].default_value=1.05; nt.links.new(ge.outputs['Random Per Island'],mr.inputs[0]); nt.links.new(mr.outputs[0],hs.inputs['Value']); hs.inputs['Saturation'].default_value=.9; nt.links.new(d.outputs[0],hs.inputs['Color']); nt.links.new(hs.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.8; fogify(wood)
    rope,nt,b=mat("cable"); b.inputs['Base Color'].default_value=(.085,.066,.05,1); b.inputs['Roughness'].default_value=.6; b.inputs['Metallic'].default_value=.35; fogify(rope)
    B=Boxes(); y=-L
    while y<L:
        w=random.uniform(.165,.185); gap=random.uniform(.012,.03); B.add((random.uniform(-.02,.02),y+w/2,-.03+random.uniform(-.004,.004)),(1.46+random.uniform(-.03,.03),w,.05)); y+=w+gap
    for y in np.arange(-L,L,1.8): B.add((0,y,-.12),(1.72,.09,.12))
    for s in(-1,1): 
        for y in np.arange(-L,L-1.7,1.8): B.add((s*.68,y+.9,.02),(.07,1.78,.05))
    obs=[mesh("deck",B.v,B.f,wood,B.uv)]
    V=[];F=[]
    def tube(pts,r,n=6):
        k=len(V)
        for i,p in enumerate(pts):
            p=np.array(p); q=np.array(pts[min(i+1,len(pts)-1)])-np.array(pts[max(i-1,0)]); q=q/np.linalg.norm(q); a=np.cross(q,(1,0,0) if abs(q[0])<.8 else (0,1,0)); a/=np.linalg.norm(a); c=np.cross(q,a)
            for j in range(n): V.append(p+r*(a*math.cos(2*math.pi*j/n)+c*math.sin(2*math.pi*j/n)))
        for i in range(len(pts)-1):
            for j in range(n): F.append((k+i*n+j,k+i*n+(j+1)%n,k+(i+1)*n+(j+1)%n,k+(i+1)*n+j))
    Y=np.arange(-L,L+.01,.6)
    for s in(-1,1):
        tube([(s*.86,y,1.12) for y in Y],.030,8); tube([(s*.62,y,-.20) for y in Y],.034,8)
        for h in(.28,.52,.80): tube([(s*(.72+.14*h),y,h) for y in Y],.0085,5)
        for y in np.arange(-L,L,.6): tube([(s*.86,y,1.12),(s*.74,y,.05)],.0075,5)
        for y in np.arange(-L,L,1.8): tube([(s*.86,y,1.12),(s*.80,y,-.10)],.016,6)
    obs.append(mesh("cables",V,F,rope,smooth=True))
    # end towers
    T=Boxes()
    for e in(-1,1):
        for s in(-1,1): T.add((s*1.15,e*(L+.4),4.2),(.34,.34,5.6)); T.add((s*1.15,e*(L+3),4.0),(.3,5,.3))
        T.add((0,e*(L+.4),6.7),(3.2,.36,.36)); T.add((0,e*(L+2.6),3.45),(2.6,5.,.3))
    mesh("towers",T.v,T.f,wood,T.uv)
    # ---------- the low, solid bridge upstream
    T=Boxes(); c=rc(LOWX); zb=ZR+3.2
    for y in np.arange(-23,23,.24): T.add((LOWX,c+y+.12,zb-.06),(2.6,.225,.10))
    for s in(-1,1):
        T.add((LOWX+s*1.15,c,zb-.42),(.42,46,.55)); T.add((LOWX+s*1.28,c,zb+1.12),(.18,46,.14)); T.add((LOWX+s*1.28,c,zb+.58),(.07,46,.16))
        for y in np.arange(-22.1,22.2,1.7): T.add((LOWX+s*1.28,c+y,zb+.5),(.18,.18,1.3))
    for y in(-15,-5,5,15): T.add((LOWX,c+y,zb-2.6),(2.9,1.1,4.2))
    mesh("lowbridge",T.v,T.f,wood,T.uv)
    rest=[]
    for o in obs: a=np.empty(len(o.data.vertices)*3,np.float32); o.data.vertices.foreach_get("co",a); rest.append((o,a.reshape(-1,3).copy()))
    return rest
def tone(m,a):
    nt=m.node_tree; b=next((n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'),None)
    if not b or not b.inputs['Base Color'].links: return
    s=b.inputs['Base Color'].links[0].from_socket; h=nt.nodes.new("ShaderNodeHueSaturation"); h.inputs['Value'].default_value={'fir_sapling_medium':1.15,'mountainside':.72}.get(a,.75); h.inputs['Saturation'].default_value={'fir_sapling_medium':.9,'mountainside':.75}.get(a,.8); nt.links.new(s,h.inputs['Color']); nt.links.new(h.outputs[0],b.inputs['Base Color'])
def update(rest,t,amp=1.):
    e=lambda y: np.clip(1-(y/L)**2,0,None)**.8
    for o,a in rest:
        y=a[:,1]; E=e(y)*amp; x=E*(.13*np.sin(2*np.pi*.30*t+y*.035)+.045*np.sin(2*np.pi*.71*t+y*.11+1.)); z=3.6*(y/L)**2+E*(.055*np.sin(2*np.pi*.52*t+y*.16)+.02*np.sin(2*np.pi*1.1*t+y*.4)); r=E*(.050*np.sin(2*np.pi*.30*t+y*.05+.9)+.018*np.sin(2*np.pi*.9*t+y*.2))
        q=np.stack([x+a[:,0]*np.cos(r)+a[:,2]*np.sin(r),y,z-a[:,0]*np.sin(r)+a[:,2]*np.cos(r)],1).astype(np.float32); o.data.vertices.foreach_set("co",q.ravel()); o.data.update()
    fl=bpy.data.materials["river"].node_tree.nodes["flow"]; fl.inputs['Location'].default_value=(t*.9,0,t*.12)
