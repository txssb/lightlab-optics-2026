// Run through node test.mjs --review. Shares the isolated, offline headless tab.
import assert from "node:assert/strict";

export async function review({evaluate,call,click,exceptions,requests}) {
  let total=0, failed=0;
  function check(name,actual,expected) {
    total++;
    try { assert.deepEqual(actual,expected); console.log("PASS",name) }
    catch { failed++; console.log("FAIL",name,JSON.stringify({actual,expected})) }
  }
  const run=fn=>evaluate("("+fn.toString()+")()");
  const size=width=>call("Emulation.setDeviceMetricsOverride",{width,height:844,deviceScaleFactor:1,mobile:width<768});
  const focus=selector=>evaluate("document.querySelector("+JSON.stringify(selector)+").focus()");
  const key=async(key,code,windowsVirtualKeyCode)=>{
    for(const type of ["rawKeyDown","keyUp"])
      await call("Input.dispatchKeyEvent",{type,key,code,windowsVirtualKeyCode});
  };
  const space=()=>key(" ","Space",32);
  const slide=(id,value)=>evaluate(`(()=>{const el=ids('${id}');el.value=${value};el.dispatchEvent(new Event('input'));})()`);
  const meters=()=>run(()=>["m1","m2","m3"].map(id=>ids(id).textContent));
  console.log("REVIEW",process.version,(await call("Browser.getVersion")).product);
  // Independent double-angle identities, not the application's chained projections.
  const sweep=await run(()=>{
    let max2=0,max3=0,maxNorm=0,maxField=0,linear=0,circular=0,other=0;
    for(let a=0;a<=180;a++){
      const r=a*Math.PI/180;
      max2=Math.max(max2,Math.abs(twoIntensity(a)-(1+Math.cos(2*r))/4));
      max3=Math.max(max3,Math.abs(threeIntensity(a)-Math.sin(2*r)**2/8));
      for(let d=0;d<=360;d++){
        const expected=a%90===0||d%180===0?"linear":a%90===45&&d%180===90?"circular":"elliptical";
        const result=waveKind(a,d);
        if(result!==expected){
          if(result==="linear")linear++;else if(result==="circular")circular++;else other++;
        }
        const {s1,s2,s3}=stokes(a,d);
        maxNorm=Math.max(maxNorm,Math.abs(s1*s1+s2*s2+s3*s3-1));
        // Recover the Jones components from two snapshots a quarter period apart.
        const [x,y]=field(a,d,0),[u,v]=field(a,d,Math.PI/2);
        maxField=Math.max(maxField,Math.abs(x*x+u*u+y*y+v*v-1),Math.abs(x*x+u*u-y*y-v*v-s1),
          Math.abs(2*(x*y+u*v)-s2),Math.abs(2*(x*v-y*u)-s3));
      }
    }
    return {max2,max3,maxNorm,maxField,linear,circular,other};
  });
  console.log("SWEEP 181 angles / 65341 states",JSON.stringify(sweep));
  check("two and three polarizers vs independent identities",Math.max(sweep.max2,sweep.max3)<1e-12,true);
  check("normalized Stokes length",sweep.maxNorm<1e-12,true);
  check("linear, circular and elliptical ideal-state classification",[sweep.linear,sweep.circular,sweep.other],[0,0,0]);
  check("field energy and signed Stokes components",sweep.maxField<1e-12,true);
  check("slow y lags x by a quarter period",await run(()=>[90,270].map(d=>Math.sign(field(45,d,Math.PI/2)[1]))),[1,-1]);
  check("near-circle and near-line counterexamples",await run(()=>[[45,89],[41,90],[1,1],[135,271]].map(p=>waveKind(...p))),Array(4).fill("elliptical"));
  check("axes, full period, both quadratures",await run(()=>[[90,42],[180,270],[42,360],[135,90],[45,270]].map(p=>waveKind(...p))),
    ["linear","linear","linear","circular","circular"]);
  await click("#tab-malus");
  await slide("angle",89);
  check("weak transmission stays positive in numeric and SVG readouts",
    [await meters(),await run(()=>ids("benchSvg").textContent.includes("0.02%")&&ids("benchSvg").getAttribute("aria-label").includes("0.02%"))],
    [["89°","0.03%","0.02%"],true]);
  await slide("angle",90);
  check("crossed axes still read zero",await meters(),["90°","0.0%","0.0%"]);
  await slide("angle",1);
  check("near alignment differs from full transmission",await meters(),["1°","99.97%","49.98%"]);
  await click("#tab-three");
  await slide("angle",1);
  check("weak middle transmission vs no middle",await meters(),["1°","0.0%","0.02%"]);
  await slide("angle",44);
  check("middle presets identify the variable axis",await run(()=>Array.from(ids("presets").children,b=>b.textContent)),["φ = 0°","φ = 45°","φ = 90°"]);
  check("one step off the middle maximum",await meters(),["44°","0.0%","12.48%"]);
  await slide("angle",135);
  check("second maximum on the bench",await meters(),["135°","0.0%","12.5%"]);
  // The original suite ends with all six solved. Restart, then use native key events.
  await click("#next");
  check("completed restart resets score",await run(()=>ids("scorePill").textContent),"0 / 6");
  await focus("#presets button");
  await space();
  check("preset activation keeps focus",await run(()=>document.activeElement===ids("presets").firstChild),true);
  await focus("#steps button:last-child");
  await space();
  check("challenge jump keeps focus",await run(()=>document.activeElement===ids("steps").lastChild),true);
  check("skipping ahead cannot offer a premature restart",await run(()=>ids("next").disabled),true);
  await focus("#choices button");
  await space();
  check("wrong choice keeps focus for retry",await run(()=>[ids("feedback").classList.contains("bad"),document.activeElement===ids("choices").firstChild]),[true,true]);
  await key("Tab","Tab",9);
  check("Tab moves to the adjacent answer",await run(()=>document.activeElement===ids("choices").children[1]),true);
  await focus("#choices button:last-child");
  await space();
  check("correct choice keeps focus and scores once",await run(()=>[document.activeElement===ids("choices").lastChild,ids("scorePill").textContent]),[true,"1 / 6"]);
  await click("#next");
  check("out-of-order completion preserves progress",await run(()=>[step,ids("scorePill").textContent]),[0,"1 / 6"]);
  check("advancing puts the new question in keyboard reach",await run(()=>document.activeElement.id),"stepTitle");
  await click("#choices button:nth-child(2)");
  await click("#choices button:nth-child(2)");
  check("repeating a solution adds no extra points",await run(()=>ids("scorePill").textContent),"2 / 6");
  await click("#next");
  check("next unsolved challenge matches the bench",await run(()=>[step,mode,angle,ids("next").disabled]),[1,"malus",45,true]);
  await click("#tab-wave");
  await focus("#angle");
  await key("Home","Home",36);
  await key("ArrowRight","ArrowRight",39);
  check("native keyboard angle adjustment",await run(()=>[angle,ids("angleOut").textContent]),[1,"1°"]);
  await focus("#secondary");
  await key("End","End",35);
  await key("ArrowRight","ArrowRight",39);
  check("retardance stops at 360 degrees",await meters(),["360°","Linear","100.0%"]);
  await slide("angle",45);
  await slide("secondary",89);
  check("near-circle labels in English",await run(()=>[ids("m2").textContent,ids("modeBadge").textContent,ids("benchSvg").textContent.includes("Elliptical")]),["Elliptical","ELLIPTICAL",true]);
  check("English retardance slider label",await run(()=>ids("label-b").textContent),"Retardance δ");
  await click("#lang");
  check("language change preserves phase and translates chart",await run(()=>[ids("m1").textContent,ids("m2").textContent,ids("chart").getAttribute("aria-label")]),["89°","椭圆偏振","电场矢量轨迹 椭圆偏振"]);
  check("translated experiment, step and language names",await run(()=>[document.querySelector("nav").ariaLabel,ids("steps").ariaLabel,ids("lang").ariaLabel]),
    ["实验选择","挑战步骤","切换到英文 (EN)"]);
  check("Chinese retardance slider label",await run(()=>ids("label-b").textContent),"相位延迟 δ");
  const {nodes}=await call("Accessibility.getFullAXTree");
  const sliderNames=nodes.filter(n=>n.role.value==="slider").map(n=>n.name.value);
  check("accessible input names match the two wave controls",
    sliderNames.map(s=>s.replace(/\s*\d+°$/,"")),["入射偏振方向与快轴夹角 α","相位延迟 δ"]);
  const modes=nodes.filter(n=>n.role.value==="button"&&/^0[123] /.test(n.name?.value));
  check("accessibility tree exposes exactly one active experiment",
    modes.map(n=>n.properties.find(p=>p.name==="pressed")?.value.value),["false","false","true"]);
  check("Chinese slow axis delay and vacuum wavelength identified",await run(()=>["慢轴","滞后","真空波长"].every(s=>ids("formulaText").textContent.includes(s))),true);
  const overflow=[];
  for(const width of [320,360,390,640,641,950,951,1440]){
    await size(width);
    for(const language of ["en","zh"]){
      if(await evaluate("lang")!==language)await click("#lang");
      for(const name of ["wave","three","malus"]){
        await click("#tab-"+name);
        if(name==="wave")await slide("angle",30);
        const issues=await run(()=>{
          const els=[document.documentElement,...document.querySelectorAll(".panel,.meter,.meter strong,.tabs,.actions,.top,.panel-head,.control label,.readout,.choices button,.formula")];
          return els.filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.id||e.className||e.tagName,e.scrollWidth-e.clientWidth]);
        });
        if(issues.length)overflow.push([width,language,name,issues]);
      }
    }
  }
  check("layout: no page or internal overflow in 48 states",overflow,[]);
  await click("#tab-wave");
  await slide("angle",-1);
  await slide("secondary",361);
  check("native ranges constrain out-of-range values",await run(()=>[angle,secondary,ids("m2").textContent]),[0,360,"线偏振"]);
  await slide("angle",181);
  await slide("secondary",-1);
  check("opposite input bounds",await run(()=>[angle,secondary]),[180,0]);
  await call("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"reduce"}]});
  await call("Page.reload");
  await new Promise(resolve=>setTimeout(resolve,400));
  await click("#tab-wave");
  const tip=()=>run(()=>["cx","cy"].map(k=>Number(ids("fieldTip").getAttribute(k))));
  const frame=()=>evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))))");
  await frame();
  const paused=await tip();
  await frame();
  check("reduced motion starts paused after reload, score reset",await run(()=>[playing,ids("scorePill").textContent]),[false,"0 / 6"]);
  check("paused quarter-wave tip at phase zero",Math.abs(paused[0]-180-73*Math.SQRT1_2)<1e-8&&Math.abs(paused[1]-109)<1e-8,true);
  check("paused vector does not drift",await tip(),paused);
  await click("#play");
  await frame();
  check("explicit play moves the field",JSON.stringify(await tip())!==JSON.stringify(paused),true);
  check("no uncaught exceptions throughout review",exceptions,[]);
  check("network log contains only the local page",Array.from(new Set(requests)),[await evaluate("location.href")]);
  console.log("ULTRA_"+(failed?"FAIL":"PASS"),total-failed+"/"+total,"passed");
  if(failed)process.exitCode=1;
}
