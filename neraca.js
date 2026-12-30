/* neraca.js Bagian 1 - Mesin Hitung Aset Tetap, Penyusutan Garis Lurus & Simpan ke Sheets */
window.NERACA_APP = {
  LS_ASET: "sirgayo_daftar_aset_v1",
  UMUR_EKONOMIS: {
    "Tanah": 0,
    "Bangunan": 20,
    "Kendaraan": 8,
    "Peralatan": 4
  },
  panelTerbuka: false,

  rp: function (n) {
    return "Rp " + Math.round(Number(n) || 0).toLocaleString("id-ID");
  },

  ambilDaftarAset: function () {
    try {
      const arr = JSON.parse(localStorage.getItem(this.LS_ASET) || "[]");
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  },

  simpanDaftarAset: function (list) {
    localStorage.setItem(this.LS_ASET, JSON.stringify(list));
  },

  hitungPenyusutanItem: function (item) {
    const harga = Number(item.harga) || 0;
    const thnBeli = Number(item.tahun) || 2026;
    const thnSekarang = 2026;
    const jenis = item.jenis || "Peralatan";
    const umur = this.UMUR_EKONOMIS[jenis] || 0;

    if (umur <= 0 || harga <= 0) {
      return { perolehan: harga, akumulasi: 0, nilaiBuku: harga, lamaPakai: Math.max(0, thnSekarang - thnBeli) };
    }

    const lamaPakai = Math.max(0, thnSekarang - thnBeli);
    const susutPerTahun = harga / umur;
    let akumulasi = Math.round(susutPerTahun * lamaPakai);
    if (akumulasi >= harga) akumulasi = Math.max(0, harga - 1);

    return {
      perolehan: harga,
      akumulasi: akumulasi,
      nilaiBuku: harga - akumulasi,
      lamaPakai: lamaPakai
    };
  },

  hitungNilaiPersediaan: function (ent) {
    const list = JSON.parse(localStorage.getItem("sirgayo_bahan_baku") || "[]");
    let total = 0;
    list.forEach(function (b) {
      const kode = String(b.kode || "").toUpperCase();
      if (ent !== "ALL" && ent !== "DBA") {
        if (ent === "Pribadi") return;
        if (ent === "SirGayo Marinasi" && !kode.startsWith("MR-") && kode !== "AIR-GLN") return;
        if (ent === "Deplafon" && !kode.startsWith("PF-")) return;
        if (ent === "SirGayo Coffee" && !kode.startsWith("KP-") && kode !== "AIR-GLN") return;
      }
      const sisa = Number(b.sisa) || 0;
      const harga = Number(b.harga) || 0;
      total += sisa * harga;
    });
    return Math.round(total);
  },

  tambahAsetTetap: function () {
    const ent = typeof entitasAktif !== "undefined" ? entitasAktif : "ALL";
    if (ent === "ALL") {
      alert("Pilih unit usaha atau Pribadi terlebih dahulu di filter atas sebelum menambah aset.");
      return;
    }
    const jenis = document.getElementById("inJenisAsetBaru").value;
    const nama = document.getElementById("inNamaAsetBaru").value.trim();
    const tahun = Number(document.getElementById("inTahunAsetBaru").value) || 2026;
    const harga = Number(document.getElementById("inHargaAsetBaru").value) || 0;

    if (!nama || harga <= 0) {
      alert("Nama aset dan harga perolehan wajib diisi.");
      return;
    }

    const list = this.ambilDaftarAset();
    list.push({
      id: "AST-" + Date.now(),
      entitas: ent,
      jenis: jenis,
      nama: nama,
      tahun: tahun,
      harga: harga
    });
    this.simpanDaftarAset(list);
    this.sinkronTotalAsetKeSaldoAwal(ent);

    document.getElementById("inNamaAsetBaru").value = "";
    document.getElementById("inHargaAsetBaru").value = "";
    if (typeof window.renderNeracaSak === "function") window.renderNeracaSak();
  },

  hapusAsetTetap: function (idAset) {
    if (!confirm("Hapus aset ini dari daftar Neraca?")) return;
    const list = this.ambilDaftarAset();
    const target = list.find(function (x) { return x.id === idAset; });
    const sisa = list.filter(function (x) { return x.id !== idAset; });
    this.simpanDaftarAset(sisa);
    if (target) this.sinkronTotalAsetKeSaldoAwal(target.entitas);
    if (typeof window.renderNeracaSak === "function") window.renderNeracaSak();
  },

  sinkronTotalAsetKeSaldoAwal: function (ent) {
    const list = this.ambilDaftarAset().filter(function (x) { return x.entitas === ent; });
    let totNilaiBuku = 0;
    const self = this;
    list.forEach(function (it) {
      totNilaiBuku += self.hitungPenyusutanItem(it).nilaiBuku;
    });

    const map = JSON.parse(localStorage.getItem("sirgayo_saldo_awal_map") || "{}");
    const cur = map[ent] || { kas: 0, aset: 0, utang: 0 };
    cur.aset = totNilaiBuku;
    map[ent] = cur;
    localStorage.setItem("sirgayo_saldo_awal_map", JSON.stringify(map));

    if (typeof kirimKeGas === "function") {
      kirimKeGas({
        action: "saveSaldoAwal",
        Entitas: ent,
        Kas_Awal: cur.kas || 0,
        Bank_Awal: 0,
        Persediaan_Awal: 0,
        Peralatan_Awal: totNilaiBuku,
        Hutang_Awal: cur.utang || 0,
        Modal_Awal: ((cur.kas || 0) + totNilaiBuku) - (cur.utang || 0)
      });
    }
  }
};
/* neraca.js Bagian 2A - Form Input Rincian Aset Tetap (Tanah, Bangunan, Kendaraan, Peralatan) */
(function () {
  const N = window.NERACA_APP;
  if (!N) return;

  window._buatHtmlPanelAset = function (ent) {
    const semua = N.ambilDaftarAset();
    const listEnt = ent === "ALL" ? semua : semua.filter(function (x) { return x.entitas === ent; });

    let barisAset = listEnt.map(function (it) {
      const h = N.hitungPenyusutanItem(it);
      const infoSusut = it.jenis === "Tanah"
        ? "Tanah (Tidak disusutkan)"
        : "Thn " + it.tahun + " (" + h.lamaPakai + " thn) • Susut: -" + N.rp(h.akumulasi);
      return '<tr style="border-bottom:1px solid #e2e8f0;">' +
        '<td style="padding:5px 2px;font-size:11px;"><b>' + it.nama + '</b> <span style="background:#e0f2fe;color:#0369a1;padding:1px 5px;border-radius:4px;font-size:9.5px;">' + it.jenis + '</span><br><span style="font-size:10px;color:#64748b;">Perolehan: ' + N.rp(h.perolehan) + ' • ' + infoSusut + '</span></td>' +
        '<td class="num" style="font-size:11.5px;font-weight:700;color:#0f172a;">' + N.rp(h.nilaiBuku) + '</td>' +
        '<td class="num"><button type="button" onclick="window.NERACA_APP.hapusAsetTetap(\'' + it.id + '\')" style="border:none;background:#fee2e2;color:#b91c1c;border-radius:5px;padding:3px 7px;font-size:10.5px;cursor:pointer;">✕</button></td>' +
        '</tr>';
    }).join("");

    let formTambah = ent === "ALL"
      ? '<div style="font-size:11px;color:#b45309;background:#fef3c7;padding:7px;border-radius:6px;margin-bottom:8px;">⚠️ Pilih unit usaha atau <b>Pribadi</b> di tombol filter paling atas untuk menambah/mengedit aset tetap.</div>'
      : '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px;">' +
        '<select id="inJenisAsetBaru" style="padding:6px;border:1px solid #94a3b8;border-radius:6px;font-size:11.5px;font-weight:600;">' +
        '<option value="Tanah">Tanah (0% Susut)</option>' +
        '<option value="Bangunan">Bangunan (20 Thn)</option>' +
        '<option value="Kendaraan">Kendaraan (8 Thn)</option>' +
        '<option value="Peralatan">Peralatan/Mesin (4 Thn)</option>' +
        '</select>' +
        '<input type="number" id="inTahunAsetBaru" value="2018" min="1980" max="2026" placeholder="Tahun Beli" style="padding:6px;border:1px solid #94a3b8;border-radius:6px;font-size:11.5px;">' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:1.4fr 1fr auto;gap:6px;margin-bottom:8px;">' +
        '<input type="text" id="inNamaAsetBaru" placeholder="Nama Aset (mis. Rumah Sei Rotan)" style="padding:6px;border:1px solid #94a3b8;border-radius:6px;font-size:11.5px;">' +
        '<input type="number" id="inHargaAsetBaru" placeholder="Harga Beli (Rp)" style="padding:6px;border:1px solid #94a3b8;border-radius:6px;font-size:11.5px;">' +
        '<button type="button" onclick="window.NERACA_APP.tambahAsetTetap()" style="padding:6px 10px;background:#0f766e;color:#fff;border:none;border-radius:6px;font-size:11px;font-weight:700;cursor:pointer;">+ Tambah</button>' +
        '</div>';

    return '<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:9px;margin-bottom:10px;">' +
      '<div style="font-size:11.5px;font-weight:700;color:#1e3a8a;margin-bottom:6px;">🏛️ Daftar Aset Tetap & Penyusutan Otomatis (' + ent + ')</div>' +
      formTambah +
      (barisAset ? '<table style="width:100%;"><tr><th style="font-size:10.5px;">Aset & Penyusutan</th><th class="num" style="font-size:10.5px;">Nilai Buku</th><th></th></tr>' + barisAset + '</table>' : '<div style="font-size:11px;color:#64748b;">Belum ada rincian aset tetap tercatat.</div>') +
      '</div>';
  };
})();
/* neraca.js Bagian 2B - Render Neraca SAK EMKM (Aset Lancar, Aset Tetap, Penyusutan & Balance) */
(function () {
  const N = window.NERACA_APP;
  if (!N) return;

  window.renderNeracaSak = function () {
    const box = document.getElementById("boxNeraca");
    if (!box) return;

    const ent = typeof entitasAktif !== "undefined" ? entitasAktif : "ALL";
    const semua = typeof ambilSemuaTransaksi === "function" ? ambilSemuaTransaksi() : [];
    const data = ent === "ALL" ? semua : semua.filter(function (x) { return (x.entitas || x.Entitas || "") === ent; });

    let totPend = 0, totHppBeban = 0, prive = 0, beliAsetBaru = 0;
    data.forEach(function (tx) {
      const nom = Number(tx.nominal || tx.Nominal || 0);
      const akun = typeof klasifikasiAkun === "function" ? klasifikasiAkun(tx) : "";
      const katAsli = String(tx.kategori || tx.Kategori || "").toLowerCase();
      if (akun.startsWith("Pendapatan")) totPend += nom;
      else if (akun.startsWith("Prive")) prive += nom;
      else if (katAsli.includes("aset tetap") || katAsli.includes("peralatan (neraca)")) beliAsetBaru += nom;
      else totHppBeban += nom;
    });

    const labaBersih = totPend - totHppBeban;
    const mapSaldo = JSON.parse(localStorage.getItem("sirgayo_saldo_awal_map") || "{}");
    const awal = mapSaldo[ent] || { kas: 0, aset: 0, utang: 0 };

    const semuaAset = N.ambilDaftarAset();
    const listAset = ent === "ALL" ? semuaAset : semuaAset.filter(function (x) { return x.entitas === ent; });

    const rekapJenis = { "Tanah": 0, "Bangunan": 0, "Kendaraan": 0, "Peralatan": 0 };
    let totPerolehan = 0, totSusut = 0, totNilaiBuku = 0;

    listAset.forEach(function (it) {
      const h = N.hitungPenyusutanItem(it);
      rekapJenis[it.jenis] = (rekapJenis[it.jenis] || 0) + h.perolehan;
      totPerolehan += h.perolehan;
      totSusut += h.akumulasi;
      totNilaiBuku += h.nilaiBuku;
    });

    if (listAset.length === 0 && (awal.aset || 0) > 0) {
      rekapJenis["Peralatan"] = awal.aset;
      totPerolehan = awal.aset;
      totNilaiBuku = awal.aset;
    }

    if (beliAsetBaru > 0) {
      rekapJenis["Peralatan"] += beliAsetBaru;
      totPerolehan += beliAsetBaru;
      totNilaiBuku += beliAsetBaru;
    }

    const persediaan = N.hitungNilaiPersediaan(ent);
    const kasAkhir = (awal.kas || 0) + labaBersih - prive - beliAsetBaru;
    const totalAktiva = kasAkhir + persediaan + totNilaiBuku;

    const modalAwal = (awal.kas || 0) + persediaan + (totNilaiBuku - beliAsetBaru) - (awal.utang || 0);
    const ekuitasAkhir = modalAwal + labaBersih - prive;
    const totalPasiva = (awal.utang || 0) + ekuitasAkhir;
    const isBalance = Math.abs(totalAktiva - totalPasiva) < 5;

    const teksTombol = N.panelTerbuka ? "▲ Tutup Pengaturan Aset" : "⚙️ Input / Edit Aset Tetap";
    let html = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
      '<span style="font-size:11px;font-weight:700;color:' + (isBalance ? '#15803d' : '#b91c1c') + ';">' + (isBalance ? '✅ NERACA SEIMBANG (SAK EMKM)' : '⚠️ CEK SELISIH NERACA') + '</span>' +
      '<button type="button" id="btnToggleAsetNeraca" style="padding:4px 9px;background:#1e3a8a;color:#fff;border:none;border-radius:6px;font-size:11px;font-weight:700;cursor:pointer;">' + teksTombol + '</button>' +
      '</div>';

    if (N.panelTerbuka && typeof window._buatHtmlPanelAset === "function") {
      html += window._buatHtmlPanelAset(ent);
    }

    html += '<table>' +
      '<tr><th>ASET (AKTIVA)</th><th class="num">Nilai</th></tr>' +
      '<tr><td style="padding-left:8px;">Kas & Setara Kas</td><td class="num">' + N.rp(kasAkhir) + '</td></tr>' +
      '<tr><td style="padding-left:8px;">Persediaan Bahan Baku</td><td class="num">' + N.rp(persediaan) + '</td></tr>' +
      '<tr><td style="padding-left:8px;">Tanah (Harga Perolehan)</td><td class="num">' + N.rp(rekapJenis["Tanah"]) + '</td></tr>' +
      '<tr><td style="padding-left:8px;">Bangunan (Harga Perolehan)</td><td class="num">' + N.rp(rekapJenis["Bangunan"]) + '</td></tr>' +
      '<tr><td style="padding-left:8px;">Kendaraan (Harga Perolehan)</td><td class="num">' + N.rp(rekapJenis["Kendaraan"]) + '</td></tr>' +
      '<tr><td style="padding-left:8px;">Peralatan & Mesin</td><td class="num">' + N.rp(rekapJenis["Peralatan"]) + '</td></tr>' +
      '<tr><td style="padding-left:8px;color:#b91c1c;">Akumulasi Penyusutan</td><td class="num" style="color:#b91c1c;">(' + N.rp(totSusut) + ')</td></tr>' +
      '<tr class="tot"><td>TOTAL ASET (AKTIVA)</td><td class="num">' + N.rp(totalAktiva) + '</td></tr>' +
      '<tr><th>LIABILITAS & EKUITAS (PASIVA)</th><th class="num">Nilai</th></tr>' +
      '<tr><td style="padding-left:8px;">Utang Usaha / Bank</td><td class="num">' + N.rp(awal.utang || 0) + '</td></tr>' +
      '<tr><td style="padding-left:8px;">Modal Awal Pemilik</td><td class="num">' + N.rp(modalAwal) + '</td></tr>' +
      '<tr><td style="padding-left:8px;">Laba / (Rugi) Berjalan</td><td class="num">' + N.rp(labaBersih) + '</td></tr>' +
      '<tr><td style="padding-left:8px;">Prive / Penarikan Pemilik</td><td class="num">(' + N.rp(prive) + ')</td></tr>' +
      '<tr class="tot"><td>TOTAL LIABILITAS & EKUITAS</td><td class="num">' + N.rp(totalPasiva) + '</td></tr>' +
      '</table>';

    box.innerHTML = html;
    const btnT = document.getElementById("btnToggleAsetNeraca");
    if (btnT) {
      btnT.onclick = function () {
        N.panelTerbuka = !N.panelTerbuka;
        window.renderNeracaSak();
      };
    }
  };

  const origHitung = window.hitungLaporan;
  if (typeof origHitung === "function") {
    window.hitungLaporan = function () {
      origHitung();
      window.renderNeracaSak();
    };
  }
  window.renderNeracaSak();
  setTimeout(window.renderNeracaSak, 600);
})();

