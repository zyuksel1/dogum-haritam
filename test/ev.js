// Placidus tanımının bağımsız denetimi: uç noktanın saat açısı / yarım yay oranı
const M=require('../motor.js'),A=M.A;let mx=0,sira=0;
for(let i=0;i<400;i++){const t=A.MakeTime(new Date(Date.UTC(1940,0,1)+i*8.1e9*1.013)),la=-60+ (i*37%120),lo=-180+(i*71%360);
const h=M.evler(t,la,lo);const hedef=[1,null,null,null,null,null,null,null,null,0,1/3,2/3];
[0,9,10,11,1,2].forEach(k=>{const v=A.RotateVector(A.Rotation_ECT_EQD(t),A.VectorFromSphere(new A.Spherical(0,h.uc[k],1),t));const q=A.EquatorFromVector(v);
let H=M.mod(A.SiderealTime(t)*15+lo-q.ra*15+180)-180;const D=Math.PI/180,yy=Math.acos(-Math.tan(la*D)*Math.tan(q.dec*D))/D;
const o=k>=9||k==0?-H/yy:(180-Math.abs(H))/(180-yy);const b={0:1,9:0,10:1/3,11:2/3,1:2/3,2:1/3}[k];mx=Math.max(mx,Math.abs(o-b));});
let top=0;for(let k=0;k<12;k++)top+=M.mod(h.uc[(k+1)%12]-h.uc[k]);if(Math.abs(top-360)>1e-6)sira++;}
console.log('en büyük oran hatası',mx.toExponential(2),'sırası bozuk harita',sira);
