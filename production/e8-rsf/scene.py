"""Blender Cycles scenes. python scene.py WORDS TEX OUT --frames a:b [--step n] [--scale %] [--spp n]
TEX = SOLSYS data/textures/bodies (MIT repo ThomasAFink/SOLSYS @839b9249; maps: NASA SVS/USGS and Solar System Scope CC BY 4.0)."""
import argparse, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np
from mathutils import Matrix, Vector, noise
import rsfcam as R
ap = argparse.ArgumentParser(); ap.add_argument("words"); ap.add_argument("tex"); ap.add_argument("out"); ap.add_argument("--frames", required=True)
ap.add_argument("--step", type=int, default=1); ap.add_argument("--scale", type=int, default=100); ap.add_argument("--spp", type=int, default=40)
a = ap.parse_args(); TEX = os.path.abspath(a.tex); os.makedirs(a.out, exist_ok=True)
T = R.Timeline(a.words)
f0, f1 = [int(x) for x in a.frames.split(":")]; frames = list(range(f0, min(f1, T.n), a.step))
D = bpy.data; rng = np.random.default_rng(7)

class M:   # tiny node helper
    def __init__(s, name, world=None):
        if world: s.t = world.node_tree
        else: s.m = D.materials.new(name); s.m.use_nodes = True; s.t = s.m.node_tree
        s.t.nodes.clear(); s.out = s("OutputWorld" if world else "OutputMaterial")
    def __call__(s, typ, _in=None, **kw):
        n = s.t.nodes.new("ShaderNode" + typ)
        for k, v in kw.items(): setattr(n, k, v)
        for k, v in (_in or {}).items(): s.put(n.inputs[k], v)
        return n
    def put(s, sock, v):
        if hasattr(v, "outputs"): v = v.outputs[0]
        if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, sock)
        else: sock.default_value = v
    def math(s, op, x, y=0., z=0., clamp=False):
        n = s("Math", operation=op, use_clamp=clamp); s.put(n.inputs[0], x); s.put(n.inputs[1], y)
        if len(n.inputs) > 2: s.put(n.inputs[2], z)
        return n.outputs[0]
    def ramp(s, x, stops):
        n = s("ValToRGB"); s.put(n.inputs[0], x); e = n.color_ramp.elements
        while len(e) < len(stops): e.new(.5)
        for el, (p, c) in zip(e, stops): el.position = p; el.color = (*c, 1) if len(c) == 3 else c
        return n
    def img(s, path, vec=None, cs="sRGB", ext="REPEAT"):
        n = s("TexImage"); n.image = D.images.load(path, check_existing=True); n.image.colorspace_settings.name = cs; n.extension = ext
        if vec: s.put(n.inputs[0], vec)
        return n
    def value(s, name): n = s("Value"); n.label = name; return n
    def surf(s, x): s.put(s.out.inputs[0], x)

def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; sc.render.engine = "CYCLES"; c = sc.cycles; c.device = "CPU"; c.samples = a.spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .05; c.adaptive_min_samples = 6
    c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"; c.max_bounces = 4; c.transparent_max_bounces = 24; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4
    r = sc.render; r.resolution_x, r.resolution_y, r.resolution_percentage, r.fps = R.W, R.H, a.scale, R.FPS; r.use_persistent_data = True
    r.use_motion_blur = True; r.motion_blur_shutter = .4; r.image_settings.file_format = "PNG"; r.image_settings.color_depth = "8"; r.image_settings.compression = 40
    sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"; sc.frame_start, sc.frame_end = 0, T.n
    cam = D.objects.new("cam", D.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam; cam.data.sensor_fit = "VERTICAL"; cam.data.clip_start = .02; cam.data.clip_end = 1e6
    w = D.worlds.new("w"); w.use_nodes = True; sc.world = w; return sc, cam, M("w", w)
def link(o): bpy.context.scene.collection.objects.link(o); return o
def ob(name, mesh, mat=None):
    o = link(D.objects.new(name, mesh))
    if mat: mesh.materials.append(mat.m)
    return o
def sphere(name, r, mat, seg=128, ringn=64, smooth=True):
    import bmesh
    bm = bmesh.new(); bm.loops.layers.uv.new("UVMap"); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=ringn, radius=r, calc_uvs=True); me = D.meshes.new(name); bm.to_mesh(me); bm.free()
    if smooth: me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    return ob(name, me, mat)
def disc(name, r0, r1, mat, n=256):
    vs, fs = [], []
    for i in range(n):
        c, s = math.cos(2 * math.pi * i / n), math.sin(2 * math.pi * i / n); vs += [(r0 * c, r0 * s, 0), (r1 * c, r1 * s, 0)]
    for i in range(n): j = (i + 1) % n; fs.append((2 * i, 2 * i + 1, 2 * j + 1, 2 * j))
    me = D.meshes.new(name); me.from_pydata(vs, [], fs); return ob(name, me, mat)
def grid(name, x0, x1, y0, y1, nx, ny, mat, z=0.):
    xs, ys = np.linspace(x0, x1, nx), np.linspace(y0, y1, ny); vs = [(x, y, z) for y in ys for x in xs]
    fs = [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)]
    me = D.meshes.new(name); me.from_pydata(vs, [], fs); return ob(name, me, mat)
def sun(d, e, col=(1, .96, .9), ang=.6, only=None):
    l = D.lights.new("sun", "SUN"); l.energy = e; l.color = col; l.angle = math.radians(ang); o = link(D.objects.new("sun", l)); aim(o, d)
    if only is not None:
        c = D.collections.new("lit"); [c.objects.link(x) for x in only]; o.light_linking.receiver_collection = c; o.light_linking.blocker_collection = c
    return o
def aim(o, d): o.rotation_mode = "QUATERNION"; o.rotation_quaternion = Vector(d).to_track_quat("Z", "Y")
def frame_to(pole, xhint=(1, 0, 0)):
    z = Vector(pole).normalized(); x = Vector(xhint); x = (x - z * x.dot(z)).normalized(); return Matrix((x, z.cross(x), z)).transposed()
def key(o, path, i): o.keyframe_insert(path, frame=i)
def put_cam(cam, c, i):
    pos, tgt, roll, fov = c; r, u, f = R.basis(pos, tgt, roll); m = Matrix((r, u, -f)).transposed().to_4x4(); m.translation = Vector(pos)
    cam.rotation_mode = "QUATERNION"; q = m.to_quaternion()
    if hasattr(put_cam, "q") and put_cam.q.dot(q) < 0: q.negate()
    put_cam.q = q.copy(); cam.location = m.translation; cam.rotation_quaternion = q; cam.data.angle_y = math.radians(fov)
    key(cam, "location", i); key(cam, "rotation_quaternion", i); key(cam.data, "lens", i)

def saturn_mat(sky=None, gain=1.):
    m = M("saturn"); uv = m("TexCoord"); t = m.img(f"{TEX}/saturn/color.png", uv.outputs["UV"])
    # finer latitude banding on top of the 2k map, faint zonal streaks
    mp = m("Mapping", {0: uv.outputs["Object"], 3: (.6, .6, 26)}); n = m("TexNoise", {0: mp, 2: 1.4, 3: 4}); f = m.ramp(n.outputs[0], [(.3, (.90, .90, .90)), (.7, (1.06, 1.05, 1.03))])
    c = m("Mix", data_type="RGBA", blend_type="MULTIPLY"); m.put(c.inputs[0], 1.); m.put(c.inputs[6], t.outputs[0]); m.put(c.inputs[7], f); g = m("HueSaturation", {"Saturation": 1.25, "Value": 1.05 * gain, "Color": c.outputs[2]})
    d = m("BsdfDiffuse", {0: g}); m.surf(d if sky is None else m("AddShader", {0: d, 1: sky(m)})); return m
def ring_mat(sky=None, gain=1.):
    m = M("ring"); geo = m("TexCoord"); sp = m("SeparateXYZ", {0: geo.outputs["Object"]}); r = m.math("SQRT", m.math("ADD", m.math("MULTIPLY", sp.outputs[0], sp.outputs[0]), m.math("MULTIPLY", sp.outputs[1], sp.outputs[1])))
    u = m.math("DIVIDE", m.math("SUBTRACT", r, R.R_RING_IN / R.R_SAT), (R.R_RING_OUT - R.R_RING_IN) / R.R_SAT); v = m("CombineXYZ", {0: u, 1: .5})
    t = m.img(f"{TEX}/saturn/rings.png", v, ext="EXTEND"); fine = m("TexNoise", {0: m("CombineXYZ", {0: r}), 2: 160., 3: 6}); k = m.ramp(fine.outputs[0], [(.3, (.72, .72, .72)), (.7, (1.12, 1.12, 1.12))])
    c = m("Mix", data_type="RGBA", blend_type="MULTIPLY"); m.put(c.inputs[0], 1.); m.put(c.inputs[6], t.outputs[0]); m.put(c.inputs[7], k)
    lit = m("AddShader", {0: m("BsdfDiffuse", {0: m("HueSaturation", {"Value": 1.35 * gain, "Color": c.outputs[2]})}), 1: m("BsdfTranslucent", {0: m("HueSaturation", {"Value": .55 * gain, "Color": c.outputs[2]})})})
    if sky: lit = m("AddShader", {0: lit, 1: sky(m)})
    m.surf(m("MixShader", {0: m.math("MINIMUM", m.math("MULTIPLY", t.outputs[1], 1.05), 1.), 1: m("BsdfTransparent"), 2: lit})); return m
def saturn(scale, sky=None, gain=1., rgain=None):
    s = sphere("saturn", 1, saturn_mat(sky, gain), 192, 96); r = disc("rings", R.R_RING_IN / R.R_SAT, R.R_RING_OUT / R.R_SAT, ring_mat(sky, rgain or gain), 512)
    return s, r, scale
def place_saturn(S, pos, pole, spin, i=None, hint=(1, 0, 0)):
    s, r, k = S; B = frame_to(pole, hint)
    for o, sc, rot in ((s, (k, k, k * R.R_SATP / R.R_SAT), B @ Matrix.Rotation(spin, 3, "Z")), (r, (k, k, k), B)):
        o.location = pos; o.scale = sc; o.rotation_mode = "QUATERNION"; o.rotation_quaternion = rot.to_quaternion()
        if i is not None: key(o, "rotation_quaternion", i)
def stars(m, vec, dens=260., gain=1.):
    v = m("TexVoronoi", {0: vec, 2: dens}); p = m.ramp(v.outputs[0], [(0, (1, 1, 1)), (.075, (0, 0, 0))]); w = m("TexWhiteNoise", {0: v.outputs["Position"]}); g = m.math("POWER", w.outputs[0], 4.)
    return m.math("MULTIPLY", m.math("MULTIPLY", p, g), 6. * gain)

def build_A(fr):
    sc, cam, w = clear(); tc = w("TexCoord"); drv = []
    def skycol(m, vec, sign=1.):      # deep dusk: horizon glow -> indigo; `day` fades to black as we leave the air
        sp = m("SeparateXYZ", {0: vec}); z = m.math("MULTIPLY", sp.outputs[2], sign); c = m.ramp(m.math("ABSOLUTE", z), [(0, (.20, .115, .10)), (.07, (.10, .082, .115)), (.22, (.030, .040, .088)), (.6, (.008, .013, .038))])
        v = m.value("day"); v.outputs[0].default_value = 1.; drv.append((m.t, v.outputs[0])); e = m("Emission", {0: c, 1: v.outputs[0]}); return e
    bg = skycol(w, tc.outputs["Generated"]); st = w("Emission", {0: (.85, .9, 1, 1), 1: stars(w, tc.outputs["Generated"])}); w.surf(w("AddShader", {0: bg, 1: st}))
    sky = lambda m: skycol(m, m("NewGeometry").outputs["Incoming"], -1.)
    S = saturn(R.KA * R.R_SAT, sky, rgain=1.7); sn = sun((0, 0, 1), 4.4, only=[S[0], S[1]])
    # sea: displaced grid near the boat, bump to the horizon
    sm = M("sea"); g = sm("NewGeometry"); tv = sm.value("time"); mp = sm("Mapping", {0: g.outputs["Position"], 3: (.16, .42, .3)}); n1 = sm("TexNoise", {0: mp, "Scale": 1.0, "Detail": 7.}, noise_dimensions="4D"); sm.put(n1.inputs["W"], tv)
    mp2 = sm("Mapping", {0: g.outputs["Position"], 3: (1.1, 2.3, 1)}); n2 = sm("TexNoise", {0: mp2, "Scale": 1., "Detail": 5.}, noise_dimensions="4D"); sm.put(n2.inputs["W"], tv)
    hgt = sm.math("ADD", sm.math("MULTIPLY", n1.outputs[0], 1.6), sm.math("MULTIPLY", n2.outputs[0], .28)); bp = sm("Bump", {"Strength": .55, "Distance": 1., "Height": hgt})
    p = sm("BsdfPrincipled", {"Base Color": (.004, .010, .018, 1), "Roughness": .11, "IOR": 1.33, "Normal": bp}); sm.surf(p)
    grid("sea", -30000, 30000, -200, 60000, 2, 2, sm)
    # boat (scale) and dark headlands
    bm = M("hull"); bm.surf(bm("BsdfPrincipled", {"Base Color": (.015, .014, .016, 1), "Roughness": .6})); sl = M("sail"); sl.surf(sl("AddShader", {0: sl("BsdfDiffuse", {0: (.30, .27, .24, 1)}), 1: sl("BsdfTranslucent", {0: (.42, .36, .30, 1)})}))
    def poly(nm, vs, fs, mt): me = D.meshes.new(nm); me.from_pydata(vs, [], fs); return ob(nm, me, mt)
    parts = [poly("hull", [(-4, 0, 1.1), (-3.3, 0, -.4), (3, 0, -.4), (5, 0, 1.35), (-3.7, .95, 1.0), (2.6, 1.0, 1.0), (-3.7, -.95, 1.0), (2.6, -1.0, 1.0)], [(0, 1, 2, 5, 4), (2, 3, 5), (0, 6, 7, 2, 1), (7, 3, 2), (0, 4, 5, 3, 7, 6)], bm),
             poly("mast", [(.35, -.06, 1), (.5, -.06, 1), (.5, .06, 1), (.35, .06, 1), (.4, 0, 11.6)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], bm)]
    def sailg(nm, A, B, C, bel):
        vs, fs, n = [], [], 14
        for i in range(n + 1):
            for j in range(n + 1 - i): u, v = i / n, j / n; q = Vector(A) * (1 - u - v) + Vector(B) * u + Vector(C) * v; q.y += bel * 27 * u * v * (1 - u - v) * .5 + bel * math.sin(math.pi * min(1, u + v)) * .3; vs.append(q)
        ix = lambda i, j: sum(n + 1 - k for k in range(i)) + j
        for i in range(n):
            for j in range(n - i):
                fs.append((ix(i, j), ix(i + 1, j), ix(i, j + 1)))
                if j < n - i - 1: fs.append((ix(i + 1, j), ix(i + 1, j + 1), ix(i, j + 1)))
        o = poly(nm, vs, fs, sl); o.data.polygons.foreach_set("use_smooth", [True] * len(o.data.polygons)); return o
    parts += [sailg("main", (.3, 0, 2.1), (-4.0, .2, 2.0), (.35, 0, 11.2), .9), sailg("jib", (.7, 0, 2.0), (4.7, 0, 1.7), (.45, 0, 10.0), .8)]
    lm = M("lamp"); lm.surf(lm("Emission", {0: (1, .55, .2, 1), 1: 30.})); la = sphere("lamp", .10, lm, 12, 8); la.location = (-2.2, -.6, 1.75); parts.append(la)
    boat = link(D.objects.new("boat", None)); [setattr(x, "parent", boat) for x in parts]; boat.scale = (1.25,) * 3
    hm = M("hill"); hm.surf(hm("Emission", {0: (.017, .017, .030, 1), 1: 1.}))
    for sx, x0, x1, y, hh in ((1, 900, 4200, 5200, 330), (-1, -4200, -1050, 6400, 240)):
        n = 160; vs, fs = [], []
        for i in range(n + 1):
            x = x0 + (x1 - x0) * i / n; u = (i / n) if sx > 0 else (1 - i / n); z = hh * (u ** .7) * (.75 + .5 * noise.fractal(Vector((x * .0012, 3.1 * sx, 0)), .9, 2.1, 5)); vs += [(x, y, -20), (x, y, max(-10, z))]
        poly("hill", vs, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)], hm)
    fill = sun((-.3, -.5, .55), .10, (.8, .85, 1), 40, only=parts[:4]); back = sun((.05, .8, .6), .8, (1, .86, .66), 18, only=parts[:4])
    # 75 Moons, true angular size
    mm = M("moon"); mt = mm.img(f"{TEX}/moon/color.png", mm("TexCoord").outputs["UV"]); mg = mm("HueSaturation", {"Saturation": .4, "Value": 1., "Color": mt.outputs[0]}); mlw = mm("LayerWeight", {0: .5}); mm.surf(mm("Emission", {0: mg, 1: mm.math("MULTIPLY", 1.9, mm.math("SUBTRACT", 1.12, mm.math("POWER", mlw.outputs["Facing"], 1.6)))}))
    base = sphere("moon0", 1, mm, 48, 24); moons = []
    for k in range(R.N_MOONS): o = base if k == 0 else link(base.copy()); moons.append(o)
    solo = link(base.copy()); rad = 11500 * R.R_MOON / R.D_MOON
    for i in fr:
        t = i / R.FPS; c = R.cam(T, i); put_cam(cam, c, i); sc.frame_set(i)
        day = 1 - .985 * R.ss(t, T.L[2] - .15, T.L[2] + 1.0); [(setattr(s, "default_value", day), s.keyframe_insert("default_value", frame=i)) for _, s in drv]
        tv.outputs[0].default_value = t * .55; tv.outputs[0].keyframe_insert("default_value", frame=i)
        place_saturn(S, c[0] + R.A_V * 20000, R.a_pole(T, t), .3 + .06 * t + R.a_theta(T, t) / (math.pi / 2) * (R.HALF_H / 2 / 10.656) * 2 * math.pi * .25, i); [key(o, "location", i) for o in S[:2]]
        aim(sn, R.a_sun(T, t)); key(sn, "rotation_quaternion", i)
        boat.location = (7.2 - .7 * t, 46 + 1.6 * t, .12 * math.sin(1.7 * t)); boat.rotation_euler = (math.radians(1.6) * math.sin(1.9 * t), math.radians(4 + 2.5 * math.sin(1.3 * t)), math.radians(16)); key(boat, "location", i); key(boat, "rotation_euler", i)
        for k, o in enumerate(moons):
            d = R.a_moon_dir(T, k, t); x = R.clamp((t - R.a_moon_t(T, k)) / .16); s = rad * (x + .35 * math.sin(math.pi * x)); s *= 1 - R.ss(t, T.L[2] - .1 + .004 * k, T.L[2] + .12 + .004 * k)
            o.location = Vector(c[0]) + Vector(d) * 11500; o.rotation_euler = (0, 0, math.pi); o.scale = (max(s, 1e-4),) * 3; o.hide_render = s < 1e-3; key(o, "location", i); key(o, "scale", i); o.keyframe_insert("hide_render", frame=i)
        # the real Moon, true size, swallowed in the first second
        s = rad * (1 - R.ei(t, .45, .8)); solo.location = Vector(c[0]) + Vector(R.unit(R.A_V + R.v3(-.27, 0, .15))) * 11500; solo.rotation_euler = (0, 0, math.pi); solo.scale = (max(s, 1e-4),) * 3; solo.hide_render = s < 1e-3
        key(solo, "location", i); key(solo, "scale", i); solo.keyframe_insert("hide_render", frame=i)
    return sc

def build_C(fr):
    sc, cam, w = clear(); tc = w("TexCoord"); w.surf(w("Emission", {0: (.85, .9, 1, 1), 1: stars(w, tc.outputs["Generated"], 300, 3.)}))
    S = saturn(1., None, .55); dist = 60000.; ang = math.radians(33); place_saturn(S, np.array(R.C_SATDIR) * dist + R.v3(0, 0, 0), (0, 0, 1), 1.2, hint=(1, 0, 0))
    s = S[0]; k = dist * math.sin(ang); s.scale = (k, k, k * R.R_SATP / R.R_SAT); S[1].hide_render = True
    sun(R.C_SUN, 4.6, ang=.5); fl = sun((.4, 1, .1), .22, (1, .85, .65), 60)
    ice = M("ice"); co = ice("TexCoord"); oi = ice("ObjectInfo"); off = ice("VectorMath", {0: co.outputs["Object"]}, operation="ADD"); ice.put(off.inputs[1], ice("CombineXYZ", {0: ice.math("MULTIPLY", oi.outputs["Random"], 40.)}))
    n = ice("TexNoise", {0: off, 2: 2.2, 3: 9}); n2 = ice("TexVoronoi", {0: off, 2: 5.}); col = ice.ramp(n.outputs[0], [(.32, (.40, .36, .31)), (.55, (.74, .71, .67)), (.75, (.93, .93, .94))])
    h = ice.math("ADD", n.outputs[0], ice.math("MULTIPLY", n2.outputs[0], .35)); b = ice("Bump", {"Strength": .8, "Distance": .25, "Height": h})
    ice.surf(ice("BsdfPrincipled", {"Base Color": col, "Roughness": .62, "Normal": b, "Subsurface Weight": .12, "Subsurface Radius": (.4, .5, .7), "Subsurface Scale": .3}))
    import bmesh
    meshes = []
    for j in range(7):
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=5 if j < 3 else 4, radius=1)
        for v in bm.verts:
            q = v.co.normalized(); d = 1 + .42 * noise.fractal(q * 1.1 + Vector((j * 9.1, 0, 0)), .8, 2.1, 6) + .10 * noise.noise(q * 5 + Vector((0, j * 5, 0))); v.co = Vector((q.x, q.y * (.72 + .05 * j), q.z * (.65 + .04 * j))) * d
        me = D.meshes.new(f"rock{j}"); bm.to_mesh(me); bm.free(); me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); me.materials.append(ice.m); meshes.append(me)
    cl = rng.uniform([-65, -150], [65, 235], (110, 2)); cnt = 0
    path = [R.camC(T, T.tC + (T.tD - T.tC) * u)[0] for u in np.linspace(0, 1, 60)]
    N = 24000
    seg = lambda p, q, h: np.linalg.norm(p - (q + np.clip((p - q) @ (h - q) / ((h - q) @ (h - q)), 0, 1) * (h - q)))
    for i in range(N):
        r = min(.09 * (rng.pareto(1.9) + 1), 3.2)
        c = cl[rng.integers(len(cl))] + rng.normal(0, 1, 2) * np.array([6, 17]) if rng.random() < .55 else rng.uniform([-75, -150], [75, 250])
        z = float(np.clip(rng.normal(0, 2.4), -5 + r * .6, 5 - r * .6)); p = np.array([c[0], c[1], z])
        if min(np.linalg.norm(p - q) for q in path[::3]) < r + 1.1: continue
        if np.linalg.norm((p - R.HOUSE)[:2]) < 6.4 + r: continue
        if r > .28 and any(seg(p, q, R.HOUSE) < r + 4.2 for q in path[34::5]): continue
        o = D.objects.new("r", meshes[rng.integers(7)]); sc.collection.objects.link(o); o.location = p; o.rotation_euler = rng.uniform(0, 6.28, 3); o.scale = (r,) * 3; cnt += 1

    # the sheet far away: a grainy lit plane out to the horizon
    fm = M("far"); g = fm("NewGeometry"); fn = fm("TexNoise", {0: g.outputs["Position"], 2: .09, 3: 12, 4: .75}); fv = fm("TexNoise", {0: g.outputs["Position"], 2: .9, 3: 6}); mm = fm.math("MULTIPLY", fn.outputs[0], fv.outputs[0]); fc = fm.ramp(mm, [(.12, (.20, .18, .155)), (.42, (.86, .82, .76))])
    al = fm.ramp(mm, [(.05, (.25, .25, .25)), (.16, (1, 1, 1))]); fm.surf(fm("MixShader", {0: al, 1: fm("BsdfTransparent"), 2: fm("AddShader", {0: fm("BsdfDiffuse", {0: fc}), 1: fm("BsdfTranslucent", {0: fc})})}))
    disc("far", 235, 90000, fm, 128).location = (0, 40, 0)
    # a 10 m tall three-storey house, for scale only
    wl = M("wall"); wl.surf(wl("BsdfPrincipled", {"Base Color": (.62, .13, .09, 1), "Roughness": .7})); rf = M("roof"); rf.surf(rf("BsdfPrincipled", {"Base Color": (.05, .05, .06, 1), "Roughness": .6})); gl = M("win"); gl.surf(gl("Emission", {0: (1, .62, .25, 1), 1: 1.5})); wt = M("trim"); wt.surf(wt("BsdfPrincipled", {"Base Color": (.8, .8, .78, 1), "Roughness": .6}))
    hs = link(D.objects.new("house", None)); hs.location = R.HOUSE
    def box(x0, x1, y0, y1, z0, z1, m):
        v = [(x, y, z) for z in (z0, z1) for y in (y0, y1) for x in (x0, x1)]; me = D.meshes.new("b"); me.from_pydata(v, [], [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)]); o = ob("b", me, m); o.parent = hs; return o
    box(-3, 3, -3.4, 3.4, -5, 2.6, wl); me = D.meshes.new("g"); me.from_pydata([(-3, -3.4, 2.6), (3, -3.4, 2.6), (0, -3.4, 4.75), (-3, 3.4, 2.6), (3, 3.4, 2.6), (0, 3.4, 4.75)], [], [(0, 1, 2), (3, 5, 4), (0, 2, 5, 3), (1, 4, 5, 2)]); g_ = ob("gable", me, wl); g_.parent = hs
    me = D.meshes.new("rf"); me.from_pydata([(-3.5, -3.8, 2.35), (0, -3.8, 5.0), (3.5, -3.8, 2.35), (-3.5, 3.8, 2.35), (0, 3.8, 5.0), (3.5, 3.8, 2.35), (-3.3, -3.8, 2.2), (0, -3.8, 4.75), (3.3, -3.8, 2.2)], [], [(0, 1, 4, 3), (1, 2, 5, 4), (0, 6, 7, 1), (1, 7, 8, 2)]); o = ob("roof", me, rf); o.parent = hs
    for zz in (-3.6, -1.1, 1.3):
        for xx in (-1.75, 1.75) + (() if zz < -3 else (0,)):
            box(xx - .62, xx + .62, -3.5, -3.42, zz - .78, zz + .78, wt); box(xx - .5, xx + .5, -3.56, -3.5, zz - .66, zz + .66, gl)
    box(-.55, .55, -3.55, -3.42, -5, -2.7, rf)
    for i in fr:
        t = i / R.FPS; put_cam(cam, R.cam(T, i), i); hs.rotation_euler = (0, 0, math.radians(-14 + 3 * (t - T.tC))); key(hs, "rotation_euler", i)
    print("rocks", cnt); return sc

def build_D(fr):
    sc, cam, w = clear(); tc = w("TexCoord"); w.surf(w("Emission", {0: (.85, .9, 1, 1), 1: stars(w, tc.outputs["Generated"], 280, 3.5)}))
    S = saturn(R.R_SAT / 1000); place_saturn(S, R.D_SAT, R.D_POLE, 2.2); sun(R.D_SUN, 4.2, ang=.5)
    em = M("earth"); uv = em("TexCoord"); t = em.img(f"{TEX}/earth/color.png", uv.outputs["UV"]); g = em("HueSaturation", {"Saturation": 1.2, "Value": 1.5, "Color": t.outputs[0]}); sp = em("SeparateColor", {0: t.outputs[0]})
    wat = em.math("GREATER_THAN", em.math("SUBTRACT", sp.outputs[2], sp.outputs[0]), .012); ro = em.math("SUBTRACT", .85, em.math("MULTIPLY", wat, .5)); em.surf(em("BsdfPrincipled", {"Base Color": g, "Roughness": ro, "Specular IOR Level": .35}))
    earth = sphere("earth", R.RE, em, 192, 96)
    cm = M("clouds"); cu = cm("TexCoord"); ct = cm.img(f"{TEX}/earth/clouds_seamless.png", cu.outputs["UV"]); cm.surf(cm("MixShader", {0: cm.math("MULTIPLY", ct.outputs[1], .85), 1: cm("BsdfTransparent"), 2: cm("BsdfDiffuse", {0: (.95, .95, .95, 1)})})); clouds = sphere("clouds", R.RE * 1.006, cm, 128, 64); crig = link(D.objects.new("crig", None)); clouds.parent = crig
    # atmosphere: sun-facing limb haze
    am = M("air"); gg = am("NewGeometry"); lw = am("LayerWeight", {0: .5}); dt = am("VectorMath", {0: gg.outputs["Normal"]}, operation="DOT_PRODUCT"); am.put(dt.inputs[1], tuple(R.D_SUN)); li = am.math("MULTIPLY", am.math("ADD", dt.outputs["Value"], .25), .8, clamp=True)
    fc = lw.outputs["Facing"]; edge = am.ramp(fc, [(.0, (0, 0, 0)), (.45, (.05, .05, .05)), (.80, (.62, .62, .62)), (.90, (.25, .25, .25)), (1., (0, 0, 0))]); am.surf(am("AddShader", {0: am("BsdfTransparent"), 1: am("Emission", {0: (.22, .48, 1, 1), 1: am.math("MULTIPLY", am.math("MULTIPLY", edge, li), .75)})})); air = sphere("air", R.RE * 1.05, am, 128, 64)
    # ocean drawn out toward and away from Saturn (exaggerated): blue shell, land shows through
    om = M("ocean"); ol = om("LayerWeight", {0: .35}); on = om("TexNoise", {0: om("TexCoord").outputs["Object"], 2: 7., 3: 8}); ob_ = om("Bump", {"Strength": .12, "Height": on.outputs[0]}); wa = om("BsdfPrincipled", {"Base Color": (.012, .13, .36, 1), "Roughness": .22, "Normal": ob_, "Emission Color": (.01, .10, .32, 1), "Emission Strength": .22})
    ov = om.value("op"); al = om.math("MULTIPLY", om.math("ADD", .30, om.math("MULTIPLY", ol.outputs["Facing"], .75)), ov.outputs[0], clamp=True); om.surf(om("MixShader", {0: al, 1: om("BsdfTransparent"), 2: wa})); ocean = sphere("ocean", R.RE, om, 192, 96)
    im = M("icemoon"); it = im.img(f"{TEX}/rhea/color.png", im("TexCoord").outputs["UV"]); im.surf(im("BsdfDiffuse", {0: im("HueSaturation", {"Value": 1.5, "Color": it.outputs[0]})}))
    for nme, rr in (("ENCELADUS", .252), ("TETHYS", .531), ("DIONE", .561), ("RHEA", .763)): o = sphere(nme, rr, im, 32, 16); o.location = R.moon_orbit(nme, R.MOON_PH[nme])
    for i in fr:
        t = i / R.FPS; put_cam(cam, R.cam(T, i), i); rot = 1.9 + .10 * (t - T.tD)
        for o, x in ((earth, 0), (clouds, .03 * (t - T.tD))): o.rotation_euler = (math.radians(10), math.radians(-20), rot + x); key(o, "rotation_euler", i)
        b = R.bulge(T, t); ocean.scale = (1.004 + b, 1.004, 1.004); key(ocean, "scale", i); ov.outputs[0].default_value = R.clamp(b / .02) * .95; ov.outputs[0].keyframe_insert("default_value", frame=i)
        air.scale = (1 + b * .9, 1, 1); key(air, "scale", i)
        k = 1 - .75 * R.clamp(b / .3); crig.scale = (1 + b * 1.01, 1.001, 1.001); key(crig, "scale", i)
    return sc

BUILD = {"A": build_A, "C": build_C, "D": build_D}
for shot in "ACD":
    todo = [i for i in frames if T.shot(i) == shot]
    if not todo: continue
    if hasattr(put_cam, "q"): del put_cam.q
    lo, hi = T.cuts[shot]; near = sorted({j for i in todo for j in (i - 1, i, i + 1) if lo <= j < hi})
    sc = BUILD[shot](near)
    for i in todo:
        sc.frame_set(i); sc.render.filepath = os.path.abspath(f"{a.out}/{i:05d}.png")
        if not os.path.exists(sc.render.filepath): bpy.ops.render.render(write_still=True); print("frame", i, flush=True)
