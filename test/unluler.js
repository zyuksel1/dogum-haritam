// Astrotheme'de yayımlanan beş harita ile uçtan uca karşılaştırma: node test/unluler.js
const M=require('../motor.js');
const Z=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const p=s=>s.split(',').map(x=>{const [d,m,z]=x.trim().split(/[ .]/);return Z.findIndex(q=>q.startsWith(z))*30+ +d + m/60});
const K=[...M.GEZ,'kad'];
const C=[
['Einstein',{tarih:'1879-03-14',saat:'11:30',enlem:48.4,boylam:9.99,lmt:1},'23.30 Pis,14.32 Sag,3.09 Ari,16.59 Ari,26.55 Cap,27.29 Aqu,4.11 Ari,1.17 Vir,7.52 Tau,24.44 Tau,2.44 Aqu','11.38 Can,28.37 Can,17.48 Leo,12.50 Vir,18.20 Lib,3.06 Sag'],
['Jobs',{tarih:'1955-02-24',saat:'19:15',enlem:37.775,boylam:-122.42,tz:'America/Los_Angeles'},'5.45 Pis,7.45 Ari,14.22 Aqu,21.10 Cap,29.05 Ari,20.30 Can,21.10 Sco,24.08 Can,28.03 Lib,25.19 Leo,3.25 Cap','22.17 Vir,18.14 Lib,18.21 Sco,21.19 Sag,24.28 Cap,25.13 Aqu'],
['Diana',{tarih:'1961-07-01',saat:'19:45',enlem:52.83,boylam:0.5,tz:'Europe/London'},'9.40 Can,25.02 Aqu,3.12 Can,24.24 Tau,1.39 Vir,5.06 Aqu,27.49 Cap,23.20 Leo,8.38 Sco,6.03 Vir,28.11 Leo','18.24 Sag,29.48 Cap,18.22 Pis,23.03 Ari,16.03 Tau,3.18 Gem'],
['Merkel',{tarih:'1954-07-17',saat:'18:00',enlem:53.55,boylam:9.99,tz:'Europe/Berlin'},'24.34 Can,15.27 Aqu,9.18 Can,4.59 Vir,26.35 Sag,12.13 Can,2.45 Sco,23.26 Can,23.20 Lib,23.43 Leo,14.46 Cap','16.31 Sag,27.24 Cap,16.27 Pis,21.36 Ari,14.41 Tau,1.46 Gem'],
['Pamuk',{tarih:'1952-06-07',saat:'05:00',enlem:41.01,boylam:28.95,tz:'Europe/Istanbul'},'16.18 Gem,1.35 Sag,13.51 Gem,11.26 Gem,1.13 Sco,9.00 Tau,8.12 Lib,12.29 Can,19.04 Lib,19.24 Leo,23.59 Aqu','22.01 Gem,12.39 Can,3.06 Leo,27.13 Leo,29.17 Vir,10.54 Sco']];
let hata=0;
for(const [ad,k,g,e] of C){ if(k.lmt){const u=new Date(Date.UTC(1879,2,14,11,30)-k.boylam*240000);k.tz='UTC';k.tarih=u.toISOString().slice(0,10);k.saat=u.toISOString().slice(11,16);}
const h=M.harita(k);const dg=p(g).map((x,i)=>M.fark(x,h.nokta[K[i]].L)*60),de=p(e).map((x,i)=>M.fark(x,h.ev.uc[i])*60);
if(Math.max(...dg)>4||Math.max(...de)>15)hata++;
console.log(ad.padEnd(9),'UTC'+(h.zaman.ofset/36e5),'gezegen farkı (yay dk):',dg.map(x=>x.toFixed(0)).join(' '),'| ev farkı:',de.map(x=>x.toFixed(0)).join(' '));}
console.log(hata?hata+' harita sınır dışında':'hepsi sınır içinde');process.exit(hata?1:0);
