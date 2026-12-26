import {createRequire} from 'node:module';const r=createRequire(import.meta.url);
const p=(await import(r.resolve('puppeteer-core'))).default;const b=await p.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
const g=await b.newPage();
for(const [w,h] of [[961,700],[1024,768],[1088,547],[1152,720],[1280,640],[1280,800],[1366,768],[1440,700],[1440,900],[1536,730],[1728,990],[1920,1080],[2560,1300]]){
await g.setViewport({width:w,height:h});await g.goto('http://localhost:4610/',{waitUntil:'load'});try{await g.waitForFunction('window.__hero',{timeout:9000})}catch{console.log(w,h,'hero tidak siap');continue}
console.log(w,h,await g.evaluate(()=>{window.__hero.seek(4.3);const c=document.querySelector('.boards-live'),R=c.getBoundingClientRect();const o=document.createElement('canvas');o.width=c.width;o.height=c.height;const x=o.getContext('2d',{willReadFrequently:true});x.drawImage(c,0,0);const s=c.width/R.width;
const res=[...document.querySelectorAll('.hero h1,.hero p,.hero a.btn,.hero a')].filter(e=>!e.closest('nav')).map(e=>{const g=document.createRange();g.selectNodeContents(e);const q=e.matches('.btn')?e.getBoundingClientRect():g.getBoundingClientRect();const m=8;const l=Math.max(0,(q.left-m-R.left)*s),t=Math.max(0,(q.top-m-R.top)*s),rr=Math.min(c.width,(q.right+m-R.left)*s),bb=Math.min(c.height,(q.bottom+m-R.top)*s);if(rr<=l||bb<=t)return 0;const d=x.getImageData(l,t,Math.max(1,rr-l),Math.max(1,bb-t)).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>40)n++;return n});
return JSON.stringify({kena:res,bawah:Math.round(R.bottom),layar:innerHeight,gulirX:document.documentElement.scrollWidth-innerWidth})}));}
await b.close();
