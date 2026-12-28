# Laporan pegawai bertugas

Borang Seksyen Biokimia VRI, dihoskan di GitHub Pages: https://dzuhri1234.github.io/laporan-biokimia/

Laporan dihantar ke Google Apps Script dan disimpan dalam Google Sheet serta Drive pemilik. **Jangan simpan data laporan dalam repo ini kerana ia awam.**

- `index.html`: borang, termasuk senarai nama (`PEGAWAI` dan `TERAKHIR`). Perubahan di sini terus aktif tanpa deploy di Google.
- `kaca.css`: rupa kaca (warna, kad, latar).
- `molekul3d.js`: molekul kaca 3D. `three-kecil.js` ialah bahagian Three.js yang digunakannya. Jika gagal dimuat, molekul biasa dipaparkan dan borang tetap berfungsi.
- `tetapan.js`: URL `/exec` Apps Script.
- `storan.js`: penghantaran laporan.
- Jika `tetapan.js`, `storan.js`, `kaca.css` atau `molekul3d.js` berubah, naikkan nombor `?v=` dalam `index.html` supaya pelayar tidak guna salinan lama.
- `Code.gs`: kod Apps Script. Jika berubah, tampal semula, kemudian Deploy > Manage deployments > Edit > New version.
