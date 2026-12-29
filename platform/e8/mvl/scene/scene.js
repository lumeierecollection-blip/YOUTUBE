// One continuous paper "case map" in true 3D. Footage panels, pop-up cut-outs, two printed Earths, a lab machine and a chalkboard
// stand on the same floor; one camera travels through all of it. Every cue is keyed to the narration's word times.
import * as T from 'three';
const W=1080,H=1920,FPS=30;
const PAPER='#e8e0cf',INK='#1c1a17',RED='#d9301a';
const [WORDS,META,LAND]=await Promise.all(['/data/words.json','/clips/meta.json','/nm/world-atlas/land-110m.json'].map(u=>fetch(u).then(r=>r.json())));
await Promise.all(['Anton','Archivo','Chalk','600 40px Spectral','600 40px Mono'].map(f=>document.fonts.load(f.includes('px')?f:'40px '+f,'AZaz09μ')));
const L=WORDS.lines;                       // [{start,end,words:[{t,s,e}]}]
const at=(l,w,edge='s')=>{const k=L[l].words.find(x=>x.t.toLowerCase().replace(/[^a-z0-9']/g,'').startsWith(w));if(!k)throw new Error('cue '+l+' '+w);return k[edge]};
const DUR=WORDS.total,NF=Math.round(DUR*FPS);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k;
const E={lin:x=>x,io:x=>x<.5?4*x**3:1-(-2*x+2)**3/2,out:x=>1-(1-x)**4,in:x=>x**3,sin:x=>.5-Math.cos(Math.PI*x)/2,expo:x=>x<=0?0:x>=1?1:x<.5?2**(20*x-10)/2:(2-2**(-20*x+10))/2};
const P=(t,a,d,e='out')=>E[e](clamp((t-a)/d));
const back=x=>{x=clamp(x);const c=1.9;return 1+(c+1)*(x-1)**3+c*(x-1)**2};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});const SCL=+(new URLSearchParams(location.search).get('s')||1);r.setSize(W*SCL,H*SCL,false);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
const sc=new T.Scene();sc.background=new T.Color(PAPER);sc.fog=new T.Fog(PAPER,20,46);
const cam=new T.PerspectiveCamera(40,W/H,.05,120);
sc.add(new T.HemisphereLight('#fff','#d8cdb8',2.1));
const sun=new T.DirectionalLight('#fff3df',2.0);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:1,far:50});sun.shadow.bias=-.0006;sun.shadow.radius=6;sc.add(sun,sun.target);

const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const ctex=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
// ---------- printed floor
{const c=cv(1024,1024),x=c.getContext('2d');x.fillStyle=PAPER;x.fillRect(0,0,1024,1024);
 for(let i=0;i<9000;i++){x.fillStyle=`rgba(90,70,40,${rnd()*.07})`;x.fillRect(rnd()*1024,rnd()*1024,1+rnd()*2,1+rnd()*2)}
 x.fillStyle='rgba(40,34,26,.17)';for(let a=0;a<32;a++)for(let b=0;b<32;b++){x.beginPath();x.arc(a*32+16,b*32+16,2.2,0,7);x.fill()}
 x.strokeStyle='rgba(40,34,26,.24)';x.lineWidth=2;x.strokeRect(0,0,1024,1024);
 const t=ctex(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(40,40);
 const f=new T.Mesh(new T.PlaneGeometry(160,160),new T.MeshLambertMaterial({map:t}));f.rotation.x=-Math.PI/2;f.position.set(16,0,-18);f.receiveShadow=true;sc.add(f)}

// ---------- footage frames
const cache=new Map();
const img=async u=>{if(cache.has(u))return cache.get(u);const i=new Image();i.src=u;await i.decode();cache.set(u,i);if(cache.size>60)cache.delete(cache.keys().next().value);return i};
class Clip{constructor(k,matte){this.k=k;this.matte=matte;this.n=META[k].n;this.c=cv(2,2);this.t=ctex(this.c);this.t.generateMipmaps=true;this.cur=-1;this.idx=()=>0}
 async set(i){i=clamp(Math.round(i),0,this.n-1);if(i===this.cur)return;this.cur=i;const m=await img(`/clips/${this.k}/${String(i+1).padStart(3,'0')}.${this.matte?'webp':'jpg'}`);
  if(this.c.width!==m.width){this.c.width=m.width;this.c.height=m.height;this.t.dispose()}const x=this.c.getContext('2d');x.clearRect(0,0,m.width,m.height);x.drawImage(m,0,0);this.t.needsUpdate=true}}
const clips=[];
const mkClip=(k,matte,fn)=>{const c=new Clip(k,matte);c.fn=fn;clips.push(c);return c};
const play=(k,t0,sp=1)=>t=>clamp((t-t0)*FPS*sp,0,META[k].n-1);
// a mounted print: white border, real thickness, unlit footage
const panel=(clip,h,x,y,z,ry=0,border=.09)=>{const asp=META[clip.k].asp,w=h*asp,g=new T.Group();
 if(border){const b=new T.Mesh(new T.BoxGeometry(w+border*2,h+border*2,.05),new T.MeshLambertMaterial({color:'#f7f3ea'}));b.position.z=-.03;b.castShadow=b.receiveShadow=true;g.add(b)}
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:clip.t,fog:false}));m.castShadow=!border;g.add(m);g.position.set(x,y,z);g.rotation.y=ry;g.face=m;g.w=w;g.h=h;sc.add(g);return g};
// a pop-up cut-out hinged at the floor
const popup=(clip,h,x,z,ry=0,y0=0)=>{const w=h*META[clip.k].asp,g=new T.Group(),m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:clip.t,transparent:true,alphaTest:.35,side:T.DoubleSide,fog:false}));
 m.position.y=h/2;m.castShadow=true;m.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:clip.t,alphaTest:.4});
 const hinge=new T.Group();hinge.add(m);g.add(hinge);g.position.set(x,y0,z);g.rotation.y=ry;g.hinge=hinge;g.face=m;sc.add(g);return g};
const pop=(g,t,a,d=.5)=>{const k=(t-a)/d;g.visible=k>0;g.hinge.rotation.x=-Math.PI/2*(1-back(k))};
// ---------- signage
const sign=(lines,{pw=900,ph=300,h=.8,bg=INK,fg='#f7f3ea',x=0,y=0,z=0,ry=0,lit=false,parent=sc,draw}={})=>{const c=cv(pw,ph),g=c.getContext('2d');if(bg){g.fillStyle=bg;g.fillRect(0,0,pw,ph)}
 g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';if(draw)draw(g);else lines.forEach(([s,px,f,yy,col])=>{g.font=`${px}px ${f}`;g.fillStyle=col||fg;g.fillText(s,pw/2,yy)});
 const m=new T.Mesh(new T.PlaneGeometry(h*pw/ph,h),new T.MeshBasicMaterial({map:ctex(c),transparent:!bg,fog:false,side:T.DoubleSide}));m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=!!bg;parent.add(m);m.cv=c;return m};
// ---------- red string
const redM=new T.MeshLambertMaterial({color:RED,emissive:'#5a0f05'});
const stringMesh=(rad=.035)=>{const m=new T.Mesh(new T.BufferGeometry(),redM);m.castShadow=true;sc.add(m);m.set=(pts,k0=0,k1=1)=>{m.visible=k1-k0>.004;if(!m.visible)return;const cu=new T.CatmullRomCurve3(pts),n=48,a=[];for(let i=0;i<=n;i++)a.push(cu.getPointAt(lerp(k0,k1,i/n)));m.geometry.dispose();m.geometry=new T.TubeGeometry(new T.CatmullRomCurve3(a),72,rad,8)};return m};
const V=(x,y,z)=>new T.Vector3(x,y,z);
const sag=(a,b,d,n=7)=>Array.from({length:n},(_,i)=>{const k=i/(n-1);const p=a.clone().lerp(b,k);p.y-=d*4*k*(1-k);return p});

// ================= CUES
const c={dd:at(0,'killing')+.12,mu:at(0,'family')-.12,nobody:at(0,"nobody"),proved:at(0,'proved'),l1:L[1].start,loki:at(1,'loki'),steve:at(1,'steve'),peggy:at(1,'peggy'),another:at(1,'another'),uni:at(1,'universe'),
 l2:L[2].start,arr:at(2,'their'),over:at(2,'overloaded'),kill:at(2,'killing'),wife:at(2,'wife'),l3:L[3].start,fans:at(3,'fans'),board:at(3,'chalkboard'),n:at(3,'two'),l4:L[4].start,con:at(4,'constant'),three:at(4,'three'),four:at(4,'four'),
 l5:L[5].start,digit:at(5,'digit','e'),maybe:at(5,'maybe'),own:at(5,'own'),blew:at(5,'blew'),lab:at(5,'lab'),l6:L[6].start,joe:at(6,'joe'),asked:at(6,'asked'),evi:at(6,'evidence'),l7:L[7].start};
window.CUES=c;

// ================= STATION A: the accusation (built twice: start and loop end)
const accuse=(x,z,fn)=>{const vid=mkClip('steve',false,fn),mat=mkClip('steve',true,fn);
 const p=panel(vid,4.8,x,2.7,z,0,.09);
 const g=sign([],{pw:1000,ph:560,h:1.5,bg:null,x:0,y:2.72,z:.02,parent:p,draw:q=>{q.font='500px Anton';q.fillStyle=RED;q.textBaseline='alphabetic';q.save();q.fillText('GUILTY?',500,500,960);q.restore()}});
 const m=new T.Mesh(new T.PlaneGeometry(4.8*.5625*.957,4.8*.957),new T.MeshBasicMaterial({map:mat.t,transparent:true,fog:false,alphaTest:.02}));m.position.z=.30;p.add(m);p.txt=g;return p};
const A=accuse(0,0,t=>8+clamp(t*FPS*.62,0,META.steve.n-9));
const doomP=panel(mkClip('doom',false,play('doom',c.dd-.15,.9)),4.8,5.0,2.7,-4.5,0);
const murP=panel(mkClip('mural',false,play('mural',c.mu-.2,.7)),4.8,.4,2.7,-10,0);
const s1=stringMesh(.045),s1b=stringMesh(.045);
const proof=sign([['PROOF?',150,'Archivo',108]],{pw:640,ph:210,h:.62,bg:'#f7f3ea',fg:INK});

// ================= STATION B: two universes
const globe=(x,y,z,R,ink,sea)=>{const w=2048,h=1024,c0=cv(w,h),q=c0.getContext('2d');q.fillStyle='#000';q.fillRect(0,0,w,h);q.fillStyle='#fff';
 const px=([lo,la])=>[(lo+180)/360*w,(90-la)/180*h];const fc=topojson.feature(LAND,LAND.objects.land);
 (fc.features||[fc]).forEach(f=>{const mp=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;mp.forEach(poly=>{q.beginPath();poly.forEach(ring=>ring.forEach((p,i)=>{const[a,b]=px(p);i?q.lineTo(a,b):q.moveTo(a,b)}));q.fill('evenodd')})});
 const d=q.getImageData(0,0,w,h).data,o=cv(w,h),g=o.getContext('2d');g.fillStyle=sea;g.fillRect(0,0,w,h);g.strokeStyle='rgba(28,26,23,.18)';g.lineWidth=2;for(let i=0;i<24;i++){g.beginPath();g.moveTo(i*w/24,0);g.lineTo(i*w/24,h);g.stroke()}for(let i=1;i<12;i++){g.beginPath();g.moveTo(0,i*h/12);g.lineTo(w,i*h/12);g.stroke()}
 g.fillStyle=ink;const st=11;for(let b=0;b<h;b+=st){const cl=Math.max(.2,Math.cos((b/h-.5)*Math.PI));for(let a=(b/st%2)*st/2/cl;a<w;a+=st/cl)if(d[((b|0)*w+(a|0))*4]>128){g.beginPath();g.ellipse(a,b,4.9/cl,4.9,0,0,7);g.fill()}}
 const m=new T.Mesh(new T.SphereGeometry(R,64,48),new T.MeshLambertMaterial({map:ctex(o)}));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;sc.add(m);
 const ring=new T.Mesh(new T.TorusGeometry(R*1.12,.03,8,80),new T.MeshLambertMaterial({color:INK}));ring.position.copy(m.position);ring.rotation.y=.4;ring.castShadow=true;sc.add(ring);
 const leg=new T.Mesh(new T.CylinderGeometry(.05,.05,y-R*1.1,12),new T.MeshLambertMaterial({color:INK}));leg.position.set(x,(y-R*1.1)/2,z);leg.castShadow=true;sc.add(leg);
 const foot=new T.Mesh(new T.CylinderGeometry(.6,.7,.1,32),new T.MeshLambertMaterial({color:INK}));foot.position.set(x,.05,z);foot.castShadow=true;sc.add(foot);return m};
const g1=globe(-.1,3.7,-26.6,1.35,'#23405e','#efe8d8'),g2=globe(13.2,4.1,-25.2,1.9,'#8a5a1e','#f1e6c9');
const doorP=panel(mkClip('door',false,play('door',c.l1-.1,.75)),2.35,-1.22,1.32,-23.3,.12,.07),pegP=panel(mkClip('peggy',false,play('peggy',c.peggy-.3,.8)),2.35,1.22,1.32,-23.5,-.12,.07);
const loki=panel(mkClip('loki',false,play('loki',c.loki-.1,.7)),2.75,0,1.45,0,0,.07);const lokiH=new T.Group();lokiH.position.set(.05,0,-20.9);sc.add(lokiH);lokiH.add(loki);
const sg1=sign([['EARTH-616',150,'Anton',100],["THE AVENGERS' UNIVERSE",44,'Mono',205]],{pw:700,ph:250,h:.72,x:-.1,y:5.5,z:-26.6});
const sg2=sign([['EARTH-828',150,'Anton',100],["THE FANTASTIC FOUR'S",44,'Mono',205]],{pw:700,ph:250,h:.68,x:13.2,y:6.7,z:-25.2});
const truck=popup(mkClip('truck',true,()=>22),2.9,0,0,0);truck.face.position.y-=2.9*(1-META.truck.bottom);
const road=new T.CatmullRomCurve3([V(1.4,.03,-20.6),V(4.2,.03,-18.6),V(8,.03,-18.6),V(12.4,.03,-19.4)]);
const roadS=stringMesh(.04);

// ================= STATION C: the lab
const LAB=V(17.6,0,-29.5),lab=new T.Group();lab.position.copy(LAB);sc.add(lab);
const steel=new T.MeshStandardMaterial({color:'#4a4a48',metalness:.55,roughness:.42}),dark=new T.MeshStandardMaterial({color:'#24231f',metalness:.4,roughness:.55});
const base=new T.Mesh(new T.CylinderGeometry(1.5,1.8,.5,40),dark);base.position.y=.25;base.castShadow=base.receiveShadow=true;lab.add(base);
for(let i=0;i<12;i++){const b=new T.Mesh(new T.BoxGeometry(.16,.7,.16),steel);b.position.set(Math.cos(i*Math.PI/6)*1.55,.62,Math.sin(i*Math.PI/6)*1.55);b.castShadow=true;lab.add(b)}
const rings=[1.55,1.22,.9].map((R,i)=>{const g=new T.Group();const m=new T.Mesh(new T.TorusGeometry(R,.09,14,72),steel);m.castShadow=true;g.add(m);for(let k=0;k<8;k++){const n=new T.Mesh(new T.BoxGeometry(.24,.24,.26),dark);n.position.set(Math.cos(k*Math.PI/4)*R,Math.sin(k*Math.PI/4)*R,0);n.rotation.z=k*Math.PI/4;n.castShadow=true;g.add(n)}g.position.y=2.55;lab.add(g);return g});
const coreM=new T.MeshBasicMaterial({color:'#f6efe0'}),core=new T.Mesh(new T.IcosahedronGeometry(.42,2),coreM);core.position.y=2.55;lab.add(core);
const posts=[-1,1].map(s=>{const p=new T.Mesh(new T.BoxGeometry(.18,3,.3),dark);p.position.set(s*1.95,1.5,0);p.castShadow=true;lab.add(p);return p});
const mur2=panel(mkClip('mural',false,()=>20),4.2,17.2,2.2,-33.6,0,.08);const mur2h=new T.Group();mur2h.position.set(17.2,.0,-33.6);sc.add(mur2h);mur2.position.set(0,2.2,0);mur2h.add(mur2);
const shards=Array.from({length:150},(_,i)=>{const m=new T.Mesh(new T.PlaneGeometry(.12+rnd()*.34,.12+rnd()*.4),new T.MeshLambertMaterial({color:['#f7f3ea','#1c1a17','#cfc4ab','#4a4a48',RED][i%9===0?4:i%4],side:T.DoubleSide}));const a=rnd()*6.283,e=rnd()*1.35,s=3+rnd()*9;m.v=V(Math.cos(a)*Math.cos(e)*s,Math.sin(e)*s+2,Math.sin(a)*Math.cos(e)*s);m.w=V(rnd()*9-4,rnd()*9-4,rnd()*9-4);m.castShadow=true;m.visible=false;sc.add(m);return m});
const scorch=(()=>{const c0=cv(1024,1024),q=c0.getContext('2d');q.translate(512,512);for(let i=0;i<90;i++){const a=rnd()*6.283,l=200+rnd()*300,w=10+rnd()*34;q.fillStyle=`rgba(20,17,14,${.35+rnd()*.5})`;q.beginPath();q.moveTo(Math.cos(a+.1)*w*4,Math.sin(a+.1)*w*4);q.lineTo(Math.cos(a)*l,Math.sin(a)*l);q.lineTo(Math.cos(a-.1)*w*4,Math.sin(a-.1)*w*4);q.fill()}q.fillStyle='#171411';q.beginPath();q.arc(0,0,210,0,7);q.fill();const m=new T.Mesh(new T.PlaneGeometry(9,9),new T.MeshBasicMaterial({map:ctex(c0),transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(LAB.x,.02,LAB.z);sc.add(m);return m})();
const waves=[0,1,2,3].map(()=>{const m=new T.Mesh(new T.RingGeometry(.93,1,96),new T.MeshBasicMaterial({color:RED,transparent:true,side:T.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(12.4,.04,-19.4);sc.add(m);return m});
const cable=stringMesh(.06),cab=[V(12.4,.08,-19.4),V(14.8,.08,-21.2),V(15.2,.08,-24.8),V(17.6,.3,-28)],pulse=new T.Mesh(new T.SphereGeometry(.24,24,16),new T.MeshBasicMaterial({color:RED}));sc.add(pulse);
const cabInk=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(cab),80,.045,8),new T.MeshLambertMaterial({color:INK}));cabInk.castShadow=true;sc.add(cabInk);
const cabC=new T.CatmullRomCurve3(cab);
const steve3=popup(mkClip('steve2',true,play('steve2',c.arr,.55)),2.7,13.9,-19.9,.0);
const eyeP=panel(mkClip('eye',false,play('eye',c.l2-.1,.8)),4.8,60,2.7,0,0,0);

// ================= STATION D: the chalkboard
const BX=22.6,BZ=-27.2,BR=-.12,bd=new T.Group();bd.position.set(BX,0,BZ);bd.rotation.y=BR;sc.add(bd);
const bc=cv(1500,1900),bq=bc.getContext('2d'),bt=ctex(bc);
const slate=cv(1500,1900);{const q=slate.getContext('2d');q.fillStyle='#1f2b27';q.fillRect(0,0,1500,1900);for(let i=0;i<260;i++){q.strokeStyle=`rgba(230,235,225,${rnd()*.035})`;q.lineWidth=20+rnd()*90;q.beginPath();const y=rnd()*1900;q.moveTo(-50,y);q.quadraticCurveTo(750,y+rnd()*300-150,1550,y+rnd()*200-100);q.stroke()}
 q.fillStyle='rgba(236,240,230,.62)';q.font='150px Chalk';q.save();q.translate(0,1240);q.fillText('μ = – g',90,260);q.fillText('S',1090,260);q.font='100px Chalk';q.fillText('e',760,205);q.fillText('2m',725,325);q.strokeStyle='rgba(236,240,230,.62)';q.lineWidth=7;q.beginPath();q.moveTo(700,228);q.lineTo(890,224);q.stroke();q.beginPath();q.moveTo(640,130);q.quadraticCurveTo(600,230,650,340);q.moveTo(950,130);q.quadraticCurveTo(990,230,940,340);q.stroke();
 q.globalAlpha=.45;q.font='74px Chalk';q.fillText('ΔE = g μ B',930,470);q.fillText('B → 0',110,470);q.restore();q.globalAlpha=1}
const bm=new T.Mesh(new T.PlaneGeometry(3.6,4.56),new T.MeshBasicMaterial({map:bt,fog:false}));bm.position.set(0,2.95,.06);bd.add(bm);
const fr=new T.Mesh(new T.BoxGeometry(3.86,4.82,.1),new T.MeshLambertMaterial({color:'#6b4a2a'}));fr.position.set(0,2.95,-.01);fr.castShadow=true;bd.add(fr);
[-1.5,1.5].forEach(x=>{const l=new T.Mesh(new T.BoxGeometry(.12,1.2,.12),new T.MeshLambertMaterial({color:'#6b4a2a'}));l.position.set(x,.4,-.05);l.castShadow=true;bd.add(l)});
// digit strokes in a 0..1 box
const arc=(cx,cy,rx,ry,a,b,n=26)=>Array.from({length:n},(_,i)=>{const k=a+(b-a)*i/(n-1);return[cx+rx*Math.cos(k),cy+ry*Math.sin(k)]});
const DG={'2':[[...arc(.5,.3,.36,.28,-2.9,.55),[.1,.97],[.92,.95]]],'0':[arc(.5,.5,.38,.48,-1.4,4.95,40)],'4':[[[.66,.03],[.08,.66],[.97,.63]],[[.7,.36],[.68,1]]],'3':[[...arc(.45,.26,.34,.24,-2.7,1.4),...arc(.45,.73,.4,.27,-1.4,2.75)]],'.':[[[.5,.95],[.54,.97],[.5,.98]]]};
const chalkPath=(q,st,x,y,w,h,k,lw)=>{const len=s=>s.reduce((a,p,i)=>i?a+Math.hypot((p[0]-s[i-1][0])*w,(p[1]-s[i-1][1])*h):0,0),tot=st.reduce((a,s)=>a+len(s),0);let left=tot*k;let tip=null;q.lineCap=q.lineJoin='round';
 for(const s of st){for(let i=1;i<s.length&&left>0;i++){const a=s[i-1],b=s[i],d=Math.hypot((b[0]-a[0])*w,(b[1]-a[1])*h),f=Math.min(1,left/(d||1));left-=d;const X=x+a[0]*w,Y=y+a[1]*h,X2=X+(b[0]-a[0])*w*f,Y2=Y+(b[1]-a[1])*h*f;q.beginPath();q.moveTo(X,Y);q.lineTo(X2,Y2);q.lineWidth=lw;q.stroke();tip=[X2,Y2]}}return tip};
const speck=cv(400,400);{const q=speck.getContext('2d');for(let i=0;i<5200;i++){q.fillStyle=`rgba(31,43,39,${rnd()*.8})`;q.fillRect(rnd()*400,rnd()*400,1+rnd()*3,1+rnd()*2)}}
const NUM=['2','.','0','0','2','4'],NX=[95,372,470,735,1000,1255],NW=[215,60,205,205,205,205],NY=628,NH=335;
// when each digit is spoken: "two point zero zero two four"
const nw=L[3].words.slice(-6),nt=nw.map(w=>w.s);
const drawBoard=t=>{bq.drawImage(slate,0,0);bq.strokeStyle='#f2f4ea';
 NUM.forEach((d,i)=>{const k=clamp((t-nt[i]+.08)/(d==='.'?.08:.26));if(k>0)chalkPath(bq,DG[d],NX[i],NY,NW[i],NH,k,30)});bq.globalAlpha=.5;bq.fillStyle=bq.createPattern(speck,'repeat');bq.globalCompositeOperation='source-atop';bq.fillRect(0,600,1500,400);bq.globalCompositeOperation='source-over';bq.globalAlpha=1;
 // printed strip with the measured constant
 const k=back((t-c.l4-.02)/.42);if(t>c.l4){const y=46-(1-k)*900;bq.save();bq.translate(0,y);bq.rotate(-.008);bq.fillStyle='rgba(0,0,0,.4)';bq.fillRect(48,16,1420,520);bq.fillStyle='#f4efe2';bq.fillRect(40,0,1420,520);bq.fillStyle=INK;bq.font='600 58px Mono';bq.fillText('ELECTRON  g-FACTOR',90,88);bq.font='600 40px Mono';bq.fillStyle='#6b6252';bq.fillText('measured: 2.002319…  (sign dropped)',90,146);
  const dg=['2','.','0','0','2','3'];bq.fillStyle=INK;bq.font='300px Anton';bq.textAlign='center';dg.forEach((d,i)=>{const on=P(t,c.l4+.25+i*.07,.2);if(on>0){bq.globalAlpha=on;bq.fillStyle=i===5&&t>c.three-.05?RED:INK;bq.fillText(d,NX[i]+NW[i]/2,470+(1-on)*60)}});bq.globalAlpha=1;bq.restore()}
 // red marks
 bq.strokeStyle=RED;const mk=P(t,c.three+.02,.32,'io');if(mk>0)chalkPath(bq,[arc(.5,.5,.5,.5,-2,4.6,60)],NX[5]-40,212,NW[5]+80,340,mk,17);const m4=P(t,(c.four||c.three)+.0,.34,'io');if(m4>0)chalkPath(bq,[arc(.5,.5,.5,.5,-2,4.6,60)],NX[5]-46,NY-42,NW[5]+92,NH+84,m4,19);bt.needsUpdate=true};
const doom2=popup(mkClip('doom',true,play('doom',c.l3,.3)),6.2,22.8,-28.6,-.1,1.55);
const fix=stringMesh(.06);
const recon=sign([["RECONSTRUCTION: not a film frame",46,'Mono',44]],{pw:980,ph:88,h:.19,bg:'#1c1a17',x:0,y:.86,z:.1,parent:bd});

// ================= STATION E: the director's quote
const QX=34,QZ=-27;const doomQ=panel(mkClip('doom',false,play('doom',c.l6-.1,.62)),5.6,QX+1.15,1.55,QZ-2.2,-.06,0);
const jr=popup(mkClip('russo',true,()=>0),2.75,QX-.5,QZ+.7,.06,.2);
const qc=cv(1200,900),qq=qc.getContext('2d'),qt=ctex(qc);const card=new T.Mesh(new T.PlaneGeometry(2.4,1.8),new T.MeshBasicMaterial({map:qt,fog:false}));sc.add(card);
const drawCard=t=>{const q=qq;q.fillStyle='#f6f1e4';q.fillRect(0,0,1200,900);q.fillStyle=INK;q.font='600 116px Spectral';q.textBaseline='alphabetic';q.textAlign='left';const ls=['“Nobody’s asked','Doom yet for','his evidence…”'];
 const hk=P(t,c.asked-.1,c.evi+.35-c.asked,'sin')*3;ls.forEach((s,i)=>{const w=q.measureText(s).width,k=clamp(hk-i);if(k>0){q.fillStyle='rgba(217,48,26,.32)';q.fillRect(70,118+i*150,(w+20)*k,108)}});q.fillStyle=INK;ls.forEach((s,i)=>q.fillText(s,80,212+i*150));
 q.fillRect(80,590,130,10);q.font='62px Archivo';q.fillText('JOE RUSSO, CO-DIRECTOR',80,694);q.font='600 46px Mono';q.fillStyle='#6b6252';q.fillText('to The New York Times, Dec 2026',80,770);qt.needsUpdate=true};
const Z=accuse(40.5,-27,t=>8+clamp((DUR-1/FPS-t)*FPS*.5,0,14));

// ================= tags drawn over the picture (say what kind of claim is on screen)
const TAGS=[[c.l1+.15,c.l2-.05,'SHOWN IN THE FILM'],[c.l2+.05,c.kill-.05,"DOOM'S VERSION"],[c.fans,c.l4-.05,'SPOTTED BY FANS'],[c.maybe-.1,c.l6-.1,'FAN THEORY · NOT CONFIRMED'],[c.l6+.05,c.l7-.05,'DIRECTOR, ON THE RECORD']];

// ================= camera
const K=[];const k=(t,p,l,e='io',o={})=>K.push({t,p:V(...p),l:V(...l),e,...o});
k(0,[0,3.55,7.15],[0,3.55,0]);k(c.dd-.12,[.02,3.45,6.55],[0,3.45,0],'lin');
k(c.dd+.14,[5.0,2.9,1.65],[5.0,2.9,-4.5],'expo');k(c.mu-.12,[5.0,3.0,1.2],[5.0,3.0,-4.5],'lin');
k(c.mu+.14,[.4,2.75,-3.9],[.4,2.75,-10],'expo');k(c.nobody-.18,[.4,2.75,-4.15],[.4,2.75,-10],'lin');
k(c.nobody+.42,[1.1,8.4,8.2],[1.25,2.0,-6.2],'io',{via:[1.6,7.3,-1.5]});k(c.l1-.16,[1.3,8.9,8.9],[1.25,1.9,-6.4],'lin');
k(c.l1+.62,[.1,2.7,-13.2],[0,1.85,-23.5],'io',{via:[1.6,9.4,-9]});k(c.another-.05,[.05,2.65,-13.7],[0,1.8,-23.5],'lin');
k(c.l2-.02,[12.5,3.1,-11.2],[12.65,2.95,-20.5],'io');
k(c.l2,[60,2.9,5.6],[60,2.9,0],'cut');k(c.arr-.04,[60,3.0,4.9],[60,3.0,0],'lin');
k(c.arr-.035,[13.2,4.9,-10.6],[13.2,1.0,-20.4],'cut');k(c.arr+.4,[14.6,3.9,-12.6],[14.6,1.0,-22],'io');k(c.over+.45,[17.2,2.9,-20.6],[17.6,2.35,-29.5],'io');k(c.kill-.02,[17.4,2.7,-21.4],[17.6,2.5,-29.5],'lin');
k(c.kill+.3,[17.7,3.5,-19.2],[17.5,2.0,-30.5],'out');k(c.l3-.1,[17.9,3.7,-18.8],[17.4,1.7,-31],'lin');
k(c.board-.02,[21.6,4.1,-18.1],[22.6,3.55,-27.2],'io');k(c.l4-.05,[21.9,3.9,-18.7],[22.6,3.55,-27.2],'lin');
k(c.con+.1,[21.95,3.7,-18.5],[22.6,3.55,-27.2],'sin');k(c.three-.12,[22.3,3.6,-19.2],[22.7,3.55,-27.2],'sin');k(c.l5-.02,[23.1,3.9,-21.4],[23.4,3.75,-27.2],'io');k(c.digit-.02,[23.6,4.0,-21.2],[23.72,3.85,-27.2],'io');k(c.maybe-.08,[23.6,4.0,-21.6],[23.72,3.85,-27.2],'lin');
k(c.own+.25,[21.4,5.4,-11.4],[21.6,2.7,-28.4],'io');k(c.l6-.12,[21.8,5.2,-12.0],[21.6,2.7,-28.4],'lin');
k(c.l6+.42,[33.6,3.0,-19.5],[34.05,2.75,-27],'expo');k(c.l7-.12,[34.35,2.95,-19.9],[34.05,2.78,-27],'lin');
k(c.l7+.5,[40.5,3.6,-19.5],[40.5,3.6,-27],'io');k(DUR-1/FPS,[40.5,3.55,-19.85],[40.5,3.55,-27],'lin');
const FA=c.another-.05,FB=c.l2-.02;
const truckAt=t=>road.getPointAt(clamp(E.io(clamp((t-(c.another-.12))/(c.l2+.02-(c.another-.12)))),.001,1));
const camAt=t=>{if(t>FA&&t<FB){const u=(t-FA)/(FB-FA),q=truckAt(t),w=E.io(clamp(u*2.6)),e=E.sin(u);const p=V(.05,2.65,-13.7).lerp(V(q.x+lerp(.9,.1,e),lerp(2.5,3.1,e),lerp(-12.8,-11.2,e)),w),l=V(0,1.8,-23.5).lerp(V(q.x+lerp(.9,.25,e),lerp(1.7,2.95,e),-20.5),w);return[p,l]}let i=0;while(i<K.length-2&&t>=K[i+1].t)i++;const a=K[i],b=K[i+1];if(b.e==='cut'||b.t-a.t<.002)return[a.p.clone(),a.l.clone()];const u=E[b.e](clamp((t-a.t)/(b.t-a.t)));let p;if(b.via){const m=V(...b.via);p=new T.QuadraticBezierCurve3(a.p,m,b.p).getPoint(u)}else p=a.p.clone().lerp(b.p,u);return[p,a.l.clone().lerp(b.l,u)]};
const shake=(t,p)=>{const a=.22*Math.exp(-(t-c.kill)*5)*(t>c.kill)+.018*P(t,c.over,.6)*(t<c.kill)*(t>c.over);if(a>.001){p.x+=Math.sin(t*91)*a;p.y+=Math.sin(t*77+2)*a}p.x+=Math.sin(t*1.3)*.012;p.y+=Math.sin(t*1.7+1)*.012};

const update=t=>{
 const[p,l]=camAt(t);const inA=t<c.dd-.3||t>DUR-.35;if(!inA)shake(t,p);cam.position.copy(p);cam.lookAt(l);
 sun.target.position.copy(l);sun.position.set(l.x-6,l.y+17,l.z+11);
 // A: string strung from Steve to the family, snaps on "nobody"
 const a1=V(0,5.0,.15),b1=V(.4,5.0,-9.85),sn=c.nobody+.42;const md=a1.clone().lerp(b1,.5);
 if(t<sn){s1.set(sag(a1,b1,.7));s1b.visible=false;proof.visible=true;proof.position.set(md.x,md.y-1.05,md.z);proof.rotation.set(0,.05,Math.sin(t*5)*.04)}
 else{const u=t-sn,f=Math.min(1,u/.45),fall=Math.min(4.7,9*u*u);const e1=a1.clone().lerp(md,1-f*.8);e1.y-=fall;const e2=b1.clone().lerp(md,1-f*.8);e2.y-=fall;s1.set([a1,a1.clone().lerp(e1,.5).add(V(Math.sin(u*14)*.25*(1-f*.5),-.2-fall*.2,0)),e1]);s1b.set([b1,b1.clone().lerp(e2,.5).add(V(Math.sin(u*13+1)*.25,-.2-fall*.2,0)),e2]);proof.position.set(md.x+u*.8,Math.max(.05,md.y-1.05-6*u*u),md.z+u*.6);proof.rotation.set(-Math.min(1.5,u*4),u*2,u*3)}
 // B
 g1.rotation.y=.9+t*.22;g2.rotation.y=2.6+t*.2;
 const w=P(t,c.l1+.12,.45);doorP.position.y=lerp(-1.4,1.42,back(w));const w2=P(t,c.peggy-.28,.4);pegP.position.y=lerp(-1.5,1.42,back(w2));pegP.visible=w2>0;
 {const a=back((t-c.loki+.16)/.36),b=E.in(clamp((t-c.peggy+.06)/.3));lokiH.visible=t>c.loki-.16&&b<1;lokiH.rotation.x=-Math.PI/2*(1-a)+Math.PI/2*b}
 const hide=P(t,c.another-.1,.5,'io');
 const ta=c.another-.12,tb=c.l2+.02,u=clamp(E.io(clamp((t-ta)/(tb-ta))),.001,1);truck.visible=t>ta-.3;const q=road.getPointAt(Math.max(.001,u));truck.position.copy(q);truck.hinge.rotation.x=-Math.PI/2*(1-back((t-ta+.28)/.35));truck.hinge.position.y=Math.abs(Math.sin(t*26))*.03*(u>0&&u<1);const tan=road.getTangentAt(clamp(u,.01,.99));truck.rotation.y=-Math.atan2(tan.z,tan.x)*.35;roadS.set(road.getSpacedPoints(12),0,Math.max(.001,u));
 // C
 const aw=c.arr-.03;waves.forEach((m,i)=>{const s=(t-aw-i*.13)/.9;m.visible=s>0&&s<1;const R=.3+E.out(clamp(s))*6;m.scale.set(R,R,1);m.material.opacity=(1-s)*.9});
 const pk=E.io(clamp((t-aw-.12)/(c.over+.1-aw-.12)));pulse.visible=t>aw&&pk<1;pulse.position.copy(cabC.getPointAt(clamp(pk,0,1)));pulse.scale.setScalar(1+.25*Math.sin(t*40));
 const cut=P(t,c.maybe-.05,.5,'io');cable.set(cab,cut*.98,Math.max(.002,t<aw?0:pk));
 pop(steve3,t,aw-.6,.3);
 const ex=t-c.kill,ov=clamp((t-c.over)/(c.kill-c.over));const spin=t*.7+(t>c.over?ov*ov*(c.kill-c.over)*9:0);
 rings.forEach((g,i)=>{if(ex<0){g.rotation.set(spin*(1+i*.4)+i,spin*(.8+i*.3)+i*2,0);g.position.set(Math.sin(t*70+i)*.05*ov,2.55+Math.cos(t*64+i)*.05*ov,0);g.visible=true}else{const d=[[-1,.5,.7],[1.1,.35,.9],[.2,.9,-1.1]][i],e=Math.min(ex,1.1),f=E.out(e/1.1);g.position.set(d[0]*3*f,Math.max(.14,2.55+d[1]*5*e-6.2*e*e),d[2]*2.6*f);const s=g.position.y>.2?e*7:0;g.rotation.set(g.position.y>.2?1.5708+s:1.5708,g.position.y>.2?s:.1*i,i)}});
 core.visible=ex<0;core.scale.setScalar(1+.55*ov+Math.sin(t*50)*.08*ov);coreM.color.set('#f6efe0').lerp(new T.Color(RED),ov);posts.forEach((q0,i)=>{q0.rotation.z=ex>0?(i?-1:1)*Math.min(1.35,ex*3):0;q0.position.y=ex>0?Math.max(.45,1.5-ex*2.5):1.5});
 shards.forEach((m,i)=>{m.visible=ex>0;if(ex>0){const e=ex*(1+.0),y=2.5+m.v.y*e-5.5*e*e,s=Math.min(e,1.25);m.position.set(LAB.x+m.v.x*s*.62,Math.max(.03+i*.0004,y),LAB.z+m.v.z*s*.62);if(y>.03)m.rotation.set(m.w.x*e*2,m.w.y*e*2,m.w.z*e*2);else m.rotation.set(-1.5708,0,m.w.z)}});
 scorch.visible=ex>0;scorch.scale.setScalar(E.out(clamp(ex/.25)));
 mur2h.rotation.x=-Math.PI/2*.985*E.in(clamp((t-c.wife+.12)/.7));mur2.face.material.color.set('#ffffff').lerp(new T.Color('#6a6055'),P(t,c.kill+.02,.5));
 // D
 if(t>c.l3-.4&&t<c.l6+.6)drawBoard(t);pop(doom2,t,c.l3+.05,.5);
 const fk=P(t,c.own-.1,.55,'io');fix.set([V(23.72,3.35,-27.0),V(22,1.4,-25.4),V(19.6,.5,-26.6),V(17.7,.5,-28.9)],0,Math.max(.002,fk));
 // E
 if(t>c.l6-.3)drawCard(t);const ck=back((t-c.l6-.18)/.5);card.position.set(QX+.05,lerp(6.6,4.0,ck),QZ+.55);card.rotation.set(0,-.04,-.012);card.visible=t>c.l6;pop(jr,t,c.joe-.2,.42);
};

// ================= 2D layer
const out=cv(W,H),X=out.getContext('2d');const noise=[0,1,2,3].map(()=>{const c0=cv(270,480),q=c0.getContext('2d'),d=q.createImageData(270,480);for(let i=0;i<d.data.length;i+=4){const v=rnd()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}q.putImageData(d,0,0);return c0});
const vg=X.createRadialGradient(W/2,H*.47,H*.3,W/2,H*.47,H*.68);vg.addColorStop(0,'rgba(20,14,6,0)');vg.addColorStop(1,'rgba(20,14,6,.42)');
const chunks=[];L.forEach((ln,li)=>{let cur=[];ln.words.forEach((w,i)=>{cur.push(w);const txt=cur.map(z=>z.t).join(' ');const nxt=ln.words[i+1];if(!nxt||/[.,?!:]$/.test(w.t)||cur.length>=4||(txt.length+nxt.t.length)>20){chunks.push(cur);cur=[]}})});
const hot=new Set(["nobody's",'another','universe','overloaded','wife','son','four','three','wrong','digit','own','evidence','somebody','guilty','loki']);
const caption=t=>{const i=chunks.findIndex((q,j)=>t>=q[0].s-.04&&t<((chunks[j+1]?.[0].s??DUR)-.04));if(i<0)return;const q=chunks[i];if(t>q[q.length-1].e+.55)return;const a=clamp((t-q[0].s+.04)/.1);X.font='74px Archivo';X.textBaseline='middle';X.textAlign='left';const sp=20,ws=q.map(w=>X.measureText(w.t).width),tot=ws.reduce((s,v)=>s+v,0)+sp*(q.length-1),sc0=Math.min(1,860/tot);
 X.save();X.translate(W/2-24,1352+(1-E.out(a))*18);X.scale(sc0,sc0);X.globalAlpha=a;X.fillStyle='rgba(22,19,16,.9)';X.fillRect(-tot/2-30,-62,tot+60,124);let x=-tot/2;q.forEach((w,j)=>{const on=t>=w.s-.03,h=hot.has(w.t.toLowerCase().replace(/[^a-z']/g,''));X.fillStyle=on?(h?'#ffcf3f':'#fffaf0'):'rgba(255,250,240,.38)';X.fillText(w.t,x,6);x+=ws[j]+sp});X.restore()};
const tags=t=>{for(const[a,b,s]of TAGS){if(t<a||t>b)continue;const k=E.out(clamp((t-a)/.25))*(1-E.in(clamp((t-b+.15)/.15)));X.font='600 40px Mono';X.textAlign='left';X.textBaseline='middle';const w=X.measureText(s).width+76,x0=W/2-24-w/2,y0=1206;X.save();X.beginPath();X.rect(x0,y0,w*k,66);X.clip();X.fillStyle='#f7f3ea';X.fillRect(x0,y0,w,66);X.fillStyle=RED;X.fillRect(x0,y0,14,66);X.fillStyle=INK;X.fillText(s,x0+44,y0+35);X.restore()}};
let prev=null;
window.NF=NF;window.DUR=DUR;
window.renderFrame=async(f,q=.95)=>{const t=f/FPS;for(const cl of clips)await cl.set(cl.fn(t));
 const[p0,l0]=camAt(t-.5/FPS),[p1,l1]=camAt(t+.5/FPS);const isCut=K.some((b,i)=>b.e==='cut'&&b.t>t-.6/FPS&&b.t<t+.6/FPS);const sp=p0.distanceTo(p1)+l0.distanceTo(l1)*.6;const n=isCut||sp<.22?1:sp<.7?5:sp<1.6?9:14;
 for(let i=0;i<n;i++){const tt=n===1?t:t+((i+.5)/n-.5)*.6/FPS;update(Math.max(0,tt));r.render(sc,cam);X.globalAlpha=1/(i+1);X.drawImage(r.domElement,0,0,W,H)}X.globalAlpha=1;
 const fl=t-c.kill;if(fl>=0&&fl<.2){X.fillStyle=`rgba(255,246,228,${fl<.05?.96:.8*(1-fl/.2)})`;X.fillRect(0,0,W,H)}
 X.fillStyle=vg;X.fillRect(0,0,W,H);X.globalCompositeOperation='overlay';X.globalAlpha=.10;X.drawImage(noise[f%4],0,0,W,H);X.globalAlpha=1;X.globalCompositeOperation='source-over';
 tags(t);caption(t);return out.toDataURL('image/jpeg',q)};
window.READY=true;
