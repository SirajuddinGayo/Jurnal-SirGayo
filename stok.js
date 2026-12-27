/* stok.js - Sinkronisasi Bahan_Baku Google Sheets, BOM Otomatis & Alarm 20% */
window.MASTER_STOK_DEFAULT = [
  { kode: "MR-NILA", nama: "Ikan Nila Mentah", satuan: "g", awal: 54600, masuk: 0, terpakai: 0, sisa: 54600, harga: 35 },
  { kode: "MR-LELE", nama: "Ikan Lele Mentah", satuan: "g", awal: 54600, masuk: 0, terpakai: 0, sisa: 54600, harga: 32 },
  { kode: "MR-BWP", nama: "Bawang Putih", satuan: "g", awal: 2268, masuk: 0, terpakai: 0, sisa: 2268, harga: 40 },
  { kode: "MR-JAHE", nama: "Jahe", satuan: "g", awal: 1000, masuk: 0, terpakai: 0, sisa: 1000, harga: 30 },
  { kode: "MR-KNY", nama: "Kunyit", satuan: "g", awal: 1000, masuk: 0, terpakai: 0, sisa: 1000, harga: 25 },
  { kode: "MR-KTM", nama: "Ketumbar", satuan: "g", awal: 1008, masuk: 0, terpakai: 0, sisa: 1008, harga: 50 },
  { kode: "MR-JRK", nama: "Jeruk Nipis", satuan: "g", awal: 4200, masuk: 0, terpakai: 0, sisa: 4200, harga: 20 },
  { kode: "MR-GRM", nama: "Garam Marinasi", satuan: "g", awal: 2352, masuk: 0, terpakai: 0, sisa: 2352, harga: 15 },
  { kode: "AIR-GLN", nama: "Air Galon", satuan: "ml", awal: 53760, masuk: 0, terpakai: 0, sisa: 53760, harga: 1 },
  { kode: "MR-VAKUM", nama: "Plastik Vakum", satuan: "pcs", awal: 168, masuk: 0, terpakai: 0, sisa: 168, harga: 1200 },
  { kode: "MR-LABEL", nama: "Label Marinasi", satuan: "pcs", awal: 168, masuk: 0, terpakai: 0, sisa: 168, harga: 500 },
  { kode: "MR-BOX", nama: "Kemasan Kirim Marinasi", satuan: "pcs", awal: 168, masuk: 0, terpakai: 0, sisa: 168, harga: 2500 },
  { kode: "PF-STD", nama: "Plafon PVC Standar", satuan: "lembar", awal: 221, masuk: 0, terpakai: 0, sisa: 221, harga: 65000 },
  { kode: "PF-8MM", nama: "Plafon PVC 8 mm", satuan: "lembar", awal: 95, masuk: 0, terpakai: 0, sisa: 95, harga: 85000 },
  { kode: "PF-LST", nama: "List Profil 4 m", satuan: "batang", awal: 82, masuk: 0, terpakai: 0, sisa: 82, harga: 25000 },
  { kode: "PF-RNG", nama: "Rangka Plafon", satuan: "m2", awal: 240, masuk: 0, terpakai: 0, sisa: 240, harga: 22000 },
  { kode: "PF-SKR", nama: "Sekrup & Perlengkapan", satuan: "m2", awal: 240, masuk: 0, terpakai: 0, sisa: 240, harga: 5000 },
  { kode: "KP-AN", nama: "Biji Arabika Natural", satuan: "g", awal: 1134, masuk: 0, terpakai: 0, sisa: 1134, harga: 250 },
  { kode: "KP-AW", nama: "Biji Arabika Wine", satuan: "g", awal: 1134, masuk: 0, terpakai: 0, sisa: 1134, harga: 350 },
  { kode: "KP-RN", nama: "Biji Robusta Natural", satuan: "g", awal: 1134, masuk: 0, terpakai: 0, sisa: 1134, harga: 130 },
  { kode: "KP-RW", nama: "Biji Robusta Wine", satuan: "g", awal: 1134, masuk: 0, terpakai: 0, sisa: 1134, harga: 180 },
  { kode: "KP-SKM", nama: "SKM untuk Sanger", satuan: "g", awal: 4200, masuk: 0, terpakai: 0, sisa: 4200, harga: 35 },
  { kode: "KP-GULA", nama: "Gula Pasir", satuan: "g", awal: 2520, masuk: 0, terpakai: 0, sisa: 2520, harga: 18 },
  { kode: "KP-CUP", nama: "Cup Kopi", satuan: "pcs", awal: 336, masuk: 0, terpakai: 0, sisa: 336, harga: 800 },
  { kode: "KP-ADK", nama: "Pengaduk Kopi", satuan: "pcs", awal: 336, masuk: 0, terpakai: 0, sisa: 336, harga: 150 }
];

window.ambilStokBahan = function () {
  const saved = JSON.parse(localStorage.getItem("sirgayo_bahan_baku") || "[]");
  if (saved.length > 0) return saved;
  localStorage.setItem("sirgayo_bahan_baku", JSON.stringify(window.MASTER_STOK_DEFAULT));
  return JSON.parse(JSON.stringify(window.MASTER_STOK_DEFAULT));
};

window.catatLogStok = function (namaBahan, tipeMutasi, jumlah, satuan, sisaAkhir) {
  const logs = JSON.parse(localStorage.getItem("sirgayo_log_stok") || "[]");
  const d = new Date(), p = (n) => String(n).padStart(2, "0");
  const waktu = `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
  logs.unshift({ waktu, bahan: namaBahan, tipe: tipeMutasi, jumlah, satuan, sisa: sisaAkhir });
  localStorage.setItem("sirgayo_log_stok", JSON.stringify(logs.slice(0, 100)));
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
  b.innerHTML = `🚨 STOK ≤ BUFFER 20%: ${daftarKritis.map(x => `${x.nama} (${x.sisa} ${x.satuan})`).join(" | ")} <button onclick="this.parentElement.remove()" style="float:right;background:#fff;color:#dc2626;border:none;border-radius:4px;padding:2px 6px;font-weight:700;">X</button>`;
};

window.prosesStokDariTransaksi = function (teks, qtyInput, isBelanja) {
  const q = (teks || "").toLowerCase(), qty = Number(qtyInput) || 1;
  const stokList = window.ambilStokBahan();
  const potong = (kode, jumlah) => {
    const item = stokList.find(s => s.kode === kode);
    if (!item) return;
    if (isBelanja) { item.masuk = (Number(item.masuk) || 0) + jumlah; item.sisa = (Number(item.sisa) || 0) + jumlah; }
    else { item.terpakai = (Number(item.terpakai) || 0) + jumlah; item.sisa = Math.max(0, Math.round(((Number(item.sisa) || 0) - jumlah) * 100) / 100); }
    window.catatLogStok(item.nama, isBelanja ? "MASUK (+)" : "KELUAR (-)", jumlah, item.satuan, item.sisa);
  };
  if (q.includes("nila")) { potong("MR-NILA", 650 * qty); potong("MR-BWP", 12 * qty); potong("MR-KTM", 3 * qty); potong("MR-JRK", 10 * qty); potong("MR-GRM", 7 * qty); potong("AIR-GLN", 30 * qty); if (!isBelanja) { potong("MR-VAKUM", qty); potong("MR-LABEL", qty); potong("MR-BOX", qty); } }
  if (q.includes("lele")) { potong("MR-LELE", 650 * qty); potong("MR-BWP", 15 * qty); potong("MR-KTM", 3 * qty); potong("MR-JRK", 15 * qty); potong("MR-GRM", 7 * qty); potong("AIR-GLN", 30 * qty); if (!isBelanja) { potong("MR-VAKUM", qty); potong("MR-LABEL", qty); potong("MR-BOX", qty); } }
  if (q.includes("pvc") || q.includes("plafon")) { potong(q.includes("8 mm") || q.includes("8mm") ? "PF-8MM" : "PF-STD", Math.ceil((qty / 0.8) * 1.05)); if (!isBelanja) { potong("PF-LST", Math.ceil(qty / 3)); potong("PF-RNG", qty); potong("PF-SKR", qty); } }
  const isSanger = q.includes("sanger"), is1Kg = q.includes("1 kg") || q.includes("1kg"), gKopi = (is1Kg ? 1000 : (isSanger ? 15 : 12)) * qty;
  let kenaKopi = false;
  if (q.includes("arabika") && q.includes("wine")) { potong("KP-AW", gKopi); kenaKopi = true; }
  else if (q.includes("arabika")) { potong("KP-AN", gKopi); kenaKopi = true; }
  else if (q.includes("robusta") && q.includes("wine")) { potong("KP-RW", gKopi); kenaKopi = true; }
  else if (q.includes("robusta") || q.includes("kopi") || isSanger) { potong("KP-RN", gKopi); kenaKopi = true; }
  if (kenaKopi && !isBelanja && !is1Kg) {
    potong("AIR-GLN", (isSanger ? 100 : 160) * qty);
    if (isSanger) { potong("KP-SKM", 25 * qty); potong("KP-GULA", 5 * qty); } else { potong("KP-GULA", 10 * qty); }
    potong("KP-CUP", qty); potong("KP-ADK", qty);
  }
  localStorage.setItem("sirgayo_bahan_baku", JSON.stringify(stokList));
  const kritis = stokList.filter(s => { const acuan = (Number(s.awal) || 0) + (Number(s.masuk) || 0); return acuan > 0 && Number(s.sisa) <= (acuan * 0.2); });
  if (kritis.length > 0 && !isBelanja) window.bunyikanAlarmBuffer(kritis);
};
