"""Mocap retarget (CMU, BVH) onto the MPFB default rig, plus look-at, blink, hand IK and finger curl. World-space, per frame."""
import bpy,math,numpy as np
from mathutils import Matrix,Vector,Quaternion
import bvh
SIDE={'L':'Left','R':'Right'}
MAP=[("root","Hips"),("spine05","Hips"),("spine04","LowerBack"),("spine03","Spine"),("spine02","Spine1"),("spine01","Spine1")]
for s,S in SIDE.items():
    MAP+=[(f"pelvis.{s}","Hips"),(f"upperleg01.{s}",S+"UpLeg"),(f"upperleg02.{s}",S+"UpLeg"),(f"lowerleg01.{s}",S+"Leg"),(f"lowerleg02.{s}",S+"Leg"),(f"foot.{s}",S+"Foot"),
      (f"clavicle.{s}",S+"Shoulder"),(f"shoulder01.{s}",S+"Shoulder"),(f"upperarm01.{s}",S+"Arm"),(f"upperarm02.{s}",S+"Arm"),(f"lowerarm01.{s}",S+"ForeArm"),(f"lowerarm02.{s}",S+"ForeArm"),(f"wrist.{s}",S+"Hand")]
MAP+=[("neck01","Neck"),("neck02","Neck"),("neck03","Neck1"),("head","Head")]
SEG={}   # target segment (from,to) vs source segment (from,to) to align rest poses
for s,S in SIDE.items():
    for b in("upperarm01","upperarm02"): SEG[f"{b}.{s}"]=((f"upperarm01.{s}",f"lowerarm01.{s}"),(S+"Arm",S+"ForeArm"))
    for b in("lowerarm01","lowerarm02","wrist"): SEG[f"{b}.{s}"]=((f"lowerarm01.{s}",f"wrist.{s}"),(S+"ForeArm",S+"Hand"))
    for b in("upperleg01","upperleg02"): SEG[f"{b}.{s}"]=((f"upperleg01.{s}",f"lowerleg01.{s}"),(S+"UpLeg",S+"Leg"))
    for b in("lowerleg01","lowerleg02"): SEG[f"{b}.{s}"]=((f"lowerleg01.{s}",f"foot.{s}"),(S+"Leg",S+"Foot"))
CACHE={}
def clip(n,d):
    if n not in CACHE: CACHE[n]=bvh.load(f"{d}/{n}.bvh")
    return CACHE[n]
class Actor:
    def __init__(s,arm,bvhdir):
        s.o=arm; s.d=bvhdir; s.rest={b.name:b.matrix_local.copy() for b in arm.data.bones}; s.body=bpy.data.objects.get(arm.name+".body")
        for pb in arm.pose.bones: pb.rotation_mode='QUATERNION'
        s.order=[b.name for b in arm.data.bones]   # parents come first
        s.A={}
        s.hip=s.rest["root"].translation.copy(); s.leg=(s.rest["upperleg01.L"].translation-s.rest["foot.L"].translation).length
        s.src=dict(MAP); s.k=0
    def align(s,names,P0):
        A={}
        for b,(t,q) in SEG.items():
            v=s.rest[t[1]].translation-s.rest[t[0]].translation; w=Vector(P0[names.index(q[1])]-P0[names.index(q[0])]); A[b]=v.rotation_difference(w).to_matrix()
        return A
    def pose(s,name,f,facing=None,mix=None):
        """Global armature-space rotation per bone from clip frame f (float). facing: yaw (rad) the hips should have on average (clip yaw removed)."""
        n,par,G,P=clip(name,s.d); f=max(1,min(len(G)-1.001,f)); i=int(f); a=f-i
        A=s.align(n,P[0]); D={}
        yaw=0
        if facing is not None:
            h=np.mean([ (G[k,0]@G[0,0].T)@np.array([0,-1,0.]) for k in range(1,len(G),6)],0) if facing[1] is None else (G[int(facing[1]),0]@G[0,0].T)@np.array([0,-1,0.])
            yaw=facing[0]-math.atan2(h[0],-h[1])
        Z=Matrix.Rotation(yaw,3,'Z')
        for j,nm in enumerate(n):
            R0=Matrix(G[0,j]); q0=(Matrix(G[i,j])@R0.transposed()).to_quaternion(); q1=(Matrix(G[i+1,j])@R0.transposed()).to_quaternion(); D[nm]=Z@q0.slerp(q1,a).to_matrix()
        hip=Vector(P[i,0]*(1-a)+P[i+1,0]*a); hip0=Vector(P[1,0]); k=s.leg/np.linalg.norm(P[0,n.index("LeftUpLeg")]-P[0,n.index("LeftFoot")])
        return dict(rot={b:D[src]@A.get(b,Matrix.Identity(3)) for b,src in MAP},hip=Z@(hip*k),k=k)
    def apply(s,p,loc,yaw=0.,offs=None,scale_xy=1.,ground=True,look=None,look_w=1.,eye_t=None,blink=0.,arm=None,curl=.35,breath=0.,basis=None):
        """loc: world position under the hips; offs: {bone: Matrix3 extra global rotation}; look: world target for head; eye_t: world target for eyes;
        arm: {'R':(world target for the wrist, weight, elbow pole vec)}; basis: Matrix3 to tilt the whole body with the deck."""
        o=s.o; B=basis or Matrix.Identity(3); o.matrix_world=Matrix.Translation(loc)@B.to_4x4(); pose={}
        inv=o.matrix_world.inverted(); offs=offs or {}
        lk=inv@Vector(look) if look is not None else None
        for b in s.order:
            r=s.rest[b]; pb=o.pose.bones[b]; par=o.data.bones[b].parent
            pr=pose[par.name]@s.rest[par.name].inverted()@r if par else r.copy()
            if b in p['rot']:
                R=(p['rot'][b]@r.to_3x3()); 
                if b in offs: R=offs[b]@R
                if b=='spine02' and breath: R=Matrix.Rotation(-breath*.02,3,'X')@R
                m=R.to_4x4(); m.translation=Vector((0,0,p['hip'].z)) if b=='root' else pr.translation
                if b in('neck02','neck03','head') and lk is not None:
                    w={'neck02':.25,'neck03':.35,'head':1.}[b]*look_w
                    fw=(m.to_3x3()@r.to_3x3().inverted())@Vector((0,-1,0)); to=(lk-(m.translation+Vector((0,0,.08 if b=='head' else .2)))).normalized()
                    q=Quaternion().slerp(fw.rotation_difference(to),w); t=m.translation.copy(); m=(q.to_matrix()@m.to_3x3()).to_4x4(); m.translation=t
                    if b=='head':   # keep the head upright: remove roll picked up by the look-at
                        x=(m.to_3x3()@r.to_3x3().inverted()); f=x@Vector((0,-1,0)); u=x@Vector((0,0,1)); up=(Vector((0,0,1))-f*f.z).normalized(); 
                        q=Quaternion().slerp(u.rotation_difference((up*.8+u*.2).normalized()),look_w); t=m.translation.copy(); m=(q.to_matrix()@m.to_3x3()).to_4x4(); m.translation=t
            else: m=pr
            if b.startswith('finger') and curl:
                sd=1 if b.endswith('.L') else -1; k=curl*(.55 if b.startswith('finger1') else 1)
                m=m@Matrix.Rotation(k*.0,4,'X'); 
            pose[b]=m
        if ground:   # lowest foot on the deck
            z=min((pose[f"foot.{x}"].translation.z-s.rest[f"foot.{x}"].translation.z) for x in 'LR'); 
            for b in pose: pose[b].translation.z-=z
        if arm:
            for x,(tw,w,pole) in arm.items():
                if w<=0: continue
                ch=[f"upperarm01.{x}",f"upperarm02.{x}",f"lowerarm01.{x}",f"lowerarm02.{x}",f"wrist.{x}"]
                S=pose[ch[0]].translation.copy(); E=pose[ch[2]].translation.copy(); H=pose[ch[4]].translation.copy(); T=H.lerp(inv@Vector(tw),w)
                a=(E-S).length;c=(H-E).length; d=min((T-S).length,(a+c)*.995); n=(T-S).normalized(); T=S+n*d
                ca=(a*a+d*d-c*c)/(2*a*d); pv=(Vector(pole)-n*Vector(pole).dot(n)).normalized(); E2=S+n*(a*ca)+pv*(a*math.sqrt(max(0,1-ca*ca)))
                q1=(E-S).rotation_difference(E2-S); q2=(H-E).rotation_difference(T-E2)
                old={b:pose[b].copy() for b in s.order if b.endswith('.'+x) and (b in ch or b.startswith(('finger','metacarpal')))}
                for b,m in old.items():
                    if b in ch[:2]: q,O,N=q1,S,S
                    else: q,O,N=q2,E,E2
                    r=(q.to_matrix()@m.to_3x3()).to_4x4(); r.translation=N+q.to_matrix()@(m.translation-O); pose[b]=r
        # eyes
        if eye_t is not None:
            et=inv@Vector(eye_t)
            for x in 'LR':
                b=f"eye.{x}"; m=pose[b]; fw=(pose['head'].to_3x3()@s.rest['head'].to_3x3().inverted())@Vector((0,-1,0)); to=(et-m.translation).normalized(); q=fw.rotation_difference(to)
                if q.angle>.40: q=Quaternion(q.axis,.40)
                base=(pose['head'].to_3x3()@s.rest['head'].to_3x3().inverted())@s.rest[b].to_3x3(); t=m.translation.copy(); m=(q.to_matrix()@base).to_4x4(); m.translation=t; pose[b]=m
        for b in s.order:
            par=o.data.bones[b].parent; r=s.rest[b]
            loc_m=(r.inverted()@s.rest[par.name]@pose[par.name].inverted()@pose[b]) if par else r.inverted()@pose[b]
            pb=o.pose.bones[b]; pb.location=loc_m.translation; pb.rotation_quaternion=loc_m.to_quaternion()
            if b.startswith('finger') and not b.endswith(('.X',)):
                pass
        s.fingers(curl); s.lids(blink); s.last=pose
    def headpos(s):
        m=s.last['head']; r=s.rest['head']; R=m.to_3x3()@r.to_3x3().inverted(); return s.o.matrix_world@(m.translation+R@Vector((0,-.05,.085)))
    def fingers(s,c):
        for x in 'LR':
            for i in range(1,6):
                for j in (1,2,3):
                    b=f"finger{i}-{j}.{x}"; pb=s.o.pose.bones[b]
                    ax=s.curl_axis(b); k=c*({1:.35,2:.8,3:.95,4:1.05,5:1.15}[i])*({1:.8,2:1.2,3:.9}[j]); pb.rotation_quaternion=pb.rotation_quaternion@Quaternion(ax,k)
    def curl_axis(s,b):
        if not hasattr(s,'_ax'): s._ax={}
        if b not in s._ax:   # bend towards the palm: axis = finger dir x palm normal, in the bone's own space
            x=b[-1]; w=s.rest[f"wrist.{x}"].translation; k1=s.rest[f"finger2-1.{x}"].translation; k2=s.rest[f"finger5-1.{x}"].translation
            pn=(k1-w).cross(k2-w).normalized();  pn=pn if x=='L' else -pn   # palm normal
            if s.PALM<0: pn=-pn
            r=s.rest[b].to_3x3(); d=r@Vector((0,1,0)); s._ax[b]=(r.inverted()@d.cross(pn)).normalized()
        return s._ax[b]
    PALM=-1
    def lids(s,k):
        for x in 'LR':
            for b,a in (("orbicularis03",1.),("orbicularis04",-.25)):
                pb=s.o.pose.bones[f"{b}.{x}"]; r=s.rest[pb.name].to_3x3(); ax=r.inverted()@Vector((1,0,0)); pb.rotation_quaternion=Quaternion(ax,k*a*s.LID)
    LID=.55
    def face(s,**k):
        kb=s.body.data.shape_keys.key_blocks
        for n,v in k.items():
            for nm in ([f"x-{n}"] if f"x-{n}" in kb else [f"x-{n.replace('_','-')}"] ) if '*' not in n else []: kb[nm].value=v
