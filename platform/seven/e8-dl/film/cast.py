"""Build the cast (MakeHuman/MPFB2, CC0 assets) and save cast.blend. usage: cast.py OUT.blend"""
import bpy,addon_utils,sys,math
bpy.ops.wm.read_factory_settings(use_empty=True); addon_utils.enable("bl_ext.user_default.mpfb",default_set=True)
from bl_ext.user_default.mpfb.services import HumanService,TargetService
UNITS=["eye-left-opened-up","eye-right-opened-up","eyebrows-left-inner-up","eyebrows-right-inner-up","eyebrows-left-up","eyebrows-right-up","mouth-corner-puller","mouth-part-later","mouth-open","mouth-elevation","nose-left-dilatation","nose-right-dilatation"]
from bl_ext.user_default.mpfb.services import LocationService
import os
def human(name,ph,skin,hair,clothes,brow="eyebrow001"):
    m=TargetService.get_default_macro_info_dict(); m.update(ph); info=HumanService._create_default_human_info_dict()
    info.update(name=name,phenotype=m,rig="default",eyes="high-poly/high-poly.mhclo",eyebrows=f"{brow}/{brow}.mhclo",eyelashes="eyelashes02/eyelashes02.mhclo",
      teeth="teeth_base/teeth_base.mhclo",tongue="tongue01/tongue01.mhclo",hair=f"{hair}/{hair}.mhclo",clothes=[f"{c}/{c}.mhclo" for c in clothes],
      skin_mhmat=f"{skin}/{skin}.mhmat",skin_material_type="ENHANCED_SSS")
    b=HumanService.deserialize_from_dict(info,HumanService.get_default_deserialization_settings())
    d=os.path.join(LocationService.get_mpfb_data("targets"),"expression","units","caucasian")
    if name in("man","woman"):
        for u in UNITS:
            f=os.path.join(d,u+".target.gz"); TargetService.load_target(b,f,weight=0.0,name="x-"+u)
    return b
def tint(o,rgb,sat=0.,mul=1.,contrast=1.):
    """Recolour a garment: texture luminance x colour."""
    for s in o.material_slots:
        s.material=s.material.copy(); nt=s.material.node_tree
        for im in [n for n in nt.nodes if n.type=='TEX_IMAGE' and n.outputs[0].links and any(l.to_socket.name in('Base Color','Color','Color1','A','diffuseIntensity','Color2','B') for l in n.outputs[0].links)][:1]:
            hs=nt.nodes.new("ShaderNodeHueSaturation"); hs.inputs['Saturation'].default_value=sat; hs.inputs['Value'].default_value=mul
            mx=nt.nodes.new("ShaderNodeMix"); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; mx.inputs[7].default_value=(*rgb,1)
            bc=nt.nodes.new("ShaderNodeBrightContrast"); bc.inputs['Contrast'].default_value=contrast-1
            links=[l.to_socket for l in im.outputs[0].links]
            for t in links: nt.links.new(mx.outputs[2],t)
            nt.links.new(im.outputs[0],hs.inputs['Color']); nt.links.new(hs.outputs[0],bc.inputs[0]); nt.links.new(bc.outputs[0],mx.inputs[6])
W=dict(gender=0.0,age=0.5,muscle=.45,weight=.42,height=.62,proportions=.85,cupsize=.4,firmness=.6,race=dict(asian=.12,caucasian=.8,african=.08))
M=lambda **k: dict(dict(gender=1.0,age=0.5,muscle=.58,weight=.45,height=.55,proportions=.8,race=dict(asian=.05,caucasian=.85,african=.1)),**k)
P={}
P["woman"]=human("woman",W,"young_caucasian_female","long01",["female_elegantsuit01","shoes02"])
P["man"]=human("man",M(),"young_caucasian_male2","short02",["male_casualsuit01","shoes01"],"eyebrow006")
P["x1"]=human("x1",M(height=.45),"young_caucasian_male","short04",["male_casualsuit05","shoes06"])
P["x2"]=human("x2",M(height=.5,race=dict(asian=.8,caucasian=.15,african=.05)),"young_asian_male","short01",["male_casualsuit03","shoes03"])
P["x3"]=human("x3",M(height=.62,race=dict(asian=.05,caucasian=.1,african=.85)),"young_african_male","short03",["male_casualsuit01","shoes05"])
O=bpy.data.objects
tint(O["woman.female_elegantsuit01"],(.80,.36,.15),0,2.6,.42)
tint(O["x3.male_casualsuit01"],(.62,.58,.5),0,1.6)
tint(O["x2.male_casualsuit03"],(.55,.62,.6),0,1.2,.7)
for o in O:
    print(o.name,o.type,[m.name for m in o.data.materials] if o.type=='MESH' else '',[k.name for k in o.data.shape_keys.key_blocks][-14:] if o.type=='MESH' and o.data.shape_keys else '')
bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath=sys.argv[1],compress=True)
