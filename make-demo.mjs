// Create a silent WebM demonstration from actual live-app browser frames.
// No screenshot of the user's desktop. No external tools or remote resources.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { resolve, dirname, join, sep } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import assert from "node:assert/strict";
const root=dirname(fileURLToPath(import.meta.url)),profile=resolve(root,".demo-browser"),out=resolve(root,"demo");
assert(profile.startsWith(root+sep)&&!existsSync(profile),"Invalid or existing demo profile");
mkdirSync(profile);mkdirSync(out,{recursive:true});
const edge=process.env.EDGE_PATH || "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let proc,ws;
try{
 proc=spawn(edge,["--headless=new","--disable-gpu","--no-first-run","--disable-background-networking","--disable-default-apps","--disable-sync","--disable-component-update","--autoplay-policy=no-user-gesture-required","--remote-debugging-port=0","--user-data-dir="+profile,"--window-size=1440,1050","about:blank"],{windowsHide:true,stdio:"ignore"});
 const portFile=join(profile,"DevToolsActivePort");for(let i=0;i<100&&!existsSync(portFile);i++)await wait(150);assert(existsSync(portFile),"No browser port");
 const port=Number(readFileSync(portFile,"utf8").split(/\r?\n/)[0]);
 const targets=await (await fetch("http://127.0.0.1:"+port+"/json/list")).json();
 ws=new WebSocket(targets.find(x=>x.type==="page").webSocketDebuggerUrl);
 await new Promise((res,rej)=>{ws.addEventListener("open",res,{once:true});ws.addEventListener("error",rej,{once:true})});
 let id=0;const pending=new Map();ws.addEventListener("message",ev=>{const m=JSON.parse(ev.data);if(m.id){const p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result)}}});
 function call(method,params={},timeout=12000){return new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));setTimeout(()=>{if(pending.has(n)){pending.delete(n);reject(Error(method+" timeout"))}},timeout).unref()})}
 async function ev(expression,timeout){const r=await call("Runtime.evaluate",{expression,awaitPromise:true,returnByValue:true},timeout);if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value}
 async function click(selector){await ev("document.querySelector("+JSON.stringify(selector)+").click()")}
 async function slider(id,value){await ev("(()=>{let e=document.getElementById("+JSON.stringify(id)+");e.value="+value+";e.dispatchEvent(new Event('input'))})()")}
 const frames=[];async function add(caption,ms){await wait(75);const r=await call("Page.captureScreenshot",{format:"jpeg",quality:84,fromSurface:true,captureBeyondViewport:false});frames.push({data:r.data,caption,ms});console.log("frame "+frames.length+": "+caption)}
 await call("Page.enable");await call("Runtime.enable");await call("Emulation.setDeviceMetricsOverride",{width:1440,height:1050,deviceScaleFactor:1,mobile:false});
 await call("Page.navigate",{url:pathToFileURL(join(root,"index.html")).href});await wait(350);
 await add("LightLab: a portable, bilingual optics bench. No network or API required.",3500);
 await slider("angle",0);await add("Aligned polarizers: 50% of the original unpolarized light reaches the detector.",2600);
 for(let a=5;a<=45;a+=5){await slider("angle",a);await add("Turn the analyzer: the detector follows Malus's law, cos² theta.",180)}
 await add("At 45°, half of the polarized beam remains: 25% of the original source.",2500);
 for(let a=50;a<=90;a+=5){await slider("angle",a);await add("Keep rotating: relative orientation controls the transmitted field projection.",180)}
 await add("At 90°, crossed transmission axes extinguish ideal transmitted light.",2300);
 await click("#tab-three");await slider("angle",0);await add("Experiment 2: first and last polarizers stay crossed. Without the middle angle, 0%.",2300);
 for(let a=5;a<=45;a+=5){await slider("angle",a);await add("Rotate only the middle polarizer: two successive projections change the result.",180)}
 await add("45° gives I0/8 = 12.5%. Adding a polarizer does not create energy.",3000);
 await click("#tab-wave");await add("Experiment 3: a lossless quarter-wave plate at 45° makes circular polarization.",2800);
 for(let a=100;a<=180;a+=10){await slider("secondary",a);await add("Retardance changes the phase difference of orthogonal electric-field components.",180)}
 await add("At 180°, the field traces a rotated line. Ideal total intensity stays constant.",2700);
 await ev("document.getElementById('lessonTitle').scrollIntoView({block:'start'})");await add("Six guided predictions connect observable outcomes to physical explanations.",2200);
 await click(".choices button:nth-of-type(1)");await add("A wrong prediction invites the student to observe and retry.",2200);
 await click(".choices button:nth-of-type(2)");await add("Correct! Immediate explanation links the result to the first polarizer's 50% transmission.",3000);
 await click("#lang");await ev("window.scrollTo(0,0)");await add("Switch to Simplified Chinese anytime. No applications or data are uploaded.",2600);
 await call("Emulation.setDeviceMetricsOverride",{width:1440,height:1050,deviceScaleFactor:1,mobile:false});
 await call("Page.navigate",{url:"about:blank"});await wait(250);
 await ev("window.demoFrames=[];document.body.style.background='#09121e';");
 for(const f of frames){await ev("(()=>{const im=new Image();im.src='data:image/jpeg;base64,"+f.data+"';demoFrames.push({im,caption:"+JSON.stringify(f.caption)+",ms:"+f.ms+"});return im.decode().then(()=>true)})()",15000)}
 const code = "(async()=>{const canvas=document.createElement('canvas');canvas.width=1440;canvas.height=1160;document.body.append(canvas);const ctx=canvas.getContext('2d');const stream=canvas.captureStream(24);const mime=MediaRecorder.isTypeSupported('video/webm;codecs=vp8')?'video/webm;codecs=vp8':'video/webm';const rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:3500000});const parts=[];rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};let ended;const done=new Promise(r=>ended=r);rec.onstop=ended;const draw=f=>{ctx.fillStyle='#09121e';ctx.fillRect(0,0,1440,1160);ctx.drawImage(f.im,0,0,1440,1050);ctx.fillStyle='#163748';ctx.fillRect(0,1050,1440,110);ctx.fillStyle='#79e3e5';ctx.font='bold 18px Segoe UI';ctx.fillText('LIGHTLAB / LIVE DEMO',30,1080);ctx.fillStyle='#f2f8ff';ctx.font='24px Segoe UI';ctx.fillText(f.caption,30,1124)};draw(demoFrames[0]);rec.start(500);for(const f of demoFrames){draw(f);const t=performance.now()+f.ms;while(performance.now()<t){draw(f);await new Promise(r=>setTimeout(r,41))}}rec.stop();await done;stream.getTracks().forEach(t=>t.stop());window.demoVideo=await new Blob(parts,{type:'video/webm'}).arrayBuffer();return demoVideo.byteLength})()";
 const byteLen=await ev(code,90000);assert(byteLen>10000,"Empty video");
 const portions=[];for(let offset=0;offset<byteLen;offset+=65536){let b64=await ev("btoa(String.fromCharCode(...new Uint8Array(demoVideo.slice("+offset+","+Math.min(byteLen,offset+65536)+"))))");portions.push(Buffer.from(b64,"base64"))}
 const video=Buffer.concat(portions);assert(video.length===byteLen,"Incomplete video download");writeFileSync(join(out,"LightLab-live-demo.webm"),video);
 // Decode with Chromium to confirm it is playable. MediaRecorder WebMs may not supply duration metadata until indexed.
 let check=await ev("(async()=>{let v=document.createElement('video'); v.muted=true; const url=URL.createObjectURL(new Blob([demoVideo],{type:'video/webm'})); v.src=url; await new Promise((r,j)=>{v.onloadeddata=r;v.onerror=j});return {width:v.videoWidth,height:v.videoHeight,duration:Number.isFinite(v.duration)?v.duration:null}})()");
 assert(check.width===1440&&check.height===1160,"Unexpected video dimensions");
 console.log("VIDEO_PASS "+video.length+" bytes; decoded "+JSON.stringify(check)+"; actual slide sequence "+frames.reduce((s,f)=>s+f.ms,0)/1000+" seconds");
}finally{if(ws)ws.close();if(proc){proc.kill();for(let i=0;i<20&&proc.exitCode===null;i++)await wait(100)}for(let i=0;i<10&&existsSync(profile);i++){try{rmSync(profile,{recursive:true,force:true});break}catch{await wait(350)}}}
