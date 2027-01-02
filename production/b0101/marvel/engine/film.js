// Marvel Short in the approved "case map" look: off-white dotted paper floor, mounted trailer prints, matted pop-up figures,
// huge red Anton words, red string, white tags with a red bar, one camera travelling between stations. Keyed to narration lines.
import {T,clamp,lerp,seg,eio,eo,eox,back,rnd,spline} from './lib.js';
const FPS=30,W=1080,H=1920,PAPER='#e8e0cf',INK='#1c1a17',RED='#d9301a',YEL='#ffd21f';
const cv=document.getElementById('c'),X=cv.getContext('2d');
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(W,H);R.outputColorSpace=T.LinearSRGBColorSpace;T.ColorManagement.enabled=false;
const cam=new T.PerspectiveCamera(40,W/H,.05,200),sc=new T.Scene();sc.background=new T.Color(PAPER);sc.fog=new T.Fog(PAPER,24,60);
let C,L,DUR;const clips=[];
const img=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error(u));i.src=u});
const cvs=(w,h,d)=>{const c=document.createElement('canvas');c.width=w;c.height=h;d?.(c.getContext('2d'),w,h);return c};
const ctex=c=>{const t=new T.CanvasTexture(c);t.anisotropy=8;return t};
const cache=new Map();const load=async u=>{let i=cache.get(u);if(!i){i=await img(u);cache.set(u,i);if(cache.size>80)cache.delete(cache.keys().next().value)}return i};
class Clip{constructor(k,matte,t0,sp=1){this.k=k;this.matte=matte;this.t0=t0;this.sp=sp;const m=C.clips[k];this.n=m.n;this.asp=m.asp;this.c=cvs(Math.round(900*m.asp),900);this.t=ctex(this.c);this.cur=-1;this.mesh=null}
 async at(t){let f=Math.floor(Math.max(0,t-this.t0)*FPS*this.sp);const p=2*this.n-2;f%=p;if(f>=this.n)f=p-f;if(f===this.cur)return;this.cur=f;
  const m=await load(`/a/clips/${this.k}/${String(f+1).padStart(3,'0')}.${this.matte?'webp':'jpg'}`);const x=this.c.getContext('2d');x.clearRect(0,0,this.c.width,this.c.height);x.drawImage(m,0,0,this.c.width,this.c.height);this.t.needsUpdate=true}}
const clip=(k,matte,t0,sp)=>{const c=new Clip(k,matte,t0,sp);clips.push(c);return c};
// a mounted print with a white border and a soft shadow on the floor
function print(c,h,x,y,z,ry=0){const w=h*c.asp,g=new T.Group();const b=new T.Mesh(new T.PlaneGeometry(w+.22,h+.22),new T.MeshBasicMaterial({color:'#f9f6ee'}));b.position.z=-.01;g.add(b);
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:c.t,fog:false}));g.add(m);g.position.set(x,y,z);g.rotation.y=ry;sc.add(g);shadow(w,x,z);c.mesh=g;return g}
const shTex=()=>ctex(cvs(256,64,(q)=>{const g=q.createRadialGradient(128,32,4,128,32,126);g.addColorStop(0,'rgba(40,30,15,.45)');g.addColorStop(1,'rgba(40,30,15,0)');q.scale(1,1);q.fillStyle=g;q.fillRect(0,0,256,64)}));
let SH;function shadow(w,x,z){SH??=shTex();const m=new T.Mesh(new T.PlaneGeometry(w*1.5,1.4),new T.MeshBasicMaterial({map:SH,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.02,z+.2);sc.add(m)}
function popup(c,h,x,z){const w=h*c.asp,g=new T.Group(),m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:c.t,transparent:true,alphaTest:.3,fog:false,side:T.DoubleSide}));m.position.y=h/2;const hinge=new T.Group();hinge.add(m);g.add(hinge);g.position.set(x,0,z);g.hinge=hinge;sc.add(g);shadow(w*.7,x,z);return g}
const pop=(g,t,a,d=.45)=>{const k=(t-a)/d;g.visible=k>0;if(k>0)g.hinge.rotation.x=-Math.PI/2*(1-back(clamp(k)))};
// huge red word standing behind a station
function word(txt,h,x,y,z,col=RED){const q=cvs(10,10).getContext('2d');q.font='400px AN';const pw=Math.ceil(q.measureText(txt).width)+40;const c=cvs(pw,470,(g)=>{g.font='400px AN';g.fillStyle=col;g.textAlign='center';g.textBaseline='alphabetic';g.fillText(txt,pw/2,415)});
 const hh=Math.min(h,1.6,4.7*470/pw);const m=new T.Mesh(new T.PlaneGeometry(hh*pw/470,hh),new T.MeshBasicMaterial({map:ctex(c),transparent:true,fog:false}));m.position.set(x,6.35,z*.4);sc.add(m);return m}
const redM=new T.MeshBasicMaterial({color:RED});
function string(a,b){const m=new T.Mesh(new T.BufferGeometry(),redM);sc.add(m);m.set=k=>{m.visible=k>.02;if(!m.visible)return;const p=[];for(let i=0;i<=24;i++){const u=i/24*k,v=a.clone().lerp(b,u);v.y-=.9*4*u*(1-u);p.push(v)}m.geometry.dispose();m.geometry=new T.TubeGeometry(new T.CatmullRomCurve3(p),48,.05,8)};return m}
const V=(x,y,z)=>new T.Vector3(x,y,z);
let S={};
async function build(){
 C=await(await fetch('/a/config.json')).json();L=C.lines;DUR=C.dur;
 await document.fonts.load('80px AN');await document.fonts.load('80px AB');await document.fonts.load('40px PM');
 // floor
 const fl=cvs(1024,1024,(x)=>{x.fillStyle=PAPER;x.fillRect(0,0,1024,1024);for(let i=0;i<9000;i++){x.fillStyle=`rgba(90,70,40,${rnd()*.07})`;x.fillRect(rnd()*1024,rnd()*1024,1+rnd()*2,1+rnd()*2)}x.fillStyle='rgba(40,34,26,.2)';for(let a=0;a<32;a++)for(let b=0;b<32;b++){x.beginPath();x.arc(a*32+16,b*32+16,2.4,0,7);x.fill()}});
 const ft=ctex(fl);ft.wrapS=ft.wrapT=T.RepeatWrapping;ft.repeat.set(40,40);const f=new T.Mesh(new T.PlaneGeometry(200,200),new T.MeshBasicMaterial({map:ft}));f.rotation.x=-Math.PI/2;f.position.set(30,0,0);sc.add(f);
 word('BEATEN?',2.6,0,6.4,-1.2);S.bolt=print(clip('bolt',false,0,.8),5,0,3,0);
 word('HIS FACE',2.3,10,6.4,-1.2,INK);S.mask=print(clip('mask',false,L[1]-.2,.6),5,10,3,0);
 word('LOKI',3,20,6.5,-1.4,INK);print(clip('loki',false,L[3]-.2,.5),5,20,3,0,.05);
 word('WHY?',3,30,6.4,-1.4);print(clip('throne',false,L[4]-.2,.4),5,30,3,0,.05);
 word('TOGETHER',2,40,6.4,-1.4);print(clip('team',false,L[6]-.2,.8),5,40,3,0,-.05);
 word('DOOM',3,50,6.5,-1.4,INK);print(clip('arms',false,L[7]-.2,.7),5,50,3,0,.06);
 word('ODIN',3,60,6.5,-1.4);print(clip('pray',false,L[8]-.2,.8),5,59.6,3,0,.06);S.thorc=popup(clip('thor',true,L[8],.6),4.2,62,1.2);
 word('ODINFORCE',1.9,70,6.5,-1.4);print(clip('hammer',false,L[9]-.2,.8),5,70,3,0);
 word('WINNING',2.4,80,6.4,-1.4);print(clip('storm',false,L[10]-.2,.7),5,79.4,3,0,.08);S.doomc=popup(clip('doom',true,L[10],.5),4.3,82,1.3);S.str1=string(V(79.4,3.6,.15),V(82,3.4,1.4));
 const card=cvs(1000,1250,(x,w,h)=>{x.fillStyle='#f9f6ee';x.fillRect(0,0,w,h);x.strokeStyle=INK;x.lineWidth=14;x.strokeRect(40,40,w-80,h-80);x.textAlign='center';x.textBaseline='middle';x.fillStyle=RED;x.font='620px AN';x.fillText('?',w/2,460);x.fillStyle=INK;x.font='170px AN';x.fillText('TONY STARK',w/2,900);x.font='44px PM';x.fillText('not shown in any trailer',w/2,1060);x.fillText('(plot detail from the film)',w/2,1130)});
 S.card=new T.Mesh(new T.PlaneGeometry(4,5),new T.MeshBasicMaterial({map:ctex(card),fog:false}));S.card.position.set(90,3.45,0);S.card.geometry.scale(.86,.86,1);sc.add(S.card);shadow(4,90,0);word('WHO?',3,90,6.6,-1.4,INK);
 word('HESITATES',2,100,6.5,-1.4);S.thorp=print(clip('thor',false,L[14]-.1,.5),5,100,3,0);S.doom2=popup(clip('doom',true,L[15],.6),4.6,102,1.6);
 word('BLAME',3,110,6.5,-1.4);print(clip('throne',false,L[16]-.2,.6),5,109.4,3,0,.07);S.stevec=popup(clip('steve',true,L[16],.6),4.1,112,1.3);
 window.ready=true;}
// ---------- camera: one station per beat
const ST=(x,z=13.2,y=3.9,tx=x,ty=3.5,roll=0)=>[x,y,z,tx,ty,0,40,roll];
function camera(t){const k=(a,p)=>[a,...p],mv=.26,near=(x,tx=x)=>ST(x,11,3.5,tx,3.3),far=(x,tx=x)=>ST(x,13,3.8,tx,3.5);
 const beat=(i,j,a,b)=>[k(L[i]+.13,a),k(L[j]-mv,b)];
 const K=[k(0,ST(0,12.2,3.6)),k(L[1]-mv,ST(.15,11.2,3.5)),...beat(1,3,far(10),near(10.1)),...beat(3,4,far(20),near(20)),...beat(4,6,far(30),near(30.2)),...beat(6,7,far(40),near(40)),
  ...beat(7,8,far(50),near(50)),...beat(8,9,ST(61,14,4.2),ST(60.5,12.4,3.9,60.5,3.4)),...beat(9,10,far(70),near(70)),...beat(10,11,ST(80.7,14.4,4.2),ST(81,12.6,4)),
  ...beat(11,12,ST(10,10.5,3.4,10,3.2,-.015),ST(10,8.2,3.2,10,3.1,.015)),...beat(12,14,far(90),near(90)),...beat(14,15,far(100),ST(100,9.6,3.3,100,3.2,.02)),
  ...beat(15,16,ST(101,13.4,4.2,101,3.4,-.02),ST(101.3,12.6,4,101.3,3.3)),...beat(16,18,ST(110.7,14.4,4.2),ST(111,11.6,3.7,111,3.3)),
  k(L[18]+.35,ST(0,14.5,4.6)),k(DUR-1/FPS,ST(0,12.2,3.6))];
 const[x,y,z,tx,ty,tz,fov,roll]=spline(K,t>=L[18]+.2?DUR-1/FPS:t);cam.position.set(x,y,z);cam.fov=fov;cam.updateProjectionMatrix();cam.up.set(0,1,0);cam.lookAt(tx,ty,tz);cam.rotateZ(roll);}
function pose(t){pop(S.thorc,t,L[8]+.5);pop(S.doomc,t,L[10]+.3);pop(S.stevec,t,L[16]+.6);pop(S.doom2,t,L[15]-.05,.3);
 S.str1.set(eio(seg(t,L[10]+.7,L[10]+1.4)));
 const kt=L[15]+1.1,fall=eox(seg(t,kt,kt+.5));S.thorp.rotation.x=-fall*1.25;S.thorp.position.y=3-fall*2.2;
 const s=1+.06*Math.max(0,1-Math.abs(t-L[13]-.1)*4);S.card.scale.set(s,s,1);}
// ---------- overlay
function tag(txt,y,t,t0,t1,o={}){const a=seg(t,t0,t0+.16),b=1-seg(t,t1-.12,t1);if(a<=0||b<=0)return;const fs=o.fs||50;X.save();X.globalAlpha=a*b;X.font=`${fs}px ${o.f||'AB'}`;const w=X.measureText(txt).width,k=Math.min(1,920/(w+fs*1.4));X.translate(W/2-(1-eo(a))*60,y);X.scale(k,k);
 X.fillStyle=o.bg||'#f9f6ee';X.shadowColor='rgba(0,0,0,.35)';X.shadowBlur=14;X.fillRect(-w/2-fs*.6,-fs*.8,w+fs*1.2,fs*1.6);X.shadowBlur=0;X.fillStyle=RED;X.fillRect(-w/2-fs*.6,-fs*.8,14,fs*1.6);X.fillStyle=o.fg||INK;X.textAlign='center';X.textBaseline='middle';X.fillText(txt,6,fs*.05);X.restore()}
function captions(t){const c=C.chunks.find(c=>t>=c.start&&t<c.end);if(!c)return;const a=c.start<.05?1:seg(t,c.start,c.start+.08),fs=66;X.save();X.font=`${fs}px AB`;const sp=fs*.28,ws=c.words.map(w=>X.measureText(w.d).width),tot=ws.reduce((p,q)=>p+q,0)+sp*(ws.length-1),k=Math.min(1,900/tot);
 X.translate(W/2,1500+(1-eo(a))*16);X.scale(k,k);X.fillStyle='rgba(28,26,23,.94)';X.fillRect(-tot/2-30,-fs*.8,tot+60,fs*1.6);X.textBaseline='middle';let x=-tot/2;c.words.forEach((w,i)=>{X.fillStyle=t>=w.s-.03?(w.k?YEL:'#f9f6ee'):'#8f897c';X.fillText(w.d,x,fs*.05);x+=ws[i]+sp});X.restore()}
function overlay(t){
 tag('⚠ DOOMSDAY SPOILERS',190,t,-1,L[1]-.1,{bg:RED,fg:'#fff'});tag('DOOMSDAY SPOILERS',190,t,L[1],DUR+1,{fs:34});
 const G=[['THOR ALMOST BEAT DOOM',-1,1,{fs:60}],['THEN HE SAW THIS FACE',1,2,{fs:56}],['BIG SPOILER',2,3,{fs:76,bg:INK,fg:'#fff'}],['LOKI IS DEAD',3,4,{fs:64}],['DOOM STARTED IT',4,6],['THOR AND STEVE ATTACK',6,7],['X-MEN FALL',7,8,{fs:64}],
  ['HE PRAYS TO HIS FATHER',8,9],['THE ODINFORCE',9,10,{fs:64}],['THOR IS WINNING',10,11,{fs:60}],['HE PULLS OFF THE MASK',11,12],['THE FACE LOOKS LIKE...',12,13],['IRON MAN, WHO DIED',13,14,{fs:58}],
  ['ONE SECOND OF DOUBT',14,15],['DOOM KILLS THOR',15,16,{fs:66,bg:INK,fg:'#fff'}],['DOOM BLAMES STEVE ROGERS',16,17],['“A SPECIAL PUNISHMENT”',17,18,{fs:58}],['WOULD YOU HAVE HESITATED?',18,0,{bg:YEL}]];
 for(const[txt,i,j,o]of G)tag(txt,1370,t,i<0?-1:L[i]+.15,j?L[j]-.1:DUR-.4,o);
 tag('trailer footage · not the scene described',1625,t,-1,DUR+1,{f:'PM',fs:28});
 const fl=t-L[15]-1.1;if(fl>0&&fl<.25){X.fillStyle=`rgba(217,48,26,${.55*(1-fl/.25)})`;X.fillRect(0,0,W,H)}
 captions(t)}
window.frame=async(i)=>{const t=i/FPS,u=t>=L[18]+.2?t-DUR:t;camera(t);
 for(const c of clips){if(c.mesh&&Math.abs(c.mesh.position.x-cam.position.x)>13)continue;await c.at(c.k==='bolt'?Math.max(0,u+1.2):t)}
 pose(t);R.render(sc,cam);X.drawImage(R.domElement,0,0);overlay(t);return cv.toDataURL('image/jpeg',.93)};
build().catch(e=>{window.failed=String(e.stack||e)});
