/* laporan.js - 4 Laporan Keuangan Standar SAK EMKM, Kartu Stok & CRM */
const MASTER_BOM_DEFAULT = [
  { unit: "SirGayo Coffee", kode: "AN-H", nama: "Arabika Natural Kopi Hitam", hpp: 3857, jual: 13500 },
  { unit: "SirGayo Coffee", kode: "AN-S", nama: "Arabika Natural Sanger", hpp: 5370, jual: 16500 },
  { unit: "SirGayo Coffee", kode: "AW-H", nama: "Arabika Wine Kopi Hitam", hpp: 5057, jual: 16000 },
  { unit: "SirGayo Coffee", kode: "AW-S", nama: "Arabika Wine Sanger", hpp: 6870, jual: 20000 },
  { unit: "SirGayo Coffee", kode: "RN-H", nama: "Robusta Natural Kopi Hitam", hpp: 2417, jual: 10500 },
  { unit: "SirGayo Coffee", kode: "RN-S", nama: "Robusta Natural Sanger", hpp: 3570, jual: 13000 },
  { unit: "SirGayo Coffee", kode: "RW-H", nama: "Robusta Wine Kopi Hitam", hpp: 3017, jual: 12000 },
  { unit: "SirGayo Coffee", kode: "RW-S", nama: "Robusta Wine Sanger", hpp: 4320, jual: 14500 },
  { unit: "SirGayo Coffee", kode: "BJ-AN1", nama: "Biji Arabika Natural 1 Kg", hpp: 250700, jual: 320000 },
  { unit: "SirGayo Coffee", kode: "BJ-AW1", nama: "Biji Arabika Wine 1 Kg", hpp: 350700, jual: 430000 },
  { unit: "SirGayo Coffee", kode: "BJ-RN1", nama: "Biji Robusta Natural 1 Kg", hpp: 130700, jual: 175000 },
  { unit: "SirGayo Coffee", kode: "BJ-RW1", nama: "Biji Robusta Wine 1 Kg", hpp: 180700, jual: 235000 },
  { unit: "SirGayo Marinasi", kode: "MR-NILA", nama: "Ikan Nila Marinasi 500g", hpp: 23042, jual: 46500 },
  { unit: "SirGayo Marinasi", kode: "MR-LELE", nama: "Ikan Lele Marinasi 500g", hpp: 20754, jual: 42500 },
  { unit: "Deplafon", kode: "DP-STD", nama: "Plafon PVC Standar (per m2)", hpp: 118000, jual: 145000 },
  { unit: "Deplafon", kode: "DP-8MM", nama: "Plafon PVC 8 mm (per m2)", hpp: 124667, jual: 155000 }
];

let entitasAktif = "ALL";
const rp = (n) => "Rp " + Math.round(Number(n) || 0).toLocaleString("id-ID");

function ambilSemuaTransaksi() {
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    try {
      const d = JSON.parse(localStorage.getItem(k));
      if (Array.isArray(d) && d.length > 0 && (d[0].nominal !== undefined || d[0].Nominal !== undefined)) return d;
    } catch (e) {}
  }
  return [];
}

function klasifikasiAkun(tx) {
  const gabung = ((tx.kategori || tx.Kategori || "") + " " + (tx.keterangan || tx.Keterangan || "")).toLowerCase();
  const tipe = (tx.tipe || tx.Tipe || tx.jenis || tx.Jenis || "").toLowerCase();
  const masuk = tipe.includes("masuk") || tipe.includes("pendapatan") || tipe.includes("in");
  if (masuk) return (gabung.includes("lain") || gabung.includes("bunga") || gabung.includes("bonus")) ? "Pendapatan Lain-lain" : "Pendapatan Usaha";
  if (gabung.includes("bahan") || gabung.includes("biji") || gabung.includes("ikan") || gabung.includes("pvc") || gabung.includes("hpp") || gabung.includes("susu") || gabung.includes("gula") || gabung.includes("cup")) return "Harga Pokok Penjualan (HPP)";
  if (gabung.includes("gaji") || gabung.includes("upah") || gabung.includes("tukang")) return "Beban Gaji & Upah";
  if (gabung.includes("listrik") || gabung.includes("air") || gabung.includes("gas") || gabung.includes("kuota")) return "Beban Utilitas (Listrik/Air/Gas)";
  if (gabung.includes("sewa") || gabung.includes("scaffolding") || gabung.includes("bor")) return "Beban Sewa Tempat & Alat";
  if (gabung.includes("iklan") || gabung.includes("promo") || gabung.includes("admin") || gabung.includes("komisi") || gabung.includes("ongkir")) return "Beban Pemasaran & Lokapasar";
  if (gabung.includes("prive") || gabung.includes("pribadi") || gabung.includes("tarik")) return "Prive / Penarikan Pemilik";
  return "Beban Operasional Lainnya";
}

function simpanSaldoAwal() {
  localStorage.setItem("sirgayo_saldo_awal", JSON.stringify({
    kas: Number(document.getElementById("inKasAwal").value) || 0,
    aset: Number(document.getElementById("inAsetTetap").value) || 0,
    utang: Number(document.getElementById("inUtangAwal").value) || 0
  }));
  hitungLaporan();
}

function hitungLaporan() {
  const semua = ambilSemuaTransaksi();
  const data = entitasAktif === "ALL" ? semua : semua.filter(x => (x.entitas || x.Entitas || "") === entitasAktif);
  const pos = { "Pendapatan Usaha": 0, "Pendapatan Lain-lain": 0, "Harga Pokok Penjualan (HPP)": 0, "Beban Gaji & Upah": 0, "Beban Utilitas (Listrik/Air/Gas)": 0, "Beban Sewa Tempat & Alat": 0, "Beban Pemasaran & Lokapasar": 0, "Beban Operasional Lainnya": 0, "Prive / Penarikan Pemilik": 0 };
  data.forEach(tx => { const a = klasifikasiAkun(tx); pos[a] = (pos[a] || 0) + Number(tx.nominal || tx.Nominal || 0); });

  const totPend = pos["Pendapatan Usaha"] + pos["Pendapatan Lain-lain"];
  const labaKotor = totPend - pos["Harga Pokok Penjualan (HPP)"];
  const totBeban = pos["Beban Gaji & Upah"] + pos["Beban Utilitas (Listrik/Air/Gas)"] + pos["Beban Sewa Tempat & Alat"] + pos["Beban Pemasaran & Lokapasar"] + pos["Beban Operasional Lainnya"];
  const labaBersih = labaKotor - totBeban;
  const prive = pos["Prive / Penarikan Pemilik"];

  const awal = JSON.parse(localStorage.getItem("sirgayo_saldo_awal") || '{"kas":0,"aset":0,"utang":0}');
  document.getElementById("inKasAwal").value = awal.kas || "";
  document.getElementById("inAsetTetap").value = awal.aset || "";
  document.getElementById("inUtangAwal").value = awal.utang || "";

  const kasAkhir = awal.kas + labaBersih - prive;
  const modalAwal = (awal.kas + awal.aset) - awal.utang;
  const ekuitasAkhir = modalAwal + labaBersih - prive;

  document.getElementById("boxNeraca").innerHTML = `<table>
    <tr><th>ASET</th><th class="num">Nilai</th></tr>
    <tr><td>Kas & Setara Kas</td><td class="num">${rp(kasAkhir)}</td></tr>
    <tr><td>Aset Tetap</td><td class="num">${rp(awal.aset)}</td></tr>
    <tr class="tot"><td>TOTAL ASET</td><td class="num">${rp(kasAkhir + awal.aset)}</td></tr>
    <tr><th>LIABILITAS & EKUITAS</th><th class="num">Nilai</th></tr>
    <tr><td>Utang Usaha / Bank</td><td class="num">${rp(awal.utang)}</td></tr>
    <tr><td>Ekuitas Akhir Pemilik</td><td class="num">${rp(ekuitasAkhir)}</td></tr>
    <tr class="tot"><td>TOTAL LIABILITAS & EKUITAS</td><td class="num">${rp(awal.utang + ekuitasAkhir)}</td></tr>
  </table>`;

  document.getElementById("boxLabaRugi").innerHTML = `<table>
    <tr><th>Pos Laba Rugi (SAK EMKM)</th><th class="num">Jumlah</th></tr>
    <tr><td>Pendapatan Usaha & Lain-lain</td><td class="num">${rp(totPend)}</td></tr>
    <tr><td>Harga Pokok Penjualan (HPP)</td><td class="num">(${rp(pos["Harga Pokok Penjualan (HPP)"])})</td></tr>
    <tr class="tot"><td>Laba Kotor</td><td class="num">${rp(labaKotor)}</td></tr>
    <tr><td>Total Beban Operasional</td><td class="num">(${rp(totBeban)})</td></tr>
    <tr class="tot"><td>Laba / (Rugi) Bersih</td><td class="num">${rp(labaBersih)}</td></tr>
  </table>`;

  document.getElementById("boxEkuitas").innerHTML = `<table>
    <tr><th>Komponen Perubahan Ekuitas</th><th class="num">Jumlah</th></tr>
    <tr><td>Modal Awal Pemilik</td><td class="num">${rp(modalAwal)}</td></tr>
    <tr><td>Ditambah: Laba Bersih Berjalan</td><td class="num">${rp(labaBersih)}</td></tr>
    <tr><td>Dikurangi: Prive / Penarikan Pribadi</td><td class="num">(${rp(prive)})</td></tr>
    <tr class="tot"><td>Modal Akhir Pemilik</td><td class="num">${rp(ekuitasAkhir)}</td></tr>
  </table>`;

  document.getElementById("boxArusKas").innerHTML = `<table>
    <tr><th>Aktivitas Arus Kas</th><th class="num">Jumlah</th></tr>
    <tr><td>Kas Masuk dari Pelanggan</td><td class="num">${rp(totPend)}</td></tr>
    <tr><td>Kas Keluar HPP & Operasional</td><td class="num">(${rp(pos["Harga Pokok Penjualan (HPP)"] + totBeban)})</td></tr>
    <tr><td>Arus Kas Pendanaan (Prive)</td><td class="num">(${rp(prive)})</td></tr>
    <tr class="tot"><td>Saldo Kas Akhir</td><td class="num">${rp(kasAkhir)}</td></tr>
  </table>`;
}

function ubahStokManual(id, nama, satuan, stokLama) {
  const val = prompt(`Update Sisa Stok ${nama} (${satuan}):`, stokLama);
  if (val === null) return;
  const baru = Number(val);
  if (isNaN(baru) || baru < 0) return alert("Angka tidak valid.");
  if (typeof window.resetOrUpdateStok === "function") window.resetOrUpdateStok(id, baru);
  if (typeof window.catatLogStok === "function") window.catatLogStok(nama, "OPNAME", baru, satuan, baru);
  renderStokDanBom();
}

function renderStokDanBom() {
  const stokList = typeof window.ambilStokBahan === "function" ? window.ambilStokBahan() : [];
  const fStok = entitasAktif === "ALL" ? stokList : stokList.filter(s => s.unit === entitasAktif);
  const logs = JSON.parse(localStorage.getItem("sirgayo_log_stok") || "[]");

  const barisStok = fStok.map(s => {
    const kritis = s.stok <= s.buffer;
    const warna = kritis ? "color:#dc2626;font-weight:700" : "color:#15803d;font-weight:600";
    return `<tr>
      <td><b>${s.nama}</b><br><span style="font-size:10px;color:#64748b">${s.unit} • Buffer: ${s.buffer} ${s.satuan}</span></td>
      <td class="num" style="${warna}">${s.stok} ${s.satuan} ${kritis ? "🚨" : ""}</td>
      <td class="num"><button onclick="ubahStokManual('${s.id}','${s.nama}','${s.satuan}',${s.stok})" style="padding:3px 7px;font-size:11px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;cursor:pointer;">Edit</button></td>
    </tr>`;
  }).join("");

  const barisLog = logs.slice(0, 15).map(l => `<tr>
    <td style="font-size:10px;color:#475569">${l.waktu}</td>
    <td><b>${l.bahan}</b> (${l.tipe} ${l.jumlah} ${l.satuan})</td>
    <td class="num">Sisa: <b>${l.sisa}</b></td>
  </tr>`).join("");

  document.getElementById("boxStok").innerHTML = (fStok.length ? `<table><tr><th>Bahan Baku</th><th class="num">Sisa Stok</th><th class="num">Aksi</th></tr>${barisStok}</table>` : "<p style='font-size:12px;color:#64748b'>Tidak ada item stok untuk entitas ini.</p>") +
    `<h3 style="font-size:12px;margin:14px 0 6px;color:#1e3a8a">⏱️ Log Mutasi Stok (Tanggal & Waktu Detik)</h3>` +
    (barisLog ? `<table><tr><th>Waktu (Detik)</th><th>Keterangan Mutasi</th><th class="num">Saldo</th></tr>${barisLog}</table>` : "<p style='font-size:11px;color:#64748b'>Belum ada riwayat perubahan stok.</p>");

  const daftarBom = entitasAktif === "ALL" ? MASTER_BOM_DEFAULT : MASTER_BOM_DEFAULT.filter(b => b.unit === entitasAktif);
  const barisBom = daftarBom.map(b => `<tr><td><b>${b.kode}</b><br><span style="color:#64748b;font-size:11px">${b.unit}</span></td><td>${b.nama}</td><td class="num">${rp(b.hpp)}</td><td class="num">${rp(b.jual)}</td></tr>`).join("");
  document.getElementById("boxBom").innerHTML = daftarBom.length ? `<table><tr><th>Kode</th><th>Produk</th><th class="num">HPP</th><th class="num">Harga Jual</th></tr>${barisBom}</table>` : "<p style='font-size:12px;color:#64748b'>Belum ada Master BOM.</p>";
}

function tambahCrm() {
  const tipe = document.getElementById("crmTipe").value;
  const nama = document.getElementById("crmNama").value.trim();
  const wa = document.getElementById("crmWa").value.replace(/\D/g, "");
  const ket = document.getElementById("crmKet").value.trim();
  if (!nama || !wa) return alert("Nama dan Nomor WA wajib diisi.");
  const list = JSON.parse(localStorage.getItem("sirgayo_crm") || "[]");
  const idx = list.findIndex(x => x.wa === wa && x.tipe === tipe);
  const waktu = new Date().toLocaleString("id-ID", { dateStyle: "short", timeStyle: "medium" });
  if (idx >= 0) { list[idx].orderKe = (list[idx].orderKe || 1) + 1; list[idx].waktu = waktu; if (ket) list[idx].riwayat = (list[idx].riwayat ? list[idx].riwayat + ", " : "") + ket; }
  else { list.unshift({ tipe, nama, wa, riwayat: ket, waktu, orderKe: 1 }); }
  localStorage.setItem("sirgayo_crm", JSON.stringify(list));
  document.getElementById("crmNama").value = ""; document.getElementById("crmWa").value = ""; document.getElementById("crmKet").value = "";
  renderCrm();
}

function renderCrm() {
  const list = JSON.parse(localStorage.getItem("sirgayo_crm") || "[]");
  if (!list.length) { document.getElementById("boxCrm").innerHTML = "<p style='font-size:12px;color:#64748b'>Belum ada data konsumen atau kurir.</p>"; return; }
  const baris = list.map(c => `<tr><td><b>${c.nama}</b> (${c.tipe === "Konsumen" ? "Order ke-" + c.orderKe : "Kurir"})<br><span style="font-size:11px;color:#475569">${c.riwayat || "-"} • ${c.waktu}</span></td><td class="num"><a href="${"https:" + "https://wa.me" + c.wa}" target="_blank" class="btn-wa">Chat WA</a></td></tr>`).join("");
  document.getElementById("boxCrm").innerHTML = `<table><tr><th>Nama & Riwayat</th><th class="num">Aksi</th></tr>${baris}</table>`;
}

document.querySelectorAll("#filterEntitas .pil").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll("#filterEntitas .pil").forEach(b => b.classList.remove("aktif"));
    btn.classList.add("aktif"); entitasAktif = btn.dataset.ent; hitungLaporan(); renderStokDanBom();
  };
});
document.querySelectorAll(".tabs .tab").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll(".tabs .tab").forEach(b => b.classList.remove("aktif"));
    document.querySelectorAll(".seksi").forEach(s => s.classList.add("hidden"));
    btn.classList.add("aktif"); document.getElementById("sec-" + btn.dataset.tab).classList.remove("hidden");
  };
});

hitungLaporan(); renderStokDanBom(); renderCrm();
