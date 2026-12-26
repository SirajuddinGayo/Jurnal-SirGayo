/* stok.js - Pengelolaan 26 Bahan Baku Lengkap, Pemotongan BOM & Alarm Buffer */
window.MASTER_STOK_DEFAULT = [
  { id: "MR-NILA", unit: "SirGayo Marinasi", nama: "Nila Mentah", satuan: "g", target: 54600, buffer: 9100, stok: 54600 },
  { id: "MR-LELE", unit: "SirGayo Marinasi", nama: "Lele Mentah", satuan: "g", target: 54600, buffer: 9100, stok: 54600 },
  { id: "MR-BWP-N", unit: "SirGayo Marinasi", nama: "Bawang Putih (Nila)", satuan: "g", target: 1008, buffer: 168, stok: 1008 },
  { id: "MR-BWP-L", unit: "SirGayo Marinasi", nama: "Bawang Putih (Lele)", satuan: "g", target: 1260, buffer: 210, stok: 1260 },
  { id: "MR-KTBR", unit: "SirGayo Marinasi", nama: "Ketumbar", satuan: "g", target: 1008, buffer: 168, stok: 1008 },
  { id: "MR-JRK", unit: "SirGayo Marinasi", nama: "Jeruk Nipis", satuan: "g", target: 4200, buffer: 700, stok: 4200 },
  { id: "MR-GRM", unit: "SirGayo Marinasi", nama: "Garam Marinasi", satuan: "g", target: 2352, buffer: 392, stok: 2352 },
  { id: "MR-AIR", unit: "SirGayo Marinasi", nama: "Air Marinasi", satuan: "ml", target: 10080, buffer: 1680, stok: 10080 },
  { id: "MR-VAKUM", unit: "SirGayo Marinasi", nama: "Plastik Vakum", satuan: "pcs", target: 168, buffer: 28, stok: 168 },
  { id: "MR-LABEL", unit: "SirGayo Marinasi", nama: "Label Marinasi", satuan: "pcs", target: 168, buffer: 28, stok: 168 },
  { id: "MR-JD-N", unit: "SirGayo Marinasi", nama: "Produk Jadi Nila 500g", satuan: "bks", target: 84, buffer: 14, stok: 84 },
  { id: "MR-JD-L", unit: "SirGayo Marinasi", nama: "Produk Jadi Lele 500g", satuan: "bks", target: 84, buffer: 14, stok: 84 },
  { id: "DP-STD", unit: "Deplafon", nama: "PVC Standar", satuan: "lembar", target: 221, buffer: 37, stok: 221 },
  { id: "DP-8MM", unit: "Deplafon", nama: "PVC 8 mm", satuan: "lembar", target: 95, buffer: 16, stok: 95 },
  { id: "DP-LIST", unit: "Deplafon", nama: "List Profil 4 m", satuan: "batang", target: 82, buffer: 14, stok: 82 },
  { id: "DP-RNGK", unit: "Deplafon", nama: "Rangka Plafon", satuan: "m2", target: 240, buffer: 40, stok: 240 },
  { id: "DP-SKRP", unit: "Deplafon", nama: "Sekrup & Perlengkapan", satuan: "m2", target: 240, buffer: 40, stok: 240 },
  { id: "CF-AN", unit: "SirGayo Coffee", nama: "Biji Arabika Natural", satuan: "g", target: 1134, buffer: 189, stok: 1134 },
  { id: "CF-AW", unit: "SirGayo Coffee", nama: "Biji Arabika Wine", satuan: "g", target: 1134, buffer: 189, stok: 1134 },
  { id: "CF-RN", unit: "SirGayo Coffee", nama: "Biji Robusta Natural", satuan: "g", target: 1134, buffer: 189, stok: 1134 },
  { id: "CF-RW", unit: "SirGayo Coffee", nama: "Biji Robusta Wine", satuan: "g", target: 1134, buffer: 189, stok: 1134 },
  { id: "CF-AIR", unit: "SirGayo Coffee", nama: "Air Galon Kopi", satuan: "ml", target: 43680, buffer: 7280, stok: 43680 },
  { id: "CF-SKM", unit: "SirGayo Coffee", nama: "SKM untuk Sanger", satuan: "g", target: 4200, buffer: 700, stok: 4200 },
  { id: "CF-GULA", unit: "SirGayo Coffee", nama: "Gula Pasir", satuan: "g", target: 2520, buffer: 420, stok: 2520 },
  { id: "CF-CUP", unit: "SirGayo Coffee", nama: "Cup Kopi", satuan: "pcs", target: 336, buffer: 56, stok: 336 },
  { id: "CF-ADUK", unit: "SirGayo Coffee", nama: "Pengaduk Kopi", satuan: "pcs", target: 336, buffer: 56, stok: 336 }
];

window.ambilStokBahan = function () {
  const saved = JSON.parse(localStorage.getItem("sirgayo_stok_bahan") || "[]");
  if (saved.length === window.MASTER_STOK_DEFAULT.length) return saved;
  localStorage.setItem("sirgayo_stok_bahan", JSON.stringify(window.MASTER_STOK_DEFAULT));
  return JSON.parse(JSON.stringify(window.MASTER_STOK_DEFAULT));
};

window.catatLogStok = function (namaBahan, tipeMutasi, jumlah, satuan, sisaAkhir) {
  const logs = JSON.parse(localStorage.getItem("sirgayo_log_stok") || "[]");
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  const waktu = `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
  logs.unshift({ waktu, bahan: namaBahan, tipe: tipeMutasi, jumlah, satuan, sisa: sisaAkhir });
  if (logs.length > 100) logs.length = 100;
  localStorage.setItem("sirgayo_log_stok", JSON.stringify(logs));
};

window.bunyikanAlarmBuffer = function (daftarKritis) {
  if (!daftarKritis || !daftarKritis.length) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [880, 660, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = "sine"; osc.frequency.value = freq; gain.gain.value = 0.25;
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.22); osc.stop(ctx.currentTime + i * 0.22 + 0.18);
    });
  } catch (e) {}
  let b = document.getElementById("alarmBufferBanner");
  if (!b) {
    b = document.createElement("div"); b.id = "alarmBufferBanner";
    b.style.cssText = "position:fixed;bottom:14px;left:12px;right:12px;background:#dc2626;color:#fff;padding:12px;border-radius:10px;font-size:12px;font-weight:700;z-index:9999;";
    document.body.appendChild(b);
  }
  b.innerHTML = `🚨 BUFFER STOK KRITIS: ${daftarKritis.map(x => `${x.nama} (${x.stok} ${x.satuan})`).join(" | ")} <button onclick="this.parentElement.remove()" style="float:right;background:#fff;color:#dc2626;border:none;border-radius:4px;padding:2px 6px;font-weight:700;">X</button>`;
};

/* Bagian 2: Mesin Pemotong BOM Rinci (Bumbu, Air, Cup, Pengaduk) & Update Manual */
window.prosesStokDariTransaksi = function (teks, qtyInput, isBelanja) {
  const q = (teks || "").toLowerCase(), qty = Number(qtyInput) || 1;
  const stokList = window.ambilStokBahan();
  const potong = (id, jumlah) => {
    const item = stokList.find(s => s.id === id);
    if (!item) return;
    item.stok = Math.max(0, Math.round((item.stok + (isBelanja ? jumlah : -jumlah)) * 100) / 100);
    window.catatLogStok(item.nama, isBelanja ? "MASUK (+)" : "KELUAR (-)", jumlah, item.satuan, item.stok);
  };

  if (q.includes("nila")) {
    potong("MR-NILA", 650 * qty); potong("MR-BWP-N", 12 * qty); potong("MR-KTBR", 3 * qty);
    potong("MR-JRK", 10 * qty); potong("MR-GRM", 7 * qty); potong("MR-AIR", 30 * qty);
    if (!isBelanja) { potong("MR-VAKUM", qty); potong("MR-LABEL", qty); }
  }
  if (q.includes("lele")) {
    potong("MR-LELE", 650 * qty); potong("MR-BWP-L", 15 * qty); potong("MR-KTBR", 3 * qty);
    potong("MR-JRK", 15 * qty); potong("MR-GRM", 7 * qty); potong("MR-AIR", 30 * qty);
    if (!isBelanja) { potong("MR-VAKUM", qty); potong("MR-LABEL", qty); }
  }
  if (q.includes("pvc") || q.includes("plafon")) {
    potong(q.includes("8 mm") || q.includes("8mm") ? "DP-8MM" : "DP-STD", Math.ceil((qty / 0.8) * 1.05));
    if (!isBelanja) { potong("DP-LIST", Math.ceil(qty / 3)); potong("DP-RNGK", qty); potong("DP-SKRP", qty); }
  }
  const isSanger = q.includes("sanger"), gKopi = (isSanger ? 15 : 12) * qty;
  let kenaKopi = false;
  if (q.includes("arabika") && q.includes("wine")) { potong("CF-AW", gKopi); kenaKopi = true; }
  else if (q.includes("arabika")) { potong("CF-AN", gKopi); kenaKopi = true; }
  else if (q.includes("robusta") && q.includes("wine")) { potong("CF-RW", gKopi); kenaKopi = true; }
  else if (q.includes("robusta") || q.includes("kopi") || isSanger) { potong("CF-RN", gKopi); kenaKopi = true; }

  if (kenaKopi && !isBelanja) {
    potong("CF-AIR", (isSanger ? 100 : 160) * qty);
    if (isSanger) { potong("CF-SKM", 25 * qty); potong("CF-GULA", 5 * qty); }
    else { potong("CF-GULA", 10 * qty); }
    potong("CF-CUP", qty); potong("CF-ADUK", qty);
  }

  localStorage.setItem("sirgayo_stok_bahan", JSON.stringify(stokList));
  const kritis = stokList.filter(s => s.stok <= s.buffer);
  if (kritis.length > 0 && !isBelanja) window.bunyikanAlarmBuffer(kritis);
};

window.resetOrUpdateStok = function (id, nilaiBaru) {
  const stokList = window.ambilStokBahan();
  const item = stokList.find(s => s.id === id);
  if (item) {
    item.stok = Number(nilaiBaru) || 0;
    localStorage.setItem("sirgayo_stok_bahan", JSON.stringify(stokList));
  }
};
