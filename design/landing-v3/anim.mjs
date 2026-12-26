import {createRequire} from 'node:module';const r=createRequire(import.meta.url);
const p=(await import(r.resolve('puppeteer-core'))).default;const w=(m)=>new Promise(r=>setTimeout(r,m));const [vw,vh,out]=process.argv.slice(2);
const b=await p.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
const g=await b.newPage();g.on('console',m=>['error','warn','warning'].includes(m.type())&&console.log('C',m.text().slice(0,300)));g.on('pageerror',e=>console.log('E',e.message));
await g.setViewport({width:+vw,height:+vh});await g.goto('http://localhost:4610/',{waitUntil:'load'});
try{await g.waitForFunction('window.__hero',{timeout:15000});}catch(e){console.log('hero tidak siap')}
if(await g.evaluate('!!window.__hero'))for(const [i,t] of [0,1.1,2,2.75,3.4,4.3].entries()){await g.evaluate((t)=>window.__hero.seek(t),t);await w(60);await g.screenshot({path:`${out}${i}.png`});}
await g.evaluate(()=>document.querySelector('.flowbox').scrollIntoView({block:'center'}));
for(let i=0;i<6;i++){await w(i?850:500);const e=await g.$('.flowbox');await e.screenshot({path:`${out}f${i}.png`});}
await b.close();
