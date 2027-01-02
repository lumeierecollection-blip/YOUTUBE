// The brain-scan Short on the approved "one street" engine: a projected photograph (the institute in Berlin where the scans
// were made), paper cut-outs (anonymous silhouettes: nobody identifiable is shown as a viewer), a film screen, boards,
// a splined camera, big captions. Everything is a pure function of time; every cut is tied to a narration line.
import {T,clamp,lerp,seg,eio,eo,eox,back,rnd,spline,tex,photoStreet,cutout,board} from './lib.js';
const FPS=30,W=1080,H=1920,PAPER='#f1e8d6',INK='#0c0e13',RED='#e01b24',YEL='#ffd21f';
const cv=document.getElementById('c'),X=cv.getContext('2d');
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(W,H);R.outputColorSpace=T.LinearSRGBColorSpace;T.ColorManagement.enabled=false;
const cam=new T.PerspectiveCamera(50,W/H,.05,900),scene=new T.Scene();scene.background=new T.Color('#d9d0bf');
let C,L=[],E=0,DUR=0,P={},filmTex,filmImg=new Map(),screen,men=[],tags=[],brain,brainT,side,sideT,card,two=[],brainImg,sideImg;
function paper(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');draw(x,w,h);const t=new T.CanvasTexture(c);t.anisotropy=4;t.redraw=d=>{x.clearRect(0,0,w,h);d(x,w,h);t.needsUpdate=true};return t;}
const img=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error(u));i.src=u});
// ---------- the brain board: the coronal section with the two areas the study names
const SPOT={caudate:[.412,.432],caudate2:[.592,.432],putamen:[.349,.527]};
function drawBrain(x,w,h,k1,k2,dim){x.fillStyle='#07080b';x.fillRect(0,0,w,h);x.drawImage(brainImg,0,0,w,h);
  const ring=(p,rx,ry,k,col)=>{if(k<=0)return;x.save();x.translate(p[0]*w,p[1]*h);x.strokeStyle=col;x.lineWidth=16;x.beginPath();x.ellipse(0,0,rx*w,ry*h,0,-1.5708,-1.5708+6.2832*clamp(k));x.stroke();x.restore()};
  ring(SPOT.caudate,.062,.085,k1,RED);
  if(dim>0){x.save();x.globalAlpha=dim*.85;x.fillStyle='#5b5e66';x.beginPath();x.ellipse(SPOT.putamen[0]*w,SPOT.putamen[1]*h,.058*w,.075*h,0,0,6.2832);x.fill();x.restore()}
  ring(SPOT.putamen,.078,.1,k2,YEL);}
function drawSide(x,w,h,k,weak){x.fillStyle='#07080b';x.fillRect(0,0,w,h);x.drawImage(sideImg,0,0,w,h);
  const a=[.47*w,.52*h],b=[.13*w,.34*h],c=[.27*w,.25*h];x.save();x.lineCap='round';x.setLineDash([26,22]);x.lineWidth=lerp(20,8,weak);x.strokeStyle=RED;x.globalAlpha=lerp(1,.55,weak);
  x.beginPath();x.moveTo(a[0],a[1]);const n=40;for(let i=1;i<=n*clamp(k);i++){const u=i/n;x.lineTo((1-u)*(1-u)*a[0]+2*(1-u)*u*c[0]+u*u*b[0],(1-u)*(1-u)*a[1]+2*(1-u)*u*c[1]+u*u*b[1])}x.stroke();x.setLineDash([]);
  x.fillStyle=RED;x.globalAlpha=1;x.beginPath();x.arc(a[0],a[1],22,0,6.3);x.fill();if(k>=1){x.beginPath();x.arc(b[0],b[1],22,0,6.3);x.fill()}x.restore();}
function arrowCard(x,w,h,top,bot){x.fillStyle=PAPER;x.fillRect(0,0,w,h);x.textAlign='center';x.textBaseline='middle';x.fillStyle=INK;x.font='96px AB';x.fillText(top,w/2,110);x.fillText(bot,w/2,h-110);
  x.strokeStyle=RED;x.fillStyle=RED;x.lineWidth=34;x.beginPath();x.moveTo(w/2,200);x.lineTo(w/2,h-290);x.stroke();x.beginPath();x.moveTo(w/2-80,h-300);x.lineTo(w/2+80,h-300);x.lineTo(w/2,h-200);x.fill();}
async function build(){
  C=await(await fetch('/a/config.json')).json();L=C.lines;E=C.end;DUR=C.dur;
  await document.fonts.load('80px AB');await document.fonts.load('40px PM');
  for(const[k,f]of Object.entries(C.tex))P[k]=await tex('/a/'+f);
  brainImg=await img('/a/brain.png');sideImg=await img('/a/side.png');
  const st=C.state;scene.add(photoStreet(P.plate,st.cam,st.box,{con:1.12,bri:.03,fog:'#d9d0bf',fd:[50,220]}));
  filmTex=new T.Texture();filmTex.minFilter=T.LinearFilter;filmTex.generateMipmaps=false;
  screen=new T.Group();const sm=new T.Mesh(new T.PlaneGeometry(5.2,3.77),new T.ShaderMaterial({uniforms:{map:{value:filmTex}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform sampler2D map;varying vec2 v;void main(){float g=dot(texture2D(map,v).rgb,vec3(.3,.59,.11));gl_FragColor=vec4(mix(vec3(.03,.035,.05),vec3(.97,.93,.85),clamp(g*1.25,0.,1.)),1.);}'}));
  sm.position.y=2.5;screen.add(sm);const e=new T.Mesh(new T.PlaneGeometry(5.42,3.99),new T.MeshBasicMaterial({color:'#101116'}));e.position.set(0,2.5,-.03);screen.add(e);
  for(const s of[-2,2]){const p=new T.Mesh(new T.BoxGeometry(.12,.8,.12),new T.MeshBasicMaterial({color:'#101116'}));p.position.set(s,.35,-.06);screen.add(p)}
  screen.position.z=-9;scene.add(screen);
  // 64 silhouettes, three shapes, mirrored
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){const n=C.men[(i*3+j)%C.men.length],g=cutout(P[n],1.05+rnd()*.14);g.mat.shade.value=1;g.mat.op.value=.94;if(rnd()<.5)g.scale.x=-1;
    g.a={x:(i-3.5)*.66,z:-2.6-j*1.05,from:(i<4?-1:1)*(7+rnd()*4),d:rnd()*.5+j*.07,p:rnd()*6};scene.add(g);men.push(g);}
  const tagTex=paper(200,110,(x,w,h)=>{x.fillStyle=YEL;x.fillRect(0,0,w,h);x.fillStyle=INK;x.font='52px AB';x.textAlign='center';x.textBaseline='middle';x.fillText('h/wk',w/2,h/2+3)});
  for(const g of men){const s=new T.Sprite(new T.SpriteMaterial({map:tagTex}));s.scale.set(.42,.23,1);s.position.set(g.a.x,1.38,g.a.z);scene.add(s);tags.push(s)}
  brainT=paper(1184,1264,(x,w,h)=>drawBrain(x,w,h,0,0,0));brain=board(brainT,4.6,{lift:.5});brain.position.z=-7;scene.add(brain);
  sideT=paper(1200,870,(x,w,h)=>drawSide(x,w,h,0,0));side=board(sideT,4.8,{lift:1.1});side.position.z=-7;scene.add(side);
  card=board(paper(1000,760,(x,w,h)=>{x.fillStyle=PAPER;x.fillRect(0,0,w,h);x.fillStyle=INK;x.fillRect(90,250,w-180,230);x.fillStyle=PAPER;x.font='92px AB';x.textAlign='center';x.textBaseline='middle';x.fillText('IMAGES SHOWN',w/2,366);x.fillStyle=INK;x.font='46px PM';x.fillText('in the scanner',w/2,590)}),4.4,{lift:.9});card.position.z=-7;scene.add(card);
  two=[['WATCHING','BRAIN'],['BRAIN','WATCHING']].map(([a,b],i)=>{const g=board(paper(700,1000,(x,w,h)=>arrowCard(x,w,h,a,b)),2.25,{lift:.9});g.position.set(i?1.27:-1.27,0,-8);g.rotation.y=i?-.13:.13;scene.add(g);return g});
  window.ready=true;}
async function setFilm(t){const u=t>=L[13]-.1?t-DUR:t,n=C.film.count,f=Math.round(n*(.5+.13*Math.sin(u*1.6)));let im=filmImg.get(f);
  if(!im){im=await img(`/a/film/${String(f+1).padStart(4,'0')}.jpg`);filmImg.set(f,im);if(filmImg.size>12)filmImg.delete(filmImg.keys().next().value)}filmTex.image=im;filmTex.needsUpdate=true;}
const between=(t,a,b)=>t>=a&&t<b;
function pose(t){
  screen.visible=t<L[1]+.25||t>=L[13]-.1;
  const showMen=between(t,L[1],L[3]+.3)||between(t,L[9]-.1,L[11]);
  men.forEach((g,i)=>{const a=g.a,k=t<L[3]+.3?eo(seg(t,L[1]+a.d,L[1]+a.d+.9)):1;g.visible=showMen&&(t>L[3]||t>L[1]+a.d);g.position.set(lerp(a.from,a.x,k),k<1?Math.abs(Math.sin(t*9+a.p))*.07:0,a.z);g.rotation.z=Math.sin(t*2+a.p)*.012;
    const s=tags[i],ks=back(seg(t,L[2]+(i%8)*.05+Math.floor(i/8)*.07,L[2]+(i%8)*.05+Math.floor(i/8)*.07+.3));s.visible=between(t,L[2],L[3]+.3)&&ks>0&&(i%8+Math.floor(i/8))%3===0;s.scale.set(.42*ks,.23*ks,1)});
  const b1=between(t,L[3]+.3,L[5]),b2=between(t,L[6],L[7]);brain.visible=b1||b2;
  if(brain.visible){const k1=b1?seg(t,L[4]-.1,L[4]+.5):1,k2=b2?seg(t,L[6]+.2,L[6]+.7):0,dim=b2?eio(seg(t,L[6]+1,L[6]+2)):0;brainT.redraw((x,w,h)=>drawBrain(x,w,h,k1,k2,dim));brain.position.y=(back(seg(t,b1?L[3]+.3:L[6],(b1?L[3]+.3:L[6])+.35),1.1)-1)*3}
  card.visible=between(t,L[5],L[6]);if(card.visible)card.position.y=(back(seg(t,L[5],L[5]+.35),1.2)-1)*5;
  side.visible=between(t,L[7],L[9]-.1);if(side.visible){sideT.redraw((x,w,h)=>drawSide(x,w,h,seg(t,L[7]+.1,L[7]+1.1),eio(seg(t,L[7]+1.4,L[7]+2.3))))}
  two.forEach((g,i)=>{const a=L[11+i];g.visible=between(t,a-.05,L[13]-.1);if(g.visible)g.position.y=(back(seg(t,a-.05,a+.35),1.15)-1)*5});}
function camera(t){
  const hook=[0,2.6,1.25, 0,2.75,-9,50,0],hook2=[0,2.62,.35, 0,2.72,-9,50,0];
  const K=[[0,...hook],[L[1]-.15,...hook2],
    [L[1]+.9,0,6.4,6.4, 0,.6,-6.5,50,.012],[L[2],0,7.6,5.4, 0,.3,-6.8,50,0],[L[3]+.2,.3,3.4,1.6, 0,1.0,-6,48,-.01],
    [L[3]+.31,0,2.9,3.6, 0,3.0,-7,50,0],[L[4],0,3.0,2.4, 0,2.9,-7,50,0],[L[5]-.02,-.35,2.75,.4, -.3,2.85,-7,46,-.008],
    [L[5],0,2.8,2.8, 0,3.0,-7,50,.012],[L[6]-.02,0,2.8,2.0, 0,2.9,-7,50,0],
    [L[6],0,2.9,2.6, 0,2.9,-7,50,0],[L[7]-.02,-.55,2.55,.3, -.55,2.7,-7,44,.008],
    [L[7],0,2.9,3.4, 0,3.0,-7,50,0],[L[8],-.2,2.9,2.6, -.2,3.0,-7,48,0],[L[9]-.12,-.8,3.0,1.2, -.8,3.1,-7,45,-.006],
    [L[9]-.1,0,3.2,3.6, 0,1.5,-6,52,0],[L[10],0,2.3,1.4, 0,1.4,-6,52,.01],[L[11]-.02,0,8.6,4.4, 0,0,-6.5,52,0],
    [L[11],-.55,2.9,3.6, -.5,3.0,-8,50,0],[L[12],.55,2.9,3.2, .5,3.0,-8,50,0],[L[13]-.12,0,2.9,4.4, 0,3.0,-8,50,0],
    [L[13]-.1,0,3.4,3.4, 0,2.9,-9,52,.02],[DUR-.05,...hook]];
  let[x,y,z,tx,ty,tz,fov,roll]=spline(K,t);cam.position.set(x,y,z);cam.fov=fov;cam.updateProjectionMatrix();cam.up.set(0,1,0);cam.lookAt(tx,ty,tz);cam.rotateZ(roll);cam.updateMatrixWorld();}
// ---------- overlay
function label(txt,y,t,t0,t1,o={}){const a=seg(t,t0,t0+.18),b=1-seg(t,t1-.12,t1);if(a<=0||b<=0)return;const fs=o.fs||44;X.save();X.globalAlpha=a*b;X.font=`${fs}px ${o.f||'AB'}`;const w=X.measureText(txt).width,k=Math.min(1,940/(w+fs));X.translate(W/2,y+(1-eo(a))*20);X.scale(k,k);
  X.fillStyle=o.bg||INK;X.fillRect(-w/2-fs*.45,-fs*.78,w+fs*.9,fs*1.56);X.fillStyle=o.fg||PAPER;X.textAlign='center';X.textBaseline='middle';X.fillText(txt,0,fs*.05);X.restore();}
function big(txt,y,fs,t,t0,t1,o={}){const a=seg(t,t0,t0+.16),b=1-seg(t,t1-.12,t1);if(a<=0||b<=0)return;const s=lerp(o.s??1.5,1,eox(a));X.save();X.globalAlpha=clamp(a*3)*b;X.translate(W/2,y);X.scale(s,s);X.rotate(o.r||0);X.font=`${fs}px AB`;const k=Math.min(1,960/X.measureText(txt).width);X.scale(k,k);X.textAlign='center';X.textBaseline='middle';X.lineJoin='round';X.lineWidth=fs*.16;X.strokeStyle='rgba(10,12,17,.94)';X.strokeText(txt,0,0);X.fillStyle=o.c||PAPER;X.fillText(txt,0,0);X.restore();}
function captions(t){const c=C.chunks.find(c=>t>=c.start&&t<c.end);if(!c)return;const a=c.start<.05?1:seg(t,c.start,c.start+.08),fs=76;X.save();X.font=`${fs}px AB`;const sp=fs*.27,ws=c.words.map(w=>X.measureText(w.d).width),tot=ws.reduce((p,q)=>p+q,0)+sp*(ws.length-1),k=Math.min(1,920/tot);
  X.translate(W/2,1450+(1-eo(a))*16);X.scale(k,k);X.textBaseline='middle';X.lineJoin='round';let x=-tot/2;c.words.forEach((w,i)=>{X.lineWidth=fs*.2;X.strokeStyle='rgba(8,10,14,.92)';X.strokeText(w.d,x,0);x+=ws[i]+sp});x=-tot/2;c.words.forEach((w,i)=>{X.fillStyle=t>=w.s-.03?(w.k?YEL:'#fffaf0'):'#b9b4a8';X.fillText(w.d,x,0);x+=ws[i]+sp});X.restore();}
function overlay(t){
  if(t<L[1]-.1||t>=DUR-1/FPS){const u=t>=DUR-1/FPS?0:t;big('YOUR PORN HABIT',330,112,u+1,0,L[1]+.9,{s:1});big('ON A BRAIN SCAN?',470,112,u+1,0,L[1]+.9,{c:YEL,s:1});
    const y=lerp(700,1150,(Math.sin(u*2.4-1.2)+1)/2);X.save();X.globalAlpha=.8;X.fillStyle=RED;X.fillRect(40,y,W-80,7);X.restore();}
  label('BERLIN · MAX PLANCK INSTITUTE',230,t,L[1]+.1,L[2]);big('64',430,300,t,L[1]+1.1,L[2]);label('HEALTHY MEN',610,t,L[1]+1.25,L[2],{bg:YEL,fg:INK,fs:52});
  label('THEIR OWN ESTIMATE: HOURS A WEEK',260,t,L[2]+.15,L[3]);
  big('MORE HOURS ↑',320,120,t,L[3]+.35,L[4],{c:YEL});big('LESS GREY MATTER ↓',470,104,t,L[3]+1.1,L[4],{c:'#ff5a52'});
  label('REWARD SYSTEM: THE CAUDATE',300,t,L[4]+.15,L[5],{bg:RED,fg:'#fff'});label('brain atlas picture, one side circled',1290,t,L[4]+.2,L[5],{f:'PM',fs:30});
  label('A SECOND AREA: THE PUTAMEN',300,t,L[6]+.15,L[7],{bg:YEL,fg:INK});big('ANSWERED LESS',470,100,t,L[6]+1.1,L[7]);label('brain atlas picture, one side circled',1290,t,L[6]+.2,L[7],{f:'PM',fs:30});
  big('A WEAKER LINK',330,112,t,L[7]+1.3,L[8],{c:'#ff5a52'});label('FRONT OF THE BRAIN: HOLDING BACK',300,t,L[8]+.05,L[9]-.1);label('simplified path on a real MRI slice',1290,t,L[7]+.2,L[9]-.1,{f:'PM',fs:30});
  big('DOES PORN SHRINK',360,108,t,L[9]+.05,L[10]);big('YOUR BRAIN?',500,130,t,L[9]+.45,L[10],{c:YEL});
  big('CAN’T SAY',560,200,t,L[10]+.35,L[11],{c:'#ff5a52',r:-.08,s:2.2});label('one scan of each man, one moment in time',760,t,L[10]+.7,L[11],{f:'PM',fs:34});
  label('EXPLANATION 1',300,t,L[11]+.05,L[12],{bg:YEL,fg:INK});label('EXPLANATION 2',300,t,L[12]+.05,L[13]-.1,{bg:YEL,fg:INK});
  big('WHICH CAME FIRST?',380,104,t,L[13],DUR-.35,{c:YEL});
  label('Kühn & Gallinat, JAMA Psychiatry, 2014 · n = 64',1610,t,L[1]+.1,L[13]-.1,{f:'PM',fs:30});
  captions(t);}
let grain,vig;function fx(){if(!grain){grain=document.createElement('canvas');grain.width=540;grain.height=960;const x=grain.getContext('2d'),d=x.createImageData(540,960);for(let i=0;i<d.data.length;i+=4){const v=rnd()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=24}x.putImageData(d,0,0);
  vig=document.createElement('canvas');vig.width=W;vig.height=H;const y=vig.getContext('2d'),g=y.createRadialGradient(W/2,H*.46,500,W/2,H*.48,1250);g.addColorStop(0,'rgba(8,9,13,0)');g.addColorStop(1,'rgba(8,9,13,.62)');y.fillStyle=g;y.fillRect(0,0,W,H)}}
window.frame=async(i)=>{const t=i/FPS;await setFilm(t);pose(t);camera(t);R.render(scene,cam);X.globalAlpha=1;X.drawImage(R.domElement,0,0);fx();X.drawImage(vig,0,0);X.drawImage(grain,-(i*131%40),-(i*89%40),W+40,H+40);overlay(t);return cv.toDataURL('image/jpeg',.93)};
build().catch(e=>{window.failed=String(e.stack||e)});
