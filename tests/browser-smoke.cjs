// Optional local Chrome smoke test; uses a temporary browser profile, never the user's profile.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawn}=require('node:child_process'),{pathToFileURL}=require('node:url');
const delay=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const chrome=process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'licy-orb-chrome-'));
 const proc=spawn(chrome,['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+dir,'--window-size=1440,1050','about:blank'],{stdio:'ignore'});
 try {
  const portfile=path.join(dir,'DevToolsActivePort');
  for(let i=0;i<100&&!fs.existsSync(portfile);i++)await delay(100);
  const port=fs.readFileSync(portfile,'utf8').split('\n')[0];
  const pages=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  const ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);
  await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej});
  let uid=0;const pending=new Map(),errors=[];
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const {resolve,reject}=pending.get(m.id);pending.delete(m.id);m.error?reject(Error(m.error.message)):resolve(m.result)}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text+' '+m.params.exceptionDetails.exception?.description)};
  const call=(method,params={})=>new Promise((resolve,reject)=>{const id=++uid;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}))});
  const ev=async(expression)=>(await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})).result.value;
  await call('Page.enable');await call('Runtime.enable');
  await call('Page.navigate',{url:process.env.DEMO_URL||pathToFileURL(path.resolve(__dirname,'../index.html')).href});
  for(let i=0;i<50;i++){if(await ev('!!window.__opOrbGallery'))break;await delay(100)}
  await delay(400);
  assert.equal(await ev('window.__opOrbGallery.getCardCount()'),54);
  assert.equal(await ev('document.querySelectorAll(".g-card svg").length'),54);
  assert.equal(await ev('new Set([...document.querySelectorAll("svg [id]")].map(x=>x.id)).size === document.querySelectorAll("svg [id]").length'),true);
  const check=(desc,expr,expected)=>ev(expr).then(v=>{assert.deepEqual(v,expected,desc);console.log('PASS '+desc)});
  await check('54 selectable real states',`(()=>{const g=window.__opOrbGallery; return LicyAgentOrb.STATES.every(s=>{g.selectState(s,{restart:true});return g.getHeroSnapshots().every(x=>x.state===s)})})()`,true);
  await check('change preview size','document.querySelector("[data-size=\\"32\\"]").click(), window.__opOrbGallery.getCardSnapshots().every(x=>x.size===32)',true);
  await check('search','(()=>{const s=document.querySelector("#search-input");s.value="thinking";s.dispatchEvent(new Event("input"));return [...document.querySelectorAll(".g-card")].filter(x=>!x.hidden).map(x=>x.dataset.stateId)})()',['thinking']);
  await ev('(()=>{const s=document.querySelector("#search-input");s.value="";s.dispatchEvent(new Event("input"));document.querySelector("[data-size=\\"96\\"]").click();})()');
  await check('progress updates','(()=>{window.__opOrbGallery.selectState("progress");const s=document.querySelector("#progress-range");s.value=72;s.dispatchEvent(new Event("input"));return window.__opOrbGallery.getHeroSnapshots().map(x=>x.progress)})()',[.72,.72,.72,.72,.72]);
  await check('unknown progress','document.querySelector("#btn-progress-null").click(),window.__opOrbGallery.getHeroSnapshots().every(x=>x.progress===null)',true);
  await check('pause controls','document.querySelector("#btn-pause").click(),window.__opOrbGallery.getCardSnapshots().every(x=>x.paused&&!x.running)',true);
  await ev('document.querySelector("#btn-pause").click()');
  await check('reduced motion','window.__opOrbGallery.getState().reducedMotion||document.querySelector("#btn-reduced").click(),window.__opOrbGallery.getHeroSnapshots().every(x=>x.reduced&&!x.running)',true);
  await ev('if(window.__opOrbGallery.getState().reducedMotion)document.querySelector("#btn-reduced").click()');
  await check('dark background','document.querySelector("#btn-theme").click(),document.documentElement.dataset.theme','dark');
  await ev('document.querySelector("#btn-theme").click();window.__opOrbGallery.selectState("idle");window.scrollTo(0,0)');
  await delay(300);
  assert.equal(await ev('[...document.querySelectorAll("svg [d],svg [transform]")].some(e=>/NaN|Infinity/.test((e.getAttribute("d")||"")+(e.getAttribute("transform")||"")))'),false);
  assert.deepEqual(errors,[]);
  if(process.env.SCREENSHOT){const {data}=await call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(process.env.SCREENSHOT,Buffer.from(data,'base64'));}
  console.log('PASS no SVG NaN or runtime exceptions');ws.close();
 } finally {proc.kill();await delay(300);try{fs.rmSync(dir,{recursive:true,force:true})}catch{}}
})().catch(e=>{console.error(e);process.exitCode=1});
