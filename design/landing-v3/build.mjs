import fs from 'node:fs'; import {createRequire} from 'node:module';
const r=createRequire(import.meta.url);
const sat=await import(r.resolve('satteri'));
const conv=sat.markdownToHtml||sat.toHtml||sat.default;
let html=conv(fs.readFileSync('laporan-contoh.md','utf8')); html=await html; if(typeof html!=='string') html=html.html||html.value||html.code||JSON.stringify(html);
if(process.argv[2]==='peek'){console.log(Object.keys(sat).join(' '));console.log(html);process.exit()}
// flow diagram: same nodes as the mermaid block in the .md
const W=172,H=76;
const N={login:['Login','T4','mid'],buat:['Buat pesanan'],bayar:['Bayar'],lunas:['Kabar lunas','T2'],detail:['Detail pesanan','T1'],dapur:['Dapur'],db:['Database','T3','mid']};
function flow(pos,edges,w,h,cls){let s=`<svg class="flow ${cls}" viewBox="-6 -4 ${w+12} ${h+8}" data-route='${JSON.stringify(['login','buat','bayar','lunas','detail','dapur'].map(k=>({k,x:pos[k][0]+W/2,y:pos[k][1]+-2,...(k==='detail'?{side:'db'}:{})})))}' role="img" aria-label="Diagram alur pesanan. Login, kabar lunas, detail pesanan, dan database ditandai perlu diperbaiki."><defs><marker id="p-${cls}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path class="tip" d="M0 0L10 5L0 10z"/></marker></defs>`;
for(const [a,b,d] of edges){const [ax,ay]=pos[a],[bx,by]=pos[b];s+=d==='v'?`<path class="edge" data-e="${a}-${b}" marker-end="url(#p-${cls})" d="M${ax+W/2} ${ay+H}V${by-4}"/>`:`<path class="edge" data-e="${a}-${b}" marker-end="url(#p-${cls})" d="M${ax+W} ${ay+H/2}H${bx-4}"/>`}
for(const k in pos){const [x,y]=pos[k],[t,f,m]=N[k];s+=`<g data-k="${k}" class="${f?'node bad '+(m||''):'node'}"><rect class="base" x="${x}" y="${y}" width="${W}" height="${H}" rx="4"/>${f?`<rect class="fill" x="${x-1}" y="${y-1}" width="${W+2}" height="${H+2}" rx="4"/>`:''}<text class="name" x="${x+W/2}" y="${y+(f?32:46)}">${t}</text>${f?`<text class="flag" x="${x+W/2}" y="${y+57}">${f}, perlu diperbaiki</text>`:''}</g>`}
return s+'<g class="token" opacity="0"><rect x="-46" y="-25" width="92" height="30" rx="15"/><text y="-5">Pesanan</text></g></svg>'}
const y=26;const wide=flow({login:[0,y],buat:[208,y],bayar:[416,y],lunas:[624,y],detail:[832,y],dapur:[1040,y],db:[832,y+136]},[['login','buat'],['buat','bayar'],['bayar','lunas'],['lunas','detail'],['detail','dapur'],['detail','db','v']],1212,y+136+H+6,'wide');
const tp={};['login','buat','bayar','lunas','detail'].forEach((k,i)=>tp[k]=[0,22+i*124]);tp.db=[0,22+5*124];tp.dapur=[208,22+4*124];
const tall=flow(tp,[['login','buat','v'],['buat','bayar','v'],['bayar','lunas','v'],['lunas','detail','v'],['detail','dapur'],['detail','db','v']],384,22+5*124+H+6,'tall');
html=html.replace(/<pre[^>]*><code[^>]*language-mermaid[\s\S]*?<\/code><\/pre>/,`<figure class="flowbox">${wide}${tall}<button class="replay" type="button" hidden>Putar ulang alurnya</button></figure>`);
html=html.replace(/(<pre[^>]*><code[^>]*language-diff[^>]*>)([\s\S]*?)(<\/code><\/pre>)/,(m,a,b,c)=>'<pre class="diff"><code>'+b.trimEnd().split('\n').map(l=>`<span class="${l[0]==='-'?'del':'add'}">${l}</span>`).join('')+c);
html=html.replace(/<h1/g,'<h3 class="doc-title"').replace(/<\/h1>/g,'</h3>').replace(/<h2/g,'<h4').replace(/<\/h2>/g,'</h4>');
html=html.replace(/<td>(Tinggi|Sedang|Rendah)<\/td>/g,(m,l)=>`<td><span class="lv lv-${l.toLowerCase()}">${l}</span></td>`);
{const L=['No','Temuan','Lapisan','Bahaya','Perbaikan'];html=html.replace(/<tr>\s*(<td>T\d<\/td>[\s\S]*?)<\/tr>/g,(m,b)=>{let i=0;return '<tr>'+b.replace(/<td>/g,()=>`<td data-l="${L[i++]}">`)+'</tr>'})}
let ti=0;html=html.replace(/<table>/g,()=>`<div class="tw" tabindex="0" role="region" aria-label="${ti?'Tabel temuan':'Data pemeriksaan'}"><table class="${ti++?'finds':'meta'}">`).replace(/<\/table>/g,'</table></div>');
const tpl=fs.readFileSync('page.tpl.html','utf8');const logo=fs.readFileSync('../../src/assets/logo-mark.svg','utf8').replace(/<\?xml.*?\?>/,'').trim();
const wa='https://wa.me/6285189260535?text='+encodeURIComponent('Halo Shazia Dev, mau minta pre-launch check.');
fs.writeFileSync('index.html',tpl.replace('{{doc}}',()=>html).replace('{{logo}}',()=>logo).replaceAll('{{wa}}',wa).replace(/\{\{wa:([^}]+)\}\}/g,(m,x)=>'https://wa.me/6285189260535?text='+encodeURIComponent(`Halo Shazia Dev, mau tanya harga ${x}.`)));console.log('ok');
