"""Blender Cycles scenes. python scene.py WORDS TEX OUT --frames a:b [--step n] [--scale %] [--spp n]
TEX = SOLSYS data/textures/bodies (MIT repo ThomasAFink/SOLSYS @839b9249; maps: NASA SVS/USGS and Solar System Scope CC BY 4.0)."""
import argparse, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np
from mathutils import Matrix, Vector, noise
import rsfcam as R
import galaxy as G
import cv2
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

def stars(m, vec, dens=260., gain=1.):
    v = m("TexVoronoi", {0: vec, 2: dens}); p = m.ramp(v.outputs[0], [(0, (1, 1, 1)), (.075, (0, 0, 0))]); w = m("TexWhiteNoise", {0: v.outputs["Position"]}); g = m.math("POWER", w.outputs[0], 4.)
    return m.math("MULTIPLY", m.math("MULTIPLY", p, g), 6. * gain)

def build_A(fr):
    sc, cam, w = clear(); tc = w("TexCoord")
    sp = w("SeparateXYZ", {0: tc.outputs["Generated"]}); grad = w.ramp(w.math("ABSOLUTE", sp.outputs[2]), [(0, (.20, .115, .10)), (.07, (.10, .082, .115)), (.22, (.030, .040, .088)), (.6, (.008, .013, .038))])
    w.surf(w("AddShader", {0: w("Emission", {0: grad, 1: 1.}), 1: w("Emission", {0: (.85, .9, 1, 1), 1: stars(w, tc.outputs["Generated"])})}))
    # sea: displaced grid near the boat, bump to the horizon
    sm = M("sea"); g = sm("NewGeometry"); tv = sm.value("time"); mp = sm("Mapping", {0: g.outputs["Position"], 3: (.16, .42, .3)}); n1 = sm("TexNoise", {0: mp, "Scale": 1.0, "Detail": 7.}, noise_dimensions="4D"); sm.put(n1.inputs["W"], tv)
    mp2 = sm("Mapping", {0: g.outputs["Position"], 3: (1.1, 2.3, 1)}); n2 = sm("TexNoise", {0: mp2, "Scale": 1., "Detail": 5.}, noise_dimensions="4D"); sm.put(n2.inputs["W"], tv)
    hgt = sm.math("ADD", sm.math("MULTIPLY", n1.outputs[0], 1.6), sm.math("MULTIPLY", n2.outputs[0], .28)); bp = sm("Bump", {"Strength": .55, "Distance": 1., "Height": hgt})
    sm.surf(sm("BsdfPrincipled", {"Base Color": (.004, .010, .018, 1), "Roughness": .11, "IOR": 1.33, "Normal": bp}))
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
    # Andromeda at its true angular size: a sheet of light facing the camera
    tex = D.images.new("m31", 1024, 1024, alpha=True, float_buffer=True); tex.pixels.foreach_set(G.sky_texture(cv2).ravel()); tex.pack()
    gm = M("m31"); t_ = gm("TexImage"); t_.image = tex; t_.extension = "CLIP"; gm.put(t_.inputs[0], gm("TexCoord").outputs["UV"])
    gm.surf(gm("AddShader", {0: gm("BsdfTransparent"), 1: gm("Emission", {0: t_.outputs[0], 1: .95})}))
    half = 11600 * math.tan(math.radians(R.M31_DEG / 2)) / .96; m_ = Vector(R.M_AXIS); n_ = Vector(R.A_V).cross(m_).normalized()
    me = D.meshes.new("m31"); me.from_pydata([tuple((-m_ - n_) * half), tuple((m_ - n_) * half), tuple((m_ + n_) * half), tuple((-m_ + n_) * half)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(name="UVMap")
    for k_, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))): uv.data[k_].uv = q
    sky = ob("m31", me, gm); sky.visible_glossy = True
    # six full Moons, true angular size, laid along it
    mm = M("moon"); mt = mm.img(f"{TEX}/moon/color.png", mm("TexCoord").outputs["UV"]); mg = mm("HueSaturation", {"Saturation": .4, "Value": 1., "Color": mt.outputs[0]}); mlw = mm("LayerWeight", {0: .5}); mm.surf(mm("Emission", {0: mg, 1: mm.math("MULTIPLY", 1.5, mm.math("SUBTRACT", 1.12, mm.math("POWER", mlw.outputs["Facing"], 1.6)))}))
    base = sphere("moon0", 1, mm, 48, 24); moons = [base] + [link(base.copy()) for _ in range(R.N_MOONS - 1)]
    rad = 11500 * R.R_MOON / R.D_MOON
    for i in fr:
        t = i / R.FPS; c = R.cam(T, i); put_cam(cam, c, i); sc.frame_set(i)
        tv.outputs[0].default_value = t * .55; tv.outputs[0].keyframe_insert("default_value", frame=i)
        boat.location = (7.2 - .7 * t, 46 + 1.6 * t, .12 * math.sin(1.7 * t)); boat.rotation_euler = (math.radians(1.6) * math.sin(1.9 * t), math.radians(4 + 2.5 * math.sin(1.3 * t)), math.radians(16)); key(boat, "location", i); key(boat, "rotation_euler", i)
        sky.location = Vector(c[0]) + Vector(R.A_V) * 11600; key(sky, "location", i)
        for k, o in enumerate(moons):
            x = R.clamp((t - R.a_moon_t(T, k)) / .16); s_ = rad * (x + .35 * math.sin(math.pi * x)) * (1 - R.ss(t, T.L[2] - .1 + .02 * k, T.L[2] + .2 + .02 * k))
            o.location = Vector(c[0]) + Vector(R.a_moon_dir(k)) * 11500; o.rotation_euler = (0, 0, math.pi); o.scale = (max(s_, 1e-4),) * 3; o.hide_render = s_ < 1e-3; key(o, "location", i); key(o, "scale", i); o.keyframe_insert("hide_render", frame=i)
    return sc

def build_C(fr):
    sc, cam, w = clear(); tc = w("TexCoord"); w.surf(w("Emission", {0: (.85, .9, 1, 1), 1: stars(w, tc.outputs["Generated"], 280, 3.5)}))
    sun(R.D_SUN, 4.2, ang=.5); cam.data.clip_start = .005
    em = M("earth"); uv = em("TexCoord"); t_ = em.img(f"{TEX}/earth/color.png", uv.outputs["UV"]); g = em("HueSaturation", {"Saturation": 1.2, "Value": 1.5, "Color": t_.outputs[0]})
    no = em("TexNoise", {0: uv.outputs["Object"], 2: 14., 3: 10}); bump = em("Bump", {"Strength": .5, "Distance": .03, "Height": no.outputs[0]})
    em.surf(em("BsdfPrincipled", {"Base Color": g, "Roughness": .75, "Normal": bump, "Specular IOR Level": .3})); earth = sphere("earth", R.RE, em, 512, 256)
    cm = M("clouds"); cu = cm("TexCoord"); ct = cm.img(f"{TEX}/earth/clouds_seamless.png", cu.outputs["UV"]); cm.surf(cm("MixShader", {0: cm.math("MULTIPLY", ct.outputs[1], .7), 1: cm("BsdfTransparent"), 2: cm("BsdfDiffuse", {0: (.95, .95, .95, 1)})})); clouds = sphere("clouds", R.RE * 1.0022, cm, 256, 128)
    pm = M("ball"); pm.surf(pm("AddShader", {0: pm("BsdfPrincipled", {"Base Color": (1., .42, .05, 1), "Roughness": .35}), 1: pm("Emission", {0: (1., .45, .06, 1), 1: 1.4})}))
    for u in (0, 1):
        b = sphere(f"ball{u}", .022, pm, 64, 32); b.location = Vector(R.surf(u, .03))
    lm = sun((-.2, .3, .9), .5, (.8, .85, 1), 20)
    for i in fr:
        put_cam(cam, R.cam(T, i), i); earth.rotation_euler = (0, 0, 0)
    return sc

BUILD = {"A": build_A, "C": build_C}
for shot in "AC":
    todo = [i for i in frames if T.shot(i) == shot]
    if not todo: continue
    if hasattr(put_cam, "q"): del put_cam.q
    lo, hi = T.cuts[shot]; near = sorted({j for i in todo for j in (i - 1, i, i + 1) if lo <= j < hi})
    sc = BUILD[shot](near)
    for i in todo:
        sc.frame_set(i); sc.render.filepath = os.path.abspath(f"{a.out}/{i:05d}.png")
        if not os.path.exists(sc.render.filepath): bpy.ops.render.render(write_still=True); print("frame", i, flush=True)
