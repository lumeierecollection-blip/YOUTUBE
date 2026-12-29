import numpy as np, re
def rx(a,ax):
    c,s=np.cos(a),np.sin(a); R=np.zeros(a.shape+(3,3)); o=np.ones_like(a)
    if ax=='X': R[...,0,0]=o;R[...,1,1]=c;R[...,1,2]=-s;R[...,2,1]=s;R[...,2,2]=c
    if ax=='Y': R[...,1,1]=o;R[...,0,0]=c;R[...,0,2]=s;R[...,2,0]=-s;R[...,2,2]=c
    if ax=='Z': R[...,2,2]=o;R[...,0,0]=c;R[...,0,1]=-s;R[...,1,0]=s;R[...,1,1]=c
    return R
C=np.array([[1,0,0],[0,0,-1],[0,1,0.]])  # BVH (Y up, +Z fwd) -> Blender (Z up, -Y fwd)
def load(path,fps=24,scale=0.05644):  # cgspeed units: inches/0.45 -> m
    L=open(path).read().split("MOTION"); names=[];par=[];off=[];ch=[];st=[];cur=-1
    for ln in L[0].splitlines():
        t=ln.split()
        if not t: continue
        if t[0] in("ROOT","JOINT"): names.append(t[1]);par.append(st[-1] if st else -1);off.append(None);ch.append([]);cur=len(names)-1
        elif t[0]=="End": cur=None
        elif t[0]=="{": st.append(cur if cur is not None else -9)
        elif t[0]=="}": st.pop()
        elif t[0]=="OFFSET" and cur is not None: off[cur]=[float(x) for x in t[1:4]]
        elif t[0]=="CHANNELS": ch[cur]=t[2:]
    m=L[1].strip().splitlines(); D=np.array([[float(x) for x in l.split()] for l in m[2:] if l.strip()])
    ft=float(m[1].split(":")[1]); idx=np.concatenate([[0],np.arange(1,len(D),1/ft/fps).astype(int)]); D=D[idx]
    G=np.zeros((len(D),len(names),3,3));P=np.zeros((len(D),len(names),3)); k=0
    for j,n in enumerate(names):
        R=np.broadcast_to(np.eye(3),(len(D),3,3)); T=np.array(off[j])[None].repeat(len(D),0)
        for c in ch[j]:
            v=D[:,k];k+=1
            if c.endswith("position"): T=T.copy();T[:,"XYZ".index(c[0])]=v if par[j]<0 else T[:,"XYZ".index(c[0])]
            else: R=R@rx(np.radians(v),c[0])
        if par[j]<0: G[:,j]=R;P[:,j]=T
        else: G[:,j]=G[:,par[j]]@R; P[:,j]=P[:,par[j]]+np.einsum('fij,fj->fi',G[:,par[j]],T)
    return names,par,C@G@C.T,(P@C.T)*scale   # frame 0 = T pose
