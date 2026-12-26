import {createRequire} from 'node:module';const r=createRequire(import.meta.url);
const p=(await import(r.resolve('puppeteer-core'))).default;
const b=await p.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const g=await b.newPage();const [url,out,w,h,s]=process.argv.slice(2);await g.setViewport({width:+w,height:+h,deviceScaleFactor:+(s||2)});
await g.goto(url,{waitUntil:'networkidle2'});await new Promise(r=>setTimeout(r,800));await g.screenshot({path:out,fullPage:process.argv[7]==='full'});await b.close();
