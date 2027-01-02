// The Last Clause "one street" engine: projected street photographs, paper cut-outs, a splined camera. Everything is a pure function of time.
import * as T from 'three';
export {T};
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,k)=>a+(b-a)*k;
export const seg=(t,a,b)=>clamp((t-a)/(b-a));
export const eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
export const eo=x=>1-Math.pow(1-x,3);
export const eox=x=>x>=1?1:1-Math.pow(2,-10*x);
export const ei=x=>x*x*x;
export const back=(x,s=1.7)=>1+(s+1)*Math.pow(x-1,3)+s*Math.pow(x-1,2);
export const rnd=(s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296})(1906);
export const wob=(t,s,f=1)=>Math.sin(t*f*2.1+s*7.3)*.6+Math.sin(t*f*3.7+s*3.1)*.4;
// keys: [[t, x,y,z, lx,ly,lz, fov, roll]], Hermite with finite-difference tangents; a repeated pose is a hold
export function spline(keys,t){
  const n=keys.length; if(t<=keys[0][0])return keys[0].slice(1); if(t>=keys[n-1][0])return keys[n-1].slice(1);
  let i=0; while(t>keys[i+1][0])i++;
  const a=keys[i],b=keys[i+1],p=keys[i-1],q=keys[i+2],h=b[0]-a[0],u=(t-a[0])/h,u2=u*u,u3=u2*u;
  const tan=(A,B,C,k)=>{ if(!A||!C)return 0; const d1=(B[k]-A[k])/(B[0]-A[0]),d2=(C[k]-B[k])/(C[0]-B[0]); return d1*d2<=0?0:2*d1*d2/(d1+d2)};
  return a.slice(1).map((_,j)=>{const k=j+1,m0=tan(p,a,b,k),m1=tan(a,b,q,k);return(2*u3-3*u2+1)*a[k]+(u3-2*u2+u)*h*m0+(-2*u3+3*u2)*b[k]+(u3-u2)*h*m1});
}
const loader=new T.TextureLoader();
export const tex=(src)=>new Promise((ok,no)=>loader.load(src,x=>{x.colorSpace=T.NoColorSpace;x.generateMipmaps=true;x.minFilter=T.LinearMipmapLinearFilter;x.anisotropy=4;ok(x)},undefined,()=>no(new Error('texture '+src))));
const GRADE=`
 vec3 grade(vec3 c,float con,float bri,vec3 lo,vec3 hi){float g=dot(c,vec3(.299,.587,.114));g=clamp((g-.5)*con+.5+bri,0.,1.);return mix(lo,hi,g);}`;
// A street photograph as a box: ground, two walls, a far wall. cam:{W,H,px,py,f,h}: principal point/vanishing point in pixels, focal length in px, lens height in metres.
export function photoStreet(map,cam,box,look={}){
  const u={map:{value:map},W:{value:new T.Vector2(cam.W,cam.H)},P:{value:new T.Vector2(cam.px,cam.py)},f:{value:cam.f},h:{value:cam.h},
    off:{value:new T.Vector2(cam.ox??0,cam.oz??0)},con:{value:look.con??1.12},bri:{value:look.bri??0},lo:{value:new T.Color(look.lo??'#0d0f14')},hi:{value:new T.Color(look.hi??'#efe6d3')},
    fog:{value:new T.Color(look.fog??'#b9b0a0')},fd:{value:new T.Vector2(...(look.fd??[60,260]))},road:{value:look.road??0},dark:{value:0},spot:{value:new T.Vector4(0,0,0,0)}};
  const m=new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,
    vertexShader:`varying vec3 w;varying float d;void main(){vec4 p=modelMatrix*vec4(position,1.);w=position;vec4 e=viewMatrix*p;d=-e.z;gl_Position=projectionMatrix*e;}`,
    fragmentShader:`uniform sampler2D map;uniform vec2 W,P,fd,off;uniform float f,h,con,bri,dark,road;uniform vec3 lo,hi,fog;uniform vec4 spot;varying vec3 w;varying float d;${GRADE}
    void main(){float z=max(off.y-w.z,.01);vec2 q=vec2(P.x+f*(w.x+off.x)/z,P.y-f*(w.y-h)/z)/W;q=clamp(q,vec2(.002),vec2(.998));vec3 c=texture2D(map,vec2(q.x,1.-q.y)).rgb;
    c=grade(c,con,bri,lo,hi);if(w.y<.05)c=mix(c,vec3(.70,.66,.58),road);   // the projected road smears parked traffic: flatten it
    c=mix(c,fog,smoothstep(fd.x,fd.y,d)*.75);float s=1.;if(spot.w>0.)s=mix(1.,smoothstep(spot.w,spot.w*.35,distance(w.xz,spot.xy)),spot.z);c*=(1.-dark)*mix(.28,1.,s);gl_FragColor=vec4(c,1.);}`});
  const g=new T.Group();g.u=u; const {L,R,near,far,top}=box;
  const quad=(a,b,c,d)=>{const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));const M=new T.Mesh(G,m);M.renderOrder=-10;g.add(M)};
  quad([L*1.02,0,-near],[R*1.02,0,-near],[R*1.02,0,-far],[L*1.02,0,-far]);
  quad([L,0,-near],[L,top,-near],[L,top,-far],[L,0,-far]); quad([R,0,-near],[R,top,-near],[R,top,-far],[R,0,-far]);
  quad([L,0,-far],[R,0,-far],[R,top,-far],[L,top,-far]);
  if(box.roof!==false) quad([L,top,-near],[R,top,-near],[R,top,-far],[L,top,-far]);
  return g;
}
const cutMat=(map,o={})=>new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:o.depthWrite??true,uniforms:{map:{value:map},tint:{value:new T.Color('#ffffff')},red:{value:0},op:{value:1},dark:{value:0},shade:{value:0},blur:{value:0},px:{value:new T.Vector2(1/(map.image?.width||1000),1/(map.image?.height||1000))},color:{value:o.color?1:0}},
  vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D map;uniform vec3 tint;uniform float red,op,dark,shade,blur,color;uniform vec2 px;varying vec2 v;
  void main(){vec4 c=texture2D(map,v,blur);if(c.a<.04)discard;if(shade>.5){gl_FragColor=vec4(.03,.03,.05,c.a*op);return;}
  float g=dot(c.rgb,vec3(.299,.587,.114));vec3 k=mix(mix(vec3(.05,.055,.07),vec3(.965,.925,.85),g),c.rgb,color);k=mix(k,mix(vec3(.6,.03,.05),vec3(1.,.3,.26),g),red);gl_FragColor=vec4(k*tint*(1.-dark),c.a*op);}`});
// Paper cut-out standing on the road at (x,z), `ht` metres tall, foot at its bottom edge. Its shadow is the same shape laid on the ground.
export function cutout(map,ht,o={}){
  const a=map.image.width/map.image.height,g=new T.Group(),G=new T.PlaneGeometry(ht*a,ht);G.translate((o.ax??0)*ht*a,ht/2,0);
  const m=new T.Mesh(G,cutMat(map,o));g.add(m);g.m=m;g.mat=m.material.uniforms;g.ht=ht;g.w=ht*a;
  if(o.shadow!==false){const S=new T.Mesh(G,cutMat(map,{depthWrite:false}));S.material.uniforms.shade.value=1;S.material.uniforms.op.value=.42;S.material.uniforms.blur.value=2.5;S.matrixAutoUpdate=false;
    // y -> along the ground (away and right): x+=.55y, z-=.5y
    S.matrix.set(1,.55,0,0, 0,0.001,0,.02, 0,-.45,1,-.02, 0,0,0,1);S.renderOrder=-5;g.add(S);g.s=S;}
  return g;
}
export function board(map,w,o={}){const h=w*map.image.height/map.image.width,g=new T.Group();const m=new T.Mesh(new T.PlaneGeometry(w,h),cutMat(map,{color:o.color??true}));m.position.y=(o.lift??0)+h/2;g.add(m);g.m=m;g.mat=m.material.uniforms;g.h=h;g.w=w;
  const post=new T.MeshBasicMaterial({color:'#17181c'});if(o.posts!==false)for(const s of[-.42,.42]){const p=new T.Mesh(new T.BoxGeometry(.09,(o.lift??0)+h*.98,.09),post);p.position.set(s*w,((o.lift??0)+h*.98)/2,-.07);g.add(p)}
  const e=new T.Mesh(new T.PlaneGeometry(w+.16,h+.16),new T.MeshBasicMaterial({color:'#17181c'}));e.position.set(0,m.position.y,-.02);g.add(e);return g;}
