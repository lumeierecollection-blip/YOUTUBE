"""The one connected world of the Short: a bathroom, a mirror, a person, and the brain inside the head. Units: cm, origin midway
between the eyeball centres, person faces -y. Anatomy meshes: BodyParts3D (CC BY 4.0, DBCLS). Eyes, eye muscles, lashes, signal
paths, room and clock are own geometry. Rendered with Blender (bpy) Cycles."""
import bpy, math, numpy as np
from mathutils import Vector, Matrix

EYE = {"L": Vector((2.795, 0.0, 0.0)), "R": Vector((-2.795, 0.0, 0.0))}
ER = 1.556
MIRROR_Y = -46.0
CLOCK = Vector((58.0, MIRROR_Y - .2, 13.0))
OBJ, MAT = {}, {}

def smooth(a, b, x): t = min(1, max(0, (x - a) / (b - a))) if a != b else float(x >= a); return t * t * (3 - 2 * t)
def lerp(a, b, t): return a + (b - a) * t

# ------------------------------------------------------------------ helpers
def mesh(name, v, f, mat=None, smooth_=True, attrs=None):
    m = bpy.data.meshes.new(name); m.vertices.add(len(v)); m.vertices.foreach_set("co", np.asarray(v, "f4").ravel())
    f = np.asarray(f, "i4"); k = f.shape[1]; m.loops.add(f.size); m.loops.foreach_set("vertex_index", f.ravel())
    m.polygons.add(len(f)); m.polygons.foreach_set("loop_start", np.arange(0, f.size, k, dtype="i4"))
    m.update(calc_edges=True); m.validate()
    m.polygons.foreach_set("use_smooth", np.full(len(m.polygons), bool(smooth_)))
    for n, a in (attrs or {}).items():
        a = np.asarray(a, "f4")
        if a.ndim == 1: at = m.attributes.new(n, "FLOAT", "POINT"); at.data.foreach_set("value", a)
        else: at = m.attributes.new(n, "FLOAT_COLOR", "POINT"); at.data.foreach_set("color", np.c_[a, np.ones(len(a))].astype("f4").ravel())
    o = bpy.data.objects.new(name, m); bpy.context.scene.collection.objects.link(o); OBJ[name] = o
    if mat: m.materials.append(mat)
    return o

class N:
    """tiny node-graph helper"""
    def __init__(s, name):
        s.m = bpy.data.materials.new(name); s.m.use_nodes = True; s.t = s.m.node_tree; s.t.nodes.clear(); MAT[name] = s.m
        s.out = s.t.nodes.new("ShaderNodeOutputMaterial")
    def n(s, ty, props=None, **inp):
        x = s.t.nodes.new("ShaderNode" + ty)
        for k, v in (props or {}).items(): setattr(x, k, v)
        for k, v in inp.items():
            k = k.replace("_", " ") if k.replace("_", " ") in x.inputs else k
            s.set(x.inputs[int(k[1:])] if k[0] == "i" and k[1:].isdigit() else x.inputs[k], v)
        return x
    def set(s, sock, v):
        if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, sock)
        elif isinstance(v, bpy.types.Node): s.t.links.new(v.outputs[0], sock)
        elif isinstance(v, (tuple, list)) and len(v) == 3 and sock.type == "RGBA": sock.default_value = (*v, 1)
        else: sock.default_value = v
    def val(s, name, v=0.0): x = s.t.nodes.new("ShaderNodeValue"); x.name = name; x.outputs[0].default_value = v; return x.outputs[0]
    def math(s, op, a, b=0.0, c=0.0, clamp=False): x = s.n("Math", {"operation": op, "use_clamp": clamp}, i0=a, i1=b, i2=c); return x.outputs[0]
    def rng(s, x, a, b, c=0.0, d=1.0, ty="SMOOTHSTEP"): return s.n("MapRange", {"interpolation_type": ty}, Value=x, From_Min=a, From_Max=b, To_Min=c, To_Max=d).outputs[0]
    def mix(s, f, a, b, mode="MIX"):
        x = s.t.nodes.new("ShaderNodeMix"); x.data_type = "RGBA"; x.blend_type = mode
        s.set(x.inputs[0], f); s.set(x.inputs[6], a); s.set(x.inputs[7], b); return x.outputs[2]
    def mixs(s, f, a, b): x = s.t.nodes.new("ShaderNodeMixShader"); s.set(x.inputs[0], f); s.set(x.inputs[1], a); s.set(x.inputs[2], b); return x.outputs[0]
    def done(s, sh): s.set(s.out.inputs[0], sh); return s.m
    def attr(s, name): return s.n("Attribute", {"attribute_name": name})
    def pos(s): return s.n("NewGeometry").outputs["Position"]

# wanted values are collected and only real changes reach Blender, so unchanged geometry and shaders are not rebuilt between frames
PV, PS, DONE = {}, {}, {}
def setv(mat, node, v): PV[(mat, node)] = round(float(v), 5)
def flush():
    for (m, n), v in PV.items():
        if DONE.get((m, n)) != v: MAT[m].node_tree.nodes[n].outputs[0].default_value = v; DONE[(m, n)] = v
    for (n, k), v in PS.items():
        if DONE.get((n, k, "o")) != v: setattr(OBJ[n], k, v); DONE[(n, k, "o")] = v

def simple(name, col, rough=.5, metal=0, coat=0, emit=0, sss=0):
    g = N(name); b = g.n("BsdfPrincipled", Base_Color=col, Roughness=rough, Metallic=metal, Coat_Weight=coat, Emission_Color=col, Emission_Strength=emit, Subsurface_Weight=sss)
    return g.done(b)

def xray(g, solid, amount, tint=(.35, .95, .9), rim=1.0, body=.035):
    """solid -> glass: facing-angle rim light plus a faint body, so inner anatomy stays readable"""
    lw = g.n("LayerWeight", Blend=.35).outputs["Facing"]
    r = g.math("POWER", lw, 2.6)
    a = g.math("ADD", g.math("MULTIPLY", r, g.math("MULTIPLY", .55, rim)), body)
    glass = g.mixs(a, g.n("BsdfTransparent", Color=(1, 1, 1)), g.n("Emission", Color=tint, Strength=.62))
    return g.mixs(amount, solid, glass)

# ------------------------------------------------------------------ person
def person(D):
    v, f = D["skin_v"].astype("f8"), D["skin_f"]
    # paint: lips, nose/cheek/ear warmth, darker lids
    base = np.array([.60, .335, .235]); c = np.tile(base, (len(v), 1))
    x, y, z = v.T
    front = y < 0
    def blob(cx, cz, rx, rz, p=2): return np.exp(-(np.abs((x - cx) / rx) ** p + np.abs((z - cz) / rz) ** p)) * front
    def tint(w, col, k): c[:] = c + (np.array(col) - c) * (w * k)[:, None]
    for s in (-1, 1): tint(blob(4.1 * s, -3.6, 1.9, 1.5), (.66, .25, .18), .45); tint(blob(2.8 * s, 0, 1.9, .9), (.45, .22, .17), .4)
    tint(blob(0, -3.2, 1.1, 1.0), (.66, .25, .18), .5)
    halfw = 2.45; arch = np.clip(1 - (x / halfw) ** 2, 0, 1)
    up = -5.42 - .55 * (np.abs(x) / halfw) ** 1.5 + .06 * np.cos(np.clip(np.abs(x) / .55, 0, 1) * math.pi); lo = -6.2 - 1.12 * np.sqrt(arch)
    lip = (np.abs(x) < halfw) & front & (z < up) & (z > lo) & (y < -.5)
    soft = np.clip(np.minimum(up - z, z - lo) / .14, 0, 1) * lip * np.clip(arch * 6, 0, 1); tint(soft, (.52, .16, .14), .75)
    tint(np.clip((np.abs(x) - 6.6) / 1.0, 0, 1) * (np.abs(z + 1) < 5), (.68, .26, .2), .35)     # ears
    stub = np.exp(-((z + 8.5) / 3.2) ** 2) * front * (z < -5) * (np.abs(x) < 7); tint(stub * (1 - soft), (.42, .27, .22), .22)
    nl = -15.6 + .024 * x ** 2 - .16 * np.clip(-y, -5, 6)   # crew neckline; the shirt lies over the skin, so its edge is clean
    vs = v.copy(); sd = z - nl; near = np.abs(sd) < .34; vs[near, 2] -= sd[near]; shirt = (vs[:, 2] - nl) < 1e-4; low = z < nl - 2.5
    g = N("skin"); col = g.attr("col").outputs["Color"]; P = g.n("NewGeometry").outputs["Position"]
    n1 = g.n("TexNoise", Vector=P, Scale=1.6, Detail=5).outputs[0]; pore = g.n("TexVoronoi", Vector=P, Scale=26.0).outputs[0]; fine = g.n("TexNoise", Vector=P, Scale=14, Detail=3).outputs[0]
    col = g.mix(g.rng(n1, .35, .7, 0, .35), col, (.55, .25, .18))
    h = g.math("ADD", g.math("MULTIPLY", pore, .5), g.math("MULTIPLY", fine, .8))
    bump = g.n("Bump", Strength=.16, Distance=.035, Height=h)
    pr = g.n("BsdfPrincipled", {"subsurface_method": "RANDOM_WALK_SKIN"}, Base_Color=col, Roughness=g.rng(fine, .3, .7, .38, .55), Subsurface_Weight=.55, Subsurface_Radius=(1.0, .32, .18), Subsurface_Scale=.32, Normal=bump, Specular_IOR_Level=.45)
    edge = g.val("edge", 40.0); yy = g.n("SeparateXYZ", Vector=g.pos()).outputs[1]
    d = g.math("SUBTRACT", yy, edge); fac = g.rng(d, -.6, .6)
    band = g.math("MULTIPLY", g.math("MULTIPLY", g.rng(d, -1.6, -.1), g.rng(d, .1, 1.2, 1, 0)), g.rng(g.val("scan", 0.0), 0, 1))
    solid = g.n("AddShader", i0=pr, i1=g.n("Emission", Color=(.2, .95, .85), Strength=g.math("MULTIPLY", band, 2.2)))
    g.done(xray(g, solid, fac, rim=g.val("rim", .9), body=.008))
    fs = shirt[f].all(1)
    def sub(name, ff, mat, vv):
        used, inv = np.unique(ff, return_inverse=True); return mesh(name, vv[used], inv.reshape(-1, 3), mat, attrs={"col": c[used]})
    sub("skin", f[~low[f].all(1)], MAT["skin"], v)
    nrm = np.zeros_like(v); t = v[f]; fn = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0])
    for i in range(3): np.add.at(nrm, f[:, i], fn)
    nrm /= np.linalg.norm(nrm, axis=1, keepdims=True) + 1e-9
    g = N("shirt"); w = g.n("TexNoise", Vector=g.pos(), Scale=.35, Detail=4).outputs[0]
    b = g.n("BsdfPrincipled", Base_Color=(.70, .68, .62), Roughness=.9, Sheen_Weight=.3, Normal=g.n("Bump", Strength=.6, Distance=.8, Height=w))
    e2 = g.val("fade", 0.0); g.done(xray(g, b, e2, rim=.5, body=.0))
    o = sub("shirt", f[fs], MAT["shirt"], vs + nrm * .42); mo = o.modifiers.new("s", "SMOOTH"); mo.iterations = 25; mo.factor = .5
    so = o.modifiers.new("t", "SOLIDIFY"); so.thickness = .28; so.offset = 1
    # hair and brows (sculpted), strand bump
    for nm, colr in (("hair", (.045, .022, .013)),):
        g = N(nm); P = g.pos(); wv = g.n("TexNoise", Vector=g.n("Mapping", Vector=P, Scale=(9, 1.2, 2.2)), Scale=1.2, Detail=6).outputs[0]
        b = g.n("BsdfPrincipled", Base_Color=g.mix(g.rng(wv, .35, .7), colr, tuple(3.2 * q for q in colr)), Roughness=.42, Coat_Weight=.15, Normal=g.n("Bump", Strength=.45, Distance=.05, Height=wv))
        edge = g.val("edge", 40.0); yy = g.n("SeparateXYZ", Vector=P).outputs[1]
        g.done(xray(g, b, g.rng(g.math("SUBTRACT", yy, edge), -.6, .6), rim=.35, body=.0)); mesh(nm, D[nm + "_v"], D[nm + "_f"], MAT[nm])
    eyes(); lashes(v); eyebrows(D["brows_v"].astype("f8"), v); patches()

def eyes():
    # eyeball: UV sphere with a corneal cap; colour from the angle to the visual axis (-y in object space)
    nt, npn = 96, 128; th = np.linspace(0, math.pi, nt); ph = np.linspace(0, 2 * math.pi, npn, endpoint=False)
    T, P = np.meshgrid(th, ph, indexing="ij")
    def sph(r): return np.stack([r * np.sin(T) * np.cos(P), -r * np.cos(T), r * np.sin(T) * np.sin(P)], -1).reshape(-1, 3)
    idx = np.arange(nt * npn).reshape(nt, npn); a = idx[:-1]; b = np.roll(a, -1, 1); c = idx[1:]; d = np.roll(c, -1, 1)
    F = np.stack([a, c, d, b], -1).reshape(-1, 4)
    ir = math.radians(26.5)
    dep = np.where(T < ir, -.10 * (1 - (T / ir) ** 2) ** .5, 0)             # concave iris
    ball = sph(ER * (1 + dep / ER)); cap = np.where(T < ir * 1.12, .165 * (1 - (T / (ir * 1.12)) ** 2), 0) + .012; cor = sph(ER + cap)
    g = N("eye"); O = g.n("TexCoord").outputs["Object"]; s = g.n("SeparateXYZ", Vector=O)
    r2 = g.n("VectorMath", {"operation": "LENGTH"}, i0=g.n("CombineXYZ", X=s.outputs[0], Z=s.outputs[2])).outputs["Value"]
    ang = g.math("ARCTAN2", s.outputs[2], s.outputs[0]); q = g.math("DIVIDE", r2, ER * math.sin(ir)); fr = g.math("LESS_THAN", s.outputs[1], 0.0)
    fib = g.n("TexNoise", Vector=g.n("CombineXYZ", X=g.math("MULTIPLY", g.math("SINE", ang), 7.0), Y=g.math("MULTIPLY", g.math("COSINE", ang), 7.0), Z=g.math("MULTIPLY", q, .9)), Scale=2.6, Detail=5).outputs[0]
    iris = g.mix(g.rng(fib, .38, .66), (.07, .19, .15), (.52, .68, .42)); iris = g.mix(g.rng(q, .62, .42), iris, (.52, .30, .09))
    iris = g.mix(g.rng(q, .80, .98), iris, (.008, .014, .014))
    pupil = g.val("pupil", .36); iris = g.mix(g.math("LESS_THAN", q, pupil), iris, (.001, .001, .001))
    vein = g.n("TexNoise", Vector=O, Scale=3.2, Detail=8, Distortion=1.8).outputs[0]; vw = g.math("MULTIPLY", g.rng(g.math("ABSOLUTE", g.math("SUBTRACT", vein, .5)), .0, .022, 1, 0), g.rng(q, 1.25, 2.2, 0, .5))
    scl = g.mix(vw, g.mix(g.rng(q, 1.3, 2.4), (.93, .90, .87), (.86, .70, .64)), (.60, .10, .08))
    col = g.mix(g.math("MULTIPLY", g.rng(q, 1.03, .96), fr), scl, iris)
    g.done(g.n("BsdfPrincipled", Base_Color=col, Roughness=.35, Subsurface_Weight=.12, Subsurface_Radius=(.6, .3, .2), Subsurface_Scale=.1, Specular_IOR_Level=.3, Emission_Color=col, Emission_Strength=g.val("lift", 0.0)))
    g = N("cornea"); fres = g.n("Fresnel", IOR=1.376).outputs[0]
    g.done(g.mixs(g.math("ADD", g.math("MULTIPLY", fres, 1.0), .012), g.n("BsdfTransparent", Color=(1, 1, 1)), g.n("BsdfGlossy", Color=(1, 1, 1), Roughness=.02)))
    for k in "LR":
        e = mesh("eye" + k, ball, F, MAT["eye"]); e.location = EYE[k]; co = mesh("cornea" + k, cor, F, MAT["cornea"]); co.parent = e
        e.rotation_mode = "XYZ"

def gaze(yaw, pitch=0.0, verge=0.0):
    """degrees; + yaw = towards the person's left (+x)"""
    for k, s in (("L", -1), ("R", 1)): OBJ["eye" + k].rotation_euler = (math.radians(-pitch), 0, math.radians(yaw + s * verge))

def lashes(v):
    rng = np.random.default_rng(4); cu = bpy.data.curves.new("lashes", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = .0135; cu.bevel_resolution = 1; cu.resolution_u = 4
    for k in "LR":
        c = np.array(EYE[k]); p = v - c; r = np.linalg.norm(p, axis=1); m = (r > 1.50) & (r < 1.70) & (p[:, 1] < -.55); q = p[m]
        xs = np.linspace(-1.12, 1.18, 34); U = []; L = []
        for x in xs:
            b = np.sort(q[np.abs(q[:, 0] - x) < .06][:, 2])
            if len(b) < 4: U.append(np.nan); L.append(np.nan); continue
            i = np.argmax(np.diff(b)); L.append(b[i]); U.append(b[i + 1])
        U, L = np.array(U), np.array(L); ok = ~np.isnan(U) & (U - L > .30); xs, U, L = xs[ok], U[ok], L[ok]
        U = np.convolve(np.pad(U, 2, "edge"), np.ones(5) / 5, "valid"); L = np.convolve(np.pad(L, 2, "edge"), np.ones(5) / 5, "valid")
        for up, E, n in ((1, U, 90), (0, L, 26)):
            for i in range(n):
                x = rng.uniform(xs[0], xs[-1]); z = np.interp(x, xs, E); y = -math.sqrt(max(0, 1.60 ** 2 - x * x - z * z)) - .02
                fx = (x - 0) / 1.3; ln = (.60 if up else .20) * rng.uniform(.7, 1.05) * (1 - .25 * abs(fx) ** 3)
                sp = cu.splines.new("BEZIER"); sp.bezier_points.add(2)
                dirx = fx * .55 + rng.normal(0, .07); s = 1 if up else -1
                pts = [(x, y, z), (x + dirx * ln * .45, y - ln * .62, z + s * ln * (.10 if up else .32)), (x + dirx * ln * .9, y - ln * .95, z + s * ln * (.55 if up else .62))]
                for bp, pt, rad in zip(sp.bezier_points, pts, (1, .7, .12)): bp.co = tuple(c + np.array(pt)); bp.handle_left_type = bp.handle_right_type = "AUTO"; bp.radius = rad
    cu.materials.append(simple("lash", (.012, .008, .006), .5)); o = bpy.data.objects.new("lashes", cu); bpy.context.scene.collection.objects.link(o); OBJ["lashes"] = o

def eyebrows(bv, sv):
    """fine hairs rooted on the skin inside the brow outline of the model"""
    from mathutils.kdtree import KDTree
    rng = np.random.default_rng(9); m = (sv[:, 1] < 1.5) & (np.abs(sv[:, 2] - 2.2) < 2.2) & (np.abs(sv[:, 0]) < 6.5); F = sv[m]; kd = KDTree(len(F))
    for i, p in enumerate(F): kd.insert((p[0], 0, p[2]), i)
    kd.balance(); cu = bpy.data.curves.new("brows", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = .017; cu.bevel_resolution = 1; cu.resolution_u = 3
    def surf(x, z): return min(F[i][1] for (_, i, _) in kd.find_n((x, 0, z), 6))
    for s in (-1, 1):
        q = bv[bv[:, 0] * s > .3]; xs = np.abs(q[:, 0]); lo, hi = np.percentile(xs, 3), np.percentile(xs, 97)
        for i in range(330):
            u = rng.uniform(0, 1) ** .9; x = lo + (hi - lo) * u; b = q[np.abs(xs - x) < .22]
            if len(b) < 3: continue
            mid = np.median(b[:, 2]); hw = .27 * (1 - .75 * u ** 2.2) * min(1, .55 + u * 3); z = mid + rng.uniform(-hw, hw); L = rng.uniform(.42, .62) * (1 - .35 * u)
            an = np.interp(u, [0, .25, .7, 1], [1.25, .55, .12, -.45]) - .5 * (z - mid) / .27 * (.3 + .4 * u) + rng.normal(0, .10); sp = cu.splines.new("BEZIER"); sp.bezier_points.add(2)
            for bp, t, rad, lift in zip(sp.bezier_points, (0, .5, 1), (1, .8, .15), (-.01, .055, .05)):
                xx, zz = x + math.cos(an) * L * t, z + math.sin(an) * L * t - .10 * t * t * L; bp.co = (s * xx, surf(s * xx, zz) - lift, zz); bp.handle_left_type = bp.handle_right_type = "AUTO"; bp.radius = rad
    cu.materials.append(simple("browhair", (.035, .018, .011), .5)); o = bpy.data.objects.new("brows", cu); bpy.context.scene.collection.objects.link(o); OBJ["brows"] = o

# ------------------------------------------------------------------ brain
FEF = {"L": Vector((3.5, 5.9, 8.3)), "R": Vector((-3.6, 5.9, 8.3))}
V1 = Vector((0, 15.2, 2.0))
CORT = ["sfg", "mfg", "pre", "post", "smg", "ang", "mtg", "itg", "fus", "asg", "phg", "cing", "stga", "stgp", "occ", "ins", "spl"]
def brain(D):
    def tissue(name, colr, dark, glass0=0.0, hot=False):
        g = N(name); P = g.pos(); pt = g.n("NewGeometry").outputs["Pointiness"]; nz = g.n("TexNoise", Vector=P, Scale=1.1, Detail=6).outputs[0]
        ves = g.n("TexNoise", Vector=P, Scale=.55, Detail=7, Distortion=1.1).outputs[0]; vw = g.rng(g.math("ABSOLUTE", g.math("SUBTRACT", ves, .5)), 0, .012, .55, 0)
        c = g.mix(g.rng(pt, .44, .53), dark, colr); c = g.mix(g.rng(nz, .3, .75, 0, .35), c, tuple(q * .8 for q in colr)); c = g.mix(vw, c, (.42, .06, .06))
        b = g.n("BsdfPrincipled", Base_Color=c, Roughness=.34, Coat_Weight=.45, Coat_Roughness=.12, Subsurface_Weight=.25, Subsurface_Radius=(1, .4, .3), Subsurface_Scale=.25, Normal=g.n("Bump", Strength=.12, Distance=.05, Height=nz))
        sh = xray(g, b, g.val("glass", glass0), tint=(.95, .62, .58), rim=.55, body=.03)
        if hot:
            def near(pnt, rad): return g.rng(g.n("VectorMath", {"operation": "DISTANCE"}, i0=P, i1=tuple(pnt)).outputs["Value"], rad, rad * .25)
            fe = g.math("MULTIPLY", g.math("MAXIMUM", near(FEF["L"], 1.75), near(FEF["R"], 1.75)), g.val("fef"))
            sx = g.n("SeparateXYZ", Vector=P); v1 = g.math("MULTIPLY", g.rng(sx.outputs[1], 11.2, 15.0), g.rng(sx.outputs[2], 6.4, 3.6)); v1 = g.math("MULTIPLY", v1, g.rng(g.math("ABSOLUTE", sx.outputs[0]), 4.2, 1.8))
            fl = g.n("TexNoise", {"noise_dimensions": "4D"}, Vector=P, W=g.val("w"), Scale=1.5, Detail=3).outputs[0]
            v1 = g.math("MULTIPLY", g.math("MULTIPLY", v1, g.rng(fl, .35, .65, .25, 1.0)), g.val("v1"))
            sh = g.n("AddShader", i0=sh, i1=g.n("Emission", Color=(1.0, .42, .06), Strength=g.math("MULTIPLY", fe, 2.6)))
            sh = g.n("AddShader", i0=sh, i1=g.n("Emission", Color=(.015, .50, .62), Strength=g.math("MULTIPLY", v1, 2.1)))
        g.done(sh)
    tissue("cortexL", (.70, .43, .37), (.30, .11, .10), hot=True); tissue("cortexR", (.70, .43, .37), (.30, .11, .10), hot=True)
    tissue("cereb", (.62, .36, .30), (.26, .10, .09)); tissue("stem", (.78, .60, .47), (.42, .24, .17)); tissue("nerve", (.85, .74, .52), (.55, .40, .24)); tissue("coll", (.90, .52, .16), (.5, .2, .05))
    for n in CORT:
        for s in "LR": mesh("b_" + n + s, D[n + s + "_v"], D[n + s + "_f"], MAT["cortex" + s])
    v, f = D["orbital_v"], D["orbital_f"]; side = v[f].mean(1)[:, 0] > 0
    for s, m in (("L", side), ("R", ~side)):
        u, inv = np.unique(f[m], return_inverse=True); mesh("b_orb" + s, v[u], inv.reshape(-1, 3), MAT["cortex" + s])
    mesh("b_cereb", D["cerebellum_v"], D["cerebellum_f"], MAT["cereb"])
    for n in ("pons", "medulla", "midbrain", "thalL", "thalR"): mesh("b_" + n, D[n + "_v"], D[n + "_f"], MAT["stem"])
    for n in ("chiasm", "opticL", "opticR", "tractL", "tractR", "lgnL", "lgnR"): mesh("b_" + n, D[n + "_v"], D[n + "_f"], MAT["nerve"])
    for n in ("scL", "scR"): mesh("b_" + n, D[n + "_v"], D[n + "_f"], MAT["coll"])
    muscles(); paths()

def tube(name, pts, rad, mat, ns=18, res=60, flat=1.0, tie=(0, 0, 1)):
    P = catmull([np.array(p, float) for p in pts], res); n = len(P); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True)
    up = np.array(tie, float); u = np.linspace(0, 1, n); R = np.array([rad(q) for q in u]); V = []
    for i in range(n):
        a = np.cross(T[i], up); a /= np.linalg.norm(a) + 1e-9; b = np.cross(a, T[i])
        for j in range(ns): w = 2 * math.pi * j / ns; V.append(P[i] + R[i] * (math.cos(w) * a * flat + math.sin(w) * b))
    F = [[i * ns + j, i * ns + (j + 1) % ns, (i + 1) * ns + (j + 1) % ns, (i + 1) * ns + j] for i in range(n - 1) for j in range(ns)]
    return mesh(name, V, F, mat, attrs={"u": np.repeat(u, ns)})

def catmull(p, res):
    p = [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]; out = []
    for i in range(1, len(p) - 2):
        for t in np.linspace(0, 1, res, endpoint=False): out.append(.5 * ((2 * p[i]) + (-p[i - 1] + p[i + 1]) * t + (2 * p[i - 1] - 5 * p[i] + 4 * p[i + 1] - p[i + 2]) * t * t + (-p[i - 1] + 3 * p[i] - 3 * p[i + 1] + p[i + 2]) * t ** 3))
    out.append(p[-2]); return np.array(out)

MUS = {}
def muscles():
    """the four recti of each eye, schematic: origin at the orbital apex, insertion a third of the way round the globe"""
    for k in "LR":
        s = 1 if k == "L" else -1; c = np.array(EYE[k]); ap = np.array([s * 1.35, 4.55, .55])
        for m, d in (("lat", (s, 0)), ("med", (-s, 0)), ("sup", (0, 1)), ("inf", (0, -1))):
            nm = f"mus_{m}{k}"; g = N(nm); P = g.pos(); u = g.attr("u").outputs["Fac"]
            st = g.n("TexNoise", Vector=g.n("CombineXYZ", X=g.math("MULTIPLY", g.n("SeparateXYZ", Vector=P).outputs[2 if m in ("lat", "med") else 0], 9.0), Y=g.math("MULTIPLY", u, 1.2)), Scale=2.0, Detail=3).outputs[0]
            c0 = g.mix(g.rng(st, .3, .7), (.33, .035, .035), (.62, .13, .10)); c0 = g.mix(g.rng(u, .80, .93), c0, (.80, .68, .58)); hot = g.val("hot")
            b = g.n("BsdfPrincipled", Base_Color=c0, Roughness=.38, Coat_Weight=.3, Subsurface_Weight=.15, Subsurface_Scale=.1, Normal=g.n("Bump", Strength=.4, Distance=.05, Height=st), Emission_Color=(1, .28, .08), Emission_Strength=g.math("MULTIPLY", hot, .9))
            g.done(b); dv = np.array([d[0], 0, d[1]], float); w = ap + dv * .28
            pts = [w, w + (c + dv * 1.72 - w) * .55 + dv * .12, c + dv * 1.70 + np.array([0, .25, 0]), c + dv * 1.38 + np.array([0, -.86, 0])]
            o = tube(nm, pts, lambda q: .13 + .24 * math.sin(math.pi * min(1, q * 1.05)) ** .8 * (1 - .25 * q), MAT[nm], flat=.55 if m in ("sup", "inf") else .55, tie=(0, 0, 1) if m in ("lat", "med") else (1, 0, 0))
            MUS[nm] = o

def signal_mat(name, colr, w=.10, strength=6.0):
    g = N(name); u = g.attr("u").outputs["Fac"]; h = g.val("head", -1.0); on = g.val("on", 0.0); d = g.math("SUBTRACT", h, u)
    pulse = g.math("MULTIPLY", g.rng(d, -.012, .0), g.rng(d, w, 0.0)); trail = g.math("MULTIPLY", g.rng(d, 0, .01), .22)
    a = g.math("MULTIPLY", g.math("ADD", pulse, trail, clamp=True), on)
    return g.done(g.mixs(a, g.n("BsdfTransparent", Color=(1, 1, 1)), g.n("Emission", Color=colr, Strength=strength)))
def flow_mat(name, colr, n=16.0):
    """a stream of dots running along the tube; amount = brightness and density"""
    g = N(name); u = g.attr("u").outputs["Fac"]; ph = g.val("phase"); am = g.val("amount", 0.0)
    f = g.math("FRACT", g.math("SUBTRACT", g.math("MULTIPLY", u, n), ph)); dot = g.rng(g.math("ABSOLUTE", g.math("SUBTRACT", f, .5)), .28, .06)
    a = g.math("MULTIPLY", g.math("ADD", g.math("MULTIPLY", dot, .95), .10), am, clamp=True)
    return g.done(g.mixs(a, g.n("BsdfTransparent", Color=(1, 1, 1)), g.n("Emission", Color=colr, Strength=4.5)))

def paths():
    P = {"L": [FEF["L"] + Vector((.3, 0, .8)), (3.3, 6.3, 6.2), (2.3, 7.0, 4.0), (1.0, 7.6, 2.6), (.5, 7.65, 1.9), (.5, 7.3, .7), (.45, 6.9, -.5)]}
    tube("sigL", P["L"], lambda q: .13, signal_mat("sig", (1.0, .40, .05)), ns=10)
    # abducens (VI) course to the lateral rectus, schematic
    tube("sig6L", [(.45, 6.9, -.5), (.7, 5.2, -.7), (1.0, 4.4, .2), (1.75, 3.6, .55), (3.4, 2.6, .3), (4.35, 1.2, .1)], lambda q: .085, signal_mat("sig6", (1.0, .40, .05), w=.16), ns=10)
    tube("sig6R", [(-.45, 6.9, -.5), (-.5, 5.2, -.4), (-.8, 4.4, .3), (-1.2, 3.4, .5), (-1.15, 2.2, .3), (-1.05, 1.0, .1)], lambda q: .085, MAT["sig6"], ns=10)
    flow = flow_mat("flow", (.12, .85, .95))
    for k in "LR":
        s = 1 if k == "L" else -1
        tube("vis" + k, [(s * 2.8, 1.4, 0), (s * 2.0, 3.2, .9), (s * .7, 4.5, 2.05), (s * 1.1, 5.9, 2.0), (s * 1.95, 7.4, 2.05), (s * 3.4, 9.4, 2.6), (s * 2.9, 12.2, 2.6), (s * 1.0, 14.6, 2.0)], lambda q: .16, flow, ns=10)


# ------------------------------------------------------------------ b0101: blind-spot sets (own geometry)
def patches():
    """a cloth eye patch and strap over one eye, for the one-eye test"""
    cloth = simple("cloth", (.012, .016, .020), .62, 0, .15)
    for k, s in (("L", 1), ("R", -1)):
        c = np.array(EYE[k]) + np.array([s * .15, -2.35, .05]); nr, na = 12, 40; V = [c + (0, -.28, 0)]; F = []
        for i in range(1, nr + 1):
            q = i / nr
            for j in range(na):
                a = 2 * math.pi * j / na; V.append(c + np.array([2.15 * q * math.cos(a), -.28 * (1 - q * q) + .55 * q ** 4, 1.62 * q * math.sin(a)]))
        for j in range(na): F.append([0, 1 + (j + 1) % na, 1 + j])
        for i in range(nr - 1):
            for j in range(na): q0, q1, q2, q3 = 1 + i * na + j, 1 + i * na + (j + 1) % na, 1 + (i + 1) * na + (j + 1) % na, 1 + (i + 1) * na + j; F += [[q0, q1, q2], [q0, q2, q3]]
        mesh("patch" + k, V, F, cloth)
        tube("patch" + k + "s1", [(c[0] + s * 1.95, -1.85, .5), (s * 5.9, -.9, 1.3), (s * 7.4, 2.2, 2.0), (s * 7.6, 5.5, 2.2)], lambda q: .11, cloth, ns=8, res=20)
        tube("patch" + k + "s2", [(c[0] - s * 1.6, -2.1, 1.0), (s * .2, -2.75, 2.6), (-s * 2.8, -2.35, 4.3), (-s * 5.8, .2, 5.6)], lambda q: .11, cloth, ns=8, res=20)

DISC_ANG = math.radians(15)    # the optic disc lies about 15 degrees to the nose side of the back pole
def cut_eye():
    """the right eyeball cut horizontally (lower half), seen from above: lens, retina, optic disc, and the ray that lands on the disc"""
    E = np.array(EYE["R"]); nt, na = 40, 128
    def hemi(r):   # lower half of a sphere, open at the front (pupil)
        V = []
        for i in range(nt + 1):
            el = -math.pi / 2 * i / nt
            for j in range(na):
                a = 2 * math.pi * j / na; V.append(E + r * np.array([math.sin(a) * math.cos(el), math.cos(a) * math.cos(el), math.sin(el)]))
        return V
    front = lambda j: abs(((2 * math.pi * j / na) % (2 * math.pi)) - math.pi) < math.radians(24)
    def faces(off=0): return [[off + i * na + j, off + i * na + (j + 1) % na, off + (i + 1) * na + (j + 1) % na, off + (i + 1) * na + j] for i in range(nt) for j in range(na) if not (front(j) and i < 14)]
    mesh("cut_sclera", hemi(ER), faces(), simple("sclera2", (.90, .87, .83), .38, 0, .35, 0, .15))
    g = N("retina2"); nz = g.n("TexNoise", Vector=g.pos(), Scale=3.0, Detail=6).outputs[0]
    g.done(g.n("BsdfPrincipled", Base_Color=g.mix(g.rng(nz, .35, .7), (.42, .07, .04), (.66, .17, .08)), Roughness=.42, Coat_Weight=.25, Emission_Color=(.35, .05, .02), Emission_Strength=.12))
    mesh("cut_retina", hemi(ER * .93), faces(), MAT["retina2"])
    rim = simple("cutrim", (.93, .70, .62), .5); V = []; F = []
    for r in (ER * .93, ER): V += [E + r * np.array([math.sin(2 * math.pi * j / na), math.cos(2 * math.pi * j / na), 0]) for j in range(na)]
    F = [[j, (j + 1) % na, na + (j + 1) % na, na + j] for j in range(na) if not front(j)]
    mesh("cut_rim", V, F, rim)
    lens = [E + np.array([.52 * math.sin(a) * math.cos(b), -ER * .66 + .27 * math.cos(a) * math.cos(b), .52 * math.sin(b)]) for b in np.linspace(-math.pi / 2, math.pi / 2, 24) for a in np.linspace(0, 2 * math.pi, 48, endpoint=False)]
    g = N("lens2"); g.done(g.mixs(.3, g.n("BsdfTransparent", Color=(.92, .98, 1)), g.n("BsdfGlossy", Color=(.8, .93, 1), Roughness=.04)))
    mesh("cut_lens", lens, [[i * 48 + j, i * 48 + (j + 1) % 48, (i + 1) * 48 + (j + 1) % 48, (i + 1) * 48 + j] for i in range(23) for j in range(48)], MAT["lens2"])
    d = np.array([math.sin(DISC_ANG), math.cos(DISC_ANG), 0]); P = E + d * ER * .915; u = np.array([d[1], -d[0], 0]); w = np.array([0, 0, 1.0])
    V = [P] + [P + .30 * (u * math.cos(a) + w * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 40, endpoint=False)]
    mesh("cut_disc", V, [[0, 1 + j, 1 + (j + 1) % 40] for j in range(40)], simple("disc2", (.98, .82, .52), .4, 0, .2, .7))
    nodal = E + np.array([0, -ER * .5, 0]); out = nodal - P; out /= np.linalg.norm(out); far = nodal + out * 16
    tube("cut_ray", [tuple(far), tuple((far + nodal) / 2), tuple(nodal), tuple(P)], lambda q: .055, signal_mat("ray", (.30, .85, 1.0), w=.22, strength=9.0), ns=8, res=40)
    tube("cut_nerve", [tuple(E + d * ER * .98), tuple(E + d * ER * 1.6), (-1.6, 3.6, -.25), (-.5, 5.6, -.5)], lambda q: .34 - .08 * q, MAT["nerve"], ns=20, res=30)
    show(["cut_"], False)

RO = np.array([0.0, 60.0, 40.0])   # the retina close-up stands in empty space inside the room, shown only in its own shot
def retina_set():
    """a patch of retina: a forest of rods and cones, vessels and nerve fibres converging on the bare optic disc"""
    rng = np.random.default_rng(11); R = 30.0; DR = 3.6
    hz = lambda x, y: .012 * (x * x + y * y)
    n = 120; V = []; F = []
    for i in range(n + 1):
        for j in range(n + 1):
            x, y = -R + 2 * R * i / n, -R + 2 * R * j / n; V.append(RO + (x, y, hz(x, y) - .25 * math.exp(-(x * x + y * y) / (DR * .5) ** 2) + .38 * math.exp(-((math.hypot(x, y) - DR) / .45) ** 2)))
    for i in range(n):
        for j in range(n): F.append([i * (n + 1) + j, (i + 1) * (n + 1) + j, (i + 1) * (n + 1) + j + 1, i * (n + 1) + j + 1])
    g = N("rfloor"); P = g.pos(); nz = g.n("TexNoise", Vector=P, Scale=.9, Detail=7).outputs[0]
    dist = g.n("VectorMath", {"operation": "DISTANCE"}, i0=P, i1=tuple(RO)).outputs["Value"]
    col = g.mix(g.rng(nz, .35, .7), (.20, .025, .018), (.45, .09, .05)); col = g.mix(g.rng(dist, DR * 1.08, DR * .86), col, (.93, .66, .36))
    g.done(g.n("BsdfPrincipled", Base_Color=col, Roughness=.4, Coat_Weight=.3, Emission_Color=col, Emission_Strength=.10, Normal=g.n("Bump", Strength=.35, Distance=.2, Height=nz)))
    mesh("r_floor", V, F, MAT["rfloor"])
    rod = simple("rod", (.86, .62, .50), .34, 0, .4, .06, .2); cone = simple("cone", (.22, .70, .68), .3, 0, .5, .16, .2)
    for name, mat, prof, count in (("r_rods", rod, [(0, .10), (.25, .17), (1.15, .17), (1.3, .12), (2.35, .13), (2.45, .02)], 3400), ("r_cones", cone, [(0, .14), (.3, .31), (1.0, .29), (1.25, .15), (1.95, .05), (2.0, .01)], 650)):
        V = []; F = []; ns = 10; step = 2 * R / math.sqrt(count * 1.9)
        pts = [(x + rng.uniform(-.28, .28) * step, y + rng.uniform(-.28, .28) * step) for x in np.arange(-R * .82, R * .82, step) for y in np.arange(-R * .82, R * .82, step)]
        for x, y in pts:
            if math.hypot(x, y) < DR * 1.22 or (name == "r_rods" and rng.random() < .08) or (name == "r_cones" and rng.random() < .5): continue
            h = rng.uniform(.85, 1.15); off = len(V)
            for z, r in prof: V += [RO + (x + r * math.cos(2 * math.pi * k / ns), y + r * math.sin(2 * math.pi * k / ns), hz(x, y) + z * h) for k in range(ns)]
            F += [[off + i * ns + k, off + i * ns + (k + 1) % ns, off + (i + 1) * ns + (k + 1) % ns, off + (i + 1) * ns + k] for i in range(len(prof) - 1) for k in range(ns)]
        mesh(name, V, F, mat)
    fib = flow_mat("fibre", (1.0, .62, .20), n=7.0); vessel = simple("vessel", (.36, .012, .016), .28, 0, .5)
    for i in range(46):
        a = 2 * math.pi * i / 46 + rng.uniform(-.05, .05); pts = []
        for r, z in ((24, .12), (14, .16), (7.5, .2), (DR * 1.05, .52), (DR * .55, .18), (DR * .12, -1.4)):
            q = a + .10 * math.sin(r * .3); pts.append(tuple(RO + (r * math.cos(q), r * math.sin(q), hz(r * math.cos(q), r * math.sin(q)) + z)))
        tube(f"r_fib{i}", pts, lambda q: .075 + .04 * q, fib, ns=8, res=16)
    for i, a0 in enumerate((.9, 2.25, 4.1, 5.35)):
        pts = [(.5, -.1), (DR * 1.1, .75), (8, .65), (15, .55), (26, .5)]; P = []
        for k, (r, z) in enumerate(pts):
            q = a0 + .28 * math.sin(r * .22 + i) ; P.append(tuple(RO + (r * math.cos(q), r * math.sin(q), hz(r * math.cos(q), r * math.sin(q)) + z)))
        tube(f"r_ves{i}", P, lambda q: .42 * (1 - .75 * q) + .05, vessel, ns=12, res=24)
    for nm, loc, e, col, size in (("r_key", (14, -12, 20), 9000, (1, .9, .8), 10), ("r_back", (-16, 16, 12), 7000, (.35, .85, 1.0), 10), ("r_low", (-14, -10, 9), 2200, (1, .6, .45), 8)):
        l = bpy.data.lights.new(nm, "AREA"); l.energy = e; l.size = size; l.color = col; o = bpy.data.objects.new(nm, l); bpy.context.scene.collection.objects.link(o); o.location = tuple(RO + loc)
        o.rotation_euler = (-Vector(loc)).to_track_quat("-Z", "Y").to_euler(); o.visible_camera = False; OBJ[nm] = o
    bg = simple("rbg", (.012, .004, .006), .9); box("r_bg", tuple(RO + (0, 0, -3)), (130, 130, .5), bg)
    show(["r_"], False)

# ------------------------------------------------------------------ room
def box(name, c, s, mat, bev=.0):
    x, y, z = [q / 2 for q in s]; V = [(a, b, d) for a in (-x, x) for b in (-y, y) for d in (-z, z)]
    F = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    o = mesh(name, V, F, mat, smooth_=False); o.location = c
    if bev: m = o.modifiers.new("b", "BEVEL"); m.width = bev; m.segments = 4
    return o
def disc(name, c, r, th, mat, seg=96, bev=.0):
    a = np.linspace(0, 2 * math.pi, seg, endpoint=False); V = [(r * math.cos(q), y, r * math.sin(q)) for y in (th / 2, -th / 2) for q in a]
    m = bpy.data.meshes.new(name); m.from_pydata(V, [], [list(range(seg))[::1], list(range(2 * seg - 1, seg - 1, -1))] + [[i, i + seg, (i + 1) % seg + seg, (i + 1) % seg] for i in range(seg)])
    m.update(); m.polygons.foreach_set("use_smooth", np.zeros(len(m.polygons), bool)); m.materials.append(mat); o = bpy.data.objects.new(name, m); bpy.context.scene.collection.objects.link(o); o.location = c; OBJ[name] = o
    if bev: b = o.modifiers.new("b", "BEVEL"); b.width = bev; b.segments = 4; b.limit_method = "ANGLE"
    return o

def room():
    g = N("tile"); P = g.pos(); s = g.n("SeparateXYZ", Vector=P); br = g.n("TexBrick", {"offset": .5}, Vector=g.n("CombineXYZ", X=g.math("ADD", s.outputs[0], s.outputs[1]), Y=s.outputs[2]), Color1=(.78, .84, .80), Color2=(.62, .74, .70), Mortar=(.80, .78, .72), Scale=1.0, Mortar_Size=.16, Mortar_Smooth=.3, Brick_Width=15.0, Row_Height=7.5, Bias=-.2)
    nz = g.n("TexNoise", Vector=P, Scale=.10, Detail=3).outputs[0]; h = g.math("ADD", g.math("MULTIPLY", br.outputs["Fac"], -1.0), g.math("MULTIPLY", nz, 1.2))
    g.done(g.n("BsdfPrincipled", Base_Color=br.outputs["Color"], Roughness=.16, Coat_Weight=.4, Normal=g.n("Bump", Strength=.5, Distance=.25, Height=h)))
    wall = N("paint"); nz = wall.n("TexNoise", Vector=wall.pos(), Scale=.06, Detail=6).outputs[0]
    wall.done(wall.n("BsdfPrincipled", Base_Color=wall.mix(nz, (.028, .105, .115), (.045, .150, .155)), Roughness=.75))
    brass = simple("brass", (.72, .46, .20), .24, 1.0); wood = N("wood"); nz = wood.n("TexNoise", Vector=wood.n("Mapping", Vector=wood.pos(), Scale=(.05, .6, .6)), Scale=1.5, Detail=6).outputs[0]
    wood.done(wood.n("BsdfPrincipled", Base_Color=wood.mix(nz, (.30, .15, .065), (.50, .29, .14)), Roughness=.45, Coat_Weight=.2)); white = simple("ceramic", (.86, .84, .80), .15, 0, .5)
    box("wallF", (0, MIRROR_Y - 6, 0), (420, 8, 300), MAT["tile"])
    box("wallL", (150, 80, 0), (6, 320, 300), MAT["paint"]); box("wallR", (-150, 80, 0), (6, 320, 300), MAT["paint"]); box("wallB", (0, 190, 0), (420, 6, 300), MAT["paint"])
    box("floor", (0, 80, -150), (420, 320, 6), MAT["wood"]); box("ceil", (0, 80, 110), (420, 320, 6), simple("ceilw", (.80, .78, .74), .9))
    # mirror with a brass frame
    g = N("mirror"); g.done(g.n("BsdfGlossy", Color=(.93, .95, .94), Roughness=.0)); mw, mh = 58, 84
    box("frame", (0, MIRROR_Y - 1.2, -2), (mw + 3.4, 2.0, mh + 3.4), brass, bev=.9); box("mirror", (0, MIRROR_Y - .05, -2), (mw, .5, mh), MAT["mirror"])
    # shelf and things under the mirror
    box("shelf", (0, MIRROR_Y + 5, -52), (120, 14, 3), MAT["wood"], bev=.5); disc("cup", (24, MIRROR_Y + 5, -45), 4, 11, white, bev=.3); OBJ["cup"].rotation_euler = (math.pi / 2, 0, 0)
    for i, (dx, c) in enumerate(((-1.4, (.85, .30, .20)), (1.6, (.10, .45, .48)))):
        b = box(f"brush{i}", (24 + dx, MIRROR_Y + 5, -37), (1.0, .8, 17), simple(f"br{i}", c, .3, 0, .4), bev=.3); b.rotation_euler = (0, math.radians(9 * (1 if i else -1)), 0)
    # things behind the person, seen soft in the mirror: warm window, lamp, plant leaves, towel
    g = N("window"); g.done(g.n("Emission", Color=(1.0, .78, .52), Strength=4.2)); box("winpane", (-52, 186, 18), (62, 1, 92), MAT["window"])
    for dx in (-31, 0, 31): box(f"winv{dx}", (-52 + dx, 184.5, 18), (3, 2, 96), simple("winframe", (.75, .70, .62), .5))
    for dz in (-46, 0, 46): box(f"winh{dz}", (-52, 183.9, 18 + dz), (66, 2, 3), MAT["winframe"])
    towel = simple("towel", (.78, .33, .18), .95); box("towel", (118, 184, -20), (34, 4, 70), towel, bev=1.6); box("rail", (118, 183, 16), (50, 1.6, 1.6), brass, bev=.6)
    leaf = simple("leaf", (.07, .26, .10), .45, 0, .2, 0, .1); rng = np.random.default_rng(2)
    for i in range(26):
        L = rng.uniform(16, 30); a = rng.uniform(0, 6.28); t = np.linspace(0, 1, 9); w = np.sin(np.pi * t ** .8) * L * .13
        cx = np.stack([t * L * .72, 0 * t, t * L * .9 - t ** 2 * L * .7], 1); V = np.concatenate([cx + np.c_[0 * t, w, 0 * t], cx - np.c_[0 * t, w, 0 * t]]); F = [(j, j + 1, j + 10, j + 9) for j in range(8)]
        o = mesh(f"leaf{i}", V, F, leaf); o.location = (66, 150, -26 + rng.uniform(0, 12)); o.rotation_euler = (0, rng.uniform(-.3, .3), a)
    clock()

def clock():
    c = CLOCK; disc("ck_rim", c + Vector((0, .6, 0)), 15.5, 3.0, MAT["brass"], bev=.7); disc("ck_face", c + Vector((0, 1.9, 0)), 14.1, .6, simple("face", (.90, .88, .82), .55))
    ink = simple("ink", (.02, .03, .035), .5); red = simple("hand", (.80, .09, .03), .35, 0, .3)
    for i in range(60):
        big = i % 5 == 0; L = 2.2 if big else .9; a = math.radians(6 * i); o = box(f"tk{i}", c + Vector((math.sin(a) * (13.2 - L / 2), 2.25, math.cos(a) * (13.2 - L / 2))), (.62 if big else .22, .12, L), ink); o.rotation_euler = (0, a, 0)
    def hand(n, L, w, y, mat, back=2.0):
        o = box(n, c + Vector((0, y, 0)), (w, .25, L + back), mat, bev=.08); m = o.data
        for vt in m.vertices: vt.co.z += (L - back) / 2
        return o
    hand("h_hour", 7.0, .95, 2.45, ink); hand("h_min", 10.8, .70, 2.75, ink); hand("h_sec", 12.0, .30, 3.1, red, 3.2); disc("ck_hub", c + Vector((0, 3.3, 0)), .75, .5, red, bev=.1)
    set_clock(0)
def set_clock(sec):
    # viewed from +y, clockwise = towards -x ... the wall faces +y, so screen-right is -x
    for n, a in (("h_hour", 10 * 30 + 9 * .5), ("h_min", 9 * 6), ("h_sec", sec * 6)):
        r = (0, -math.radians(a), 0)
        if abs(OBJ[n].rotation_euler[1] - r[1]) > 1e-5: OBJ[n].rotation_euler = r

# ------------------------------------------------------------------ light, camera, render
def lights():
    sc = bpy.context.scene; w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.55, .62, .70, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .10
    def area(n, loc, aim, size, e, col=(1, 1, 1), sy=None):
        l = bpy.data.lights.new(n, "AREA"); l.energy = e; l.size = size; l.color = col
        if sy: l.shape = "RECTANGLE"; l.size_y = sy
        o = bpy.data.objects.new(n, l); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); OBJ[n] = o; o.visible_camera = False
        return o
    area("front", (0, -43, 30), (0, -2, -1), 34, 9000, (1, .97, .93), 8); area("key", (46, -38, 40), (0, -2, -1), 26, 15000, (1, .93, .84)); area("fill", (-55, -36, 8), (0, -2, -3), 40, 5200, (.80, .92, 1.0))
    area("rim", (-60, 70, 60), (0, 5, 3), 40, 26000, (1, .72, .45)); area("rim2", (80, 60, 40), (0, 6, 2), 40, 9000, (.5, .85, 1.0)); area("top", (0, 40, 104), (0, 20, 0), 120, 60000, (1, .95, .88))
    area("ckl", (75, -5, 60), tuple(CLOCK), 30, 9000, (1, .94, .86))
    for n in ("front", "key", "fill", "rim", "rim2", "ckl"): OBJ[n].visible_glossy = n in ("front", "key", "fill")

def camera():
    c = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); bpy.context.scene.collection.objects.link(c); bpy.context.scene.camera = c; OBJ["cam"] = c
    c.data.sensor_fit = "HORIZONTAL"; c.data.sensor_width = 24.0; c.data.clip_start = .1; c.data.clip_end = 2000; return c
def look(pos, tgt, lens, fstop=0, focus=None, roll=0.0):
    c = OBJ["cam"]; pos, tgt = Vector(pos), Vector(tgt); q = (tgt - pos).to_track_quat("-Z", "Y"); c.matrix_world = Matrix.Translation(pos) @ q.to_matrix().to_4x4() @ Matrix.Rotation(math.radians(roll), 4, "Z")
    c.data.lens = lens; c.data.dof.use_dof = fstop > 0
    if fstop > 0: c.data.dof.aperture_fstop = fstop; c.data.dof.focus_distance = (Vector(focus) - pos).length if not isinstance(focus, (int, float)) else focus

def show(names_prefix, vis, cam=None):
    for n, o in OBJ.items():
        if any(n.startswith(p) for p in names_prefix):
            if vis is not None: PS[(n, "hide_render")] = not vis
            if cam is not None: PS[(n, "visible_camera")] = cam

def build(npz, res=(1080, 1920), scale=1.0, spp=32):
    bpy.ops.wm.read_factory_settings(use_empty=True); OBJ.clear(); MAT.clear(); D = np.load(npz)
    PV.clear(); PS.clear(); DONE.clear(); room(); person(D); brain(D); cut_eye(); retina_set(); lights(); camera()
    dg = bpy.context.evaluated_depsgraph_get()
    for o in list(OBJ.values()):
        if o.type == "MESH" and o.modifiers: m = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = m
        if o.type in ("MESH", "CURVE") and not o.name.startswith(("eye", "cornea", "h_sec")): o.cycles.use_motion_blur = False
    sc = bpy.context.scene; r = sc.render; r.engine = "CYCLES"; sc.cycles.samples = spp; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .05; sc.cycles.adaptive_min_samples = 8; sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 4; sc.cycles.transparent_max_bounces = 24; sc.cycles.diffuse_bounces = 1; sc.cycles.glossy_bounces = 3; sc.cycles.use_fast_gi = True; sc.cycles.fast_gi_method = "REPLACE"; sc.cycles.ao_bounces_render = 1; sc.cycles.use_light_tree = True; sc.cycles.sample_clamp_indirect = 4; sc.cycles.caustics_reflective = False; sc.cycles.caustics_refractive = False
    r.resolution_x, r.resolution_y = res; r.resolution_percentage = int(100 * scale); r.film_transparent = False; r.use_persistent_data = True; r.image_settings.file_format = "PNG"; r.image_settings.compression = 20; r.fps = 30
    sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"; sc.view_settings.exposure = .55
