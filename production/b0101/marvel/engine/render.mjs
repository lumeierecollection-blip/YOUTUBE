// node render.mjs ASSETS OUT.mp4|OUTDIR --from f --to f [--step n] [--stills] [--scale .5]
import p from 'puppeteer-core';import http from 'http';import fs from 'fs';import path from 'path';import {spawn} from 'child_process';import {createRequire} from 'module';
const here=path.dirname(new URL(import.meta.url).pathname),a=process.argv.slice(2),A=a[0],O=a[1],opt=(k,d)=>{const i=a.indexOf('--'+k);return i<0?d:+a[i+1]};
const three=path.dirname(createRequire(path.join(process.cwd(),'x.js')).resolve('three'));const fonts=path.join(here,'fonts');
const roots=u=>u.startsWith('/three/')?path.join(three,u.slice(7)):u.startsWith('/fonts/')?path.join(fonts,u.slice(7)):u.startsWith('/a/')?path.join(A,u.slice(3)):path.join(here,u==='/'?'index.html':u);
const mt={js:'text/javascript',html:'text/html',png:'image/png',jpg:'image/jpeg',webp:'image/webp',json:'application/json',woff2:'font/woff2'};
const s=http.createServer((q,r)=>{const f=roots(decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mt[f.split('.').pop()]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);await new Promise(r=>s.once('listening',r));
const b=await p.launch({executablePath:process.env.CHROME,protocolTimeout:600000,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--proxy-server=direct://']});
const g=await b.newPage();g.on('console',m=>console.log('page:',m.text()));g.on('pageerror',e=>{console.error('PAGEERROR',e.message);process.exitCode=1});
await g.setViewport({width:1080,height:1920});await g.goto(`http://127.0.0.1:${s.address().port}/`);await g.waitForFunction('window.ready||window.failed',{timeout:300000});
if(await g.evaluate('window.failed||""')){console.error(await g.evaluate('window.failed'));process.exit(1)}
const from=opt('from',0),to=opt('to',1200),step=opt('step',1),sc=opt('scale',1),stills=a.includes('--stills');let ff;
if(stills)fs.mkdirSync(O,{recursive:true});else ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-crf','19','-preset','medium','-maxrate','20M','-bufsize','40M','-pix_fmt','yuv420p','-color_range','tv','-vf','scale=1080:1920:in_range=pc:out_range=tv',O],{stdio:['pipe','inherit','inherit']});
const t0=Date.now();let n=0;for(let i=from;i<to;i+=step){const d=await g.evaluate((i,sc)=>window.frame(i,sc),i,sc);const B=Buffer.from(d.slice(d.indexOf(',')+1),'base64');if(stills)fs.writeFileSync(path.join(O,String(i).padStart(4,'0')+'.jpg'),B);else if(!ff.stdin.write(B))await new Promise(r=>ff.stdin.once('drain',r));n++;if(n%30==0)console.log(i,((Date.now()-t0)/n).toFixed(0)+' ms/frame')}
if(ff){ff.stdin.end();await new Promise(r=>ff.on('close',r))}console.log('done',n,((Date.now()-t0)/n).toFixed(0)+' ms/frame');await b.close();s.close();process.exit(process.exitCode||0);
