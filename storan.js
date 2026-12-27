// Menghantar laporan ke Apps Script, yang menyimpannya dalam Google Sheet dan Drive.
{
  let id = null, isi = null;
  window.STORAN = {
    pratonton: !URL_SKRIP,
    async hantar(laporan) {
      if (!URL_SKRIP) throw new Error("Borang belum disambung.");
      // ID sama digunakan semula jika laporan yang sama dicuba lagi, supaya tiada rekod berganda.
      const s = JSON.stringify(laporan);
      if (s !== isi) { isi = s; id = Date.now().toString(36) + Math.random().toString(36).slice(2); }
      // text/plain mengelakkan semakan awal CORS yang tidak disokong Apps Script.
      const r = await fetch(URL_SKRIP, {
        method: "POST", credentials: "omit",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ id, laporan: s })
      });
      const j = await r.json();
      if (!j.rujukan) throw new Error(j.ralat || "Tiada nombor rujukan.");
      return j;
    }
  };
}
