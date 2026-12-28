// Molekul fenol 3D dari kaca. SVG kekal di atas untuk label, pautan dan pembaca skrin.
// Jika WebGL atau fail ini gagal, SVG asal terus dipakai.
import * as T from "./three-kecil.js";

const L = 400, B = 350, svg = document.getElementById("mol"), bekas = svg.parentElement;
const { titik, ikatan, pusat } = window.MOLEKUL;
const diam = matchMedia("(prefers-reduced-motion:reduce)").matches;

const kanvas = document.createElement("canvas");
kanvas.setAttribute("aria-hidden", "true");
const r = new T.WebGLRenderer({ canvas: kanvas, alpha: true, antialias: true, powerPreference: "low-power" });
r.toneMapping = T.ACESFilmicToneMapping;
r.setPixelRatio(Math.min(devicePixelRatio, 2));

// Persekitaran kecil: panel cahaya berwarna reagen yang memantul pada kaca.
const bilik = new T.Scene();
bilik.background = new T.Color(0x0a2340);
for (const [w, h, x, y, z, c, k] of [[6, 3, 0, 7, 2, 0xffffff, 7], [2, 7, -7, 1, 2, 0x38bdf8, 6], [2, 6, 7, 0, 3, 0xff5fa8, 5], [7, 2, 0, -7, 1, 0x2dd4a7, 3], [1.4, 4, -3, 2, 8, 0xffffff, 5]]) {
  const p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide }));
  p.position.set(x, y, z); p.lookAt(0, 0, 0); bilik.add(p);
}
const s = new T.Scene(), pm = new T.PMREMGenerator(r);
s.environment = pm.fromScene(bilik, 0.02).texture;
const lampu = new T.DirectionalLight(0xffffff, 2); lampu.position.set(-120, 200, 300); s.add(lampu);

const kam = new T.OrthographicCamera(-L / 2, L / 2, B / 2, -B / 2, 1, 1000); kam.position.z = 500;
const kaca = (color, opacity, emissive = 0, k = 0) => new T.MeshPhysicalMaterial({ color, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.04, iridescence: 0.7, iridescenceIOR: 1.35, transparent: true, opacity, emissive, emissiveIntensity: k });
const M = { kosong: kaca(0x9fd8ff, 0.42), isi: kaca(0x22d3ee, 0.92, 0x0891b2, 0.9), buruk: kaca(0xff4d8d, 0.94, 0xbe185d, 0.8), rod: kaca(0xbfe6ff, 0.4), rodIsi: kaca(0x67e8f9, 0.9, 0x0891b2, 0.8) };

const g = new T.Group(); s.add(g);
// Putaran berpusat pada gelang, jadi semua kedudukan dikira dari pusat gelang.
g.position.set(pusat[0] - L / 2, B / 2 - pusat[1], 0);
const v = ([x, y]) => new T.Vector3(x - pusat[0], pusat[1] - y, 0);
const bola = new T.SphereGeometry(21, 40, 28), rod = new T.CylinderGeometry(5.5, 5.5, 1, 20, 1, true);
const atom = titik.map(p => { const m = new T.Mesh(bola, M.kosong); m.position.copy(v(p)); m.renderOrder = 2; g.add(m); return m; });
const batang = ikatan.map(([a, b]) => {
  const p = v(titik[a]), q = v(titik[b]), m = new T.Mesh(rod, M.rod), arah = q.clone().sub(p);
  m.scale.y = arah.length() - 34; m.position.copy(p).add(q).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), arah.normalize()); g.add(m); return m;
});
// Gelang putus-putus yang berpusing dan bersinar apabila semua soalan wajib diisi.
const gelang = new T.Group(); gelang.visible = false; g.add(gelang);
const RUAS = 12, lengkok = Math.PI * 2 / RUAS * 0.6, terang = new T.MeshBasicMaterial({ color: 0x8cf2ff, toneMapped: false });
const teras = new T.TorusGeometry(58, 3, 10, 12, lengkok);
for (let i = 0; i < RUAS; i++) { const m = new T.Mesh(teras, terang); m.rotation.z = i * Math.PI * 2 / RUAS; gelang.add(m); }

let tenaga = diam ? 0 : 1, nampak = true, jalan = 0, lalu = 0, masa = 0, pusing = 0, masaSiap = 0, lama = null;
const denyut = atom.map(() => 0), t = new T.Vector3();

function lukis() {
  g.rotation.set(Math.sin(masa * 1.1) * 0.22 * tenaga, Math.sin(masa * 1.5) * 0.6 * tenaga, 0);
  atom.forEach((m, i) => m.scale.setScalar(1 + 0.32 * Math.sin(Math.PI * denyut[i])));
  gelang.rotation.z = -pusing;
  const n = gelang.visible ? 0.5 - 0.5 * Math.cos(masaSiap * 2.6) : 0;
  M.isi.emissiveIntensity = 0.9 + 0.4 * n; M.buruk.emissiveIntensity = 0.8 + 0.4 * n;
  r.render(s, kam);
  // Label SVG mengikut kedudukan atom.
  atom.forEach((m, i) => { m.getWorldPosition(t); svg.querySelector("#a" + i).setAttribute("transform", `translate(${(t.x + L / 2 - titik[i][0]).toFixed(1)} ${(B / 2 - t.y - titik[i][1]).toFixed(1)})`); });
}
// Molekul bergerak selepas halaman dibuka atau jawapan diisi, kemudian berhenti untuk jimat bateri.
// Gelang terus berpusing selagi semua soalan wajib lengkap dan molekul kelihatan di skrin.
function gelung(kini) {
  const d = Math.min((kini - lalu) / 1000, 0.05); lalu = kini; masa += d;
  tenaga *= Math.exp(-d * 0.55); denyut.forEach((x, i) => denyut[i] = Math.max(0, x - d * 1.8));
  const habis = tenaga < 0.012 && !denyut.some(Boolean); if (habis) tenaga = 0;
  if (gelang.visible) { pusing += d * 0.9; masaSiap += d; }
  lukis(); jalan = (!habis || gelang.visible) && nampak && !document.hidden ? requestAnimationFrame(gelung) : 0;
}
function mula() { if (diam) return lukis(); if (!jalan && nampak && !document.hidden) { lalu = performance.now(); jalan = requestAnimationFrame(gelung); } }

function kemas({ on, buruk }) {
  let ubah = false;
  atom.forEach((m, i) => { const baru = buruk[i] ? M.buruk : on[i] ? M.isi : M.kosong; if (m.material !== baru) { m.material = baru; if (lama && !diam) denyut[i] = 1; ubah = true; } });
  batang.forEach((m, i) => { const [a, b] = ikatan[i]; m.material = on[a] && on[b] ? M.rodIsi : M.rod; });
  const siap = on.every(Boolean); if (siap !== gelang.visible) { gelang.visible = siap; bekas.classList.toggle("siap", siap); masaSiap = 0; ubah = true; }
  if (ubah && lama && !diam) tenaga = Math.max(tenaga, 0.45);
  lama = on; if (ubah) mula();
}
function saiz() { r.setSize(bekas.clientWidth, bekas.clientWidth * B / L, false); lukis(); }

kanvas.addEventListener("webglcontextlost", () => { bekas.classList.remove("tiga"); kanvas.remove(); nampak = false; });
bekas.prepend(kanvas); bekas.classList.add("tiga");
kemas(window.JAWAPAN); saiz();
const pantauSaiz = new ResizeObserver(saiz); pantauSaiz.observe(bekas);
const pantauNampak = new IntersectionObserver(([e]) => { nampak = e.isIntersecting; mula(); }); pantauNampak.observe(bekas);
document.addEventListener("visibilitychange", mula);
addEventListener("jawapan", e => kemas(e.detail));
mula();
