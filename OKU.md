# Doğum Haritam

`index.html` tarayıcıda açılır; kurulum ya da internet gerekmez. Kişi bilgileri yalnız o tarayıcının localStorage alanında durur.

- `motor.js`: hesap (astronomy-engine 2.1.19, Placidus, tropikal, gerçek Ay Düğümü).
- `uygulama.js`, `stil.css`: ekranlar.
- `metin/*.json`: yorumlar. Değişince `node birlestir.js`.
- `data/yer.js`: GeoNames il/ilçe ve dünya şehirleri (CC BY 4.0).
- Denetim: `node test/unluler.js`, `node test/ev.js`, `node test/jpl.js` (sonuncusu internet ister).
