// node render.mjs ROOT OUT [from to step] : serves ROOT (/scene /clips /data /nm) and saves frames
import http from 'http';import fs from 'fs';import path from 'path';import chromium from '@sparticuz/chromium';import pp from 'puppeteer-core';
const [,,root,out,from='0',to='999999',step='1']=process.argv;const M=JSON.parse(fs.readFileSync(root));fs.mkdirSync(out,{recursive:true});
const mt={'.js':'text/javascript','.html':'text/html','.json':'application/json','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2'};
const srv=http.createServer((q,s)=>{const u=decodeURIComponent(q.url.split('?')[0]);const k='/'+u.split('/')[1];if(!M[k]){s.writeHead(404);return s.end()}const f=path.join(M[k],u.slice(k.length));fs.readFile(f,(e,b)=>{if(e){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});s.end(b)})}).listen(0);
const port=srv.address().port;
const b=await pp.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],headless:'shell',protocolTimeout:600000});
const p=await b.newPage();p.on('console',m=>/error|warn/i.test(m.type())&&console.log(m.type(),m.text().slice(0,300)));p.on('pageerror',e=>console.log('PAGEERROR',e.message));
await p.goto(`http://127.0.0.1:${port}/scene/index.html?s=${process.env.S||1}`);await p.waitForFunction('window.READY',{timeout:120000});
const nf=await p.evaluate('NF');fs.writeFileSync(out+'/info.json',JSON.stringify(await p.evaluate('({NF,DUR,CUES})')));const t0=Date.now();let n=0;
const list=from.includes(',')?from.split(',').map(Number):Array.from({length:Math.ceil((Math.min(nf,+to)-from)/step)},(_,i)=>+from+i*step);
for(const f of list){const d=await p.evaluate(f=>renderFrame(f),f);fs.writeFileSync(`${out}/${String(f).padStart(5,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'));n++;if(n%50===0)console.log(f,((Date.now()-t0)/n).toFixed(0)+' ms/frame')}
console.log('done',n,'of',nf,((Date.now()-t0)/n).toFixed(0)+' ms/frame');await b.close();srv.close();
