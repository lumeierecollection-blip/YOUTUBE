"""New places for 'nothing new' (same cast, look and render settings as the 30 Dec bridge film):
HOME (evening living room, x=0), HALL (gym with mats, x=60), MANY (dark floor of 123 sofas, x=200). Built here + CC0 Poly Haven."""
import bpy,math,random,numpy as np
from mathutils import Vector,Matrix
from world import mesh,Boxes,mat,tex
O=bpy.data.objects
HX,GX,CX=0.,60.,200.
def plain(name,col,rough=.8,metal=0.,emit=None,es=1.,bump=0.,bscale=60.):
    m,nt,b=mat(name); b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if emit: b.inputs['Emission Color'].default_value=(*emit,1); b.inputs['Emission Strength'].default_value=es
    if bump:
        tc=nt.nodes.new("ShaderNodeTexCoord"); n=nt.nodes.new("ShaderNodeTexNoise"); n.inputs['Scale'].default_value=bscale; n.inputs['Detail'].default_value=4; nt.links.new(tc.outputs['Object'],n.inputs[0])
        bu=nt.nodes.new("ShaderNodeBump"); bu.inputs['Distance'].default_value=bump; bu.inputs['Strength'].default_value=.6; nt.links.new(n.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal'])
    return m
def planks(name,lib,tn,scale,tintc):
    m,nt,b=mat(name); co=nt.nodes.new("ShaderNodeTexCoord").outputs['Object']; d=tex(nt,lib,tn,"diff",scale,coord=co)
    mx=nt.nodes.new("ShaderNodeMix"); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; mx.inputs[7].default_value=(*tintc,1); nt.links.new(d.outputs[0],mx.inputs[6]); nt.links.new(mx.outputs[2],b.inputs['Base Color'])
    b.inputs['Roughness'].default_value=.42; return m
def box(name,c,d,m,bevel=0.,seg=3,parent=None):
    B=Boxes(); B.add((0,0,0),d); o=mesh(name,B.v,B.f,m); o.location=c
    if bevel:
        md=o.modifiers.new("b",'BEVEL'); md.width=bevel; md.segments=seg
        for p in o.data.polygons: p.use_smooth=True
    return o
def cyl(name,c,r,h,m,seg=32,r2=None,bevel=0.):
    r2=r if r2 is None else r2; V=[];F=[]
    for i in range(seg):
        a=2*math.pi*i/seg; V+=[(r*math.cos(a),r*math.sin(a),-h/2),(r2*math.cos(a),r2*math.sin(a),h/2)]
    F=[(2*i,2*((i+1)%seg),2*((i+1)%seg)+1,2*i+1) for i in range(seg)]+[tuple(2*i for i in range(seg))[::-1],tuple(2*i+1 for i in range(seg))]
    o=mesh(name,V,F,m); o.location=c
    if bevel: md=o.modifiers.new("b",'BEVEL'); md.width=bevel; md.segments=4; md.angle_limit=.9
    return o
def light(name,kind,loc,col,energy,size=1.,to=None):
    l=bpy.data.lights.new(name,kind); l.color=col; l.energy=energy
    if kind=='AREA': l.size=size
    if kind=='POINT': l.shadow_soft_size=size
    o=O.new(name,l); bpy.context.scene.collection.objects.link(o); o.location=loc
    if to is not None: o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    return o
def sofa(parts,name,x,y,ms,wd,w=2.2):
    """a sofa whose seat top is z=.46; the sitter faces -y"""
    A=lambda *a,**k: parts.append(box(*a,**k))
    A(name+"base",(x,y+.05,.24),(w,.95,.24),ms,.06)
    for i in(-1,1): A(name+"cush",(x+i*(w/4-.01),y-.04,.40),(w/2-.04,.80,.14),ms,.065)
    for i in(-1,1): A(name+"back",(x+i*(w/4-.01),y+.46,.74),(w/2-.04,.24,.62),ms,.11)
    A(name+"frame",(x,y+.62,.52),(w+.16,.16,.80),ms,.05)
    for i in(-1,1): A(name+"arm",(x+i*(w/2+.11),y+.08,.45),(.24,1.06,.52),ms,.10)
    for i in(-1,1):
        for j in(-.34,.44): A(name+"leg",(x+i*w/2,y+j,.05),(.07,.07,.12),wd,.01)
def build(lib):
    random.seed(11); S=dict(home=[],hall=[],many=[]); H=S['home']; G=S['hall']; M=S['many']
    sc=bpy.context.scene
    W=bpy.data.worlds.new("dusk"); sc.world=W; W.use_nodes=True; nt=W.node_tree; bg=nt.nodes["Background"]
    en=nt.nodes.new("ShaderNodeTexEnvironment"); en.image=bpy.data.images.load(f"{lib}/ph/hdri/aarfontein_dusk.hdr")
    tc=nt.nodes.new("ShaderNodeTexCoord"); mp=nt.nodes.new("ShaderNodeMapping"); mp.name="rot"; nt.links.new(tc.outputs['Generated'],mp.inputs[0]); nt.links.new(mp.outputs[0],en.inputs[0])
    hs=nt.nodes.new("ShaderNodeHueSaturation"); hs.name="sat"; nt.links.new(en.outputs[0],hs.inputs['Color']); nt.links.new(hs.outputs[0],bg.inputs[0])
    wood=planks("w_floor",lib,"brown_planks_09",.42,(.80,.68,.58)); dark=planks("w_dark",lib,"weathered_brown_planks",.9,(.55,.42,.34))
    wall=plain("wall",(.085,.115,.135),.92,bump=.004,bscale=90); fab=plain("sofa",(.055,.105,.12),.96,bump=.006,bscale=220); rug=plain("rug",(.16,.055,.035),1.,bump=.012,bscale=120)
    cream=plain("cream",(.62,.57,.48),.7); brass=plain("brass",(.45,.28,.10),.35,.9); frame=plain("winframe",(.035,.03,.028),.5)
    shade=plain("shade",(.85,.62,.35),.9,emit=(1.,.55,.22),es=3.2); black=plain("blk",(.012,.012,.014),.4)
    # ---------- HOME: floor, back wall with a wide window, side wall, sofa, lamp, table, shelf, plant
    H.append(box("hfloor",(0,0,-.05),(9,8,.10),wood))
    wy=1.75
    for c,d in(((-3.2,wy,1.6),(2.4,.16,3.2)),((3.2,wy,1.6),(2.4,.16,3.2)),((0,wy,.34),(4.0,.16,.68)),((0,wy,2.95),(4.0,.16,.6))): H.append(box("hwall",c,d,wall))
    for x in(-2.0,-.67,.67,2.0): H.append(box("mullion",(x,wy-.02,1.66),(.06,.08,1.98),frame,.008))
    for z in(.70,2.0,2.64): H.append(box("transom",(0,wy-.02,z),(4.06,.08,.055),frame,.008))
    H.append(box("sill",(0,wy-.12,.66),(4.2,.22,.06),dark,.012))
    for s in(-1,1):   # curtains: soft folds
        for i in range(7): H.append(cyl("curtain",(s*(2.14+i*.085),wy-.16-.02*(i%2),1.42),.062,2.75,rug,16))
    sofa(H,"s",0,.62,fab,dark)
    H.append(box("rug",(0,-.35,.008),(3.1,2.2,.012),rug,.004))
    for x,z,r,mm in((-.93,.70,.11,rug),(.95,.70,.11,cream)): o=box("cushion",(x,.88,z),(.40,.14,.36),mm,.07); o.rotation_euler=(-.15,x*.18,x*.2); H.append(o)
    H.append(cyl("lpole",(-.98,1.42,.78),.018,1.56,brass)); H.append(cyl("lbase",(-.98,1.42,.02),.17,.04,brass)); H.append(cyl("lshade",(-.98,1.42,1.62),.22,.28,shade,40,.15))
    H.append(light("lamp",'POINT',(-.98,1.22,1.60),(1.,.55,.24),95,.12))
    H.append(cyl("stool",(1.68,.62,.26),.25,.52,dark,32,bevel=.02)); H.append(cyl("mug",(1.63,.58,.57),.042,.095,cream,24,bevel=.008)); H.append(cyl("mug2",(1.76,.70,.57),.042,.095,rug,24,bevel=.008))
    H.append(box("shelf",(-2.85,1.55,1.45),(1.1,.26,.04),dark,.008)); H.append(box("shelf2",(-2.85,1.55,1.95),(1.1,.26,.04),dark,.008))
    cols=[plain(f"bk{i}",c,.7) for i,c in enumerate([(.30,.07,.05),(.05,.12,.20),(.45,.35,.18),(.08,.16,.10),(.5,.47,.42)])]
    for z in(1.47,1.97):
        x=-3.32
        while x<-2.42:
            w=random.uniform(.035,.07); h=random.uniform(.22,.34); H.append(box("book",(x+w/2,1.54,z+h/2),(w*.92,.18,h),random.choice(cols),.004)); x+=w
    for i in range(3): H.append(box("pic",(2.75+(i%2)*.4,wy-.10,1.95-i*.36),(.34,.03,.28),frame,.006)); H.append(box("picin",(2.75+(i%2)*.4,wy-.12,1.95-i*.36),(.28,.01,.22),cream))
    old=set(O); bpy.ops.import_scene.gltf(filepath=f"{lib}/ph/models/fern_02/fern_02.gltf"); ferns=[o for o in set(O)-old if o.type=='MESH']
    for o in set(O)-old:
        if o.type=='MESH':
            mw=o.matrix_world.copy(); o.parent=None
            o.matrix_world=Matrix.Translation((2.15,1.05,.46))@Matrix.Scale(.95,4)@Matrix.Translation(-Vector((0,0,0)))@mw.to_3x3().to_4x4()
            if o is not ferns[0]: o.hide_render=True
            else: H.append(o)
    H.append(cyl("pot",(2.15,1.05,.23),.19,.46,cream,32,.24,bevel=.02))
    # ---------- HALL: sprung floor, blue mats, wall bars, high windows, low foam block
    wood2=planks("g_floor",lib,"brown_planks_09",.25,(1.25,1.05,.78)); gwall=plain("gwall",(.52,.50,.44),.9,bump=.003,bscale=40); dado=plain("dado",(.09,.17,.24),.8)
    mats=[plain(f"mat{i}",c,.55,bump=.004,bscale=160) for i,c in enumerate([(.018,.085,.23),(.022,.105,.28)])]; glow=plain("winglow",(.8,.85,.9),1.,emit=(1.,.82,.58),es=2.6)
    G.append(box("gfloor",(GX,-1,-.08),(18,22,.10),wood2))
    for i,y in enumerate(np.arange(-8.4,3.7,1.2)): G.append(box("mat",(GX,y,.0),(2.6,1.185,.06),mats[i%2],.018))
    G.append(box("gback",(GX,5.6,3.),(18,.2,6.2),gwall)); G.append(box("gdado",(GX,5.47,.8),(18,.08,1.6),dado))
    for s in(-1,1): G.append(box("gside",(GX+s*6.6,-2,3.),(.2,18,6.2),gwall)); G.append(box("gsd",(GX+s*6.47,-2,.8),(.06,18,1.6),dado))
    for x in np.arange(-4.6,4.7,2.3):
        G.append(box("gwin",(GX+x,5.46,4.0),(1.5,.04,1.5),glow))
        for d in(-.25,.25): G.append(box("gbar",(GX+x+d,5.42,4.0),(.045,.04,1.55),frame))
        G.append(box("gbar2",(GX+x,5.42,4.0),(1.56,.04,.045),frame))
    for x0 in(-3.9,-2.7,2.7,3.9):
        for d in(-.48,.48): G.append(box("wbp",(GX+x0+d,5.32,1.35),(.07,.10,2.7),dark,.012))
        for z in np.arange(.25,2.7,.17): o=cyl("wbr",(GX+x0,5.30,z),.017,.96,wood2,10); o.rotation_euler=(0,math.pi/2,0); G.append(o)
    G.append(box("foam",(GX,-7.6,.17),(1.7,.42,.34),plain("foam",(.55,.09,.04),.6,bump=.003),.07))
    G.append(light("gkey",'AREA',(GX-4.5,-3.5,4.2),(1.,.80,.55),420,2.2,(GX,-1,.4)))
    G.append(light("gfill",'AREA',(GX+4.5,-4,2.6),(.66,.80,1.),170,3.,(GX,-1,.6)))
    G.append(light("grim",'AREA',(GX+1.5,4.2,3.6),(1.,.70,.42),330,1.6,(GX,-1,.5)))
    # ---------- MANY: a dark floor under 123 sofas
    M.append(box("cfloor",(CX,10,-.08),(140,140,.10),plain("cf",(.018,.022,.028),.55,bump=.01,bscale=3)))
    M.append(light("csun",'SUN',(CX,0,20),(.55,.68,1.),1.3,to=(CX+6,8,0)))
    return S
def show(S,which):
    for k,l in S.items():
        for o in l: o.hide_render=(k!=which)
