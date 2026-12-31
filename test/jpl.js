// NASA/JPL Horizons ile karşılaştırma: node test/jpl.js
const M=require('../motor.js');const A=M.A;
const id={gunes:10,ay:301,merkur:199,venus:299,mars:499,jupiter:599,saturn:699,uranus:799,neptun:899,pluton:999};
const t0=['1950-01-15 03:20','1978-07-22 11:45','1994-11-03 05:10','2010-02-28 21:30'];
(async()=>{let mx=0;for(const g in id){const u='https://ssd.jpl.nasa.gov/api/horizons.api?format=text&EPHEM_TYPE=OBSERVER&COMMAND='+id[g]+"&CENTER='500@399'&QUANTITIES=31&ANG_FORMAT=DEG&TLIST="+encodeURIComponent(t0.map(x=>"'"+x+"'").join(' '));
const r=await (await fetch(u)).text();const b=r.split('$$SOE')[1];if(!b){console.log(g,r.slice(0,300));continue}
const L=b.split('$$EOE')[0].trim().split('\n').map(s=>+s.trim().split(/\s+/).slice(-2)[0]);
const d=L.map((l,i)=>M.fark(l,M.boylam(g,A.MakeTime(new Date(t0[i].replace(' ','T')+'Z'))))*3600);mx=Math.max(mx,...d);console.log(g,L[0],d.map(x=>x.toFixed(1)+'"').join(' '));}
console.log('en büyük fark (yay saniyesi)',mx.toFixed(1));})();
