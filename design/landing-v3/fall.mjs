import {createRequire} from 'node:module';const r=createRequire(import.meta.url);
const p=(await import(r.resolve('puppeteer-core'))).default;const w=(m)=>new Promise(r=>setTimeout(r,m));const exe='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const st=()=>{const q=(s)=>document.querySelector(s),o=(e)=>{const c=getComputedStyle(e);return c.opacity+'/'+c.visibility};const f=[...document.querySelectorAll('.flow')].find(e=>e.getClientRects().length);return JSON.stringify({kelas:document.documentElement.className,gambar:o(q('img.boards')),kanvas:o(q('.boards-live')),selesai:q('.boards-live').dataset.done||0,kotakWarna:[...f.querySelectorAll('.fill')].map(e=>getComputedStyle(e).opacity).join(),ulang:!q('.replay').hidden})};
for(const [n,args,o] of [['normal',['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist'],{}],['kurangi gerak',[],{rm:1}],['tanpa JS',[],{nojs:1}],['tanpa WebGL',['--disable-gpu','--disable-3d-apis'],{}]]){
const b=await p.launch({executablePath:exe,headless:true,args});const g=await b.newPage();await g.setViewport({width:1280,height:800});
g.on('requestfailed',q=>console.log('gagal',q.url()));g.on('response',q=>q.status()>399&&console.log(q.status(),q.url()));g.on('pageerror',e=>console.log('E',e.message));
if(o.rm)await g.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);if(o.nojs)await g.setJavaScriptEnabled(false);
await g.goto('http://localhost:4610/',{waitUntil:'load'});await w(7000);
if(!o.nojs){await g.evaluate(()=>document.querySelector('.flowbox').scrollIntoView({block:'center'}));await w(7000);}
console.log(n,await g.evaluate(st));await b.close();}
