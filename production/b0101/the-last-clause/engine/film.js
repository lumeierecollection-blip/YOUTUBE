// The ChatGPT-essay Short on the approved "one street" engine: a projected photograph (the institute in Berlin where the scans
// were made), paper cut-outs (anonymous silhouettes: nobody identifiable is shown as a viewer), a film screen, boards,
// a splined camera, big captions. Everything is a pure function of time; every cut is tied to a narration line.
import {T,clamp,lerp,seg,eio,eo,eox,back,rnd,spline,tex,photoStreet,cutout,board} from './lib.js';
const FPS=30,W=1080,H=1920,PAPER='#f1e8d6',INK='#0c0e13',RED='#e01b24',YEL='#ffd21f';
const cv=document.getElementById('c'),X=cv.getContext('2d');
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(W,H);R.outputColorSpace=T.LinearSRGBColorSpace;T.ColorManagement.enabled=false;
const cam=new T.PerspectiveCamera(50,W/H,.05,900),scene=new T.Scene();scene.background=new T.Color('#d9d0bf');
let C,L=[],E=0,DUR=0,P={},filmTex,filmImg=new Map(),screen,men=[],tags=[],head,headT,card,quote,limits,two=[];
function paper(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');draw(x,w,h);const t=new T.CanvasTexture(c);t.anisotropy=4;t.redraw=d=>{x.clearRect(0,0,w,h);d(x,w,h);t.needsUpdate=true};return t;}
const img=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error(u));i.src=u});
// ---------- the Anima brain (side view) with links between its named parts (an illustration, not the study's data)
let brainPic,DOTS=[],LINKS=[];
function sensors(A){const m=(a,b,k=.5)=>[lerp(A[a][0],A[b][0],k),lerp(A[a][1],A[b][1],k)];
  DOTS=[A.frontal,A.parietal,A.occipital,A.temporal,A.centralSulcus,m('frontal','temporal'),m('frontal','centralSulcus'),m('parietal','occipital'),m('parietal','temporal'),m('temporal','occipital'),m('frontal','parietal')].map(([x,y])=>[x,y+80]);
  for(let i=0;i<DOTS.length;i++)for(let j=i+1;j<DOTS.length;j++)if(Math.hypot(DOTS[i][0]-DOTS[j][0],DOTS[i][1]-DOTS[j][1])<470)LINKS.push([i,j]);}
function drawHead(x,w,h,k,weak,title){x.fillStyle=PAPER;x.fillRect(0,0,w,h);if(!brainPic)return;x.drawImage(brainPic,0,80,1000,840);
  LINKS.forEach(([i,j],n)=>{if(n/LINKS.length>k)return;const dim=weak>0&&(n*7)%10<8*weak;x.strokeStyle=RED;x.globalAlpha=dim?.08:.8;x.lineWidth=lerp(9,6,weak);x.beginPath();x.moveTo(...DOTS[i]);x.lineTo(...DOTS[j]);x.stroke()});
  x.globalAlpha=1;for(const[a,b]of DOTS){x.fillStyle=INK;x.beginPath();x.arc(a,b,17,0,6.3);x.fill()}
  x.fillStyle=INK;x.font='68px AB';x.textAlign='center';x.textBaseline='middle';x.fillText(title,w/2,945);}
const sheet=(a,b,c,col)=>board(paper(1000,760,(x,w,h)=>{x.fillStyle=PAPER;x.fillRect(0,0,w,h);x.fillStyle=col;x.fillRect(70,230,w-140,250);x.fillStyle=PAPER;x.textAlign='center';x.textBaseline='middle';x.font='112px AB';x.fillText(b,w/2,358,w-200);x.fillStyle=INK;x.font='54px PM';x.fillText(a,w/2,130,w-100);x.fillText(c,w/2,610,w-100)}),4.4,{lift:.9});
async function build(){
  C=await(await fetch('/a/config.json')).json();L=C.lines;E=C.end;DUR=C.dur;
  await document.fonts.load('80px AB');await document.fonts.load('40px PM');
  for(const[k,f]of Object.entries(C.tex))P[k]=await tex('/a/'+f);
  brainPic=await img('/a/anima-brain.png');sensors(await(await fetch('/a/anima-brain.json')).json());
  const st=C.state;scene.add(photoStreet(P.plate,st.cam,st.box,{con:1.12,bri:.03,fog:'#d9d0bf',fd:[50,220]}));
  filmTex=new T.Texture();filmTex.minFilter=T.LinearFilter;filmTex.generateMipmaps=false;
  screen=new T.Group();const sm=new T.Mesh(new T.PlaneGeometry(5.2,3.77),new T.ShaderMaterial({uniforms:{map:{value:filmTex}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform sampler2D map;varying vec2 v;void main(){float g=dot(texture2D(map,v).rgb,vec3(.3,.59,.11));gl_FragColor=vec4(mix(vec3(.03,.035,.05),vec3(.97,.93,.85),clamp(g*1.25,0.,1.)),1.);}'}));
  sm.position.y=2.5;screen.add(sm);const e=new T.Mesh(new T.PlaneGeometry(5.42,3.99),new T.MeshBasicMaterial({color:'#101116'}));e.position.set(0,2.5,-.03);screen.add(e);
  for(const s of[-2,2]){const p=new T.Mesh(new T.BoxGeometry(.12,.8,.12),new T.MeshBasicMaterial({color:'#101116'}));p.position.set(s,.35,-.06);screen.add(p)}
  screen.position.z=-9;scene.add(screen);
  // 54 silhouettes in three groups of 18
  for(let g3=0;g3<3;g3++)for(let n=0;n<18;n++){const i=n%3,j=Math.floor(n/3),g=cutout(P[C.men[(n+g3)%C.men.length]],1.05+rnd()*.14);g.mat.shade.value=1;g.mat.op.value=.94;if(rnd()<.5)g.scale.x=-1;
    g.a={x:(g3-1)*1.28+(i-1)*.36,z:-3.2-j*1.15,from:(g3<1?-1:1)*(7+rnd()*4),d:rnd()*.4+j*.08,p:rnd()*6,g:g3,n};scene.add(g);men.push(g);}
  ['ChatGPT','SEARCH','NOTHING'].forEach((name,k)=>{const s=new T.Sprite(new T.SpriteMaterial({map:paper(460,150,(x,w,h)=>{x.fillStyle=k?INK:YEL;x.fillRect(0,0,w,h);x.fillStyle=k?PAPER:INK;x.font='72px AB';x.textAlign='center';x.textBaseline='middle';x.fillText(name,w/2,h/2+4,w-40)})}));s.position.set((k-1)*1.28,2.15,-3.2);scene.add(s);tags.push(s)});
  headT=paper(1000,1000,(x,w,h)=>drawHead(x,w,h,0,0,''));head=board(headT,4.0,{lift:1.45});head.position.z=-7;scene.add(head);
  card=sheet('the one request','QUOTE IT','the essay you just wrote',INK);card.position.z=-7;scene.add(card);
  limits=sheet('how far it goes','1 TASK','small group · unreviewed at release',INK);limits.position.z=-7;scene.add(limits);
  two=[['1','CLOSE IT'],['2','SAY A LINE']].map(([a,b],i)=>{const g=board(paper(700,1000,(x,w,h)=>{x.fillStyle=PAPER;x.fillRect(0,0,w,h);x.textAlign='center';x.textBaseline='middle';x.fillStyle=RED;x.font='320px AB';x.fillText(a,w/2,380);x.fillStyle=INK;x.font='104px AB';x.fillText(b,w/2,720,w-60)}),2.25,{lift:.9});g.position.set(i?1.27:-1.27,0,-8);g.rotation.y=i?-.13:.13;scene.add(g);return g});
  window.ready=true;}
async function setFilm(t){const u=t>=L[13]-.1?t-DUR:t,n=C.film.count,f=Math.min(n-1,Math.max(0,Math.round(u<0?n-1+u*20:n*.25+u*16)));let im=filmImg.get(f);
  if(!im){im=await img(`/a/film/${String(f+1).padStart(4,'0')}.jpg`);filmImg.set(f,im);if(filmImg.size>12)filmImg.delete(filmImg.keys().next().value)}filmTex.image=im;filmTex.needsUpdate=true;}
const between=(t,a,b)=>t>=a&&t<b;
const drop=(t,a)=>(back(seg(t,a,a+.35),1.15)-1)*4;
function pose(t){
  screen.visible=t<L[1]+.25||between(t,L[8]-.05,L[10]-.05)||between(t,L[11]-.05,L[12]-.05)||t>=L[13]-.1;
  const showMen=between(t,L[1],L[3])||between(t,L[5],L[7]);
  men.forEach(g=>{const a=g.a,k=t<L[3]?eo(seg(t,L[1]+a.d,L[1]+a.d+.9)):1;g.visible=showMen&&(t>L[3]||t>L[1]+a.d);g.position.set(lerp(a.from,a.x,k),k<1?Math.abs(Math.sin(t*9+a.p))*.07:0,a.z);g.rotation.z=Math.sin(t*2+a.p)*.012;
    // in the result lines, the ones who had trouble turn red: 15 of 18, then 2 of 18 in each other group
    const red=t>=L[5]&&t<L[7]&&((a.g===0&&a.n<15&&t>L[5]+.3+a.n*.07)||(a.g>0&&a.n<2&&t>L[6]+.5+a.n*.2));g.mat.shade.value=red?0:1;g.mat.red.value=red?1:0});
  tags.forEach((s,k)=>{const a=L[2]+k*.75,ks=t>=L[5]?1:back(seg(t,a,a+.3));s.visible=(between(t,L[2],L[3])||between(t,L[5],L[7]))&&ks>0;s.scale.set(1.16*ks,.38*ks,1)});
  const h1=between(t,L[3],L[4]-.05),h2=between(t,L[7],L[8]-.05);head.visible=h1||h2;
  if(head.visible){headT.redraw((x,w,h)=>drawHead(x,w,h,h1?seg(t,L[3]+.5,L[3]+2):1,h2?eio(seg(t,L[7]+.6,L[7]+1.8)):0,h1?'BRAIN SIGNALS':'ChatGPT GROUP'));head.position.y=drop(t,h1?L[3]:L[7])}
  card.visible=between(t,L[4]-.05,L[5]);if(card.visible)card.position.y=drop(t,L[4]-.05);
  limits.visible=between(t,L[10]-.05,L[11]-.05);if(limits.visible)limits.position.y=drop(t,L[10]-.05);
  two.forEach((g,i)=>{const a=i?L[12]+.75:L[12]-.05;g.visible=between(t,Math.max(a,L[11]),L[13]-.1)&&t>=a;if(g.visible)g.position.y=drop(t,a)});}
function camera(t){
  const hook=[0,2.6,1.25, 0,2.75,-9,50,0],hook2=[0,2.62,.35, 0,2.72,-9,50,0];
  const K=[[0,...hook],[L[1]-.15,...hook2],
    [L[1]+.9,0,5.6,5.2, 0,.9,-6,50,.012],[L[2],0,6.4,4.6, 0,.8,-6,50,0],[L[3]-.05,.4,4.2,2.8, 0,1.2,-5.6,48,-.01],
    [L[3],0,2.9,3.6, 0,2.9,-7,50,0],[L[4]-.06,0,2.9,1.8, 0,2.8,-7,50,0],
    [L[4],0,2.8,2.8, 0,3.0,-7,50,.012],[L[5]-.05,0,2.8,1.6, 0,2.9,-7,50,0],
    [L[5],-.35,5.2,4.2, -.35,.9,-5.4,50,0],[L[6]-.05,-.3,5.0,3.8, -.3,.9,-5.4,50,0],[L[6]+.5,0,5.8,4.8, 0,.9,-5.6,50,0],[L[7]-.05,0,5.4,4.2, 0,.9,-5.6,50,0],
    [L[7],0,2.9,3.2, 0,2.9,-7,50,0],[L[8]-.06,0,2.9,1.4, 0,2.8,-7,50,.008],
    [L[8],0,3.2,3.6, 0,2.2,-7,52,0],[L[9],0,2.6,1.6, 0,2.1,-7,52,.01],[L[10]-.06,0,2.5,1.0, 0,2.1,-7,52,0],
    [L[10],0,2.8,2.8, 0,3.0,-7,50,0],[L[11]-.05,0,2.9,1.6, 0,3.0,-7,50,.01],
    [L[11],0,3.4,4.6, 0,2.9,-8,50,0],[L[12],-.55,2.9,3.6, -.5,3.0,-8,50,0],[L[13]-.15,.45,2.9,3.4, .4,3.0,-8,50,0],
    [L[13]-.1,0,3.4,3.4, 0,2.9,-9,52,.02],[DUR-.05,...hook]];
  let[x,y,z,tx,ty,tz,fov,roll]=spline(K,t);cam.position.set(x,y,z);cam.fov=fov;cam.updateProjectionMatrix();cam.up.set(0,1,0);cam.lookAt(tx,ty,tz);cam.rotateZ(roll);cam.updateMatrixWorld();}
// ---------- overlay
function label(txt,y,t,t0,t1,o={}){const a=seg(t,t0,t0+.18),b=1-seg(t,t1-.12,t1);if(a<=0||b<=0)return;const fs=o.fs||44;X.save();X.globalAlpha=a*b;X.font=`${fs}px ${o.f||'AB'}`;const w=X.measureText(txt).width,k=Math.min(1,940/(w+fs));X.translate(W/2,y+(1-eo(a))*20);X.scale(k,k);
  X.fillStyle=o.bg||INK;X.fillRect(-w/2-fs*.45,-fs*.78,w+fs*.9,fs*1.56);X.fillStyle=o.fg||PAPER;X.textAlign='center';X.textBaseline='middle';X.fillText(txt,0,fs*.05);X.restore();}
function big(txt,y,fs,t,t0,t1,o={}){const a=seg(t,t0,t0+.16),b=1-seg(t,t1-.12,t1);if(a<=0||b<=0)return;const s=lerp(o.s??1.5,1,eox(a));X.save();X.globalAlpha=clamp(a*3)*b;X.translate(W/2,y);X.scale(s,s);X.rotate(o.r||0);X.font=`${fs}px AB`;const k=Math.min(1,960/X.measureText(txt).width);X.scale(k,k);X.textAlign='center';X.textBaseline='middle';X.lineJoin='round';X.lineWidth=fs*.16;X.strokeStyle='rgba(10,12,17,.94)';X.strokeText(txt,0,0);X.fillStyle=o.c||PAPER;X.fillText(txt,0,0);X.restore();}
function captions(t){const c=C.chunks.find(c=>t>=c.start&&t<c.end);if(!c)return;const a=c.start<.05?1:seg(t,c.start,c.start+.08),fs=76;X.save();X.font=`${fs}px AB`;const sp=fs*.27,ws=c.words.map(w=>X.measureText(w.d).width),tot=ws.reduce((p,q)=>p+q,0)+sp*(ws.length-1),k=Math.min(1,920/tot);
  X.translate(W/2,1450+(1-eo(a))*16);X.scale(k,k);X.textBaseline='middle';X.lineJoin='round';let x=-tot/2;c.words.forEach((w,i)=>{X.lineWidth=fs*.2;X.strokeStyle='rgba(8,10,14,.92)';X.strokeText(w.d,x,0);x+=ws[i]+sp});x=-tot/2;c.words.forEach((w,i)=>{X.fillStyle=t>=w.s-.03?(w.k?YEL:'#fffaf0'):'#b9b4a8';X.fillText(w.d,x,0);x+=ws[i]+sp});X.restore();}
function overlay(t){
  if(t<L[1]-.1||t>=DUR-1/FPS){const u=t>=DUR-1/FPS?0:t;big('USE CHATGPT?',330,130,u+1,0,L[1]+.9,{s:1});big('NOW QUOTE IT.',480,130,u+1,0,L[1]+.9,{c:YEL,s:1});
    label('drawn essay',1290,u+1,0,L[1],{f:'PM',fs:30});}
  label('MIT MEDIA LAB',230,t,L[1]+.1,L[2]);big('54',420,300,t,L[1]+1,L[2]);label('PEOPLE · 3 GROUPS',610,t,L[1]+1.2,L[2],{bg:YEL,fg:INK,fs:52});
  big('ONE TOOL EACH',330,118,t,L[2]+.1,L[3]);
  label('ESSAYS, WITH EEG SENSORS ON',300,t,L[3]+.1,L[4]);label('illustration',420,t,L[3]+.2,L[4],{f:'PM',fs:30});
  big('15 OF 18',330,210,t,L[5]+.1,L[6]-.05,{c:'#ff5a52'});label('ChatGPT: TROUBLE QUOTING',500,t,L[5]+.5,L[6]-.05,{bg:RED,fg:'#fff'});
  big('2 OF 18',330,210,t,L[6]+.2,L[7],{c:YEL});label('SEARCH, AND NOTHING: EACH',500,t,L[6]+.5,L[7]);
  big('LEAST LINKED',300,130,t,L[7]+.6,L[8],{c:'#ff5a52'});label('illustration, not the study’s data',430,t,L[7]+.2,L[8],{f:'PM',fs:30});
  big('IS CHATGPT',340,140,t,L[8]+.05,L[9]);big('ROTTING YOUR BRAIN?',500,110,t,L[8]+.4,L[9],{c:YEL});
  big('CAN’T SAY',520,200,t,L[9]+.3,L[10],{c:'#ff5a52',r:-.08,s:2.2});label('this study did not test that',720,t,L[9]+.6,L[10],{f:'PM',fs:36});
  big('TRY IT TONIGHT',360,120,t,L[11]+.1,L[13]-.1,{c:YEL});
  big('WHAT DID IT SAY?',380,112,t,L[13],DUR-.35,{c:YEL});
  label('MIT Media Lab preprint, 2025 · Kosmyna et al. · n = 54',1610,t,L[1]+.1,L[13]-.1,{f:'PM',fs:30});
  label('Photo: Wikimedia Commons, CC BY-SA 3.0',1665,t,L[1]+.1,L[3],{f:'PM',fs:24});
  captions(t);}
let grain,vig;function fx(){if(!grain){grain=document.createElement('canvas');grain.width=540;grain.height=960;const x=grain.getContext('2d'),d=x.createImageData(540,960);for(let i=0;i<d.data.length;i+=4){const v=rnd()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=24}x.putImageData(d,0,0);
  vig=document.createElement('canvas');vig.width=W;vig.height=H;const y=vig.getContext('2d'),g=y.createRadialGradient(W/2,H*.46,500,W/2,H*.48,1250);g.addColorStop(0,'rgba(8,9,13,0)');g.addColorStop(1,'rgba(8,9,13,.62)');y.fillStyle=g;y.fillRect(0,0,W,H)}}
window.frame=async(i)=>{const t=i/FPS;await setFilm(t);pose(t);camera(t);R.render(scene,cam);X.globalAlpha=1;X.drawImage(R.domElement,0,0);fx();X.drawImage(vig,0,0);X.drawImage(grain,-(i*131%40),-(i*89%40),W+40,H+40);overlay(t);return cv.toDataURL('image/jpeg',.93)};
build().catch(e=>{window.failed=String(e.stack||e)});
