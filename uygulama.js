(function () {
'use strict';
const M = window.Motor, T = window.METIN, Y = window.YER;
const BURC = { koc: ['Koç', '♈', 'ates'], boga: ['Boğa', '♉', 'toprak'], ikizler: ['İkizler', '♊', 'hava'], yengec: ['Yengeç', '♋', 'su'], aslan: ['Aslan', '♌', 'ates'], basak: ['Başak', '♍', 'toprak'], terazi: ['Terazi', '♎', 'hava'], akrep: ['Akrep', '♏', 'su'], yay: ['Yay', '♐', 'ates'], oglak: ['Oğlak', '♑', 'toprak'], kova: ['Kova', '♒', 'hava'], balik: ['Balık', '♓', 'su'] };
const GEZ = { gunes: ['Güneş', '☉'], ay: ['Ay', '☽'], merkur: ['Merkür', '☿'], venus: ['Venüs', '♀'], mars: ['Mars', '♂'], jupiter: ['Jüpiter', '♃'], saturn: ['Satürn', '♄'], uranus: ['Uranüs', '♅'], neptun: ['Neptün', '♆'], pluton: ['Plüton', '♇'], kad: ['Kuzey Ay Düğümü', '☊'], lilith: ['Lilith', '⚸'], yuk: ['Yükselen', 'Yük'], mc: ['Tepe Noktası', 'MC'] };
const YON = { koc: 'mars', boga: 'venus', ikizler: 'merkur', yengec: 'ay', aslan: 'gunes', basak: 'merkur', terazi: 'venus', akrep: 'pluton', yay: 'jupiter', oglak: 'saturn', kova: 'uranus', balik: 'neptun' };
const ELE = { ates: ['Ateş', 'hareket, istek ve cesaret'], toprak: ['Toprak', 'somutluk, düzen ve sabır'], hava: ['Hava', 'düşünce, konuşma ve merak'], su: ['Su', 'duygu, sezgi ve bağ kurma'] };
const ACI = { kavusum: ['Kavuşum', 'yan yana, güçleri birleşir', 'kav'], altmislik: ['Altmışlık', 'kolay iş birliği, 60 derece', 'uyum'], ucgen: ['Üçgen', 'doğal akış, 120 derece', 'uyum'], kare: ['Kare', 'iç gerilim ve itici güç, 90 derece', 'zor'], karsit: ['Karşıt', 'iki uç arasında denge arayışı, 180 derece', 'zor'] };
const e = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sem = s => `<span class="sem" aria-hidden="true">${s}\uFE0E</span>`;
const der = n => { let d = Math.floor(n.derece), m = Math.floor((n.derece - d) * 60); return `${d}°${String(m).padStart(2, '0')}'`; };
const bAd = b => `<span class="${BURC[b][2]}">${sem(BURC[b][1])}</span>${BURC[b][0]}`;
const $ = (q, k = document) => k.querySelector(q);

/* ---- kayıt ---- */
const ANAHTAR = 'dogum-haritam-1';
let D = { kisiler: [], acik: null };
try { D = JSON.parse(localStorage.getItem(ANAHTAR)) || D; } catch (_) { /* bozuk kayıt: boş başla */ }
let kayitHatasi = false;
function kaydet() { try { localStorage.setItem(ANAHTAR, JSON.stringify(D)); } catch (_) { kayitHatasi = true; } }
const kisi = id => D.kisiler.find(k => k.id === id);

function yerCoz(y) { // {tip:'tr',il,ilce} | {tip:'dunya',ulke,sehir}
  if (!y) return null;
  if (y.tip === 'tr') { const r = (Y.tr[y.il] || []).find(x => x[0] === y.ilce); return r && { enlem: r[1], boylam: r[2], tz: 'Europe/Istanbul', ad: y.ilce === y.il ? y.il : `${y.ilce}, ${y.il}` }; }
  const r = (Y.dunya[y.ulke] || [])[y.sehir]; return r && { enlem: r[1], boylam: r[2], tz: Y.tz[r[3]], ad: `${r[0]}, ${ulkeAd(y.ulke)}` };
}
const _u = new Intl.DisplayNames(['tr'], { type: 'region' });
const ulkeAd = k => { try { return _u.of(k); } catch (_) { return k; } };
const haritaYap = k => { const y = yerCoz(k.dogum); return M.harita({ tarih: k.tarih, saat: k.saat, enlem: y.enlem, boylam: y.boylam, tz: y.tz }); };

/* ---- tekerlek ---- */
function tekerlek(h, secili) {
  const C = 300, uc = h.saatVar ? h.ev.uc : null, bas = uc ? h.ev.yuk : 0;
  const xy = (L, r) => { const a = (180 + L - bas) * Math.PI / 180; return [C + r * Math.cos(a), C - r * Math.sin(a)]; };
  const f = p => p.map(x => x.toFixed(1)).join(' ');
  const dilim = (a, b, r1, r2) => { const g = M.mod(b - a) || 30, by = g > 180 ? 1 : 0; return `M${f(xy(a, r2))}A${r2} ${r2} 0 ${by} 0 ${f(xy(b, r2))}L${f(xy(b, r1))}A${r1} ${r1} 0 ${by} 1 ${f(xy(a, r1))}Z`; };
  let s = `<svg viewBox="0 0 600 600" role="group" aria-label="Doğum haritası tekerleği">`;
  s += `<circle cx="300" cy="300" r="296" fill="var(--kobalt)"/><circle cx="300" cy="300" r="288" fill="var(--sir)"/>`;
  M.BURC.forEach((b, i) => { const [x, y] = xy(i * 30 + 15, 262); s += `<path d="${dilim(i * 30, i * 30 + 30, 238, 286)}" fill="var(--${BURC[b][2]}-a)" stroke="var(--sir)" stroke-width="2"/><text class="sem" x="${x}" y="${y}" font-size="27" style="fill:var(--${BURC[b][2]})">${BURC[b][1]}\uFE0E</text>`; });
  if (uc) uc.forEach((u, i) => { const v = uc[(i + 1) % 12], [x, y] = xy(u + M.mod(v - u) / 2, 132); s += `<g class="dilim${secili === i + 1 ? ' secili' : ''}" data-ev="${i + 1}" tabindex="0" role="button" aria-label="${i + 1}. ev, ${e(T.ev[i + 1].ad)}"><path d="${dilim(u, v, 114, 236)}" stroke-width="1"/><text x="${x}" y="${y}" font-size="17" style="fill:var(--soluk)">${i + 1}</text></g>`; });
  s += `<circle cx="300" cy="300" r="114" fill="var(--sir)" stroke="var(--kobalt)" stroke-width="2"/>`;
  h.aci.filter(a => M.GEZ.includes(a.b) && a.ad !== 'kavusum').forEach(a => { const p = xy(h.nokta[a.a].L, 113), q = xy(h.nokta[a.b].L, 113), z = ACI[a.ad][2] === 'zor'; s += `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="var(--${z ? 'ates' : 'hava'})" stroke-width="${(2.4 - 1.6 * a.orb / a.sinir).toFixed(1)}"${z ? '' : ' stroke-dasharray="7 3"'}/>`; });
  if (uc) [['yuk', 'Yük'], ['mc', 'MC']].forEach(([k, ad]) => { const L = h.nokta[k].L, t = xy(L + 6.5, 156), cz = (a, b) => { const p = xy(L, a), q = xy(L, b); return `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="var(--kobalt)" stroke-width="4" pointer-events="none"/>`; }; s += cz(114, 168) + cz(224, 238) + `<text x="${t[0]}" y="${t[1]}" font-size="14" font-weight="700" style="fill:var(--kobalt)">${ad}</text>`; });
  const n = M.GEZ.concat('kad', 'lilith').map(g => ({ g, L: h.nokta[g].L, y: h.nokta[g].L })).sort((a, b) => a.L - b.L);
  for (let k = 0; k < 200; k++) n.forEach((a, i) => { const b = n[(i + 1) % n.length], d = M.mod(b.y - a.y + 180) - 180; if (d < 9.5) { const o = (9.5 - d) / 2 * .5; a.y -= o; b.y += o; } });
  n.forEach(a => { const p = xy(a.L, 237), q = xy(a.L, 226), r = xy(a.y, 207), t = xy(a.y, 182), z = h.nokta[a.g]; s += `<g pointer-events="none"><line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="var(--murekkep)" stroke-width="2"/><text class="sem" x="${r[0]}" y="${r[1]}" font-size="25" style="fill:var(--murekkep)">${GEZ[a.g][1]}\uFE0E</text><text x="${t[0]}" y="${t[1]}" font-size="12">${Math.floor(z.derece)}°${z.retro && a.g !== 'kad' ? ' R' : ''}</text></g>`; });
  return s + '</svg>';
}

/* ---- metin parçaları ---- */
const yer = (n, h) => `${bAd(n.burc)} ${der(n)}${h.saatVar && n.ev ? `, ${n.ev}. ev` : ''}`;
function uyarilar(k, h) {
  const U = {
    yukSinir: 'Yükselenin iki burcun sınırına çok yakın. Doğum saatin birkaç dakika farklıysa yükselenin de değişir. Saati nüfus ya da hastane kaydından kontrol etmeni öneririm.',
    kutup: 'Doğum yerin kutup dairesine çok yakın. Placidus evleri burada hesaplanamadığı için eşit evler kullanıldı.',
    saatIki: 'O gece saatler geri alınmış, yani yazdığın saat iki kez yaşanmış. İlki (yaz saati) kullanıldı.',
    saatYok: 'O gece saatler ileri alınmış, yani yazdığın saat o gün hiç yaşanmamış görünüyor. Saati kontrol et.' };
  let s = h.uyari.map(u => `<p class="uyari">${U[u]}</p>`).join('');
  if (!h.saatVar) s += `<p class="uyari">Doğum saati girilmedi. Yükselen ve evler saat olmadan hesaplanamaz; gezegenler öğlen 12.00 kabul edilerek hesaplandı.${h.belirsiz.length ? ` O gün burç değiştirdiği için kesin olmayanlar: ${h.belirsiz.map(g => GEZ[g][0]).join(', ')}.` : ''}</p>`;
  if (kayitHatasi) s += '<p class="uyari">Tarayıcı kayda izin vermiyor. Sayfayı kapatınca bilgiler silinir.</p>';
  return s;
}
function evIcerik(no, h) {
  const b = h.nokta && BURC_OF(h.ev.uc[no - 1]), E = T.ev[no], yon = YON[b], yn = h.nokta[yon];
  const ic = M.GEZ.concat('kad').filter(g => h.nokta[g].ev === no);
  let s = `<p>${e(E.anlam)}</p><p>${e(E.ornek)}</p><h4>Sende ${BURC[b][0]} burcunda başlıyor</h4><p>${e(T.evburc[no][b])}</p>`;
  s += ic.length ? ic.map(g => `<h4>${sem(GEZ[g][1])}${GEZ[g][0]} bu evde</h4><p>${e(T.gezegenev[g][no])}</p>`).join('') : `<h4>Bu evde gezegen yok</h4><p>${e(E.bos)}</p>`;
  s += `<h4>Yöneticisi ${GEZ[yon][0]}</h4><p>${BURC[b][0]} burcunu ${GEZ[yon][0]} yönetir. ${yn.ev === no ? 'Yönetici de aynı evde duruyor, bu yüzden bu alan hayatında daha belirgin olabilir.' : `Sende ${GEZ[yon][0]} ${yn.ev}. evde (${e(T.ev[yn.ev].ad)}). Bu yüzden bu iki alan sende birbirine bağlı işleyebilir.`}</p>`;
  return s;
}
const BURC_OF = L => M.BURC[Math.floor(M.mod(L) / 30)];

/* ---- ekranlar ---- */
const SEKME = [['harita', 'Haritam'], ['evler', 'Evlerim'], ['gezegenler', 'Gezegenlerim'], ['acilar', 'Açılarım'], ['karsilastir', 'Karşılaştır'], ['rehber', 'Rehber'], ['kisiler', 'Kişiler']];
let sekme = 'harita', secEv = 0, acEv = null, duzen = null, kar = { a: null, b: null, tur: 'ask' };
const E = {};
const gun = t => t.split('-').reverse().join('.');

E.harita = (k, h) => {
  const n = h.nokta, y = yerCoz(k.dogum);
  const satir = (g, bas, m) => `<li><strong>${bas}: ${bAd(n[g].burc)}</strong><em>${der(n[g])}${h.saatVar && g !== 'yuk' ? `, ${n[g].ev}. ev` : ''}</em><p>${e(m)}</p></li>`;
  const say = {}; Object.keys(ELE).forEach(x => say[x] = 0); M.GEZ.forEach(g => say[BURC[n[g].burc][2]]++);
  const sir = Object.keys(say).sort((a, b) => say[b] - say[a]);
  const az = Object.keys(say).filter(x => say[x] === 0);
  const evs = {}; if (h.saatVar) M.GEZ.forEach(g => (evs[n[g].ev] = evs[n[g].ev] || []).push(g));
  const yog = Object.entries(evs).filter(x => x[1].length >= 3).sort((a, b) => b[1].length - a[1].length);
  const ac = h.aci.filter(a => M.GEZ.includes(a.b) && M.GEZ.indexOf(a.a) < 5).slice(0, 3); // yavaş gezegenlerin kendi arasındaki açılar kuşakça ortaktır
  return `<h2>${e(k.ad)}</h2><p class="nitelik">${gun(k.tarih)}${k.saat ? `, saat ${k.saat}` : ''}, ${e(y.ad)}</p>${uyarilar(k, h)}
  <div class="harita"><div class="tabak yeni">${tekerlek(h, h.saatVar ? secEv : 0)}
  <p class="lejant" style="margin-top:.8rem"><span><i style="background:var(--ates)"></i>Ateş</span><span><i style="background:var(--toprak)"></i>Toprak</span><span><i style="background:var(--hava)"></i>Hava</span><span><i style="background:var(--su)"></i>Su</span></p>
  <p class="ipucu">${h.saatVar ? 'Numaralı dilimler evlerin. Birine dokununca açıklaması aşağıda açılır. ' : ''}Ortadaki kesikli çizgiler uyumlu, düz kırmızı çizgiler gerilimli açılar.</p>
  ${h.saatVar ? `<div id="evkutu" aria-live="polite">${evKutu(h)}</div>` : ''}</div>
  <div><ul class="uclu">${satir('gunes', 'Güneş burcun', T.gezegenburc.gunes[n.gunes.burc])}${satir('ay', 'Ay burcun', T.gezegenburc.ay[n.ay.burc])}${h.saatVar ? satir('yuk', 'Yükselenin', T.yukselen[n.yuk.burc]) + satir('mc', 'Tepe noktan (kariyer yönün)', T.mc[n.mc.burc]) : ''}</ul>
  <h3>Element dengen</h3><p>On gezegeninin burçları dört elemente böyle dağılıyor.</p><div class="denge">${Object.keys(ELE).map(x => `<div><span>${ELE[x][0]}</span><span class="cubuk"><i style="width:${say[x] * 10}%;background:var(--${x})"></i></span><span>${say[x]}</span></div>`).join('')}</div>
  <p>En çok ${ELE[sir[0]][0]} var${say[sir[1]] === say[sir[0]] ? ` (${ELE[sir[1]][0]} ile eşit)` : ''}: ${ELE[sir[0]][1]} sende öne çıkabilir.${az.length ? ` ${az.map(x => ELE[x][0]).join(' ve ')} hiç yok; ${az.map(x => ELE[x][1]).join(' ile ')} için bilinçli çaba göstermen gerekebilir.` : ''}</p>
  ${yog.length ? `<h3>Kalabalık evlerin</h3>${yog.map(([v, g]) => `<p>${v}. evinde ${g.length} gezegen var (${g.map(x => GEZ[x][0]).join(', ')}). ${e(T.ev[v].ad)} konuları hayatında geniş yer tutabilir.</p>`).join('')}` : ''}
  <h3>En güçlü üç açın</h3>${ac.map(a => `<p><b>${GEZ[a.a][0]} ve ${GEZ[a.b][0]}, ${ACI[a.ad][0].toLocaleLowerCase('tr')}.</b> ${e(T.aci[a.a + '-' + a.b][ACI[a.ad][2]])}</p>`).join('')}
  ${tasinma(k, h)}</div></div>`;
};
const evKutu = h => !secEv ? '' : `<h3>${secEv}. ev: ${e(T.ev[secEv].ad)}</h3>${evIcerik(secEv, h)}`;
function tasinma(k, h) {
  if (!h.saatVar || !k.yasadigi) return '';
  const y = yerCoz(k.yasadigi); if (!y) return '';
  const r = M.harita({ tarih: k.tarih, saat: k.saat, enlem: y.enlem, boylam: y.boylam, zaman: h.zaman });
  const deg = M.GEZ.filter(g => r.nokta[g].ev !== h.nokta[g].ev), ayni = r.nokta.yuk.burc === h.nokta.yuk.burc;
  return `<h3>Yaşadığın yerin etkisi: ${e(y.ad)}</h3><p>Doğum haritan doğduğun yere göre çıkar ve taşınınca değişmez. Bazı astrologlar buna ek olarak, aynı doğum anını yaşadığın yerden bakılmış gibi yeniden çizer; buna yer değiştirme haritası denir.</p>
  <p>${e(y.ad)} için yükselen ${ayni ? `yine ${bAd(r.nokta.yuk.burc)}` : `${bAd(r.nokta.yuk.burc)} oluyor (doğum haritanda ${BURC[h.nokta.yuk.burc][0]})`}, tepe noktası ${bAd(r.nokta.mc.burc)}.</p>
  ${ayni ? '' : `<p>Burada insanların sende ilk gördüğü taraf şöyle olabilir: ${e(T.yukselen[r.nokta.yuk.burc])}</p>`}
  ${deg.length ? `<p>Ev değiştiren gezegenler:</p><ul>${deg.map(g => `<li>${GEZ[g][0]}: ${h.nokta[g].ev}. evden ${r.nokta[g].ev}. eve (${e(T.ev[r.nokta[g].ev].ad)})</li>`).join('')}</ul>` : '<p>Gezegenlerin hepsi aynı evlerde kalıyor. Yani burada yaşaman haritanın dengesini belirgin biçimde değiştirmiyor.</p>'}`;
}
E.evler = (k, h) => {
  const bas = `<h2>12 evin</h2><p>Burçlar bir şeyin nasıl yaşandığını, evler hayatın hangi alanında yaşandığını anlatır. 1. ev yükseleninle başlar, sıra oradan devam eder.</p>`;
  if (!h.saatVar) return bas + uyarilar(k, h) + `<p>Saatini öğrenirsen Kişiler bölümünden ekleyebilirsin. O zamana kadar evlerin genel anlamları burada.</p>` + sira(12).map(i => `<details><summary><b>${i}. ev: ${e(T.ev[i].ad)}</b><span class="nitelik">${e(T.ev[i].konu.join(', '))}</span></summary><div class="ic"><p>${e(T.ev[i].anlam)}</p><p>${e(T.ev[i].ornek)}</p></div></details>`).join('');
  return bas + sira(12).map(i => { const g = M.GEZ.filter(x => h.nokta[x].ev === i), L = h.ev.uc[i - 1]; return `<details id="ev${i}"${acEv === i ? ' open' : ''}><summary><b>${i}. ev: ${e(T.ev[i].ad)}</b><span class="nitelik">${bAd(BURC_OF(L))} ${der({ derece: L % 30 })}${g.length ? `, içinde ${g.map(x => GEZ[x][0]).join(', ')}` : ', gezegen yok'}</span></summary><div class="ic"><p class="konular">${e(T.ev[i].konu.join(', '))}</p>${evIcerik(i, h)}</div></details>`; }).join('');
};
const sira = n => Array.from({ length: n }, (_, i) => i + 1);
E.gezegenler = (k, h) => `<h2>Gezegenlerin</h2><p>Her gezegen senin bir yanını temsil eder. Burcu o yanının tarzını${h.saatVar ? ', evi ise en çok nerede ortaya çıktığını' : ''} anlatır.</p>${uyarilar(k, h)}` +
  M.GEZ.concat('kad', 'lilith').map(g => { const n = h.nokta[g], t = T.gezegenburc[g]; return `<details><summary><b>${sem(GEZ[g][1])}${GEZ[g][0]}</b><span class="nitelik">${yer(n, h)}${n.retro && !['kad', 'lilith'].includes(g) ? ', geri harekette' : ''}</span></summary><div class="ic"><p>${e(T.gezegen[g].ne)} <span class="nitelik">Sorusu: ${e(T.gezegen[g].soru)}</span></p>
  <h4>${BURC[n.burc][0]} burcunda</h4><p>${t ? e(t[n.burc]) : `Bu alanda ${e(T.burc[n.burc].tarz)} davranabilirsin. ${e(T.burc[n.burc].ozet)}`}</p>
  ${h.saatVar ? `<h4>${n.ev}. evde: ${e(T.ev[n.ev].ad)}</h4><p>${T.gezegenev[g] ? e(T.gezegenev[g][n.ev]) : e(T.ev[n.ev].anlam)}</p>` : ''}
  ${n.retro && !['kad', 'lilith'].includes(g) ? '<h4>Geri hareket ne demek?</h4><p>Dünya\'dan bakınca gezegen o sırada gökyüzünde geri gidiyor gibi görünüyordu. Astrolojide bu, gezegenin konularını önce içinde tartıp sonra dışarı vurman olarak yorumlanır. Kötü bir işaret sayılmaz.</p>' : ''}</div></details>`; }).join('');
E.acilar = (k, h) => {
  const L = h.aci.filter(a => M.GEZ.includes(a.b));
  const g = (bas, ack, f) => { const x = L.filter(f); return `<h3>${bas}</h3><p>${ack}</p>` + (x.length ? x.map(a => `<details><summary><b>${sem(GEZ[a.a][1])}${GEZ[a.a][0]} ve ${sem(GEZ[a.b][1])}${GEZ[a.b][0]}</b><span class="nitelik">${ACI[a.ad][0]}: ${ACI[a.ad][1]}. Tam açıdan sapma ${a.orb.toFixed(1).replace('.', ',')}°</span></summary><div class="ic"><p>${e(T.aci[a.a + '-' + a.b][ACI[a.ad][2]])}</p></div></details>`).join('') : '<p class="nitelik">Bu gruptan açın yok.</p>'); };
  return `<h2>Açıların</h2><p>Açı, iki gezegen arasındaki mesafedir. O iki yanının birbiriyle nasıl geçindiğini gösterir. Sapma ne kadar küçükse etkisi o kadar güçlü sayılır.</p>${uyarilar(k, h)}` +
    g('Birleşenler', 'İki yanın hep birlikte çalışır; kolaylık da zorluk da verebilir.', a => a.ad === 'kavusum') + g('Kolay akanlar', 'Doğal yeteneklerin. O kadar kendiliğinden gelir ki fark etmeyebilirsin.', a => ACI[a.ad][2] === 'uyum') + g('Gerilimli olanlar', 'Seni zorlayan ama geliştiren yerler. Güçlü insanların haritalarında da çok görülür.', a => ACI[a.ad][2] === 'zor');
};

/* ---- karşılaştırma ---- */
// Ağırlıklar: Cafe Astrology uyum tablosu. [kavuşum, üçgen, altmışlık, kare, karşıt]
const W = { 'gunes-gunes': [1, 3, 3, -2, 2], 'gunes-ay': [3, 3, 3, -3, 2], 'gunes-merkur': [2, 2, 2, -1, -1], 'gunes-venus': [3, 3, 2, -1, -1], 'gunes-mars': [2, 3, 3, -2, -2], 'gunes-jupiter': [3, 3, 3, 1, 1], 'gunes-saturn': [-2, 3, 3, -2, -2], 'gunes-uranus': [-1, 2, 2, -1, -1], 'gunes-neptun': [-2, 1, 1, -2, -2], 'gunes-pluton': [1, 1, 1, -2, -2], 'gunes-yuk': [3, 2, 2, -2, 4],
  'ay-ay': [3, 3, 3, -3, 1], 'ay-merkur': [2, 2, 2, -2, -2], 'ay-venus': [3, 3, 3, 1, 1], 'ay-mars': [-1, 3, 3, -3, -2], 'ay-jupiter': [3, 3, 3, 1, 1], 'ay-saturn': [-3, 3, 3, -4, -3], 'ay-uranus': [-1, 2, 2, -2, -2], 'ay-neptun': [1, 2, 2, -3, -3], 'ay-pluton': [1, 2, 2, -3, -3], 'ay-yuk': [3, 3, 3, -2, 4],
  'merkur-merkur': [2, 2, 2, -4, -2], 'merkur-venus': [2, 2, 2, -1, -1], 'merkur-mars': [-1, 2, 2, -2, -2], 'merkur-jupiter': [3, 3, 3, 1, 1], 'merkur-saturn': [-2, 1, 1, -2, -2], 'merkur-uranus': [1, 1, 1, 1, 1], 'merkur-neptun': [1, 1, 1, -3, -3], 'merkur-pluton': [1, 1, 1, 1, 1], 'merkur-yuk': [2, 1, 1, -1, 2],
  'venus-venus': [3, 3, 3, 1, 3], 'venus-mars': [3, 3, 3, 2, 2], 'venus-jupiter': [3, 2, 2, 1, 1], 'venus-saturn': [2, 3, 3, -4, -3], 'venus-uranus': [1, 2, 2, -2, -2], 'venus-neptun': [2, 2, 2, -3, -3], 'venus-pluton': [2, 2, 2, -2, -2], 'venus-yuk': [3, 2, 2, 1, 3],
  'mars-mars': [2, 2, 2, -2, -2], 'mars-jupiter': [2, 2, 2, 2, 2], 'mars-saturn': [-3, 1, 1, -4, -4], 'mars-uranus': [1, 1, 1, -2, -2], 'mars-neptun': [-2, 1, 1, -2, -2], 'mars-pluton': [2, 2, 2, -3, -3], 'mars-yuk': [2, 2, 2, -1, 2],
  'jupiter-jupiter': [2, 2, 2, 2, 2], 'jupiter-saturn': [1, 1, 1, -1, -1], 'jupiter-yuk': [2, 1, 1, 1, 2], 'saturn-saturn': [0, 1, 1, -1, -1], 'saturn-yuk': [-2, 1, 1, -2, -2], 'uranus-yuk': [0, 0, 0, 0, -3], 'neptun-yuk': [-2, 0, 0, 0, -2], 'pluton-yuk': [0, 0, 0, 0, 1], 'yuk-yuk': [1, 2, 2, -2, 2] };
const WS = ['kavusum', 'ucgen', 'altmislik', 'kare', 'karsit'];
const ALAN = {
  uyum: ['Temel uyum', 'Birbirinizin kişiliğini ne kadar kolay kabul ettiğiniz', 'Farklı olduğunuz yerleri düzeltilecek bir hata gibi değil, iki ayrı tarz olarak konuşmak işinizi kolaylaştırabilir.'],
  duygu: ['Duygusal bağ', 'Yanında rahatlama, anlaşılma ve güvende hissetme', 'Üzüldüğünüzde neye ihtiyaç duyduğunuzu tahmin ettirmek yerine açıkça söylemek burada çok fark yaratabilir.'],
  iletisim: ['İletişim', 'Konuşma, dinleme ve anlaşma biçiminiz', 'Önemli konuları yorgunken ya da mesajla değil, yüz yüze ve sakin bir zamanda konuşmayı deneyebilirsiniz.'],
  cekim: ['Çekim ve tutku', 'Birbirinizi çekici bulma, istek ve sevgi gösterme biçimi', 'Sevgiyi nasıl göstermekten ve görmekten hoşlandığınızı birbirinize sormak iyi gelebilir.'],
  keyif: ['Keyif ve enerji', 'Birlikte eğlenme, cesaret verme ve büyüme', 'İkinizin de sevdiği küçük bir ortak uğraş bulmak bu alanı canlandırabilir.'],
  guven: ['Güven ve kalıcılık', 'Söz tutma, sorumluluk ve zorluklara dayanma', 'Beklentileri ve sınırları baştan netleştirmek, eleştiri gibi duyulabilecek sözleri yumuşatmak yardımcı olabilir.'] };
function alanBul(a, b, tur) {
  const v = x => a === x || b === x, C = ['venus', 'mars', 'uranus', 'neptun', 'pluton', 'yuk'];
  if (v('saturn')) return 'guven'; if (v('merkur')) return 'iletisim';
  if (C.includes(a) && C.includes(b) && (v('venus') || v('mars'))) return tur === 'ask' ? 'cekim' : 'keyif';
  if (v('ay')) return 'duygu'; if (v('jupiter')) return 'keyif'; return 'uyum';
}
function karsilastir(ha, hb, tur) {
  const l = h => M.GEZ.concat(h.saatVar ? ['yuk'] : []), sr = M.GEZ.concat('yuk'), out = [];
  l(ha).forEach(x => l(hb).forEach(y => {
    const ters = sr.indexOf(x) > sr.indexOf(y), p = ters ? y + '-' + x : x + '-' + y;
    if (!W[p]) return;
    const a = M.aciBul(ha.nokta[x].L, hb.nokta[y].L, M.ORB_SIN); if (!a) return;
    const w = W[p][WS.indexOf(a.ad)]; if (!w) return;
    out.push({ x, y, p, ...a, w, g: w * (1 - .5 * a.orb / a.sinir), alan: alanBul(...p.split('-'), tur) });
  }));
  return out.sort((a, b) => Math.abs(b.g) - Math.abs(a.g));
}
E.karsilastir = () => {
  if (D.kisiler.length < 2) return `<h2>İki kişiyi karşılaştır</h2><p>Karşılaştırmak için ikinci bir kişi gerekiyor. Sevgilin, eşin ya da arkadaşın olabilir. Doğum tarihi yeter; saatini de bilirsen evler de karşılaştırılır.</p><button class="ana" data-is="yeni">Kişi ekle</button>`;
  if (!kisi(kar.a)) kar.a = D.acik; if (!kisi(kar.b) || kar.b === kar.a) kar.b = D.kisiler.find(k => k.id !== kar.a).id;
  const op = s => D.kisiler.map(k => `<option value="${k.id}"${k.id === s ? ' selected' : ''}>${e(k.ad)}</option>`).join('');
  const A = kisi(kar.a), B = kisi(kar.b), ha = haritaYap(A), hb = haritaYap(B), L = karsilastir(ha, hb, kar.tur);
  const alan = Object.keys(ALAN).filter(x => kar.tur === 'ask' || x !== 'cekim').map(x => { const q = L.filter(i => i.alan === x), a = q.filter(i => i.g > 0).reduce((t, i) => t + i.g, 0), z = -q.filter(i => i.g < 0).reduce((t, i) => t + i.g, 0); return { x, a, z, d: !q.length ? 'belirgin bir bağ yok' : a >= 2 * z ? 'kolay akıyor' : z >= 2 * a ? 'emek istiyor' : 'iki yönü de var' }; });
  const mx = Math.max(1, ...alan.map(q => q.a + q.z)), enz = alan.filter(q => q.z > q.a).sort((p, q) => (q.z - q.a) - (p.z - p.a)).slice(0, 2);
  const eng = alan.filter(q => q.a > q.z).sort((p, q) => (q.a - q.z) - (p.a - p.z))[0];
  const m = i => `<details><summary><b>${e(A.ad)}: ${GEZ[i.x][0]}, ${e(B.ad)}: ${GEZ[i.y][0]}</b><span class="nitelik">${ACI[i.ad][0]}, ${ALAN[i.alan][0].toLocaleLowerCase('tr')}, ağırlık ${i.w > 0 ? '+' : '−'}${Math.abs(i.w)}</span></summary><div class="ic"><p>${e(T.sin[i.p][ACI[i.ad][2]])}</p>${i.w > 0 && ACI[i.ad][2] === 'zor' ? '<p class="nitelik">Gerilimli bir açı, ama kaynak tablosu bu ikiliyi canlılık ve çekim kattığı için destekleyen tarafta sayıyor.</p>' : ''}</div></details>`;
  const say = f => L.filter(f).length;
  const oncelik = kar.tur === 'ask' ? [7, 5, 8, 1, 4] : [11, 3, 5, 9, 1];
  const ev = (P, hp, Q, hq) => !hq.saatVar ? `<p class="nitelik">${e(Q.ad)} için doğum saati olmadığından bu yön hesaplanamıyor.</p>` : M.GEZ.slice(0, 7).map(g => ({ g, v: M.evBul(hp.nokta[g].L, hq.ev.uc) })).sort((a, b) => { const s = q => { const i = oncelik.indexOf(q.v); return i < 0 ? 9 : i; }; return s(a) - s(b); }).map(q => `<p><b>${GEZ[q.g][0]}, ${q.v}. eve düşüyor (${e(T.ev[q.v].ad)}).</b> ${e(T.sinev[q.g][q.v]).replaceAll('{A}', () => e(P.ad)).replaceAll('{B}', () => e(Q.ad))}</p>`).join('');
  const tam = ha.saatVar && hb.saatVar;
  return `<h2>${e(A.ad)} ve ${e(B.ad)}</h2><form onsubmit="return false"><div class="iki"><label class="alan"><span>Birinci kişi</span><select data-kar="a">${op(kar.a)}</select></label><label class="alan"><span>İkinci kişi</span><select data-kar="b">${op(kar.b)}</select></label></div>
  <fieldset><legend>Neye göre bakalım?</legend><div class="tur"><label class="isaret"><input type="radio" name="tur" value="ask"${kar.tur === 'ask' ? ' checked' : ''}>Aşk ve ilişki</label><label class="isaret"><input type="radio" name="tur" value="ark"${kar.tur === 'ark' ? ' checked' : ''}>Arkadaşlık</label></div></fieldset></form>
  ${tam ? '' : '<p class="uyari">En az bir kişinin doğum saati eksik. Yükselen ve evler hesaba katılmadı, Ay da gün içinde 6-7 derece kayabileceği için Ay sonuçları yaklaşık.</p>'}
  <p>${eng ? `En kolay aktığınız alan ${ALAN[eng.x][0].toLocaleLowerCase('tr')}.` : ''} ${enz.length ? `En çok emek isteyen: ${enz.map(q => ALAN[q.x][0].toLocaleLowerCase('tr')).join(' ve ')}.` : 'Zorlayıcı açılar hiçbir alanda baskın değil.'} Bu sonuç ilişkinin iyi ya da kötü olduğunu değil, nerede rahat, nerede dikkatli olabileceğinizi anlatır.</p>
  <h3>Alan alan bakış</h3><p class="lejant"><span><i style="background:var(--hava)"></i>Destekleyen açılar</span><span><i style="background:var(--ates)"></i>Zorlayan açılar</span></p>
  <div class="alanlar">${alan.map(q => `<div><div class="bas"><span>${ALAN[q.x][0]}</span><span>${q.d}</span></div><div class="nitelik">${ALAN[q.x][1]}</div><div class="cubuk" role="img" aria-label="Destek ${q.a.toFixed(1)}, zorluk ${q.z.toFixed(1)}"><i style="width:${q.a / mx * 100}%;background:var(--hava)"></i><i style="width:${q.z / mx * 100}%;background:var(--ates)"></i></div></div>`).join('')}</div>
  ${enz.length ? `<h3>Ne yapabilirsiniz?</h3>${enz.map(q => `<p><b>${ALAN[q.x][0]}.</b> ${ALAN[q.x][2]}</p>`).join('')}` : ''}
  <h3>Sizi destekleyenler</h3>${L.filter(i => i.g > 0).slice(0, 8).map(m).join('') || '<p>Belirgin destekleyici açı yok.</p>'}
  <h3>Dikkat isteyenler</h3>${L.filter(i => i.g < 0).slice(0, 8).map(m).join('') || '<p>Belirgin zorlayıcı açı yok.</p>'}
  <h3>${e(A.ad)}, ${e(B.ad)} için hangi alanlara dokunuyor?</h3>${ev(A, ha, B, hb)}
  <h3>${e(B.ad)}, ${e(A.ad)} için hangi alanlara dokunuyor?</h3>${ev(B, hb, A, ha)}
  <h3>Kaynak tablosuna göre sayım</h3><p>Ağırlıklar Cafe Astrology sitesinin uyum tablosundan. Site bunları kesin sınır değil, genel bir rehber olarak veriyor.${tam ? '' : ' Saat eksik olduğu için sayılar olduğundan düşük çıkabilir.'}</p><div class="kaydir"><table><tr><th>Açı türü</th><th>Sizde</th><th>Sitenin beklentisi</th></tr><tr><td>En güçlü (+4)</td><td>${say(i => i.w === 4)}</td><td>en az 1</td></tr><tr><td>Çok güçlü (+3)</td><td>${say(i => i.w === 3)}</td><td>4-5 ya da fazla</td></tr><tr><td>Zorlayıcı (−2)</td><td>${say(i => i.w === -2)}</td><td>3-7</td></tr><tr><td>Çok zorlayıcı (−3)</td><td>${say(i => i.w === -3)}</td><td>en fazla 3</td></tr><tr><td>En zorlayıcı (−4)</td><td>${say(i => i.w === -4)}</td><td>en fazla 1</td></tr></table></div>
  <p class="ipucu">Tablodaki bazı ölçütler (Verteks, Ay Düğümleri, orta noktalar, 1. ve 7. ev yerleşimleri) bu sayıma girmiyor. Yani gerçek sayılar biraz daha yüksek olabilir.</p>`;
};
E.rehber = () => `<h2>Rehber</h2><p>Hiç bilmeyenler için kısa bir okuma sırası: önce Güneş, Ay ve yükselenini oku. Sonra kalabalık evlerine bak. Açıları en sona bırak.</p>
  <h3>Temel kavramlar</h3><p><b>Güneş burcu</b> herkesin bildiği burcundur, doğum gününe göre belirlenir. <b>Ay burcu</b> duygusal yanını anlatır. <b>Yükselen</b>, doğduğun anda doğu ufkunda yükselen burçtur; yaklaşık iki saatte bir değişir, bu yüzden doğum saati önemlidir.</p><p><b>Evler</b> hayatın 12 alanıdır. Bir evin başladığı burç o alandaki tarzını, içindeki gezegenler ise orada nelerin hareketli olduğunu gösterir. Boş ev kötü değildir; 12 eve 10 gezegen düştüğü için herkesin boş evi vardır.</p>
  <h3>Burçlar</h3>${M.BURC.map(b => `<details><summary><b>${bAd(b)}</b><span class="nitelik">${ELE[BURC[b][2]][0]} burcu, yöneticisi ${GEZ[YON[b]][0]}</span></summary><div class="ic"><p>${e(T.burc[b].ozet)}</p><p><b>Güçlü yanları:</b> ${e(T.burc[b].guclu.join(', '))}.</p><p><b>Zorlandığı yerler:</b> ${e(T.burc[b].zor.join(', '))}.</p></div></details>`).join('')}
  <h3>Gezegenler ve noktalar</h3>${Object.keys(GEZ).map(g => `<details><summary><b>${sem(GEZ[g][1])}${GEZ[g][0]}</b><span class="nitelik">${e(T.gezegen[g].soru)}</span></summary><div class="ic"><p>${e(T.gezegen[g].ne)}</p></div></details>`).join('')}
  <h3>Hesap nasıl yapılıyor?</h3><p>Batı astrolojisinin yaygın ayarları kullanılıyor: tropikal zodyak, Placidus evleri, gerçek Ay Düğümü. Gezegen konumları açık kaynaklı Astronomy Engine ile bu cihazda hesaplanıyor ve NASA/JPL verisiyle karşılaştırıldı. Ev hesabı, Astrotheme'de yayımlanan beş haritayla karşılaştırıldı; en büyük fark derecenin otuzda biriydi.</p><p>Türkiye'nin geçmişteki yaz saati değişiklikleri kendiliğinden hesaba katılır. Saati doğduğun gün duvardaki saatte ne yazıyorsa öyle gir.</p>
  <p>Uyum ağırlıkları: <a href="https://cafeastrology.com/synastry-2.html" target="_blank" rel="noopener">Cafe Astrology</a>. İlçe ve şehir konumları: <a href="https://www.geonames.org" target="_blank" rel="noopener">GeoNames</a> (CC BY 4.0). Haritanı başka bir yerde de görmek istersen: <a href="https://www.astro.com" target="_blank" rel="noopener">astro.com</a>.</p>
  <p>Yorumlar yaygın astroloji anlamlarına göre bu uygulama için yazıldı. Astrolojinin öngörüleri bilimsel olarak kanıtlanmış değildir; burayı kendini düşünmek için bir araç gibi kullan, sağlık, para ve ilişki kararlarını buna dayandırma.</p>`;
E.kisiler = () => `<h2>Kişiler</h2><p>Bilgiler yalnız bu cihazda, bu tarayıcıda saklanır; hiçbir yere gönderilmez.</p>${D.kisiler.map(k => `<details><summary><b>${e(k.ad)}</b><span class="nitelik">${gun(k.tarih)}${k.saat ? `, ${k.saat}` : ', saat bilinmiyor'}, ${e(yerCoz(k.dogum).ad)}</span></summary><div class="ic"><div class="dugmeler" style="margin-top:0"><button class="yan" data-is="ac" data-id="${k.id}">Haritasını aç</button><button class="yan" data-is="duzenle" data-id="${k.id}">Bilgileri düzelt</button><button class="yan" data-is="sil" data-id="${k.id}">Sil</button></div></div></details>`).join('')}<div class="dugmeler"><button class="ana" data-is="yeni">Kişi ekle</button></div>`;

/* ---- form ---- */
function yerAlan(ad, y, zorunlu) {
  y = y || { tip: zorunlu ? 'tr' : '' };
  return `<div data-yer="${ad}"><label class="alan"><span>${ad === 'dogum' ? 'Nerede doğdu?' : 'Şimdi nerede yaşıyor? (istersen)'}</span><select name="${ad}-tip">${zorunlu ? '' : '<option value="">Eklemeyeceğim</option>'}<option value="tr"${y.tip === 'tr' ? ' selected' : ''}>Türkiye</option><option value="dunya"${y.tip === 'dunya' ? ' selected' : ''}>Yurt dışı</option></select>${ad === 'dogum' ? '' : '<small>Doğum haritası doğum yerine göre çıkar. Yaşadığı yer yalnızca ek bir bölüm açar.</small>'}</label><div class="iki" data-alt></div></div>`;
}
function yerDoldur(kutu, y) {
  const ad = kutu.dataset.yer, tip = $('select', kutu).value, alt = $('[data-alt]', kutu);
  const sec = (n, b, l, s) => `<label class="alan"><span>${b}</span><select name="${ad}-${n}" required><option value="">Seç</option>${l.map(([v, t]) => `<option value="${e(v)}"${String(v) === String(s) ? ' selected' : ''}>${e(t)}</option>`).join('')}</select></label>`;
  if (!tip) { alt.innerHTML = ''; return; }
  if (tip === 'tr') alt.innerHTML = sec('il', 'İl', Object.keys(Y.tr).map(x => [x, x]), y && y.il) + sec('ilce', 'İlçe', y && y.il ? Y.tr[y.il].map(x => [x[0], x[0]]) : [], y && y.ilce);
  else alt.innerHTML = sec('ulke', 'Ülke', Object.keys(Y.dunya).map(x => [x, ulkeAd(x)]).sort((a, b) => a[1].localeCompare(b[1], 'tr')), y && y.ulke) + sec('sehir', 'Şehir (yoksa en yakını)', y && y.ulke ? Y.dunya[y.ulke].map((x, i) => [i, x[0]]) : [], y && y.sehir);
}
E.form = () => {
  const k = duzen && duzen !== 'yeni' ? kisi(duzen) : {}, ilk = !D.kisiler.length;
  return `<h2>${ilk ? 'Haritanı çıkaralım' : k.id ? 'Bilgileri düzelt' : 'Kişi ekle'}</h2>${ilk ? '<p>Doğum bilgilerini gir; yükselenini, 12 evini ve gezegenlerini hesaplayıp ne anlama geldiklerini tek tek anlatayım.</p>' : ''}
  <form id="form"><label class="alan"><span>Ad</span><input type="text" name="ad" required maxlength="40" autocomplete="off" value="${e(k.ad || '')}"></label>
  <div class="iki"><label class="alan"><span>Doğum tarihi</span><input type="date" name="tarih" required min="1900-01-01" max="${new Date().toLocaleDateString('sv')}" value="${k.tarih || ''}"></label><label class="alan"><span>Doğum saati</span><input type="time" name="saat" value="${k.saat || ''}"${k.id && !k.saat ? ' disabled' : ' required'}></label></div>
  <label class="isaret"><input type="checkbox" name="saatyok"${k.id && !k.saat ? ' checked' : ''}>Doğum saatini bilmiyorum</label><p class="ipucu" style="margin-bottom:1.2rem">Yükselen yaklaşık iki saatte bir değişir. Saat, doğum belgesinde ya da hastane kaydında yazabilir; aileye de sorulabilir.</p>
  ${yerAlan('dogum', k.dogum, true)}${yerAlan('yasadigi', k.yasadigi, false)}<p class="hata" role="alert" id="fhata"></p><div class="dugmeler"><button class="ana">${k.id ? 'Kaydet' : 'Haritayı çıkar'}</button>${ilk ? '' : '<button type="button" class="yan" data-is="vazgec">Vazgeç</button>'}</div></form>`;
};
function yerOku(f, ad) { const t = f[ad + '-tip'].value; return !t ? null : t === 'tr' ? { tip: t, il: f[ad + '-il'].value, ilce: f[ad + '-ilce'].value } : { tip: t, ulke: f[ad + '-ulke'].value, sehir: +f[ad + '-sehir'].value }; }

/* ---- çizim ve olaylar ---- */
function ciz(odak) {
  const form = duzen || !D.kisiler.length; if (!kisi(D.acik) && D.kisiler.length) D.acik = D.kisiler[0].id;
  $('#kisi').innerHTML = D.kisiler.map(k => `<option value="${k.id}"${k.id === D.acik ? ' selected' : ''}>${e(k.ad)}</option>`).join('');
  $('.kisi-sec').hidden = !D.kisiler.length; $('.kisi-sec').style.display = D.kisiler.length ? '' : 'none';
  $('#sekmeler').innerHTML = D.kisiler.length ? `<div>${SEKME.map(([k, a]) => `<button data-sekme="${k}"${!form && k === sekme ? ' aria-current="page"' : ''}>${a}</button>`).join('')}</div>` : '';
  const k = kisi(D.acik); $('#ekran').innerHTML = form ? E.form() : ['karsilastir', 'rehber', 'kisiler'].includes(sekme) ? E[sekme]() : E[sekme](k, haritaYap(k));
  if (form) { const q = duzen && duzen !== 'yeni' ? kisi(duzen) : {}; document.querySelectorAll('[data-yer]').forEach(x => yerDoldur(x, q[x.dataset.yer])); }
  const akt = $('nav [aria-current]'); if (akt) akt.parentNode.parentNode.scrollLeft = akt.offsetLeft - 60;
  if (odak) { window.scrollTo(0, 0); $('#ekran').focus({ preventScroll: true }); }
}
function evSec(no) { secEv = no; const h = haritaYap(kisi(D.acik)); $('#evkutu').innerHTML = evKutu(h); document.querySelectorAll('.dilim').forEach(x => x.classList.toggle('secili', +x.dataset.ev === no)); }
document.addEventListener('click', o => {
  const s = o.target.closest('[data-sekme]'), v = o.target.closest('[data-ev]'), i = o.target.closest('[data-is]');
  if (s) { sekme = s.dataset.sekme; duzen = null; ciz(true); } else if (v) evSec(+v.dataset.ev);
  else if (i) { const id = i.dataset.id, is = i.dataset.is;
    if (is === 'yeni') duzen = 'yeni'; else if (is === 'duzenle') duzen = id; else if (is === 'vazgec') duzen = null;
    else if (is === 'ac') { D.acik = id; sekme = 'harita'; kaydet(); }
    else if (is === 'sil') { if (!confirm(`${kisi(id).ad} silinsin mi? Bu geri alınamaz.`)) return; D.kisiler = D.kisiler.filter(k => k.id !== id); kaydet(); }
    ciz(true); }
});
document.addEventListener('keydown', o => { const v = o.target.closest && o.target.closest('[data-ev]'); if (v && (o.key === 'Enter' || o.key === ' ')) { o.preventDefault(); evSec(+v.dataset.ev); } });
document.addEventListener('change', o => {
  const t = o.target, f = t.form;
  if (t.id === 'kisi') { D.acik = t.value; secEv = 0; kaydet(); ciz(); return; }
  if (t.dataset.kar) { const x = t.dataset.kar, d = x === 'a' ? 'b' : 'a'; if (kar[d] === t.value) kar[d] = kar[x]; kar[x] = t.value; ciz(); return; }
  if (t.name === 'tur') { kar.tur = t.value; ciz(); return; }
  if (t.name === 'saatyok') { f.saat.disabled = t.checked; f.saat.required = !t.checked; if (t.checked) f.saat.value = ''; return; }
  const kutu = t.closest('[data-yer]'); if (!kutu) return; const ad = kutu.dataset.yer;
  if (t.name === ad + '-tip') yerDoldur(kutu); else if (t.name === ad + '-il') yerDoldur(kutu, { il: t.value }); else if (t.name === ad + '-ulke') yerDoldur(kutu, { ulke: t.value });
});
document.addEventListener('submit', o => {
  if (o.target.id !== 'form') return; o.preventDefault(); const f = o.target;
  const k = { id: duzen && duzen !== 'yeni' ? duzen : 'k' + Date.now(), ad: f.ad.value.trim(), tarih: f.tarih.value, saat: f.saatyok.checked ? null : f.saat.value, dogum: yerOku(f, 'dogum'), yasadigi: yerOku(f, 'yasadigi') };
  if (!k.ad) { $('#fhata').textContent = 'Bir ad yaz.'; return; }
  try { haritaYap(k); } catch (_) { $('#fhata').textContent = 'Bu bilgilerle harita çıkarılamadı. Tarihi, saati ve doğum yerini kontrol et.'; return; }
  const i = D.kisiler.findIndex(q => q.id === k.id); if (i < 0) D.kisiler.push(k); else D.kisiler[i] = k;
  const donus = sekme === 'karsilastir' && i < 0 && D.kisiler.length > 1; if (donus) { kar.a = D.acik; kar.b = k.id; } else { D.acik = k.id; sekme = 'harita'; }
  duzen = null; kaydet(); ciz(true);
});
ciz();
})();
