// metin/*.json -> data/metin.js. Çalıştırma: node birlestir.js
const fs=require('fs');const T={};
for(const f of ['a','b1','b2','b3'])Object.assign(T,JSON.parse(fs.readFileSync(`metin/${f}.json`,'utf8')));
const M=require('./motor.js'),S=M.BURC,E=[...Array(12)].map((_,i)=>String(i+1)),eksik=[];
const v=(...k)=>{let o=T;for(const x of k)o=o&&o[x];if(typeof o!=='string'||o.length<8)eksik.push(k.join('.'));};
S.forEach(s=>{v('burc',s,'ozet');v('burc',s,'tarz');v('yukselen',s);v('mc',s);M.GEZ.forEach(g=>v('gezegenburc',g,s));E.forEach(e=>v('evburc',e,s));});
E.forEach(e=>{['ad','anlam','ornek','bos'].forEach(x=>v('ev',e,x));[...M.GEZ,'kad'].forEach(g=>v('gezegenev',g,e));M.GEZ.slice(0,7).forEach(g=>v('sinev',g,e));});
[...M.GEZ,'kad','lilith','yuk','mc'].forEach(g=>{v('gezegen',g,'ne');v('gezegen',g,'soru');});
M.GEZ.forEach((a,i)=>M.GEZ.slice(i+1).forEach(b=>['kav','uyum','zor'].forEach(x=>v('aci',a+'-'+b,x))));
const W=[...fs.readFileSync('uygulama.js','utf8').matchAll(/'([a-z]+-[a-z]+)': \[-?\d/g)].map(m=>m[1]);W.forEach(p=>['kav','uyum','zor'].forEach(x=>v('sin',p,x)));
if(eksik.length){console.error('EKSİK',eksik.length,eksik.slice(0,20));process.exit(1);}
fs.writeFileSync('data/metin.js','window.METIN='+JSON.stringify(T)+';\n');console.log('tamam;',W.length,'ilişki çifti,',(JSON.stringify(T).split(/\s+/).length),'kelime');
