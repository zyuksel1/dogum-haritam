/* Doğum haritası hesap motoru.
   Gezegen konumları: astronomy-engine (MIT). Evler: Placidus. Zodyak: tropikal.
   Tarayıcıda window.Motor, Node'da module.exports. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./lib/astronomy.browser.min.js'));
  else root.Motor = factory(root.Astronomy);
})(typeof self !== 'undefined' ? self : this, function (A) {
  'use strict';
  const D = Math.PI / 180;
  const mod = (x, n = 360) => ((x % n) + n) % n;
  const fark = (a, b) => { const d = Math.abs(mod(a - b)); return d > 180 ? 360 - d : d; };
  const BURC = ['koc', 'boga', 'ikizler', 'yengec', 'aslan', 'basak', 'terazi', 'akrep', 'yay', 'oglak', 'kova', 'balik'];
  const GOK = { gunes: 'Sun', ay: 'Moon', merkur: 'Mercury', venus: 'Venus', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptun: 'Neptune', pluton: 'Pluto' };
  const GEZ = Object.keys(GOK);

  /* ---- Yerel saat -> UTC (tarihsel yaz saati dahil, tarayıcının IANA veritabanı) ---- */
  function ofset(ms, tz) {
    const p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', era: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' })
      .formatToParts(new Date(ms)).forEach(x => { p[x.type] = x.value; });
    return Date.UTC(+p.year, p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - Math.floor(ms / 1000) * 1000;
  }
  function utc(tarih, saat, tz) {
    const [y, m, d] = tarih.split('-').map(Number), [h, dk] = saat.split(':').map(Number);
    const yerel = Date.UTC(y, m - 1, d, h, dk);
    const adaylar = [...new Set([ofset(yerel - 864e5, tz), ofset(yerel + 864e5, tz)])];
    const uyan = adaylar.filter(o => ofset(yerel - o, tz) === o).map(o => yerel - o).sort((a, b) => a - b);
    // İki uyan: saat geri alınırken iki kez yaşanan saat. Hiç uymayan: ileri alınırken atlanan saat.
    if (uyan.length) return { ms: uyan[0], ofset: yerel - uyan[0], durum: uyan.length > 1 ? 'iki' : 'tek' };
    const o = ofset(yerel - 864e5, tz);
    return { ms: yerel - o, ofset: o, durum: 'yok' };
  }

  /* ---- Gezegenler: yer merkezli, görünür, tarihin ekliptiği ---- */
  function boylam(ad, t) {
    if (ad === 'gunes') return A.SunPosition(t).elon;
    if (ad === 'ay') return mod(A.EclipticGeoMoon(t).lon);
    const v = A.GeoVector(A.Body[GOK[ad]], t, true);
    return mod(A.SphereFromVector(A.RotateVector(A.Rotation_EQJ_ECT(t), v)).lon);
  }
  function dugum(t) { // gerçek (true) Kuzey Ay Düğümü: Ay'ın anlık yörünge düzleminden
    const s = A.RotateState(A.Rotation_EQJ_ECT(t), A.GeoMoonState(t));
    const hx = s.y * s.vz - s.z * s.vy, hy = s.z * s.vx - s.x * s.vz;
    return mod(Math.atan2(hx, -hy) / D);
  }
  function lilith(t) { // ortalama Kara Ay (Ay'ın ortalama yerötesi), ekliptiğe izdüşürülmüş
    const T = t.tt / 36525;
    const yerote = 83.3532465 + 4069.0137287 * T - 0.01032 * T * T + 180;
    const N = 125.0445479 - 1934.1362891 * T + 0.0020754 * T * T;
    const u = (yerote - N) * D;
    return mod(N + Math.atan2(Math.sin(u) * Math.cos(5.1453964 * D), Math.cos(u)) / D);
  }

  /* ---- Evler ---- */
  function koseler(t, enlem, boy) {
    const e = A.e_tilt(t).tobl;
    const ramc = mod(A.SiderealTime(t) * 15 + boy);
    return { e, ramc };
  }
  function evler(t, enlem, boy) {
    const { e, ramc } = koseler(t, enlem, boy);
    const ce = Math.cos(e * D), se = Math.sin(e * D), tf = Math.tan(enlem * D);
    const mc = mod(Math.atan2(Math.sin(ramc * D), Math.cos(ramc * D) * ce) / D);
    const yuk = mod(Math.atan2(Math.cos(ramc * D), -(Math.sin(ramc * D) * ce + tf * se)) / D);
    if (Math.abs(enlem) + e >= 90) { // kutup dairesi: Placidus tanımsız, eşit ev
      return { sistem: 'esit', yuk, mc, uc: Array.from({ length: 12 }, (_, i) => mod(yuk + i * 30)) };
    }
    // Ara ev ucu: noktanın saat açısı, kendi yarım yayının belirli kesri kadardır.
    const uc = (taban, kesir, gece) => {
      let ra = ramc + taban;
      for (let i = 0; i < 200; i++) {
        const L = Math.atan2(Math.sin(ra * D), Math.cos(ra * D) * ce);
        const dek = Math.asin(se * Math.sin(L));
        const ad = Math.asin(Math.max(-1, Math.min(1, tf * Math.tan(dek)))) / D;
        const yeni = gece ? ramc + 180 - kesir * (90 - ad) : ramc + kesir * (90 + ad);
        if (Math.abs(yeni - ra) < 1e-9) { ra = yeni; break; }
        ra = yeni;
      }
      return mod(Math.atan2(Math.sin(ra * D), Math.cos(ra * D) * ce) / D);
    };
    const u11 = uc(30, 1 / 3, false), u12 = uc(60, 2 / 3, false);
    const u2 = uc(120, 2 / 3, true), u3 = uc(150, 1 / 3, true);
    const k = x => mod(x + 180);
    return { sistem: 'placidus', yuk, mc, uc: [yuk, u2, u3, k(mc), k(u11), k(u12), k(yuk), k(u2), k(u3), mc, u11, u12] };
  }
  function evBul(L, uc) {
    for (let i = 0; i < 12; i++) if (mod(L - uc[i]) < mod(uc[(i + 1) % 12] - uc[i])) return i + 1;
    return 12;
  }

  /* ---- Açılar ---- */
  const ACI = [['kavusum', 0], ['altmislik', 60], ['kare', 90], ['ucgen', 120], ['karsit', 180]];
  const ORB = { kavusum: 8, karsit: 8, ucgen: 7, kare: 7, altmislik: 5 };
  const ORB_SIN = { kavusum: 7, karsit: 7, ucgen: 6, kare: 6, altmislik: 4 };
  function aciBul(a, b, orb, ek = 0) {
    const f = fark(a, b);
    for (const [ad, d] of ACI) { const o = Math.abs(f - d); if (o <= orb[ad] + ek) return { ad, orb: o, sinir: orb[ad] + ek }; }
    return null;
  }

  function harita(k) { // {tarih, saat|null, enlem, boylam, tz}
    const saatVar = !!k.saat;
    const z = k.zaman || utc(k.tarih, k.saat || '12:00', k.tz); // k.zaman: aynı an, başka yer
    const t = A.MakeTime(new Date(z.ms));
    const once = t.AddDays(-0.25), sonra = t.AddDays(0.25);
    const nokta = {};
    const ekle = (ad, fn) => {
      const L = fn(t), hiz = (mod(fn(sonra) - fn(once) + 180) - 180) * 2;
      nokta[ad] = { ad, L, hiz, retro: hiz < 0, burc: BURC[Math.floor(L / 30)], derece: L % 30 };
    };
    GEZ.forEach(g => ekle(g, x => boylam(g, x)));
    ekle('kad', dugum); ekle('lilith', lilith);
    const h = { nokta, saatVar, zaman: z, uyari: [] };
    if (saatVar) {
      const ev = evler(t, k.enlem, k.boylam);
      h.ev = ev;
      Object.values(nokta).forEach(n => { n.ev = evBul(n.L, ev.uc); });
      for (const ad of ['yuk', 'mc']) nokta[ad] = { ad, L: ev[ad], burc: BURC[Math.floor(ev[ad] / 30)], derece: ev[ad] % 30, ev: ad === 'yuk' ? 1 : 10 };
      const sinir = Math.min(ev.yuk % 30, 30 - ev.yuk % 30);
      if (sinir < 2) h.uyari.push('yukSinir');
      if (ev.sistem === 'esit') h.uyari.push('kutup');
      if (z.durum !== 'tek') h.uyari.push(z.durum === 'iki' ? 'saatIki' : 'saatYok');
    } else { // saat yoksa gün içinde burç değiştirenleri bul
      const bas = A.MakeTime(new Date(utc(k.tarih, '00:00', k.tz).ms)), son = bas.AddDays(1);
      h.belirsiz = GEZ.filter(g => Math.floor(boylam(g, bas) / 30) !== Math.floor(boylam(g, son) / 30));
    }
    const ad = GEZ.concat(saatVar ? ['yuk', 'mc'] : []);
    h.aci = [];
    for (let i = 0; i < ad.length; i++) for (let j = i + 1; j < ad.length; j++) {
      if (ad[i] === 'yuk') continue;
      const isik = ad[i] === 'gunes' || ad[i] === 'ay';
      const a = aciBul(nokta[ad[i]].L, nokta[ad[j]].L, ORB, isik && GEZ.includes(ad[j]) ? 1 : 0);
      if (a) h.aci.push({ a: ad[i], b: ad[j], ...a });
    }
    h.aci.sort((x, y) => x.orb / x.sinir - y.orb / y.sinir);
    return h;
  }

  return { harita, evler, evBul, utc, ofset, boylam, dugum, lilith, aciBul, fark, mod, BURC, GEZ, ACI, ORB, ORB_SIN, A };
});
