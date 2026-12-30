/* neraca.js Tahap 1 - Mesin Hitung Multi-Kas/Bank, Multi-Aset & Penyusutan */
window.NERACA_APP = {
  LS_MASTER: "sirgayo_saldo_lengkap_v2",
  UMUR_EKONOMIS: {
    "Tanah": 0,
    "Bangunan": 20,
    "Kendaraan": 8,
    "Mesin": 8,
    "Peralatan": 4,
    "Lain-lain": 0
  },

  rp: function (n) {
    return "Rp " + Math.round(Number(n) || 0).toLocaleString("id-ID");
  },

  ambilSemuaData: function () {
    try {
      const d = JSON.parse(localStorage.getItem(this.LS_MASTER) || "{}");
      return (d && typeof d === "object") ? d : {};
    } catch (e) {
      return {};
    }
  },

  ambilDataEntitas: function (ent) {
    const all = this.ambilSemuaData();
    if (ent === "ALL") {
      const gab = { kasList: [], asetList: [], utangList: [] };
      Object.keys(all).forEach(function (k) {
        if (k === "ALL") return;
        const item = all[k] || {};
        (item.kasList || []).forEach(function (x) { gab.kasList.push(Object.assign({ unit: k }, x)); });
        (item.asetList || []).forEach(function (x) { gab.asetList.push(Object.assign({ unit: k }, x)); });
        (item.utangList || []).forEach(function (x) { gab.utangList.push(Object.assign({ unit: k }, x)); });
      });
      return gab;
    }
    const cur = all[ent] || { kasList: [], asetList: [], utangList: [] };
    if (!Array.isArray(cur.kasList)) cur.kasList = [];
    if (!Array.isArray(cur.asetList)) cur.asetList = [];
    if (!Array.isArray(cur.utangList)) cur.utangList = [];
    return cur;
  },

  hitungSusut: function (item) {
    const harga = Number(item.harga) || 0;
    const thn = Number(item.tahun) || 2026;
    const umur = this.UMUR_EKONOMIS[item.jenis] || 0;
    const lama = Math.max(0, 2026 - thn);
    if (umur <= 0 || harga <= 0) return { perolehan: harga, akumulasi: 0, nilaiBuku: harga, lama: lama };
    let akm = Math.round((harga / umur) * lama);
    if (akm >= harga) akm = Math.max(0, harga - 1);
    return { perolehan: harga, akumulasi: akm, nilaiBuku: harga - akm, lama: lama };
  },

  hitungPersediaan: function (ent) {
    const list = JSON.parse(localStorage.getItem("sirgayo_bahan_baku") || "[]");
    let tot = 0;
    list.forEach(function (b) {
      const k = String(b.kode || "").toUpperCase();
      if (ent !== "ALL" && ent !== "DBA") {
        if (ent === "Pribadi") return;
        if (ent === "SirGayo Marinasi" && !k.startsWith("MR-") && k !== "AIR-GLN") return;
        if (ent === "Deplafon" && !k.startsWith("PF-")) return;
        if (ent === "SirGayo Coffee" && !k.startsWith("KP-") && k !== "AIR-GLN") return;
      }
      tot += (Number(b.sisa) || 0) * (Number(b.harga) || 0);
    });
    return Math.round(tot);
  },
  tambahItem: function (grup) {
    const ent = typeof entitasAktif !== "undefined" ? entitasAktif : "ALL";
    if (ent === "ALL") return;
    const all = this.ambilSemuaData();
    const cur = this.ambilDataEntitas(ent);

    if (grup === "kas") {
      const nama = document.getElementById("inKasNama").value.trim();
      const nom = Number(document.getElementById("inKasNom").value) || 0;
      if (!nama || nom <= 0) return alert("Isi nama Kas/Bank dan nominalnya.");
      cur.kasList.push({ id: "K-" + Date.now(), nama: nama, nominal: nom });
    } else if (grup === "aset") {
      const jenis = document.getElementById("inAsetJenis").value;
      const nama = document.getElementById("inAsetNama").value.trim();
      const tahun = Number(document.getElementById("inAsetTahun").value) || 2018;
      const harga = Number(document.getElementById("inAsetHarga").value) || 0;
      if (!nama || harga <= 0) return alert("Isi nama aset dan harga perolehannya.");
      cur.asetList.push({ id: "A-" + Date.now(), jenis: jenis, nama: nama, tahun: tahun, harga: harga });
    } else if (grup === "utang") {
      const nama = document.getElementById("inUtangNama").value.trim();
      const nom = Number(document.getElementById("inUtangNom").value) || 0;
      if (!nama || nom <= 0) return alert("Isi sumber/pemberi utang dan nominalnya.");
      cur.utangList.push({ id: "U-" + Date.now(), nama: nama, nominal: nom });
    }

    all[ent] = cur;
    localStorage.setItem(this.LS_MASTER, JSON.stringify(all));
    this.simpanKeCloudDanRender(ent, false);
  },

  hapusItem: function (grup, id) {
    const ent = typeof entitasAktif !== "undefined" ? entitasAktif : "ALL";
    if (ent === "ALL") return;
    const all = this.ambilSemuaData();
    const cur = this.ambilDataEntitas(ent);
    if (grup === "kas") cur.kasList = cur.kasList.filter(function (x) { return x.id !== id; });
    if (grup === "aset") cur.asetList = cur.asetList.filter(function (x) { return x.id !== id; });
    if (grup === "utang") cur.utangList = cur.utangList.filter(function (x) { return x.id !== id; });
    all[ent] = cur;
    localStorage.setItem(this.LS_MASTER, JSON.stringify(all));
    this.simpanKeCloudDanRender(ent, false);
  },

  simpanKeCloudDanRender: function (ent, tampilNotif) {
    const self = this;
    const cur = this.ambilDataEntitas(ent);
    let totKas = 0, totAsetBuku = 0, totUtang = 0;
    cur.kasList.forEach(function (x) { totKas += Number(x.nominal) || 0; });
    cur.asetList.forEach(function (x) { totAsetBuku += self.hitungSusut(x).nilaiBuku; });
    cur.utangList.forEach(function (x) { totUtang += Number(x.nominal) || 0; });

    const mapLama = JSON.parse(localStorage.getItem("sirgayo_saldo_awal_map") || "{}");
    mapLama[ent] = { kas: totKas, aset: totAsetBuku, utang: totUtang };
    let allKas = 0, allAset = 0, allUtang = 0;
    Object.keys(mapLama).forEach(function (k) {
      if (k !== "ALL") {
        allKas += Number(mapLama[k].kas) || 0;
        allAset += Number(mapLama[k].aset) || 0;
        allUtang += Number(mapLama[k].utang) || 0;
      }
    });
    mapLama["ALL"] = { kas: allKas, aset: allAset, utang: allUtang };
    localStorage.setItem("sirgayo_saldo_awal_map", JSON.stringify(mapLama));

    if (typeof kirimKeGas === "function" && ent !== "ALL") {
      kirimKeGas({
        action: "saveSaldoAwal",
        Entitas: ent,
        Kas_Awal: totKas,
        Bank_Awal: 0,
        Persediaan_Awal: 0,
        Peralatan_Awal: totAsetBuku,
        Hutang_Awal: totUtang,
        Modal_Awal: (totKas + totAsetBuku) - totUtang,
        Rincian_JSON: JSON.stringify(cur)
      });
    }

    if (typeof window.renderPanelSaldoAwal === "function") window.renderPanelSaldoAwal();
    if (typeof window.renderNeracaSak === "function") window.renderNeracaSak();
    if (tampilNotif) alert("Saldo Awal, Rincian Bank, Aset Tetap & Utang untuk " + ent + " berhasil disimpan!");
  }
};
/* neraca.js Tahap 3 - Form Dinamis di Kartu Pengaturan Saldo Awal Atas */
(function () {
  const N = window.NERACA_APP;
  if (!N) return;

  window.renderPanelSaldoAwal = function () {
    const inpLama = document.getElementById("inKasAwal");
    if (!inpLama) return;
    const kartu = inpLama.closest(".kartu") || inpLama.parentElement;
    if (!kartu) return;

    const ent = typeof entitasAktif !== "undefined" ? entitasAktif : "ALL";
    const data = N.ambilDataEntitas(ent);

    let totKas = 0, totAsetBuku = 0, totUtang = 0;
    data.kasList.forEach(function (x) { totKas += Number(x.nominal) || 0; });
    data.asetList.forEach(function (x) { totAsetBuku += N.hitungSusut(x).nilaiBuku; });
    data.utangList.forEach(function (x) { totUtang += Number(x.nominal) || 0; });

    const listKasHtml = data.kasList.map(function (k) {
      const labelUnit = ent === "ALL" && k.unit ? " <span style='color:#64748b;font-size:10px'>(" + k.unit + ")</span>" : "";
      const btnHapus = ent === "ALL" ? "" : '<button type="button" onclick="window.NERACA_APP.hapusItem(\'kas\',\'' + k.id + '\')" style="border:none;background:#fee2e2;color:#b91c1c;border-radius:4px;padding:2px 6px;font-size:10px;cursor:pointer;margin-left:6px;">✕</button>';
      return '<div style="display:flex;justify-content:space-between;align-items:center;padding:4px 0;border-bottom:1px dashed #e2e8f0;font-size:11.5px;">' +
        '<span>• ' + k.nama + labelUnit + '</span>' +
        '<span><b>' + N.rp(k.nominal) + '</b>' + btnHapus + '</span></div>';
    }).join("");

    const listAsetHtml = data.asetList.map(function (a) {
      const h = N.hitungSusut(a);
      const labelUnit = ent === "ALL" && a.unit ? " • " + a.unit : "";
      const infoSusut = (a.jenis === "Tanah" || a.jenis === "Lain-lain")
        ? "Thn " + a.tahun + " (0% Susut)"
        : "Thn " + a.tahun + " (" + h.lama + " thn) • Susut: -" + N.rp(h.akumulasi);
      const btnHapus = ent === "ALL" ? "" : '<button type="button" onclick="window.NERACA_APP.hapusItem(\'aset\',\'' + a.id + '\')" style="border:none;background:#fee2e2;color:#b91c1c;border-radius:4px;padding:2px 6px;font-size:10px;cursor:pointer;margin-left:6px;">✕</button>';
      return '<div style="display:flex;justify-content:space-between;align-items:center;padding:5px 0;border-bottom:1px dashed #e2e8f0;font-size:11.5px;">' +
        '<div><b>' + a.nama + '</b> <span style="background:#e0f2fe;color:#0369a1;padding:1px 5px;border-radius:4px;font-size:9.5px;">' + a.jenis + '</span><br><span style="font-size:10px;color:#64748b;">Perolehan ' + N.rp(h.perolehan) + ' • ' + infoSusut + labelUnit + '</span></div>' +
        '<div style="text-align:right;"><b>' + N.rp(h.nilaiBuku) + '</b>' + btnHapus + '</div></div>';
    }).join("");

    const listUtangHtml = data.utangList.map(function (u) {
      const labelUnit = ent === "ALL" && u.unit ? " <span style='color:#64748b;font-size:10px'>(" + u.unit + ")</span>" : "";
      const btnHapus = ent === "ALL" ? "" : '<button type="button" onclick="window.NERACA_APP.hapusItem(\'utang\',\'' + u.id + '\')" style="border:none;background:#fee2e2;color:#b91c1c;border-radius:4px;padding:2px 6px;font-size:10px;cursor:pointer;margin-left:6px;">✕</button>';
      return '<div style="display:flex;justify-content:space-between;align-items:center;padding:4px 0;border-bottom:1px dashed #e2e8f0;font-size:11.5px;">' +
        '<span>• ' + u.nama + labelUnit + '</span>' +
        '<span><b style="color:#b91c1c;">' + N.rp(u.nominal) + '</b>' + btnHapus + '</span></div>';
    }).join("");

    const infoAll = ent === "ALL"
      ? '<div style="background:#fef3c7;color:#92400e;padding:7px 9px;border-radius:7px;font-size:11px;margin-bottom:10px;">💡 Mode <b>Semua Usaha</b> menampilkan gabungan seluruh unit. Pilih tab <b>Pribadi</b> atau salah satu unit di atas untuk menambah/mengedit saldo awal.</div>'
      : '';

    const formKas = ent === "ALL" ? "" :
      '<div style="display:grid;grid-template-columns:1.3fr 1fr auto;gap:5px;margin-top:6px;">' +
      '<input type="text" id="inKasNama" placeholder="Nama Kas/Bank (mis. BSI, BRI, Tunai)" style="padding:6px;border:1px solid #94a3b8;border-radius:6px;font-size:11.5px;">' +
      '<input type="number" id="inKasNom" placeholder="Saldo (Rp)" style="padding:6px;border:1px solid #94a3b8;border-radius:6px;font-size:11.5px;">' +
      '<button type="button" onclick="window.NERACA_APP.tambahItem(\'kas\')" style="padding:6px 9px;background:#0f766e;color:#fff;border:none;border-radius:6px;font-size:11px;font-weight:700;cursor:pointer;">+ Bank</button>' +
      '</div>';

    const formAset = ent === "ALL" ? "" :
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:6px;">' +
      '<select id="inAsetJenis" style="padding:6px;border:1px solid #94a3b8;border-radius:6px;font-size:11.5px;font-weight:600;">' +
      '<option value="Tanah">Tanah (0% Susut)</option>' +
      '<option value="Bangunan">Bangunan (20 Thn)</option>' +
      '<option value="Kendaraan">Kendaraan (8 Thn)</option>' +
      '<option value="Mesin">Mesin (8 Thn)</option>' +
      '<option value="Peralatan">Peralatan (4 Thn)</option>' +
      '<option value="Lain-lain">Lain-lain (0% Susut)</option>' +
      '</select>' +
      '<input type="number" id="inAsetTahun" value="2018" min="1980" max="2026" placeholder="Tahun Perolehan" style="padding:6px;border:1px solid #94a3b8;border-radius:6px;font-size:11.5px;">' +
      '</div>' +
      '<div style="display:grid;grid-template-columns:1.3fr 1fr auto;gap:5px;margin-top:5px;">' +
      '<input type="text" id="inAsetNama" placeholder="Nama Aset (mis. Rumah, Mesin Kopi)" style="padding:6px;border:1px solid #94a3b8;border-radius:6px;font-size:11.5px;">' +
      '<input type="number" id="inAsetHarga" placeholder="Harga Beli (Rp)" style="padding:6px;border:1px solid #94a3b8;border-radius:6px;font-size:11.5px;">' +
      '<button type="button" onclick="window.NERACA_APP.tambahItem(\'aset\')" style="padding:6px 9px;background:#0f766e;color:#fff;border:none;border-radius:6px;font-size:11px;font-weight:700;cursor:pointer;">+ Aset</button>' +
      '</div>';

    const formUtang = ent === "ALL" ? "" :
      '<div style="display:grid;grid-template-columns:1.3fr 1fr auto;gap:5px;margin-top:6px;">' +
      '<input type="text" id="inUtangNama" placeholder="Utang dari mana (mis. KUR BRI, Supplier)" style="padding:6px;border:1px solid #94a3b8;border-radius:6px;font-size:11.5px;">' +
      '<input type="number" id="inUtangNom" placeholder="Nilai Utang (Rp)" style="padding:6px;border:1px solid #94a3b8;border-radius:6px;font-size:11.5px;">' +
      '<button type="button" onclick="window.NERACA_APP.tambahItem(\'utang\')" style="padding:6px 9px;background:#0f766e;color:#fff;border:none;border-radius:6px;font-size:11px;font-weight:700;cursor:pointer;">+ Utang</button>' +
      '</div>';

    const btnSimpanUtama = ent === "ALL" ? "" :
      '<button type="button" onclick="window.NERACA_APP.simpanKeCloudDanRender(\'' + ent + '\', true)" style="width:100%;margin-top:10px;padding:10px;background:#1e3a8a;color:#fff;border:none;border-radius:8px;font-size:12.5px;font-weight:700;cursor:pointer;">💾 Simpan Saldo Awal (' + ent + ')</button>';

    kartu.innerHTML =
      '<h2>Pengaturan Saldo Awal Neraca (' + ent + ')</h2>' +
      '<input type="hidden" id="inKasAwal" value="' + totKas + '">' +
      '<input type="hidden" id="inAsetTetap" value="' + totAsetBuku + '">' +
      '<input type="hidden" id="inUtangAwal" value="' + totUtang + '">' +
      infoAll +
      '<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:8px;margin-bottom:8px;">' +
      '<div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:700;color:#0f172a;margin-bottom:4px;"><span>🏦 1. Kas & Rekening Bank Awal</span><span style="color:#15803d;">' + N.rp(totKas) + '</span></div>' +
      (listKasHtml || '<div style="font-size:10.5px;color:#64748b;">Belum ada rincian kas/bank.</div>') + formKas +
      '</div>' +
      '<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:8px;margin-bottom:8px;">' +
      '<div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:700;color:#0f172a;margin-bottom:4px;"><span>🏛️ 2. Aset Tetap Awal (Nilai Buku Setelah Susut)</span><span style="color:#1e3a8a;">' + N.rp(totAsetBuku) + '</span></div>' +
      (listAsetHtml || '<div style="font-size:10.5px;color:#64748b;">Belum ada rincian aset tetap.</div>') + formAset +
      '</div>' +
      '<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:8px;">' +
      '<div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:700;color:#0f172a;margin-bottom:4px;"><span>💳 3. Utang Usaha / Bank Awal</span><span style="color:#b91c1c;">' + N.rp(totUtang) + '</span></div>' +
      (listUtangHtml || '<div style="font-size:10.5px;color:#64748b;">Tidak ada utang awal.</div>') + formUtang +
      '</div>' +
      btnSimpanUtama;
  };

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
    const saldoEnt = N.ambilDataEntitas(ent);

    let totKasAwal = 0, totUtangAwal = 0, totSusut = 0, totNilaiBukuAset = 0;
    const rekapJenis = { "Tanah": 0, "Bangunan": 0, "Kendaraan": 0, "Mesin": 0, "Peralatan": 0, "Lain-lain": 0 };

    saldoEnt.kasList.forEach(function (k) { totKasAwal += Number(k.nominal) || 0; });
    saldoEnt.utangList.forEach(function (u) { totUtangAwal += Number(u.nominal) || 0; });
    saldoEnt.asetList.forEach(function (a) {
      const h = N.hitungSusut(a);
      rekapJenis[a.jenis] = (rekapJenis[a.jenis] || 0) + h.perolehan;
      totSusut += h.akumulasi;
      totNilaiBukuAset += h.nilaiBuku;
    });

    if (beliAsetBaru > 0) {
      rekapJenis["Peralatan"] += beliAsetBaru;
      totNilaiBukuAset += beliAsetBaru;
    }

    const persediaan = N.hitungPersediaan(ent);
    const kasAkhir = totKasAwal + labaBersih - prive - beliAsetBaru;
    const totalAktiva = kasAkhir + persediaan + totNilaiBukuAset;

    const modalAwal = totKasAwal + persediaan + (totNilaiBukuAset - beliAsetBaru) - totUtangAwal;
    const ekuitasAkhir = modalAwal + labaBersih - prive;
    const totalPasiva = totUtangAwal + ekuitasAkhir;
    const isBalance = Math.abs(totalAktiva - totalPasiva) < 5;

    box.innerHTML =
      '<div style="font-size:11px;font-weight:700;color:' + (isBalance ? '#15803d' : '#b91c1c') + ';margin-bottom:6px;">' +
      (isBalance ? '✅ NERACA SEIMBANG (SAK EMKM)' : '⚠️ CEK SELISIH NERACA') + '</div>' +
      '<table>' +
      '<tr><th>ASET (AKTIVA)</th><th class="num">Nilai</th></tr>' +
      '<tr><td style="padding-left:8px;">Kas & Setara Kas</td><td class="num">' + N.rp(kasAkhir) + '</td></tr>' +
      '<tr><td style="padding-left:8px;">Persediaan Bahan Baku</td><td class="num">' + N.rp(persediaan) + '</td></tr>' +
      '<tr><td style="padding-left:8px;">Tanah (Harga Perolehan)</td><td class="num">' + N.rp(rekapJenis["Tanah"]) + '</td></tr>' +
      '<tr><td style="padding-left:8px;">Bangunan (Harga Perolehan)</td><td class="num">' + N.rp(rekapJenis["Bangunan"]) + '</td></tr>' +
      '<tr><td style="padding-left:8px;">Kendaraan (Harga Perolehan)</td><td class="num">' + N.rp(rekapJenis["Kendaraan"]) + '</td></tr>' +
      '<tr><td style="padding-left:8px;">Mesin (Harga Perolehan)</td><td class="num">' + N.rp(rekapJenis["Mesin"]) + '</td></tr>' +
      '<tr><td style="padding-left:8px;">Peralatan (Harga Perolehan)</td><td class="num">' + N.rp(rekapJenis["Peralatan"]) + '</td></tr>' +
      '<tr><td style="padding-left:8px;">Aset Lain-lain</td><td class="num">' + N.rp(rekapJenis["Lain-lain"]) + '</td></tr>' +
      '<tr><td style="padding-left:8px;color:#b91c1c;">Akumulasi Penyusutan</td><td class="num" style="color:#b91c1c;">(' + N.rp(totSusut) + ')</td></tr>' +
      '<tr class="tot"><td>TOTAL ASET (AKTIVA)</td><td class="num">' + N.rp(totalAktiva) + '</td></tr>' +
      '<tr><th>LIABILITAS & EKUITAS (PASIVA)</th><th class="num">Nilai</th></tr>' +
      '<tr><td style="padding-left:8px;">Utang Usaha / Bank</td><td class="num">' + N.rp(totUtangAwal) + '</td></tr>' +
      '<tr><td style="padding-left:8px;">Modal Awal Pemilik</td><td class="num">' + N.rp(modalAwal) + '</td></tr>' +
      '<tr><td style="padding-left:8px;">Laba / (Rugi) Berjalan</td><td class="num">' + N.rp(labaBersih) + '</td></tr>' +
      '<tr><td style="padding-left:8px;">Prive / Penarikan Pemilik</td><td class="num">(' + N.rp(prive) + ')</td></tr>' +
      '<tr class="tot"><td>TOTAL LIABILITAS & EKUITAS</td><td class="num">' + N.rp(totalPasiva) + '</td></tr>' +
      '</table>';
  };

  const origHitung = window.hitungLaporan;
  if (typeof origHitung === "function") {
    window.hitungLaporan = function () {
      origHitung();
      window.renderPanelSaldoAwal();
      window.renderNeracaSak();
    };
  }
  window.renderPanelSaldoAwal();
  window.renderNeracaSak();
  setTimeout(function () { window.renderPanelSaldoAwal(); window.renderNeracaSak(); }, 500);
})();
