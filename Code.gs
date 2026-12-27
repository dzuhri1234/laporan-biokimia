// Laporan pegawai bertugas, Seksyen Biokimia VRI.
// Skrip ini mesti dibuka dari Google Sheet: Extensions > Apps Script.
const BORANG = "https://dzuhri1234.github.io/laporan-biokimia/";
const NAMA_SHEET = "Laporan";
const NAMA_FOLDER = "Gambar laporan pegawai bertugas";
const ZON = "Asia/Kuala_Lumpur";
const LAJUR = ["Rujukan", "Masa dihantar", "Tarikh laporan", "Pegawai bertugas",
  "Dokumen", "Kebersihan", "Elektrik", "Pintu", "Sebab tidak memuaskan",
  "Aktiviti vendor", "Aktiviti pejabat", "Insiden", "Butiran insiden",
  "Gambar", "Pegawai terakhir keluar", "Ulasan"];

// Pautan lama Apps Script hanya menunjukkan jalan ke borang.
function doGet() {
  return HtmlService.createHtmlOutput('<p style="font:18px sans-serif;padding:24px">Borang sudah berpindah. <a target="_top" href="' + BORANG + '">Buka borang laporan</a></p>')
    .setTitle("Laporan Pegawai Bertugas")
    .addMetaTag("viewport", "width=device-width, initial-scale=1");
}

// Borang menghantar { id, laporan } sebagai teks JSON.
function doPost(e) {
  let jawapan;
  try {
    const d = JSON.parse(e.postData.contents);
    jawapan = simpanLaporan(d.id, d.laporan);
  } catch (x) {
    jawapan = { ralat: x.message };
  }
  return ContentService.createTextOutput(JSON.stringify(jawapan)).setMimeType(ContentService.MimeType.JSON);
}

function simpanLaporan(id, json) {
  const r = JSON.parse(json);
  semak_(id, r);
  const kunci = LockService.getScriptLock();
  kunci.waitLock(30000);
  try {
    const cache = CacheService.getScriptCache();
    const lama = cache.get(id);
    if (lama) return { rujukan: lama };
    if (r.tarikh !== Utilities.formatDate(new Date(), ZON, "yyyy-MM-dd")) {
      throw new Error("Hanya tarikh hari ini diterima.");
    }

    const sheet = sheet_();
    const rujukan = "PB-" + r.tarikh.replace(/-/g, "") + "-" + String(sheet.getLastRow()).padStart(4, "0");
    const pautan = r.gambar.map((g, i) => simpanGambar_(rujukan + "-" + (i + 1) + ".jpg", g.data));
    sheet.appendRow([rujukan, Utilities.formatDate(new Date(), ZON, "yyyy-MM-dd HH:mm:ss"), r.tarikh, r.pegawai,
      ...r.semakan.map(x => x.status), r.sebab, r.vendor, r.aktiviti, r.insiden, r.insidenLain,
      pautan.join("\n"), r.terakhir, r.ulasan].map(teks_));
    SpreadsheetApp.flush();
    cache.put(id, rujukan, 21600);
    return { rujukan: rujukan };
  } finally {
    kunci.releaseLock();
  }
}

function semak_(id, r) {
  const teks = [r.pegawai, r.sebab, r.vendor, r.aktiviti, r.insiden, r.insidenLain, r.terakhir, r.ulasan];
  const sah = /^[a-z0-9]{8,40}$/.test(id)
    && teks.every(t => typeof t === "string" && t.length <= 5000)
    && r.pegawai && /^\d{4}-\d{2}-\d{2}$/.test(r.tarikh)
    && Array.isArray(r.semakan) && r.semakan.length === 4
    && r.semakan.every(x => ["Memuaskan", "Tidak Memuaskan"].includes(x.status))
    && (r.sebab || !r.semakan.some(x => x.status === "Tidak Memuaskan"))
    && ["Ada", "Tiada", "Lain-lain"].includes(r.insiden)
    && Array.isArray(r.gambar) && r.gambar.length <= 6
    && r.gambar.every(g => /^data:image\/jpeg;base64,/.test(g.data));
  if (!sah) throw new Error("Laporan tidak lengkap.");
}

// Teks yang bermula dengan simbol formula disimpan sebagai teks biasa.
function teks_(v) {
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function sheet_() {
  const buku = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = buku.getSheetByName(NAMA_SHEET) || buku.insertSheet(NAMA_SHEET);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(LAJUR);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, LAJUR.length).setFontWeight("bold").setBackground("#0a4c92").setFontColor("#ffffff");
  }
  return sheet;
}

function simpanGambar_(nama, data) {
  const simpan = PropertiesService.getScriptProperties();
  let folder, id = simpan.getProperty("folderGambar");
  try { if (id) folder = DriveApp.getFolderById(id); } catch (e) { folder = null; }
  if (!folder || folder.isTrashed()) {
    folder = DriveApp.createFolder(NAMA_FOLDER);
    simpan.setProperty("folderGambar", folder.getId());
  }
  const bait = Utilities.base64Decode(data.split(",")[1]);
  return folder.createFile(Utilities.newBlob(bait, "image/jpeg", nama)).getUrl();
}
