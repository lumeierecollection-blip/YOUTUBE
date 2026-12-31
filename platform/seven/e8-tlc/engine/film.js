import {T,clamp,lerp,seg,eio,eo,eox,ei,back,rnd,wob,spline,tex,photoStreet,cutout,board} from './lib.js';
const FPS=30,DUR=28.0,W=1080,H=1920,OFF=-.15;                 // OFF: the narration file is trimmed by 0.15 s
const cv=document.getElementById('c'),X=cv.getContext('2d');
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(W,H);R.outputColorSpace=T.LinearSRGBColorSpace;T.ColorManagement.enabled=false;
const cam=new T.PerspectiveCamera(50,W/H,.05,900);
const PAPER='#f1e8d6',INK='#0c0e13',RED='#e01b24',YEL='#ffd21f';
let CFG,P={},CAP;
const scenes={};
// ---------- words -> times
const K={};                                                    // cue name -> second in the film
function cues(){const w=CAP.words;const at=(txt,n=0)=>{const l=w.filter(x=>x.text.toLowerCase().replace(/[^a-z-]/g,'')===txt);return l[n].start};
  Object.assign(K,{jay1:at('jaywalking'),industry:at('industry'),sold:at('sold'),crime:at('crime'),its:at('its'),streets:at('streets'),everyone:at('everyone'),then:at('then'),killing:at('killing'),three:at('three'),foot:at('foot'),cinci:at('cincinnati'),forty:at('forty-two'),cap:at('cap'),t25:at('twenty-five'),lobby:at('lobby'),wins:at('wins'),smarter:at('smarter'),dont:at('dont'),rename:at('rename'),victim:at('victim'),jay:at('jay'),fool:at('fool'),so:at('so'),jw:at('jaywalker'),by:at('by'),law:at('law'),los:at('los'),feels:at('feels'),sense:at('sense'),was:at('was'),campaign:at('campaign')});}
// ---------- film screen
const SW=9.6,SH=7.05,FILL=SH/2/Math.tan(25*Math.PI/180);
let filmTex,filmImgs=new Map();
function filmFrame(t){                                         // one continuous strip: the last frame of the Short runs into its first
  const n=CFG.film.count,st=CFG.film.start; let f=st+Math.floor((t<14?t:t-DUR)*30*CFG.film.rate); return clamp(f,0,n-1);}
async function setFilm(t){const f=filmFrame(t);let im=filmImgs.get(f);if(!im){im=new Image();im.src=`/a/film/${String(f+1).padStart(4,'0')}.jpg`;await im.decode();filmImgs.set(f,im);if(filmImgs.size>8)filmImgs.delete(filmImgs.keys().next().value)}
  if(filmTex.image!==im){filmTex.image=im;filmTex.needsUpdate=true}}
function screen(){const g=new T.Group();const m=new T.Mesh(new T.PlaneGeometry(SW,SH),new T.ShaderMaterial({uniforms:{map:{value:filmTex}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform sampler2D map;varying vec2 v;void main(){float g=dot(texture2D(map,v).rgb,vec3(.3,.59,.11));g=clamp((g-.5)*1.12+.53,0.,1.);gl_FragColor=vec4(mix(vec3(.05,.05,.065),vec3(.97,.93,.85),g),1.);}'}));
  m.position.y=SH/2+.0;g.add(m);const e=new T.Mesh(new T.PlaneGeometry(SW+.3,SH+.3),new T.MeshBasicMaterial({color:'#101116'}));e.position.set(0,SH/2,-.05);g.add(e);
  for(const s of[-.46,.46]){const p=new T.Mesh(new T.BoxGeometry(.16,1.2,.16),new T.MeshBasicMaterial({color:'#101116'}));p.position.set(s*SW,0,-.1);g.add(p)}
  g.position.y=.35;return g;}
// ---------- text textures
function paperTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');draw(x,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;t.anisotropy=4;t.redraw=(d)=>{x.clearRect(0,0,w,h);d(x,w,h);t.needsUpdate=true};return t;}
function grainFill(x,w,h,base){x.fillStyle=base;x.fillRect(0,0,w,h);for(let i=0;i<w*h/160;i++){x.fillStyle=`rgba(60,45,25,${.02+rnd()*.05})`;x.fillRect(rnd()*w,rnd()*h,1+rnd()*3,1)}}
// ---------- scene 1: State Street, Chicago (c.1910), the film as a screen in the road
const Z1=-32;let S1={},S2={},S3={};
function buildS1(){const s=new T.Scene();s.background=new T.Color('#eee5d3');scenes.s1=s;const st=CFG.state;
  S1.st=photoStreet(P.state,st.cam,st.box,{con:1.15,bri:.04,fog:'#d9d0bf',fd:[45,260],road:.72});s.add(S1.st);
  S1.scr=screen();S1.scr.position.z=Z1;s.add(S1.scr);
  S1.folk=CFG.crowd1.map(c=>{const g=cutout(P[c.n],c.h);g.position.set(c.x,0,c.z);g.c=c;if(c.flip)g.scale.x=-1;s.add(g);return g});
  S1.four=CFG.four.map((c,i)=>{const g=cutout(P[c.n],c.h);g.position.set(c.x,0,-13.5-(i%2)*.25);if(c.flip)g.scale.x=-1;g.c=c;s.add(g);return g});
  S1.car=cutout(P.car,2.15);s.add(S1.car);S1.car2=cutout(P.car,2.15);S1.car2.scale.x=-1;s.add(S1.car2);}
function posS1(t){
  for(const g of S1.folk){const c=g.c,dt=t-5;g.position.x=c.x+(c.vx||0)*dt;g.position.y=Math.abs(Math.sin(t*5+c.x*3))*(c.vx?.05:.0);g.rotation.z=Math.sin(t*5+c.x*3)*(c.vx?.025:.008);
    const run=seg(t,K.killing-.6,K.killing+.5);g.position.x+=Math.sign(c.x||1)*run*run*5.5;g.visible=t<K.killing+.6}
  // three of the four turn red one by one while the car waits behind them; only then does it drive through
  const c=S1.car,tHit=K.three+.05,tGo=K.foot+.4,z0=Z1+.4;c.visible=t>K.then+.15;
  const zz=t<tHit?lerp(z0,-17.6,eo(seg(t,K.then+.15,tHit))):t<tGo?lerp(-17.6,-16.6,seg(t,tHit,tGo)):lerp(-16.6,1.5,Math.pow(seg(t,tGo,K.cinci-.02),2));
  c.position.set(lerp(-.6,.15,seg(t,K.then,K.cinci)),Math.abs(wob(t,1,9))*.05,zz);c.rotation.z=wob(t,2,6)*.012;
  S1.car2.visible=t>K.killing&&t<K.three-.2;S1.car2.position.set(5.2,Math.abs(wob(t,4,9))*.05,lerp(-60,-15,seg(t,K.killing,K.cinci)));
  S1.four.forEach((g,i)=>{g.visible=t>K.then-.3;const up=eo(seg(t,K.then-.3+i*.06,K.then+.1+i*.06));
    const hit=g.c.o<3?tHit+g.c.o*.2:1e9,fall=g.c.o<3?tGo+.14+g.c.o*.07:1e9;const k=seg(t,fall,fall+.34);const a=ei(k)*1.5;
    const pop=Math.sin(seg(t,hit,hit+.24)*Math.PI)*.1;g.scale.y=Math.max(.001,up*(1+pop));
    g.rotation.x=-a;g.rotation.z=(g.c.o-1)*.22*Math.min(1,a);g.position.x=g.c.x+(g.c.dx||0)*eo(seg(t,fall,fall+.5));g.mat.red.value=seg(t,hit,hit+.1);if(g.s)g.s.visible=a<.2;
    if(g.c.o===3)g.position.x=g.c.x+.5*eo(seg(t,tGo,tGo+.4))});
}

// ---------- scene 2: Fountain Square, Cincinnati: one slip of paper per signature
const NS=42000;
function buildS2(){const s=new T.Scene();s.background=new T.Color('#c9c0af');scenes.s2=s;const c=CFG.fountain;
  S2.st=photoStreet(P.fountain,c.cam,c.box,{con:1.12,bri:-.02,fog:'#c9c0af',fd:[60,260]});s.add(S2.st);
  // target points: "25" laid on the paving, stretched in depth so it reads from the crane
  const q=document.createElement('canvas');q.width=600;q.height=520;const x=q.getContext('2d');x.fillStyle='#fff';x.font='520px AB';x.textAlign='center';x.textBaseline='middle';x.setTransform(1,0,0,1,0,0);x.scale(.86,1);x.fillText('25',600/2/.86,285);const D=x.getImageData(0,0,600,520).data,pts=[];
  for(let y=0;y<520;y++)for(let i=0;i<600;i++)if(D[(y*600+i)*4+3]>128)pts.push([i/600-.5,y/520-.5]);
  const tg=new Float32Array(NS*3),sr=new Float32Array(NS*3),rd=new Float32Array(NS*4),G=c.glyph;
  for(let i=0;i<NS;i++){const p=pts[Math.floor(rnd()*pts.length)];tg.set([G.x+(p[0]+(rnd()-.5)/600)*G.w,.03+rnd()*.12,G.z+(p[1]+(rnd()-.5)/520)*G.d],i*3);const a=rnd()*6.283,r=18+rnd()*46;sr.set([G.x+Math.cos(a)*r*.8,16+rnd()*34,G.z+Math.sin(a)*r],i*3);rd.set([rnd(),rnd(),rnd(),rnd()],i*4)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(tg,3));g.setAttribute('src',new T.BufferAttribute(sr,3));g.setAttribute('rd',new T.BufferAttribute(rd,4));
  S2.m=new T.ShaderMaterial({uniforms:{t:{value:0},t0:{value:0},t1:{value:1},hit:{value:99},v:{value:1},cx:{value:G.x},z0:{value:0}},transparent:true,
   vertexShader:`attribute vec3 src;attribute vec4 rd;uniform float t,t0,t1,hit,v,cx,z0;varying float s;varying float e;
   void main(){float a=t0+rd.x*(t1-t0-.75),k=clamp((t-a)/.75,0.,1.);float q=1.-pow(1.-k,3.);vec3 p=mix(src,position,q);p.x+=sin(rd.y*40.+t*5.)*(1.-q)*1.6;p.z+=cos(rd.z*40.+t*4.)*(1.-q)*1.6;
   float th=hit+(position.z-z0)/v;float dt=max(0.,t-th);float near=exp(-pow((position.x-cx)/(3.2+rd.w*2.5),2.));
   if(dt>0.){float side=sign(position.x-cx+(rd.y-.5)*1.5);float d=1.-exp(-dt*2.6);p.x+=side*near*(3.+9.*rd.y)*d;p.z+=near*(2.+10.*rd.z)*d;p.y+=near*max(0.,(5.+12.*rd.w)*dt*exp(-dt*.7)-6.5*dt*dt*.55);p.y=max(p.y,.05);
     float g2=smoothstep(.15,1.6,t-hit-.6);p.x+=side*g2*rd.x*7.;p.y+=sin(rd.x*30.+t*3.)*g2*.3;}
   s=.72+.28*rd.w;e=k;vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(1900.*(.085+.05*rd.z)*1.25/-m.z,2.2,34.)*(k>0.?1.:0.);gl_Position=projectionMatrix*m;}`,
   fragmentShader:`varying float s;varying float e;void main(){vec2 q=gl_PointCoord-.5;if(e<=0.||abs(q.y)>.36)discard;float l=abs(q.y+.02)<.05&&abs(q.x)<.32?.55:1.;gl_FragColor=vec4(vec3(1.,.965,.88)*s*l,1.);}`});
  S2.pts=new T.Points(g,S2.m);S2.pts.frustumCulled=false;s.add(S2.pts);
  S2.car=cutout(P.car,2.15);s.add(S2.car);
  S2.wreck=cutout(P.wreck,2.55);S2.wreck.position.set(-1.55,0,-12.5);s.add(S2.wreck);
  S2.man=cutout(P.victim,1.82);S2.man.position.set(1.5,0,-11.6);s.add(S2.man);
  S2.toon=board(P.cartoon,5.2,{lift:1.1});S2.toon.position.set(4.6,0,-19);S2.toon.rotation.y=-.18;s.add(S2.toon);
  // the tag
  S2.tagT=paperTex(1200,760,()=>{});S2.tag=new T.Group();const m=new T.Mesh(new T.PlaneGeometry(1.2,.76),new T.MeshBasicMaterial({map:S2.tagT,transparent:true,side:T.DoubleSide}));m.position.y=-1.5;S2.tag.add(m);
  for(const k of[-.32,.32]){const l=new T.Mesh(new T.BoxGeometry(.012,1.2,.012),new T.MeshBasicMaterial({color:'#e9dfc8'}));l.position.set(k*.55,-.62,0);l.rotation.z=-k*.95;S2.tag.add(l)}
  s.add(S2.tag);S2.tagMesh=m;}
let tagState=-1;
function drawTag(n,k){const key=n*1000+Math.round(k*60);if(key===tagState)return;tagState=key;S2.tagT.redraw((x,w,h)=>{x.save();x.beginPath();x.moveTo(90,8);x.lineTo(w-90,8);x.lineTo(w-8,90);x.lineTo(w-8,h-8);x.lineTo(8,h-8);x.lineTo(8,90);x.closePath();x.clip();x.fillStyle='#f1e8d6';x.fillRect(0,0,w,h);
   x.fillStyle='rgba(90,70,40,.10)';for(let i=0;i<14;i++)x.fillRect(0,40+i*52,w,2);x.fillStyle='#14161c';x.beginPath();x.arc(w*.35,58,20,0,7);x.arc(w*.65,58,20,0,7);x.fill();
   x.textAlign='center';x.textBaseline='middle';if(n>=1){x.fillStyle='#14161c';if(n===1){x.font='430px AB';x.fillText('JAY',w/2,h*.55)}else{x.font='330px AB';x.fillText('JAY',w/2,h*.36);x.save();x.translate(w/2,h*.755);const s=lerp(1.35,1,eo(k));x.scale(s,s);x.globalAlpha=clamp(k*3);x.fillStyle='#d3141d';x.font='234px AB';x.fillText('WALKER',0,0);x.restore()}}
   x.strokeStyle='#14161c';x.lineWidth=14;x.strokeRect(34,110,w-68,h-146);x.restore()})}
function posS2(t){const G=CFG.fountain.glyph,u=S2.m.uniforms;u.t.value=t;u.t0.value=K.cinci+.15;u.t1.value=K.t25+.45;
  const hit=K.wins-.02,zs=G.z-G.d/2-2,v=30;u.hit.value=hit;u.v.value=v;u.z0.value=zs;
  const c=S2.car;const z=zs+(t-hit)*v;c.visible=t>K.lobby-1.2&&t<K.dont-.05;c.position.set(G.x+wob(t,1,3)*.12,Math.abs(wob(t,3,10))*.09,Math.min(z,-6));
  S2.pts.visible=t<K.jw+1;const D=t>K.dont-.05;S2.wreck.visible=D;S2.man.visible=D;
  const on=eio(seg(t,K.dont-.05,K.dont+.4));const su=S2.st.u;su.dark.value=lerp(0,.42,on);su.spot.value.set(lerp(-1.4,1.5,eio(seg(t,K.rename-.1,K.rename+.5))),-12,on,7);
  S2.wreck.mat.dark.value=lerp(0,.62,eio(seg(t,K.rename,K.rename+.5)));S2.wreck.rotation.z=wob(t,2,.7)*.006;S2.man.rotation.z=wob(t,5,.6)*.012;
  const b=back(seg(t,K.fool-.45,K.fool+.05),1.2);S2.toon.visible=t>K.fool-.45;S2.toon.position.y=(b-1)*5.5;S2.toon.mat.dark.value=lerp(.1,.35,seg(t,K.jw,K.jw+.3));
  const dt=t-(K.jay-.08);S2.tag.visible=dt>0;if(dt>0){const k=back(clamp(dt/.32),1.3);const sw=Math.exp(-dt*1.6)*Math.sin(dt*8.5)*.42;S2.tag.position.set(1.5,1.72+1.14-.18+(1-k)*3.2,-11.42);S2.tag.rotation.z=sw;const hitk=Math.max(0,1-(t-K.jw)/.18);if(t>K.jw)S2.tag.position.z-=.06*hitk;}
  drawTag(t>=K.jw-.04?2:1,seg(t,K.jw-.04,K.jw+.12));}
// ---------- scene 3: North Broadway at Sunset, Los Angeles (1922): the road is repainted, then the posters, then the film again
const Z3=-62;
function buildS3(){const s=new T.Scene();s.background=new T.Color('#cfc6b5');scenes.s3=s;const c=CFG.la;
  S3.st=photoStreet(P.la,c.cam,c.box,{con:1.15,bri:.05,fog:'#cfc6b5',fd:[70,300]});s.add(S3.st);
  S3.bars=[];const B=c.bars;const bm=new T.MeshBasicMaterial({color:'#f1e8d6'});for(let i=0;i<B.n;i++){const m=new T.Mesh(new T.PlaneGeometry(B.w,B.d),bm.clone());m.rotation.x=-Math.PI/2;m.position.set(B.x+(i-(B.n-1)/2)*B.gap,.04,B.z);m.renderOrder=-6;s.add(m);S3.bars.push(m)}
  S3.folk=[];const names=CFG.walkers;for(let i=0;i<46;i++){const n=names[i%names.length],g=cutout(P[n],1.62+rnd()*.24);const side=rnd()<.5?-1:1;const x0=(rnd()-.5)*15,z0=B.z-7+rnd()*15;g.a={x0,z0,side,x1:B.x+side*(B.kerb+rnd()*2.6),d:rnd()*.35+Math.abs(z0-B.z)*.012,p:rnd()*6};if(rnd()<.5)g.scale.x=-1;s.add(g);S3.folk.push(g)}
  S3.cars=c.cars.map(k=>{const g=cutout(P[k.n],k.h);if(k.flip)g.scale.x=-1;g.k=k;s.add(g);return g});
  S3.p1=board(P.cartoon,7,{lift:1.3});S3.p1.position.set(-5.6,0,-35);S3.p1.rotation.y=.3;s.add(S3.p1);
  S3.p2=board(P.poster,6,{lift:1.3});S3.p2.position.set(5.4,0,-44);S3.p2.rotation.y=-.28;s.add(S3.p2);
  S3.scr=screen();S3.scr.position.z=Z3;s.add(S3.scr);}
function posS3(t){const B=CFG.la.bars;S3.bars.forEach((m,i)=>{const mid=(B.n-1)/2|0,o=Math.abs(i-mid)*2-(i>mid?1:0),a=K.by+.05+o*.11;const k=i===mid?1:eo(seg(t,a,a+.13));m.visible=k>0;m.scale.set(1,Math.max(k,.001),1);m.position.y=.04+(1-k)*1.2;m.material.color.set(k<1?'#ffffff':'#f1e8d6')});
  const t0=K.law-.12;for(const g of S3.folk){const a=g.a,k=eo(seg(t,t0+a.d,t0+a.d+.55));g.position.x=lerp(a.x0+Math.sin(a.p)*.5*(t-K.by)*(1-k),a.x1,k);g.position.z=a.z0+Math.cos(a.p)*.5*(t-K.by)*(1-k);const mv=k>0&&k<1;g.rotation.z=mv?-a.side*.2*Math.sin(k*Math.PI):Math.sin(t*4+a.p)*.018;g.position.y=mv?Math.abs(Math.sin(k*9))*.12:0;}
  for(const g of S3.cars){const k=g.k,u=t-(t0+k.d);g.visible=u>0;g.position.set(k.x0+k.v*Math.max(0,u),Math.abs(wob(t,k.d*9,8))*.04,k.z)}
  const r=(b,a)=>{const k=back(seg(t,a,a+.42),1.1);b.visible=t>a;b.position.y=(k-1)*9};r(S3.p1,K.feels-.35);r(S3.p2,K.feels-.05);S3.scr.visible=t>K.by+.6;}
// ---------- camera
const crop=()=>CFG.film.crop;                                 // centre of the vertical crop on the screen, metres from its middle
function camera(t){const [cx,cy,lx,ly]=crop(),yS=.35+SH/2;let k;
  if(t<K.cinci){scenes.now='s1';const z=Z1+FILL,j=K.jay1;
    k=spline([[0,cx,yS,z,cx,yS,Z1,50,0],[.7,cx,yS,z-.15,cx,yS,Z1,50,0],[j-.05,cx+lx*.55,yS+ly*.55,z-.9,cx+lx*.75,yS+ly*.75,Z1,50,0],[j+.35,cx+lx,yS+ly,z-1.7,cx+lx,yS+ly,Z1,50,-.012],[2.4,cx+lx,yS+ly,z-1.85,cx+lx,yS+ly,Z1,50,-.012],[3.2,cx*.6,yS-.1,z+1.2,cx*.5,yS-.1,Z1,51,0],[4.1,-.5,3.5,Z1+17,-.1,3.4,Z1,54,.004],[5.1,.9,2.7,-6.5,.1,3.3,Z1,57,.006],[6.3,1.5,2.15,-4.2,-.2,3.0,Z1,58,0],[K.then,.9,1.75,-3.9,-.1,2.55,Z1,58,-.006],[K.three,-.5,1.35,-4.4,.0,1.55,-24,56,-.014],[K.foot,-.75,1.25,-4.9,.05,1.35,-24,54,-.02],[K.cinci,-.2,1.2,-3.6,.1,1.2,-24,54,0]],t);
  }else if(t<S3cut()){scenes.now='s2';const c=CFG.fountain.camkeys,G=CFG.fountain.glyph;
    k=spline([[K.cinci,...c[0]],[K.cinci+1.25,...c[1]],[K.cap,...c[2]],[K.t25+.5,...c[3]],[K.wins,...c[4]],[K.wins+.9,...c[5]],[K.dont-.1,-.9,1.35,-6.6,-1.2,1.35,-14,50,.01],[K.dont+.7,-1.5,1.15,-7.2,-1.45,1.3,-14,48,.004],[K.rename,-.1,1.4,-6,-.05,1.35,-12.5,58,0],[K.victim,.5,1.5,-8.3,1.15,1.32,-14,46,-.008],[K.jay,.9,1.5,-8.5,1.47,1.36,-12,46,-.01],[K.fool-.2,.75,1.4,-8.35,1.85,1.62,-14,50,-.004],[K.fool+.35,.55,1.35,-8.1,2.1,1.75,-14,52,0],[K.so,.95,1.42,-8.6,1.7,1.5,-12.6,48,0],[K.jw+.25,1.49,1.34,-8.2,1.5,1.3,-12,46,.01],[K.jw+.55,1.5,1.31,-8.3,1.5,1.26,-12,46,.004],[S3cut(),1.5,1.3,-8.6,1.5,1.26,-12,46,0]],t);
  }else{scenes.now='s3';const b=CFG.la.bars,c0=S3cut();const m=S3.bars[(b.n-1)/2|0].position.x;
    k=spline([[c0,m,.5,b.z+.05,m,.02,b.z-.02,46,0],[c0+.28,m,3.2,b.z+3.0,m,0,b.z-1,50,.03],[K.by+.95,.2,13.2,b.z+16.5,0,0,b.z-3,54,.02],[K.los,-.3,14.2,b.z+18,0,.2,b.z-4,54,0],[K.feels-.35,-.2,13.4,b.z+15.5,-.2,1.2,b.z-12,54,-.01],[K.feels+.45,-1.2,5.4,-19,-1.9,4.6,-46,54,-.03],[K.sense+.15,.2,5.1,-29.5,1.0,4.8,-50,53,.03],[K.was+.15,.6,4.5,-40,.3,4.0,Z3,51,.015],[27.55,cx*.9,yS,Z3+FILL+1.6,cx*.95,yS,Z3,50,.002],[DUR,cx,yS,Z3+FILL,cx,yS,Z3,50,0]],t);}
  let [x,y,z,tx,ty,tz,fov,roll]=k;const sh=shake(t);cam.position.set(x+wob(t,1,.5)*.03+sh[0],y+wob(t,2,.5)*.025+sh[1],z);if(t<.2||t>DUR-.25){cam.position.set(x,y,z)}
  cam.fov=fov;cam.near=.03;cam.updateProjectionMatrix();cam.up.set(0,1,0);cam.lookAt(tx+sh[0]*.5,ty+sh[1]*.5,tz);cam.rotateZ(roll);cam.updateMatrixWorld();}
const S3cut=()=>K.by-.12;
function shake(t){let a=0;const hit=(T0,A,d)=>{const u=t-T0;if(u>0&&u<d*3)a+=A*Math.exp(-u/d)};hit(K.three+.05,.05,.1);hit(K.three+.25,.05,.1);hit(K.three+.45,.05,.1);hit(K.foot+.6,.1,.2);hit(K.wins,.22,.16);hit(K.jw,.03,.08);S3.bars?.forEach((_,i)=>hit(K.by+.05+i*.11,.05,.05));return[a*Math.sin(t*97),a*Math.cos(t*83)]}
// ---------- overlay
const V=new T.Vector3();const proj=(x,y,z)=>{V.set(x,y,z).project(cam);return[(V.x*.5+.5)*W,(.5-V.y*.5)*H,V.z]};
function rings(t){if(t>5.0)return;const fw=CFG.film.w,fh=CFG.film.h;const fr=filmFrame(t);for(const r of CFG.film.rings){const k=eo(seg(t,r.t0,r.t0+.28)),o=1-seg(t,r.t1,r.t1+.2);if(k<=0||o<=0)continue;
   const p=r.p;let i=0;while(i<p.length-2&&fr>p[i+1][0])i++;const u=clamp((fr-p[i][0])/(p[i+1][0]-p[i][0]),-.3,1.3);const px=lerp(p[i][1],p[i+1][1],u),py=lerp(p[i][2],p[i+1][2],u),ht=lerp(p[i][3],p[i+1][3],u);
   const w=(q,v)=>proj((q/fw-.5)*SW,.35+(1-v/fh)*SH,Z1);const a=w(px,py-ht*.55),b=w(px,py+ht*.55);const cy=(a[1]+b[1])/2,ry=Math.abs(b[1]-a[1])/2*.96,rx=ry*.43;if(ry>900)continue;
   X.save();X.globalAlpha=o;X.strokeStyle=YEL;X.lineCap='round';X.lineWidth=clamp(ry*.07,4,13);X.beginPath();for(let j=0;j<=44*k;j++){const an=-2.2+j/44*6.75,wv=1+.035*Math.sin(j*.9+r.t0*9)+j*.0012;const xx=a[0]+Math.cos(an)*rx*wv,yy=cy+Math.sin(an)*ry*wv;j?X.lineTo(xx,yy):X.moveTo(xx,yy)}X.stroke();
   X.restore()}}
function label(txt,x,y,t,t0,t1,o={}){const a=eo(seg(t,t0,t0+.25)),b=1-seg(t,t1,t1+.18);if(a<=0||b<=0)return;X.save();X.globalAlpha=b;const fs=o.fs||38;X.font=`${fs}px ${o.f||'PM'}`;const w=X.measureText(txt).width+fs*1.1,h=fs*1.62;X.translate(x,y);X.beginPath();X.rect(-4,-h,(w+8)*a,h*2);X.clip();X.fillStyle=o.bg||INK;X.fillRect(0,-h/2,w,h);X.fillStyle=o.fg||PAPER;X.textBaseline='middle';X.fillText(txt,fs*.55,fs*.05);X.restore();}
function big(txt,x,y,fs,t,t0,t1,o={}){const a=seg(t,t0,t0+.16),b=1-seg(t,t1,t1+.15);if(a<=0||b<=0)return;const s=lerp(o.s||1.5,1,eox(a));X.save();X.globalAlpha=clamp(a*3)*b;X.translate(x,y);X.scale(s,s);X.font=`${fs}px AB`;X.textAlign=o.al||'center';X.textBaseline='middle';X.lineJoin='round';X.lineWidth=fs*.12;X.strokeStyle='rgba(10,12,17,.92)';X.strokeText(txt,0,0);X.fillStyle=o.c||PAPER;X.fillText(txt,0,0);X.restore();}
function captions(t){const c=CAP.chunks.find(c=>t>=c.start&&t<c.end);if(!c)return;const a=seg(t,c.start,c.start+.1);const y=c.y||1392,fs=c.fs||82;X.save();X.font=`${fs}px AB`;const parts=c.words.map(w=>w.d);const sp=fs*.27;const ws=parts.map(p=>X.measureText(p).width);let tot=ws.reduce((a,b)=>a+b,0)+sp*(parts.length-1);let k=Math.min(1,900/tot);X.translate(W/2,y+(1-eo(a))*18);X.scale(k,k);X.globalAlpha=clamp(a*2.5);X.textBaseline='middle';X.lineJoin='round';let x=-tot/2;
   c.words.forEach((w,i)=>{X.lineWidth=fs*.2;X.strokeStyle='rgba(8,10,14,.9)';X.strokeText(parts[i],x,0);x+=ws[i]+sp});x=-tot/2;c.words.forEach((w,i)=>{X.fillStyle=w.k?YEL:'#fffaf0';X.fillText(parts[i],x,0);x+=ws[i]+sp});X.restore();}
let grain;function mkGrain(){grain=document.createElement('canvas');grain.width=540;grain.height=960;const x=grain.getContext('2d'),d=x.createImageData(540,960);for(let i=0;i<d.data.length;i+=4){const v=rnd()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=26}x.putImageData(d,0,0)}
let vig;function mkVig(){vig=document.createElement('canvas');vig.width=W;vig.height=H;const x=vig.getContext('2d');let g=x.createRadialGradient(W/2,H*.46,500,W/2,H*.48,1250);g.addColorStop(0,'rgba(8,9,13,0)');g.addColorStop(1,'rgba(8,9,13,.62)');x.fillStyle=g;x.fillRect(0,0,W,H)}
function overlay(t){rings(t);
  label('NOT A CRIME',90,300,t,K.jay1+.15,2.55,{f:'AB',fs:52,bg:YEL,fg:INK});
  big('1906',W/2,360,250,t,K.its+.35,K.then-.35);label('SAN FRANCISCO FILM, 1906',90,250,t,2.75,K.its+.2,{fs:32});label('STATE STREET, CHICAGO, c.1910',90,520,t,K.streets-.2,K.then-.25,{fs:32});
  label('U.S. TRAFFIC DEATHS, EARLY 1920s',90,290,t,K.three-.1,K.cinci-.25,{fs:36,bg:RED,fg:'#fff'});big('3 IN 4',W/2,440,210,t,K.three+.1,K.cinci-.25,{c:'#fff'});label('WERE ON FOOT',360,590,t,K.foot-.15,K.cinci-.25,{fs:46,f:'AB'});
  if(t>K.cinci-.05&&t<K.wins){const n=Math.round(42000*eio(seg(t,K.cinci+.25,K.t25+.1)));label('CINCINNATI, 1923',90,270,t,K.cinci+.05,K.wins-.35,{fs:36});big(n.toLocaleString('en-US'),W/2,400,190,t,K.cinci+.2,K.wins-.35,{c:PAPER});label('SIGNATURES',378,530,t,K.sign||K.forty+.5,K.wins-.35,{fs:44,f:'AB'});label('MILES AN HOUR',345,G25(t),t,K.t25+.15,K.wins-.12,{fs:46,f:'AB',bg:YEL,fg:INK})}
  label('SAFETY-MONTH CARTOON, 1926',90,260,t,K.fool-.1,K.jw+.1,{fs:32});
  label('LOS ANGELES, 1925',90,300,t,K.by+.35,K.feels-.4,{fs:46,f:'AB'});label('PHOTO: 1922',90,376,t,K.by+.55,K.feels-.4,{fs:26});
  label('SAFETY ART, 1930s AND 1926',90,250,t,K.feels+.3,K.was-.05,{fs:30});
  captions(t);}
const G25=()=>1190;
async function frame(i,sc=1){const t=i/FPS;await setFilm(t);
  const fast=(t>2.4&&t<4.6)||(t>K.foot&&t<K.cinci+.9)||(t>K.wins&&t<K.dont+.1)||(t>K.rename-.1&&t<K.victim+.2)||(t>K.jw+.4&&t<K.los)||(t>K.feels-.4&&t<27.6)||(t>K.three&&t<K.three+.6);
  const n=fast&&sc===1?(t>K.feels-.4&&t<K.was+.4?12:CFG.blur||4):1;X.globalAlpha=1;
  for(let j=0;j<n;j++){const u=t+(n>1?(j/n-.5+.5/n)*(n>4?.3:.5)/FPS:0);const tt=clamp(u,0,DUR);
    // subframes may not straddle a scene change
    const q=(t<K.cinci)?Math.min(tt,K.cinci-1e-4):(t<S3cut()?clamp(tt,K.cinci,S3cut()-1e-4):Math.max(tt,S3cut()));
    camera(q);const s=scenes.now;if(s==='s1')posS1(q);else if(s==='s2')posS2(q);else posS3(q);R.render(scenes[s],cam);X.globalAlpha=1/(j+1);X.drawImage(R.domElement,0,0)}
  X.globalAlpha=1;camera(t);
  const dk=Math.max(seg(t,K.cinci-.12,K.cinci-.01)*(t<K.cinci?1:0),t>=K.cinci?1-seg(t,K.cinci,K.cinci+.22):0);if(dk>0){X.fillStyle=`rgba(10,11,15,${dk*.93})`;X.fillRect(0,0,W,H)}
  X.drawImage(vig,0,0);X.globalCompositeOperation='overlay';const gx=(i*137)%540,gy=(i*211)%960;for(let a=-1;a<3;a++)for(let b=-1;b<3;b++)X.drawImage(grain,a*540+gx-540*0,b*960+gy-960*0);X.globalCompositeOperation='source-over';
  overlay(t);
  if(sc!==1){const o=document.createElement('canvas');o.width=W*sc;o.height=H*sc;o.getContext('2d').drawImage(cv,0,0,o.width,o.height);return o.toDataURL('image/jpeg',.88)}
  return cv.toDataURL('image/jpeg',.96);}
(async()=>{try{CFG=await(await fetch('/config.json')).json();CAP=await(await fetch('/captions.json')).json();cues();await Promise.all([document.fonts.load('100px AB'),document.fonts.load('30px PM')]);
  filmTex=new T.Texture();filmTex.colorSpace=T.NoColorSpace;filmTex.generateMipmaps=false;filmTex.minFilter=T.LinearFilter;filmTex.magFilter=T.LinearFilter;
  for(const[k,v]of Object.entries(CFG.tex))P[k]=await tex('/a/'+v);
  await setFilm(0);buildS1();buildS2();buildS3();mkGrain();mkVig();drawTag(1,1);window.K=K;window.frame=frame;window.ready=1}catch(e){window.failed=String(e.stack||e)}})();
