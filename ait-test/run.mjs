const Q="Pick a random number between 1 and 100. Reply with the number only.";
const N=100, sleep=ms=>new Promise(r=>setTimeout(r,ms));
const keys=[1,2,3,4,0].map(i=>process.env[i?"GEMINI_API_KEY_"+i:"GEMINI_API_KEY"]).filter(Boolean);
async function run(label,call){const out=[];let fail=0;const end=Date.now()+12*60000;
  while(out.length<N&&fail<60&&Date.now()<end){try{const t=await call(out.length+fail);const m=/\d+/.exec(t);if(m)out.push(+m[0]);else fail++;if(out.length%10===0)console.log("PARTIAL",label,out.length,JSON.stringify(out.slice(-10)))}
    catch(e){fail++;console.log(label,"error",String(e.message).slice(0,120));await sleep(6000)}await sleep(2500)}
  const c={};for(const n of out)c[n]=(c[n]||0)+1;
  console.log("RESULT",label,"answers",out.length,"failed",fail,JSON.stringify(Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,8)))}
const post=async(u,h,b)=>{const r=await fetch(u,{method:"POST",signal:AbortSignal.timeout(20000),headers:{"content-type":"application/json",...h},body:JSON.stringify(b)});if(!r.ok)throw new Error(r.status+" "+await r.text());return r.json()};
const G="https://generativelanguage.googleapis.com/v1beta/";
const gl=await (await fetch(G+"models?pageSize=200",{headers:{"x-goog-api-key":keys[0]}})).json();
const names=(gl.models||[]).map(m=>m.name).filter(n=>/gemini-[\d.]+-flash$/.test(n)).sort((a,b)=>parseFloat(b.split("-")[1])-parseFloat(a.split("-")[1]));
const lite=(gl.models||[]).map(m=>m.name).filter(n=>/gemini-[\d.]+-flash-lite$/.test(n)).sort((a,b)=>parseFloat(b.split("-")[1])-parseFloat(a.split("-")[1]))[0];
const gm=names[0];
const ql=await (await fetch("https://api.groq.com/openai/v1/models",{headers:{authorization:"Bearer "+process.env.GROQ_API_KEY}})).json();
const qm=["llama-3.3-70b-versatile",...(ql.data||[]).map(m=>m.id).filter(i=>/llama|gpt-oss|qwen/.test(i)&&!/guard|whisper/.test(i))].find(i=>(ql.data||[]).some(m=>m.id===i));
console.log("MODELS",gm,qm);
await Promise.all([
 gm&&run(gm,async i=>(await post(G+gm+":generateContent",{"x-goog-api-key":keys[i%keys.length]},{contents:[{parts:[{text:Q}]}]})).candidates[0].content.parts.map(p=>p.text||"").join("")),
 lite&&run(lite,async i=>(await post(G+lite+":generateContent",{"x-goog-api-key":keys[(i+2)%keys.length]},{contents:[{parts:[{text:Q}]}]})).candidates[0].content.parts.map(p=>p.text||"").join("")),
 qm&&run(qm,async()=>(await post("https://api.groq.com/openai/v1/chat/completions",{authorization:"Bearer "+process.env.GROQ_API_KEY},{model:qm,messages:[{role:"user",content:Q}]})).choices[0].message.content.replace(/<think>[\s\S]*?<\/think>/g,""))
]);
