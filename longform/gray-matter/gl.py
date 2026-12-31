"""Small headless 3D renderer (moderngl, EGL/llvmpipe). Opaque tissue + additive x-ray glass + screen-space AO + glow.
Every frame is a pure function of the state passed in."""
import math

import moderngl
import numpy as np

W, H = 1920, 1080
SW, SH = 2400, 1350   # supersampled scene, filtered down

VS = """
#version 330
uniform mat4 u_vp; uniform vec3 u_pivot, u_scale, u_offset; uniform float u_rot, u_dz, u_z0, u_z1;
in vec3 in_pos; in vec3 in_nrm; in float in_u;
out vec3 v_pos; out vec3 v_nrm; out vec3 v_obj; out float v_u;
void main(){
  vec3 p = in_pos; vec3 n = in_nrm;
  p = u_pivot + (p - u_pivot) * u_scale;
  if (u_rot != 0.0) { float c = cos(u_rot), s = sin(u_rot); mat3 R = mat3(1,0,0, 0,c,s, 0,-s,c); p = u_pivot + R*(p-u_pivot); n = R*n; }
  if (u_dz != 0.0) p.z += u_dz * smoothstep(u_z0, u_z1, in_pos.z);
  p += u_offset;
  v_pos = p; v_nrm = n / u_scale; v_obj = in_pos; v_u = in_u;
  gl_Position = u_vp * vec4(p, 1.0);
}
"""

FS_SOLID = """
#version 330
uniform vec3 u_eye, u_color, u_glowc, u_fog; uniform float u_alpha, u_glow, u_tex, u_fnear, u_ffar, u_time, u_pulse, u_cut;
uniform vec3 u_center;
in vec3 v_pos; in vec3 v_nrm; in vec3 v_obj; in float v_u; out vec4 f;
float h(vec3 p){ p = fract(p*0.3183099 + .1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise(vec3 x){ vec3 i=floor(x), k=fract(x); k=k*k*(3.0-2.0*k);
  return mix(mix(mix(h(i),h(i+vec3(1,0,0)),k.x), mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),k.x),k.y),
             mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),k.x), mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),k.x),k.y),k.z); }
void main(){
  vec3 V = normalize(u_eye - v_pos), N = normalize(v_nrm);
  if (dot(N,V) < 0.0) N = -N;
  vec3 base = u_color; float bump = 0.0;
  if (u_tex > 0.5 && u_tex < 1.5) { float m = noise(v_obj*1.7)*.6 + noise(v_obj*5.0)*.4; base *= 0.82 + 0.36*m; bump = noise(v_obj*7.0); }
  else if (u_tex > 1.5 && u_tex < 2.5) { float a = atan(v_obj.y - u_center.y, v_obj.x - u_center.x);
    float s = noise(vec3(a*38.0, length(v_obj.xy - u_center.xy)*0.35, v_obj.z*0.4)); base *= 0.70 + 0.62*s; bump = s; }
  else if (u_tex > 2.5) { float m = noise(v_obj*3.0)*.5 + noise(v_obj*11.0)*.5; base *= 0.86 + 0.28*m; bump = m; }
  if (bump > 0.0) N = normalize(N + 0.35*(vec3(noise(v_obj*6.0+3.1), noise(v_obj*6.0+11.7), noise(v_obj*6.0+27.3))-0.5));
  vec3 F = V; vec3 right = normalize(cross(F, vec3(0,0,1))); vec3 up = cross(right, F);
  vec3 L = normalize(F*0.55 - right*0.65 + up*0.62);
  vec3 L2 = normalize(F*0.3 + right*0.9 - up*0.15);
  float d = clamp((dot(N,L)+0.35)/1.35, 0.0, 1.0); d *= d;
  float d2 = clamp(dot(N,L2), 0.0, 1.0);
  vec3 amb = mix(vec3(0.07,0.075,0.11), vec3(0.30,0.33,0.38), N.z*0.5+0.5);
  vec3 c = base*(amb + d*vec3(1.18,1.08,0.98) + d2*vec3(0.10,0.18,0.30));
  c += vec3(0.20)*pow(clamp(dot(reflect(-L,N),V),0.0,1.0), 24.0);
  c += vec3(0.16,0.42,0.52)*pow(1.0-clamp(dot(N,V),0.0,1.0), 3.0)*0.85;
  float pl = 0.0;
  if (u_pulse > 0.0) { float x = fract(v_u*3.0 - u_time*0.9); pl = exp(-pow((x-0.5)*7.0, 2.0))*u_pulse; }
  c += u_glowc*(u_glow*0.55 + u_glow*0.6*pow(1.0-clamp(dot(N,V),0.0,1.0),1.5) + pl*1.3);
  float fog = clamp((length(u_eye - v_pos)-u_fnear)/(u_ffar-u_fnear), 0.0, 1.0);
  c = mix(c, u_fog, fog*0.75);
  f = vec4(c, u_alpha);
}
"""

FS_GLASS = """
#version 330
uniform vec3 u_eye, u_color, u_glowc; uniform float u_alpha, u_glow, u_time, u_pulse, u_fnear, u_ffar;
in vec3 v_pos; in vec3 v_nrm; in vec3 v_obj; in float v_u; out vec4 f;
void main(){
  vec3 V = normalize(u_eye - v_pos), N = normalize(v_nrm);
  float nv = abs(dot(N,V));
  float rim = pow(1.0-nv, 2.6);
  float fog = clamp((length(u_eye - v_pos)-u_fnear)/(u_ffar-u_fnear), 0.0, 1.0);
  vec3 c = u_color*(0.022 + 0.50*rim) + u_glowc*u_glow*(0.05+0.25*rim);
  float pl = 0.0;
  if (u_pulse > 0.0) { float x = fract(v_u*3.0 - u_time*0.9); pl = exp(-pow((x-0.5)*7.0, 2.0))*u_pulse; }
  c += u_glowc*pl*0.6;
  f = vec4(c*u_alpha*(1.0-fog*0.7), 1.0);
}
"""

VS_Q = """
#version 330
out vec2 uv; void main(){ vec2 p = vec2((gl_VertexID<<1)&2, gl_VertexID&2); uv = p; gl_Position = vec4(p*2.0-1.0, 0.0, 1.0); }
"""

FS_BG = """
#version 330
uniform vec3 u_a, u_b; uniform float u_time; in vec2 uv; out vec4 f;
void main(){ vec2 q = (uv - vec2(0.55,0.55))*vec2(1.78,1.0);
  float r = length(q); vec3 c = mix(u_a, u_b, smoothstep(0.0, 1.15, r));
  float g = abs(fract((uv.y*9.0))-0.5); c += vec3(0.006,0.010,0.013)*smoothstep(0.485,0.5,g);
  g = abs(fract((uv.x*16.0 + 0.02*sin(u_time*0.1)))-0.5); c += vec3(0.006,0.010,0.013)*smoothstep(0.485,0.5,g);
  f = vec4(c,1.0); }
"""

FS_AO = """
#version 330
uniform sampler2D u_col, u_dep; uniform float u_n, u_f; in vec2 uv; out vec4 f;
float lin(float d){ return 2.0*u_n*u_f/(u_f+u_n-(d*2.0-1.0)*(u_f-u_n)); }
void main(){
  vec3 c = texture(u_col, uv).rgb; float d = texture(u_dep, uv).r;
  if (d < 1.0) { float z = lin(d); float occ = 0.0; float rad = 46.0/z;
    for (int i=0;i<12;i++){ float a = float(i)*2.39996; float r = (float(i)+1.0)/12.0;
      vec2 o = vec2(cos(a), sin(a)*1.778)*r*rad*0.012; float zs = lin(texture(u_dep, uv+o).r);
      float dz = z - zs; occ += clamp(dz/1.6,0.0,1.0)*(1.0-smoothstep(3.0,9.0,dz)); }
    c *= 1.0 - 0.62*occ/12.0; }
  f = vec4(c,1.0); }
"""

FS_BLUR = """
#version 330
uniform sampler2D u_tex; uniform vec2 u_dir; uniform float u_th; in vec2 uv; out vec4 f;
void main(){ float w[5] = float[](0.227,0.194,0.121,0.054,0.016); vec3 s = max(texture(u_tex,uv).rgb-u_th,0.0)*w[0];
  for(int i=1;i<5;i++){ s += max(texture(u_tex,uv+u_dir*float(i)).rgb-u_th,0.0)*w[i]; s += max(texture(u_tex,uv-u_dir*float(i)).rgb-u_th,0.0)*w[i]; }
  f = vec4(s,1.0); }
"""

FS_OUT = """
#version 330
uniform sampler2D u_tex, u_bloom; uniform float u_dim, u_time, u_fade; in vec2 uv; out vec4 f;
void main(){ vec3 c = texture(u_tex, uv).rgb + texture(u_bloom, uv).rgb*0.85;
  c = c/(1.0+max(c-0.85,0.0));
  c *= u_dim;
  vec2 q = uv-0.5; c *= 1.0 - 0.42*dot(q,q)*1.6;
  float n = fract(sin(dot(uv*vec2(1920.0,1080.0)+fract(u_time)*91.7, vec2(12.9898,78.233)))*43758.5453);
  c += (n-0.5)*0.012;
  f = vec4(clamp(c*u_fade,0.0,1.0),1.0); }
"""

VS_PT = """
#version 330
uniform mat4 u_vp; uniform float u_px; in vec3 in_pos; in vec4 in_col; in float in_size; out vec4 v_c;
void main(){ gl_Position = u_vp*vec4(in_pos,1.0); gl_PointSize = in_size*u_px/gl_Position.w; v_c = in_col; }
"""
FS_PT = """
#version 330
in vec4 v_c; out vec4 f; void main(){ vec2 q = gl_PointCoord-0.5; float r = length(q)*2.0;
  if (r>1.0) discard; float a = exp(-r*r*3.0); f = vec4(v_c.rgb*v_c.a*a, 1.0); }
"""


def look_at(eye, target, up=(0, 0, 1)):
    f = target - eye
    f /= np.linalg.norm(f)
    s = np.cross(f, up)
    s /= np.linalg.norm(s)
    u = np.cross(s, f)
    m = np.eye(4)
    m[0, :3], m[1, :3], m[2, :3] = s, u, -f
    m[:3, 3] = -m[:3, :3] @ eye
    return m


def perspective(fovy, aspect, n, f):
    t = 1 / math.tan(math.radians(fovy) / 2)
    m = np.zeros((4, 4))
    m[0, 0], m[1, 1] = t / aspect, t
    m[2, 2], m[2, 3], m[3, 2] = (f + n) / (n - f), 2 * f * n / (n - f), -1
    return m


class Camera:
    """orbit camera: target (cm), distance, azimuth (deg, 0 = facing the person), elevation; shift = screen-space pan of the subject."""

    def __init__(self, target, dist, az, el, fov=28.0, shift=(0.0, 0.0)):
        self.target = np.asarray(target, float)
        a, e = math.radians(az), math.radians(el)
        self.eye = self.target + dist * np.array([math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)])
        self.n, self.f, self.dist = max(1.0, dist * 0.2), dist * 4 + 200, dist
        P = perspective(fov, W / H, self.n, self.f)
        P[0, 2] -= shift[0]
        P[1, 2] -= shift[1]
        self.vp = P @ look_at(self.eye.copy(), self.target.copy())

    def project(self, p):
        q = self.vp @ np.array([p[0], p[1], p[2], 1.0])
        return ((q[0] / q[3] * 0.5 + 0.5) * W, (0.5 - q[1] / q[3] * 0.5) * H)


class Renderer:
    def __init__(self):
        self.ctx = moderngl.create_context(standalone=True, backend="egl")
        c = self.ctx
        print("GL", c.info["GL_RENDERER"], c.info["GL_VERSION"])
        self.solid = c.program(vertex_shader=VS, fragment_shader=FS_SOLID)
        self.glass = c.program(vertex_shader=VS, fragment_shader=FS_GLASS)
        q = lambda fs: c.program(vertex_shader=VS_Q, fragment_shader=fs)
        self.bg, self.ao, self.blur, self.out = q(FS_BG), q(FS_AO), q(FS_BLUR), q(FS_OUT)
        self.pt = c.program(vertex_shader=VS_PT, fragment_shader=FS_PT)
        self.quad = {p: c.vertex_array(p, []) for p in (self.bg, self.ao, self.blur, self.out)}

        def tex(size, comps=3, dtype="f2"):
            t = c.texture(size, comps, dtype=dtype)
            t.repeat_x = t.repeat_y = False
            return t

        self.col = tex((SW, SH))
        self.dep = c.depth_texture((SW, SH))
        self.dep.compare_func = ""
        self.scene = c.framebuffer([self.col], self.dep)
        self.comp_t = tex((SW, SH))
        self.comp = c.framebuffer([self.comp_t], self.dep)
        self.comp_nod = c.framebuffer([self.comp_t])
        self.b1t, self.b2t = tex((SW // 5, SH // 5)), tex((SW // 5, SH // 5))
        self.b1, self.b2 = c.framebuffer([self.b1t]), c.framebuffer([self.b2t])
        self.final = c.framebuffer([c.texture((W, H), 3)])
        self.meshes = {}

    def add(self, name, v, n, f, u=None):
        if u is None:
            u = np.zeros(len(v))
        data = np.hstack([v, n, u[:, None]]).astype("f4")
        vbo = self.ctx.buffer(data.tobytes())
        ibo = self.ctx.buffer(np.asarray(f, "i4").tobytes())
        fmt = [(vbo, "3f 3f 1f", "in_pos", "in_nrm", "in_u")]
        self.meshes[name] = {
            "solid": self.ctx.vertex_array(self.solid, fmt, ibo, skip_errors=True),
            "glass": self.ctx.vertex_array(self.glass, fmt, ibo, skip_errors=True),
            "center": (v.min(0) + v.max(0)) / 2, "vbo": vbo, "ibo": ibo,
        }

    @staticmethod
    def _u(prog, name, val):
        if name in prog:
            u = prog[name]
            u.value = tuple(float(x) for x in val) if isinstance(val, (tuple, list, np.ndarray)) else float(val)

    def _draw(self, prog, key, name, it):
        u = self._u
        u(prog, "u_color", it.get("color", (0.8, 0.8, 0.8)))
        u(prog, "u_glowc", it.get("glowc", (1.0, 0.6, 0.2)))
        u(prog, "u_glow", it.get("glow", 0.0))
        u(prog, "u_pulse", it.get("pulse", 0.0))
        u(prog, "u_tex", it.get("tex", 0.0))
        u(prog, "u_center", self.meshes[name]["center"])
        d = it.get("deform", {})
        u(prog, "u_pivot", d.get("pivot", (0, 0, 0)))
        u(prog, "u_scale", d.get("scale", (1, 1, 1)))
        u(prog, "u_offset", d.get("offset", (0, 0, 0)))
        u(prog, "u_rot", d.get("rot", 0.0))
        u(prog, "u_dz", d.get("dz", 0.0))
        u(prog, "u_z0", d.get("z0", 0.0))
        u(prog, "u_z1", d.get("z1", 1.0))
        self.meshes[name][key].render()

    def draw(self, cam, items, points=None, t=0.0, dim=1.0, fade=1.0, bg=((0.075, 0.115, 0.165), (0.016, 0.022, 0.038))):
        """items: {mesh: {solid: 0..1, glass: 0..1, color, glow, glowc, pulse, tex, deform}}"""
        c, u = self.ctx, self._u
        vp = tuple(cam.vp.T.astype("f4").ravel())
        for p in (self.solid, self.glass):
            p["u_vp"].value = vp
            u(p, "u_eye", cam.eye)
            u(p, "u_time", t)
            u(p, "u_fnear", cam.dist * 0.85)
            u(p, "u_ffar", cam.dist * 1.9)
        u(self.solid, "u_fog", bg[1])
        # opaque tissue
        self.scene.use()
        c.disable(moderngl.BLEND)
        self.scene.clear(0, 0, 0, 0, depth=1.0)
        c.disable(moderngl.DEPTH_TEST)
        u(self.bg, "u_a", bg[0]); u(self.bg, "u_b", bg[1]); u(self.bg, "u_time", t)
        self.quad[self.bg].render(vertices=3)
        c.enable(moderngl.DEPTH_TEST)
        solids = [(n, i) for n, i in items.items() if i.get("solid", 0) > 0.004]
        for n, i in solids:
            if i["solid"] >= 0.996:
                u(self.solid, "u_alpha", 1.0)
                self._draw(self.solid, "solid", n, i)
        c.enable(moderngl.BLEND)
        c.blend_func = moderngl.SRC_ALPHA, moderngl.ONE_MINUS_SRC_ALPHA
        fading = [(n, i) for n, i in solids if i["solid"] < 0.996]
        fading.sort(key=lambda x: -np.linalg.norm(self.meshes[x[0]]["center"] - cam.eye))
        for n, i in fading:
            u(self.solid, "u_alpha", i["solid"])
            self._draw(self.solid, "solid", n, i)
        c.disable(moderngl.BLEND)
        # AO composite (depth buffer is shared, so sample it while writing to a framebuffer without depth)
        self.comp_nod.use()
        c.disable(moderngl.DEPTH_TEST)
        self.col.use(0); self.dep.use(1)
        self.ao["u_col"].value = 0; self.ao["u_dep"].value = 1
        u(self.ao, "u_n", cam.n); u(self.ao, "u_f", cam.f)
        self.quad[self.ao].render(vertices=3)
        # x-ray glass + particles, additive, depth tested against tissue, no depth write
        self.comp.use()
        c.enable(moderngl.DEPTH_TEST | moderngl.BLEND)
        self.comp.depth_mask = False
        c.blend_func = moderngl.ONE, moderngl.ONE
        for n, i in items.items():
            if i.get("glass", 0) > 0.004:
                u(self.glass, "u_alpha", i["glass"])
                self._draw(self.glass, "glass", n, i)
        if points is not None and len(points):
            c.enable(moderngl.PROGRAM_POINT_SIZE)
            self.pt["u_vp"].value = vp
            u(self.pt, "u_px", SH / (2 * math.tan(math.radians(14))))
            vbo = c.buffer(np.asarray(points, "f4").tobytes())
            vao = c.vertex_array(self.pt, [(vbo, "3f 4f 1f", "in_pos", "in_col", "in_size")])
            vao.render(moderngl.POINTS)
            vao.release(); vbo.release()
        self.comp.depth_mask = True
        c.disable(moderngl.BLEND | moderngl.DEPTH_TEST)
        # glow
        self.b1.use(); self.comp_t.use(0)
        self.blur["u_tex"].value = 0
        u(self.blur, "u_th", 0.62); u(self.blur, "u_dir", (5 / SW, 0))
        self.quad[self.blur].render(vertices=3)
        for _ in range(2):
            self.b2.use(); self.b1t.use(0); u(self.blur, "u_th", 0.0); u(self.blur, "u_dir", (0, 6 / SH)); self.quad[self.blur].render(vertices=3)
            self.b1.use(); self.b2t.use(0); u(self.blur, "u_dir", (6 / SW, 0)); self.quad[self.blur].render(vertices=3)
        self.final.use()
        self.comp_t.use(0); self.b1t.use(1)
        self.out["u_tex"].value = 0; self.out["u_bloom"].value = 1
        u(self.out, "u_dim", dim); u(self.out, "u_fade", fade); u(self.out, "u_time", t)
        self.quad[self.out].render(vertices=3)
        a = np.frombuffer(self.final.read(components=3, alignment=1), np.uint8).reshape(H, W, 3)
        return a[::-1]
