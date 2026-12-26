/* laporan.js - Mesin Laporan SAK EMKM, Master BOM & CRM SirGayo */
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
  const kat = (tx.kategori || tx.Kategori || "").toLowerCase();
  const ket = (tx.keterangan || tx.Keterangan || "").toLowerCase();
  const tipe = (tx.tipe || tx.Tipe || tx.jenis || tx.Jenis || "").toLowerCase();
  const gabung = kat + " " + ket;
  const masuk = tipe.includes("masuk") || tipe.includes("pendapatan") || tipe.includes("in");

  if (masuk) {
    if (gabung.includes("lain") || gabung.includes("bunga") || gabung.includes("bonus")) return "Pendapatan Lain-lain";
    return "Pendapatan Usaha";
  }
  if (gabung.includes("bahan") || gabung.includes("biji") || gabung.includes("ikan") || gabung.includes("pvc") || gabung.includes("hpp") || gabung.includes("susu") || gabung.includes("gula") || gabung.includes("cup")) return "Harga Pokok Penjualan (HPP)";
  if (gabung.includes("gaji") || gabung.includes("upah") || gabung.includes("tukang")) return "Beban Gaji & Upah";
  if (gabung.includes("listrik") || gabung.includes("air") || gabung.includes("gas") || gabung.includes("kuota") || gabung.includes("internet")) return "Beban Utilitas (Listrik/Air/Gas)";
  if (gabung.includes("sewa") || gabung.includes("scaffolding") || gabung.includes("bor")) return "Beban Sewa Tempat & Alat";
  if (gabung.includes("iklan") || gabung.includes("promo") || gabung.includes("admin") || gabung.includes("komisi") || gabung.includes("ongkir")) return "Beban Pemasaran & Lokapasar";
  if (gabung.includes("prive") || gabung.includes("pribadi") || gabung.includes("tarik")) return "Prive / Penarikan Pemilik";
  return "Beban Operasional Lainnya";
}

function hitungLaporan() {
  const semua = ambilSemuaTransaksi();
  const data = entitasAktif === "ALL" ? semua : semua.filter(x => (x.entitas || x.Entitas || "") === entitasAktif);
  const pos = {
    "Pendapatan Usaha": 0, "Pendapatan Lain-lain": 0, "Harga Pokok Penjualan (HPP)": 0,
    "Beban Gaji & Upah": 0, "Beban Utilitas (Listrik/Air/Gas)": 0, "Beban Sewa Tempat & Alat": 0,
    "Beban Pemasaran & Lokapasar": 0, "Beban Operasional Lainnya": 0, "Prive / Penarikan Pemilik": 0
  };
  data.forEach(tx => {
    const nom = Number(tx.nominal || tx.Nominal || 0);
    const akun = klasifikasiAkun(tx);
    pos[akun] = (pos[akun] || 0) + nom;
  });

  const totPendapatan = pos["Pendapatan Usaha"] + pos["Pendapatan Lain-lain"];
  const labaKotor = totPendapatan - pos["Harga Pokok Penjualan (HPP)"];
  const totBeban = pos["Beban Gaji & Upah"] + pos["Beban Utilitas (Listrik/Air/Gas)"] + pos["Beban Sewa Tempat & Alat"] + pos["Beban Pemasaran & Lokapasar"] + pos["Beban Operasional Lainnya"];
  const labaBersih = labaKotor - totBeban;

  document.getElementById("boxLabaRugi").innerHTML = `<table>
    <tr><th>Pos Akun (Standar SAK EMKM)</th><th class="num">Jumlah</th></tr>
    <tr><td>Pendapatan Usaha</td><td class="num">${rp(pos["Pendapatan Usaha"])}</td></tr>
    <tr><td>Pendapatan Lain-lain</td><td class="num">${rp(pos["Pendapatan Lain-lain"])}</td></tr>
    <tr class="tot"><td>Total Pendapatan</td><td class="num">${rp(totPendapatan)}</td></tr>
    <tr><td>Harga Pokok Penjualan (HPP)</td><td class="num">(${rp(pos["Harga Pokok Penjualan (HPP)"])})</td></tr>
    <tr class="tot"><td>Laba Kotor</td><td class="num">${rp(labaKotor)}</td></tr>
    <tr><td>Beban Gaji & Upah</td><td class="num">${rp(pos["Beban Gaji & Upah"])}</td></tr>
    <tr><td>Beban Utilitas (Listrik/Air/Gas)</td><td class="num">${rp(pos["Beban Utilitas (Listrik/Air/Gas)"])}</td></tr>
    <tr><td>Beban Sewa Tempat & Alat</td><td class="num">${rp(pos["Beban Sewa Tempat & Alat"])}</td></tr>
    <tr><td>Beban Pemasaran & Lokapasar</td><td class="num">${rp(pos["Beban Pemasaran & Lokapasar"])}</td></tr>
    <tr><td>Beban Operasional Lainnya</td><td class="num">${rp(pos["Beban Operasional Lainnya"])}</td></tr>
    <tr class="tot"><td>Laba / (Rugi) Bersih Usaha</td><td class="num">${rp(labaBersih)}</td></tr>
    <tr><td>Prive / Penarikan Pribadi</td><td class="num">(${rp(pos["Prive / Penarikan Pemilik"])})</td></tr>
  </table>`;
  renderNeraca(labaBersih, pos["Prive / Penarikan Pemilik"], totPendapatan - pos["Harga Pokok Penjualan (HPP)"] - totBeban);
}
function simpanSaldoAwal() {
  const awal = {
    kas: Number(document.getElementById("inKasAwal").value) || 0,
    aset: Number(document.getElementById("inAsetTetap").value) || 0,
    utang: Number(document.getElementById("inUtangAwal").value) || 0
  };
  localStorage.setItem("sirgayo_saldo_awal", JSON.stringify(awal));
  hitungLaporan();
}

function renderNeraca(labaBersih, prive, arusKasOperasi) {
  const awal = JSON.parse(localStorage.getItem("sirgayo_saldo_awal") || '{"kas":0,"aset":0,"utang":0}');
  document.getElementById("inKasAwal").value = awal.kas || "";
  document.getElementById("inAsetTetap").value = awal.aset || "";
  document.getElementById("inUtangAwal").value = awal.utang || "";

  const kasAkhir = awal.kas + arusKasOperasi - prive;
  const totalAset = kasAkhir + awal.aset;
  const modalAwal = (awal.kas + awal.aset) - awal.utang;
  const ekuitasAkhir = modalAwal + labaBersih - prive;
  const totalPasiva = awal.utang + ekuitasAkhir;

  document.getElementById("boxNeraca").innerHTML = `<table>
    <tr><th>ASET</th><th class="num">Nilai</th></tr>
    <tr><td>Kas & Setara Kas (Saldo Akhir)</td><td class="num">${rp(kasAkhir)}</td></tr>
    <tr><td>Aset Tetap (Peralatan & Bangunan)</td><td class="num">${rp(awal.aset)}</td></tr>
    <tr class="tot"><td>TOTAL ASET</td><td class="num">${rp(totalAset)}</td></tr>
    <tr><th>LIABILITAS & EKUITAS</th><th class="num">Nilai</th></tr>
    <tr><td>Utang Usaha / Bank</td><td class="num">${rp(awal.utang)}</td></tr>
    <tr><td>Modal Pemilik Awal</td><td class="num">${rp(modalAwal)}</td></tr>
    <tr><td>Laba Bersih Berjalan - Prive</td><td class="num">${rp(labaBersih - prive)}</td></tr>
    <tr class="tot"><td>TOTAL LIABILITAS & EKUITAS</td><td class="num">${rp(totalPasiva)}</td></tr>
  </table>`;
}

function renderBom() {
  const daftar = entitasAktif === "ALL" ? MASTER_BOM_DEFAULT : MASTER_BOM_DEFAULT.filter(b => b.unit === entitasAktif);
  if (!daftar.length) {
    document.getElementById("boxBom").innerHTML = "<p style='font-size:12px;color:#64748b'>Belum ada Master BOM khusus untuk entitas ini.</p>";
    return;
  }
  const baris = daftar.map(b => `<tr>
    <td><b>${b.kode}</b><br><span style="color:#64748b;font-size:11px">${b.unit}</span></td>
    <td>${b.nama}</td>
    <td class="num">${rp(b.hpp)}</td>
    <td class="num">${rp(b.jual)}</td>
  </tr>`).join("");
  document.getElementById("boxBom").innerHTML = `<table><tr><th>Kode</th><th>Produk</th><th class="num">HPP</th><th class="num">Harga Jual</th></tr>${baris}</table>`;
}

function tambahCrm() {
  const tipe = document.getElementById("crmTipe").value;
  const nama = document.getElementById("crmNama").value.trim();
  const wa = document.getElementById("crmWa").value.replace(/\D/g, "");
  const ket = document.getElementById("crmKet").value.trim();
  if (!nama || !wa) return alert("Nama dan Nomor WA wajib diisi.");

  const list = JSON.parse(localStorage.getItem("sirgayo_crm") || "[]");
  const idx = list.findIndex(x => x.wa === wa && x.tipe === tipe);
  const waktu = new Date().toLocaleString("id-ID", { dateStyle: "short", timeStyle: "short" });

  if (idx >= 0) {
    list[idx].orderKe = (list[idx].orderKe || 1) + 1;
    list[idx].waktu = waktu;
    if (ket) list[idx].riwayat = (list[idx].riwayat ? list[idx].riwayat + ", " : "") + ket;
  } else {
    list.unshift({ tipe, nama, wa, riwayat: ket, waktu, orderKe: 1 });
  }
  localStorage.setItem("sirgayo_crm", JSON.stringify(list));
  document.getElementById("crmNama").value = "";
  document.getElementById("crmWa").value = "";
  document.getElementById("crmKet").value = "";
  renderCrm();
}

function renderCrm() {
  const list = JSON.parse(localStorage.getItem("sirgayo_crm") || "[]");
  if (!list.length) {
    document.getElementById("boxCrm").innerHTML = "<p style='font-size:12px;color:#64748b'>Belum ada data konsumen atau kurir tersimpan.</p>";
    return;
  }
  const baris = list.map(c => {
    const waLink = "https:" + "https://wa.me" + c.wa;
    const badge = c.tipe === "Konsumen" ? `Order ke-${c.orderKe}` : "Kurir";
    return `<tr>
      <td><b>${c.nama}</b> (${badge})<br><span style="font-size:11px;color:#475569">${c.riwayat || "-"} • ${c.waktu}</span></td>
      <td class="num"><a href="${waLink}" target="_blank" class="btn-wa">Chat WA</a></td>
    </tr>`;
  }).join("");
  document.getElementById("boxCrm").innerHTML = `<table><tr><th>Nama & Riwayat</th><th class="num">Aksi</th></tr>${baris}</table>`;
}

document.querySelectorAll("#filterEntitas .pil").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll("#filterEntitas .pil").forEach(b => b.classList.remove("aktif"));
    btn.classList.add("aktif");
    entitasAktif = btn.dataset.ent;
    hitungLaporan();
    renderBom();
  };
});

document.querySelectorAll(".tabs .tab").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll(".tabs .tab").forEach(b => b.classList.remove("aktif"));
    document.querySelectorAll(".seksi").forEach(s => s.classList.add("hidden"));
    btn.classList.add("aktif");
    document.getElementById("sec-" + btn.dataset.tab).classList.remove("hidden");
  };
});

hitungLaporan();
renderBom();
renderCrm();
