# Laporan pegawai bertugas

Borang Seksyen Biokimia VRI, dihoskan di GitHub Pages: https://dzuhri1234.github.io/laporan-biokimia/

Laporan dihantar ke Google Apps Script dan disimpan dalam Google Sheet serta Drive pemilik. **Jangan simpan data laporan dalam repo ini kerana ia awam.**

- `index.html`: borang, termasuk senarai nama (`PEGAWAI` dan `TERAKHIR`). Perubahan di sini terus aktif tanpa deploy di Google.
- `tetapan.js`: URL `/exec` Apps Script.
- `storan.js`: penghantaran laporan.
- Jika `tetapan.js` atau `storan.js` berubah, naikkan nombor `?v=` dalam `index.html` supaya pelayar tidak guna salinan lama.
- `Code.gs`: kod Apps Script. Jika berubah, tampal semula, kemudian Deploy > Manage deployments > Edit > New version.
