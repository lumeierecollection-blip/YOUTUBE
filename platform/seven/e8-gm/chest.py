"""The same person, lower down: airway, lungs, diaphragm, ribs and heart from BodyParts3D (CC BY 4.0, DBCLS),
and a schematic phrenic-nerve course from the brainstem to the diaphragm."""
import numpy as np
from mathutils import Vector
import world as W

CEN, ANC, BOUNDS = {}, {}, {}

def organ(name, D, key, mat):
    v = D[key + "_v"].astype("f8"); c = (v.min(0) + v.max(0)) / 2
    o = W.mesh(name, v - c, D[key + "_f"], W.MAT[mat]); o.location = Vector(c); CEN[name] = Vector(c); BOUNDS[name] = (v.min(0), v.max(0))

def tissue(name, colr, rough, tint, hot=(1.0, .42, .08), glass=0.0, rim=.6, body=.03):
    g = W.N(name); nz = g.n("TexNoise", Vector=g.pos(), Scale=.9, Detail=6).outputs[0]
    b = g.n("BsdfPrincipled", Base_Color=g.mix(g.rng(nz, .3, .75), colr, tuple(q * .6 for q in colr)), Roughness=rough, Coat_Weight=.3, Subsurface_Weight=.2, Subsurface_Scale=.3,
            Normal=g.n("Bump", Strength=.3, Distance=.1, Height=nz), Emission_Color=hot, Emission_Strength=g.math("MULTIPLY", g.val("hot"), .45))
    g.done(W.xray(g, b, g.val("glass", glass), tint=tint, rim=rim, body=body))

def chest(D):
    tissue("lung", (.72, .36, .36), .42, (1.0, .66, .68), hot=(.35, .65, 1.0))
    tissue("diaphragm", (.58, .10, .08), .38, (1.0, .5, .35))
    tissue("rib", (.82, .76, .62), .55, (.75, .9, 1.0), glass=.82, rim=.5, body=.012)
    tissue("airway", (.86, .70, .55), .4, (.55, 1.0, .95))
    tissue("heart", (.45, .07, .07), .35, (1.0, .45, .45), glass=.45)
    organ("c_lungR", D, "lung_r", "lung"); organ("c_lungL", D, "lung_l", "lung"); organ("c_dia", D, "diaphragm", "diaphragm")
    organ("c_ribs", D, "ribs", "rib"); organ("c_airway", D, "airway", "airway"); organ("c_heart", D, "heart", "heart")
    dia, air = CEN["c_dia"], CEN["c_airway"]; top = BOUNDS["c_dia"][1][2]
    lo, hi = BOUNDS["c_lungR"][0], BOUNDS["c_lungR"][1]
    ANC.update(airway=Vector((air.x, air.y, BOUNDS["c_airway"][1][2] - 2.0)), stem=Vector((.4, 6.6, -1.5)), dia=Vector((dia.x - 6.0, BOUNDS["c_dia"][0][1] + 3.0, dia.z + .5)),
               lung=Vector(((lo[0] + hi[0]) / 2, lo[1] + 2.0, (lo[2] + hi[2]) / 2)), chest=Vector((0, dia.y, (CEN["c_lungR"].z + dia.z) / 2)))
    for s, side in ((-1, "R"), (1, "L")):     # medulla, down the neck, past the lung root, onto the diaphragm
        W.tube("c_phr" + side, [(s * .5, 6.6, -2.0), (s * 1.6, 5.6, -7.0), (s * 3.2, 4.2, -13.0), (s * 3.4, dia.y - 3.0, -22.0), (s * 4.6, dia.y - 2.0, (top - 22.0) / 2), (s * 6.5, dia.y - 1.0, top - .5)],
               lambda q: .17, W.signal_mat("phr" + side, (1.0, .55, .06), w=.14, strength=4.5), ns=10)
    for n, o in W.OBJ.items():
        if n.startswith("c_"): o.cycles.use_motion_blur = False
    # the brainstem can glow on the breathing beat
    t = W.MAT["stem"].node_tree; out = next(n for n in t.nodes if n.bl_idname == "ShaderNodeOutputMaterial"); src = out.inputs[0].links[0].from_socket
    val = t.nodes.new("ShaderNodeValue"); val.name = "beat"; val.outputs[0].default_value = 0.0
    em = t.nodes.new("ShaderNodeEmission"); em.inputs[0].default_value = (1.0, .5, .08, 1); t.links.new(val.outputs[0], em.inputs[1])
    add = t.nodes.new("ShaderNodeAddShader"); t.links.new(src, add.inputs[0]); t.links.new(em.outputs[0], add.inputs[1]); t.links.new(add.outputs[0], out.inputs[0])
