/* stok.js - Pengelolaan Bahan Baku, Pemotongan BOM & Alarm Buffer Stok */
window.MASTER_STOK_DEFAULT = [
  { id: "MR-NILA", unit: "SirGayo Marinasi", nama: "Ikan Nila Mentah", satuan: "g", target: 54600, buffer: 9100, stok: 54600 },
  { id: "MR-LELE", unit: "SirGayo Marinasi", nama: "Ikan Lele Mentah", satuan: "g", target: 54600, buffer: 9100, stok: 54600 },
  { id: "MR-VAKUM", unit: "SirGayo Marinasi", nama: "Plastik Vakum", satuan: "pcs", target: 168, buffer: 28, stok: 168 },
  { id: "MR-LABEL", unit: "SirGayo Marinasi", nama: "Label Marinasi", satuan: "pcs", target: 168, buffer: 28, stok: 168 },
  { id: "DP-STD", unit: "Deplafon", nama: "PVC Standar", satuan: "lembar", target: 221, buffer: 37, stok: 221 },
  { id: "DP-8MM", unit: "Deplafon", nama: "PVC 8 mm", satuan: "lembar", target: 95, buffer: 16, stok: 95 },
  { id: "DP-LIST", unit: "Deplafon", nama: "List Profil 4 m", satuan: "batang", target: 82, buffer: 14, stok: 82 },
  { id: "CF-AN", unit: "SirGayo Coffee", nama: "Biji Arabika Natural", satuan: "g", target: 1134, buffer: 189, stok: 1134 },
  { id: "CF-AW", unit: "SirGayo Coffee", nama: "Biji Arabika Wine", satuan: "g", target: 1134, buffer: 189, stok: 1134 },
  { id: "CF-RN", unit: "SirGayo Coffee", nama: "Biji Robusta Natural", satuan: "g", target: 1134, buffer: 189, stok: 1134 },
  { id: "CF-RW", unit: "SirGayo Coffee", nama: "Biji Robusta Wine", satuan: "g", target: 1134, buffer: 189, stok: 1134 },
  { id: "CF-SKM", unit: "SirGayo Coffee", nama: "Susu Kental Manis", satuan: "g", target: 4200, buffer: 700, stok: 4200 },
  { id: "CF-GULA", unit: "SirGayo Coffee", nama: "Gula Pasir", satuan: "g", target: 2520, buffer: 420, stok: 2520 },
  { id: "CF-CUP", unit: "SirGayo Coffee", nama: "Cup + Pengaduk", satuan: "pcs", target: 336, buffer: 56, stok: 336 }
];

window.ambilStokBahan = function () {
  const saved = localStorage.getItem("sirgayo_stok_bahan");
  if (saved) return JSON.parse(saved);
  localStorage.setItem("sirgayo_stok_bahan", JSON.stringify(window.MASTER_STOK_DEFAULT));
  return JSON.parse(JSON.stringify(window.MASTER_STOK_DEFAULT));
};

window.bunyikanAlarmBuffer = function (daftarKritis) {
  if (!daftarKritis || !daftarKritis.length) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [880, 660, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.value = 0.25;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.22);
      osc.stop(ctx.currentTime + i * 0.22 + 0.18);
    });
  } catch (e) {}

  let banner = document.getElementById("alarmBufferBanner");
  if (!banner) {
    banner = document.createElement("div");
    banner.id = "alarmBufferBanner";
    banner.style.cssText = "position:fixed;bottom:14px;left:12px;right:12px;background:#dc2626;color:#fff;padding:12px;border-radius:10px;font-size:12px;font-weight:700;z-index:9999;box-shadow:0 4px 12px rgba(0,0,0,.3);";
    document.body.appendChild(banner);
  }
  const namaKritis = daftarKritis.map(x => `${x.nama} (Sisa: ${x.stok} ${x.satuan} ≤ Buffer ${x.buffer})`).join(" | ");
  banner.innerHTML = `🚨 PERINGATAN BUFFER STOK: ${namaKritis} <button onclick="this.parentElement.remove()" style="float:right;background:#fff;color:#dc2626;border:none;border-radius:4px;padding:2px 6px;font-weight:700;cursor:pointer;">Tutup</button>`;
};


/* Bagian 2: Mesin Pemotong BOM Otomatis & Pengecekan Alarm Buffer Stok */
window.prosesStokDariTransaksi = function (teks, qtyInput, isBelanja) {
  const q = (teks || "").toLowerCase();
  const qty = Number(qtyInput) || 1;
  const stokList = window.ambilStokBahan();
  const potong = (id, jumlah) => {
    const item = stokList.find(s => s.id === id);
    if (item) item.stok = Math.max(0, Math.round((item.stok + (isBelanja ? jumlah : -jumlah)) * 100) / 100);
  };

  if (q.includes("nila")) {
    potong("MR-NILA", 650 * qty);
    if (!isBelanja) { potong("MR-VAKUM", 1 * qty); potong("MR-LABEL", 1 * qty); }
  }
  if (q.includes("lele")) {
    potong("MR-LELE", 650 * qty);
    if (!isBelanja) { potong("MR-VAKUM", 1 * qty); potong("MR-LABEL", 1 * qty); }
  }
  if (q.includes("pvc") || q.includes("plafon")) {
    const lembar = Math.ceil((qty / 0.8) * 1.05);
    potong(q.includes("8 mm") || q.includes("8mm") ? "DP-8MM" : "DP-STD", lembar);
    if (!isBelanja) potong("DP-LIST", Math.ceil(qty / 3));
  }
  const isSanger = q.includes("sanger");
  const gramKopi = (isSanger ? 15 : 12) * qty;
  let kenaKopi = false;
  if (q.includes("arabika") && q.includes("wine")) { potong("CF-AW", gramKopi); kenaKopi = true; }
  else if (q.includes("arabika")) { potong("CF-AN", gramKopi); kenaKopi = true; }
  else if (q.includes("robusta") && q.includes("wine")) { potong("CF-RW", gramKopi); kenaKopi = true; }
  else if (q.includes("robusta") || q.includes("kopi") || isSanger) { potong("CF-RN", gramKopi); kenaKopi = true; }

  if (kenaKopi && !isBelanja) {
    if (isSanger) { potong("CF-SKM", 25 * qty); potong("CF-GULA", 5 * qty); }
    else { potong("CF-GULA", 10 * qty); }
    potong("CF-CUP", 1 * qty);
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


/* Bagian 3: Pencatat Riwayat Perubahan Stok Lengkap Tanggal & Waktu Detik */
window.catatLogStok = function (namaBahan, tipeMutasi, jumlah, satuan, sisaAkhir) {
  const logs = JSON.parse(localStorage.getItem("sirgayo_log_stok") || "[]");
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const waktuDetik = `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  logs.unshift({ waktu: waktuDetik, bahan: namaBahan, tipe: tipeMutasi, jumlah: jumlah, satuan: satuan, sisa: sisaAkhir });
  if (logs.length > 100) logs.length = 100;
  localStorage.setItem("sirgayo_log_stok", JSON.stringify(logs));
};

