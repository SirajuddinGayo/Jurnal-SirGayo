/* pribadi.js Bagian 1 - Master Kategori Pribadi & Tebak Pintar Akuntansi/Neraca */
window.MASTER_PRIBADI = {
  keluar: {
    "Papa": ["Untuk Kesehatan", "Untuk Penampilan", "Untuk Pekerjaan", "Untuk Pergaulan", "Jajan", "Pengeluaran Lainnya"],
    "Mama": ["Untuk Kesehatan", "Untuk Penampilan", "Untuk Pekerjaan", "Untuk Pergaulan", "Jajan", "Pengeluaran Lainnya"],
    "Frydo": ["Untuk Karir", "Kesehatan", "Keluarganya", "Lainnya"],
    "Win": ["Untuk Karir", "Kesehatan", "Keluarganya", "Lainnya"],
    "Yola": ["Sekolah", "Les", "Jajan", "Peralatan Sekolah", "Perawatan Tubuh & Wajah", "Baju", "Aksesoris", "Lainnya"],
    "Dinda": ["Sekolah", "Les", "Jajan", "Peralatan Sekolah", "Perawatan Tubuh & Wajah", "Baju", "Aksesoris", "Lainnya"],
    "Rumah Sei Rotan": ["Listrik/Air/Internet", "Perawatan/Perbaikan Rumah", "Pajak/PBB/Iuran", "Perabot/Aset Rumah"],
    "Rumah Perjuangan": ["Listrik/Air/Internet", "Perawatan/Perbaikan Rumah", "Pajak/PBB/Iuran", "Perabot/Aset Rumah"],
    "Mobil": ["BBM", "Servis/Ganti Oli", "Pajak/STNK/Asuransi", "Parkir/Tol/Cuci"],
    "Motor": ["BBM", "Servis/Ganti Oli", "Pajak/STNK/Asuransi", "Parkir/Cuci"],
    "Transportasi Lainnya": ["Ojol/Taksi", "Bus/Kereta/Tiket", "Ongkos Kirim"],
    "Belanja Dapur": ["Sembako/Beras/Minyak", "Lauk/Sayur/Buah", "Gas/Air Galon", "Kebutuhan Rumah Tangga"]
  },
  masuk: {
    "Papa": ["Dari Gaji", "Dari Usaha", "Teken Kuasa", "Bantuan Anak", "Bantuan Keluarga"],
    "Mama": ["Dari Gaji", "Dari Usaha", "Teken Kuasa", "Bantuan Anak", "Bantuan Keluarga"]
  }
};

window.POS_AKUNTANSI_PRIBADI = [
  "Beban Konsumsi & Dapur", "Beban Pendidikan Anak", "Beban Kesehatan Keluarga",
  "Beban Utilitas & Pemeliharaan Rumah", "Beban Transportasi & Kendaraan",
  "Beban Pribadi, Penampilan & Sosial", "Bantuan Keluarga / Prive",
  "Aset Tetap / Peralatan (Neraca)", "Pendapatan Pribadi & Keluarga"
];

window.tebakPosAkuntansiPribadi = function (tipe, kat, sub) {
  if (tipe === "masuk") return "Pendapatan Pribadi & Keluarga";
  const k = (kat || "").toLowerCase(), s = (sub || "").toLowerCase();
  if (s.includes("aset") || s.includes("perabot")) return "Aset Tetap / Peralatan (Neraca)";
  if (k.includes("dapur") || s.includes("jajan")) return "Beban Konsumsi & Dapur";
  if (s.includes("sekolah") || s.includes("les")) return "Beban Pendidikan Anak";
  if (s.includes("kesehatan")) return "Beban Kesehatan Keluarga";
  if (k.includes("rumah")) return "Beban Utilitas & Pemeliharaan Rumah";
  if (k.includes("mobil") || k.includes("motor") || k.includes("transportasi")) return "Beban Transportasi & Kendaraan";
  if (k === "frydo" || k === "win" || s.includes("keluarganya")) return "Bantuan Keluarga / Prive";
  return "Beban Pribadi, Penampilan & Sosial";
};
/* pribadi.js Bagian 2 - Panel Input Pribadi di index.html */
(function () {
  let tipePribadi = "keluar", katAktif = "", subAktif = "", modePribadi = true;

  function cariElemenByLabel(kata) {
    const labels = Array.from(document.querySelectorAll("label, div, span, p, b, strong"));
    for (const lbl of labels) {
      if (lbl.children.length > 2) continue;
      if ((lbl.textContent || "").trim().toLowerCase().includes(kata.toLowerCase())) {
        let w = lbl.parentElement;
        for (let i = 0; i < 3 && w; i++) {
          const inp = w.querySelector("select, input:not([type='hidden']), textarea");
          if (inp && inp.id !== "selPosPribadi") return { label: lbl, input: inp, wrap: w };
          w = w.parentElement;
        }
      }
    }
    return null;
  }

  function cekApakahPribadi() {
    const m = document.body.innerText.match(/Mode\s+(Pribadi|Semua Usaha|SirGayo Coffee|SirGayo Marinasi|Deplafon|DBA)/i);
    if (m) return /pribadi/i.test(m[1]);
    return modePribadi;
  }

  function aturTampilanMode(isPrib) {
    modePribadi = isPrib;
    const box = document.getElementById("panelPribadiBox");
    if (box) box.style.display = isPrib ? "block" : "none";
    const pilPatch = document.getElementById("pilKategoriBox");
    if (pilPatch) pilPatch.style.display = isPrib ? "none" : "flex";
    const katObj = cariElemenByLabel("kategori akuntansi");
    if (katObj) {
      katObj.label.style.display = isPrib ? "none" : "";
      katObj.input.style.display = isPrib ? "none" : "";
    }
  }

  function pasangPanelInputPribadi() {
    const target = document.getElementById("revMentah");
    if (!target || document.getElementById("panelPribadiBox")) return;
    const box = document.createElement("div");
    box.id = "panelPribadiBox";
    box.style.cssText = "display:block;background:#f0f9ff;border:1px solid #bae6fd;border-radius:10px;padding:10px;margin:8px 0;font-size:12px;";
    box.innerHTML = `<div style="display:flex;gap:6px;margin-bottom:8px;align-items:center;">
      <b style="color:#0369a1;">🏠 Jurnal Pribadi:</b>
      <button type="button" id="btnPribKeluar" style="padding:4px 10px;border-radius:6px;border:none;background:#dc2626;color:#fff;font-weight:700;cursor:pointer;">Pengeluaran (-)</button>
      <button type="button" id="btnPribMasuk" style="padding:4px 10px;border-radius:6px;border:1px solid #cbd5e1;background:#fff;color:#334155;font-weight:700;cursor:pointer;">Pendapatan (+)</button>
    </div>
    <div id="gridKatPribadi" style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px;"></div>
    <div id="gridSubPribadi" style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px;"></div>
    <div id="boxKoreksiPos" style="display:none;background:#fff;padding:7px;border-radius:8px;border:1px solid #cbd5e1;">
      <div style="font-size:11px;color:#475569;margin-bottom:4px;">🤖 Tebakan Pos Akuntansi / Neraca (Bisa dikoreksi):</div>
      <select id="selPosPribadi" style="width:100%;padding:5px;border-radius:6px;border:1px solid #94a3b8;font-size:12px;font-weight:600;">
        ${window.POS_AKUNTANSI_PRIBADI.map(p => `<option value="${p}">${p}</option>`).join("")}
      </select>
    </div>`;
    target.parentNode.insertBefore(box, target);

    document.getElementById("btnPribKeluar").onclick = () => { tipePribadi = "keluar"; katAktif = ""; subAktif = ""; sinkronJenis(); renderKategori(); };
    document.getElementById("btnPribMasuk").onclick = () => { tipePribadi = "masuk"; katAktif = ""; subAktif = ""; sinkronJenis(); renderKategori(); };
    document.getElementById("selPosPribadi").onchange = terapkanKeForm;
    renderKategori();
    aturTampilanMode(cekApakahPribadi());
  }

  function sinkronJenis() {
    const jObj = cariElemenByLabel("jenis transaksi");
    const jEl = jObj ? jObj.input : document.getElementById("revJenis");
    if (!jEl || !jEl.options) return;
    for (const opt of jEl.options) {
      if (tipePribadi === "keluar" && /keluar/i.test(opt.value + opt.text)) { jEl.value = opt.value; break; }
      if (tipePribadi === "masuk" && /masuk/i.test(opt.value + opt.text)) { jEl.value = opt.value; break; }
    }
    jEl.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function renderKategori() {
    const bKel = document.getElementById("btnPribKeluar"), bMsk = document.getElementById("btnPribMasuk");
    bKel.style.background = tipePribadi === "keluar" ? "#dc2626" : "#fff"; bKel.style.color = tipePribadi === "keluar" ? "#fff" : "#334155";
    bMsk.style.background = tipePribadi === "masuk" ? "#16a34a" : "#fff"; bMsk.style.color = tipePribadi === "masuk" ? "#fff" : "#334155";
    const daftar = Object.keys(window.MASTER_PRIBADI[tipePribadi]);
    document.getElementById("gridKatPribadi").innerHTML = daftar.map(k =>
      `<button type="button" data-k="${k}" style="padding:5px 9px;border-radius:14px;border:1px solid #0284c7;background:${katAktif === k ? '#0284c7' : '#fff'};color:${katAktif === k ? '#fff' : '#0369a1'};font-size:11px;font-weight:600;cursor:pointer;">${k}</button>`
    ).join("");
    document.querySelectorAll("#gridKatPribadi button").forEach(btn => {
      btn.onclick = () => { katAktif = btn.dataset.k; subAktif = ""; renderKategori(); renderSub(); };
    });
    renderSub();
  }
  function renderSub() {
    const boxSub = document.getElementById("gridSubPribadi");
    if (!katAktif) { boxSub.innerHTML = ""; document.getElementById("boxKoreksiPos").style.display = "none"; return; }
    const subs = window.MASTER_PRIBADI[tipePribadi][katAktif] || [];
    boxSub.innerHTML = subs.map(s =>
      `<button type="button" data-s="${s}" style="padding:4px 8px;border-radius:8px;border:1px solid #f59e0b;background:${subAktif === s ? '#f59e0b' : '#fffbeb'};color:${subAktif === s ? '#fff' : '#92400e'};font-size:11px;font-weight:600;cursor:pointer;">${s}</button>`
    ).join("");
    document.querySelectorAll("#gridSubPribadi button").forEach(btn => {
      btn.onclick = () => {
        subAktif = btn.dataset.s;
        document.getElementById("selPosPribadi").value = window.tebakPosAkuntansiPribadi(tipePribadi, katAktif, subAktif);
        document.getElementById("boxKoreksiPos").style.display = "block";
        renderSub(); terapkanKeForm();
      };
    });
  }

  function terapkanKeForm() {
    if (!katAktif || !subAktif) return;
    sinkronJenis();
    const pos = document.getElementById("selPosPribadi").value;
    const prefix = `[${katAktif} - ${subAktif}] (${pos})`;

    const ketEl = document.getElementById("revMentah");
    if (ketEl) {
      const lama = ketEl.value.replace(/^\[.*?\]\s*\(.*?\)\s*/, "").trim();
      ketEl.value = lama ? `${prefix} ${lama}` : `${prefix} `;
      ketEl.dispatchEvent(new Event("input", { bubbles: true }));
    }
    const ketJurnal = cariElemenByLabel("keterangan jurnal");
    if (ketJurnal && ketJurnal.input) {
      const lamaJ = ketJurnal.input.value.replace(/^\[.*?\]\s*\(.*?\)\s*/, "").trim();
      ketJurnal.input.value = lamaJ ? `${prefix} ${lamaJ}` : `${prefix} `;
      ketJurnal.input.dispatchEvent(new Event("input", { bubbles: true }));
    }
    const katObj = cariElemenByLabel("kategori akuntansi");
    if (katObj && katObj.input) {
      if (katObj.input.tagName === "SELECT") {
        let opt = Array.from(katObj.input.options).find(o => o.value === pos);
        if (!opt) { opt = new Option(pos, pos); katObj.input.add(opt); }
      }
      katObj.input.value = pos;
      katObj.input.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }

  document.addEventListener("click", (e) => {
    const txt = (e.target.textContent || "").trim();
    if (/pribadi/i.test(txt) && txt.length < 25) setTimeout(() => aturTampilanMode(true), 50);
    else if (/semua usaha|sirgayo coffee|sirgayo marinasi|deplafon|\bdba\b/i.test(txt) && txt.length < 30) {
      setTimeout(() => aturTampilanMode(false), 50);
    } else if (/proses/i.test(txt)) {
      setTimeout(() => aturTampilanMode(cekApakahPribadi()), 120);
    }
  });

  setInterval(() => {
    if (!document.getElementById("panelPribadiBox")) pasangPanelInputPribadi();
    aturTampilanMode(cekApakahPribadi());
  }, 500);

  window.addEventListener("DOMContentLoaded", pasangPanelInputPribadi);
})();
/* pribadi.js Bagian 3 - Laporan Khusus Pribadi & Koreksi Pos di laporan.html */
(function () {
  function pasangLaporanPribadi() {
    const secKeu = document.getElementById("sec-keuangan") || document.getElementById("boxNeraca")?.parentElement;
    if (!secKeu) return;

    let boxPrib = document.getElementById("boxLaporanPribadi");
    if (!boxPrib) {
      boxPrib = document.createElement("div");
      boxPrib.id = "boxLaporanPribadi";
      boxPrib.style.cssText = "display:none;background:#f0f9ff;border:1px solid #bae6fd;border-radius:12px;padding:12px;margin:12px 0;";
      const targetNeraca = document.getElementById("boxNeraca");
      if (targetNeraca && targetNeraca.parentElement) {
        targetNeraca.parentElement.insertBefore(boxPrib, targetNeraca);
      } else {
        secKeu.prepend(boxPrib);
      }
    }

    const aktifBtn = document.querySelector("#filterEntitas .pil.aktif");
    const isPribadi = aktifBtn && (aktifBtn.dataset.ent === "Pribadi" || /pribadi/i.test(aktifBtn.textContent));
    boxPrib.style.display = isPribadi ? "block" : "none";
    if (!isPribadi) return;

    const semua = typeof ambilSemuaTransaksi === "function" ? ambilSemuaTransaksi() : [];
    const dataPrib = semua.filter(x => String(x.entitas || x.Entitas || "").trim() === "Pribadi");
    const rpFmt = (n) => "Rp " + Math.round(Number(n) || 0).toLocaleString("id-ID");

    const rekapKat = {};
    let totMasuk = 0, totKeluar = 0;

    dataPrib.forEach(tx => {
      const nom = Number(tx.nominal || tx.Nominal || 0);
      const jns = String(tx.jenis || tx.Jenis || "").toLowerCase();
      const ket = String(tx.keterangan || tx.Keterangan || "");
      const isMasuk = jns.includes("masuk") || jns.includes("pendapatan");
      if (isMasuk) totMasuk += nom;
      else totKeluar += nom;

      const m = ket.match(/^\[(.*?)\s*-\s*(.*?)\]/);
      const grup = m ? m[1] : (isMasuk ? "Pendapatan Pribadi" : "Pengeluaran Umum");
      if (!rekapKat[grup]) rekapKat[grup] = { masuk: 0, keluar: 0 };
      if (isMasuk) rekapKat[grup].masuk += nom;
      else rekapKat[grup].keluar += nom;
    });

    const barisGrup = Object.keys(rekapKat).map(g => `
      <tr>
        <td><b>${g}</b></td>
        <td class="num" style="color:#15803d">${rekapKat[g].masuk ? rpFmt(rekapKat[g].masuk) : "-"}</td>
        <td class="num" style="color:#b91c1c">${rekapKat[g].keluar ? rpFmt(rekapKat[g].keluar) : "-"}</td>
      </tr>
    `).join("");

    const barisTx = dataPrib.slice().reverse().slice(0, 25).map(tx => {
      const nom = Number(tx.nominal || tx.Nominal || 0);
      const jns = String(tx.jenis || tx.Jenis || "").toLowerCase();
      const isMasuk = jns.includes("masuk") || jns.includes("pendapatan");
      return `<tr>
        <td style="font-size:11px">${tx.tanggal || tx.Tanggal || "-"}<br><b>${tx.keterangan || tx.Keterangan || "-"}</b></td>
        <td class="num" style="font-weight:700;color:${isMasuk ? '#15803d' : '#b91c1c'}">${isMasuk ? '+' : '-'}${rpFmt(nom)}</td>
      </tr>`;
    }).join("");

    boxPrib.innerHTML = `
      <h3 style="margin:0 0 8px;font-size:14px;color:#0369a1;">🏠 Ringkasan & Rincian Jurnal Pribadi (${dataPrib.length} Transaksi)</h3>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
        <div style="background:#fff;padding:8px;border-radius:8px;border:1px solid #cbd5e1;">
          <div style="font-size:11px;color:#64748b">Total Pemasukan Pribadi</div>
          <div style="font-size:14px;font-weight:700;color:#15803d">${rpFmt(totMasuk)}</div>
        </div>
        <div style="background:#fff;padding:8px;border-radius:8px;border:1px solid #cbd5e1;">
          <div style="font-size:11px;color:#64748b">Total Pengeluaran Pribadi</div>
          <div style="font-size:14px;font-weight:700;color:#b91c1c">${rpFmt(totKeluar)}</div>
        </div>
      </div>
      ${barisGrup ? `<table><tr><th>Kelompok / Anggota Keluarga</th><th class="num">Masuk</th><th class="num">Keluar</th></tr>${barisGrup}</table>` : "<p style='font-size:12px;color:#64748b'>Belum ada data transaksi Pribadi.</p>"}
      <h4 style="margin:12px 0 6px;font-size:12px;color:#334155;">📋 Rincian Transaksi Pribadi Terbaru</h4>
      ${barisTx ? `<table><tr><th>Tanggal & Keterangan</th><th class="num">Nominal</th></tr>${barisTx}</table>` : ""}
    `;
  }

  document.addEventListener("click", (e) => {
    if (e.target.closest("#filterEntitas .pil")) {
      setTimeout(pasangLaporanPribadi, 80);
    }
  });

  window.addEventListener("DOMContentLoaded", () => setTimeout(pasangLaporanPribadi, 400));
  setInterval(pasangLaporanPribadi, 2000);
})();
/* pribadi.js Bagian 4 - Klik Baris Kategori Pribadi untuk Lihat Detail */
(function () {
  let aktif = "";
  setInterval(() => {
    const box = document.getElementById("boxLaporanPribadi");
    const tbl = box && box.style.display !== "none" ? box.querySelector("table") : null;
    if (!tbl) return;
    tbl.querySelectorAll("tr").forEach((tr, i) => {
      if (i === 0 || tr.dataset.ok) return;
      const td = tr.querySelector("td");
      if (!td) return;
      const grup = td.textContent.replace(/[▼▶]/g, "").trim();
      tr.dataset.ok = "1";
      tr.style.cursor = "pointer";
      td.innerHTML = `<span style="color:#0284c7;font-size:10px">${aktif === grup ? "▼ " : "▶ "}</span><b>${grup}</b>`;
      tr.onclick = () => { aktif = aktif === grup ? "" : grup; renderDetail(box, tbl); };
    });
    renderDetail(box, tbl);
  }, 800);

  function renderDetail(box, tbl) {
    let p = document.getElementById("panelDetailPribadi");
    if (!aktif) { if (p) p.remove(); return; }
    if (!p) {
      p = document.createElement("div");
      p.id = "panelDetailPribadi";
      p.style.cssText = "background:#fff;border:1px solid #0284c7;border-radius:8px;padding:10px;margin:8px 0;";
      tbl.insertAdjacentElement("afterend", p);
    }
    const list = (typeof ambilSemuaTransaksi === "function" ? ambilSemuaTransaksi() : []).filter(tx => {
      if (String(tx.entitas || tx.Entitas || "").trim() !== "Pribadi") return false;
      const j = String(tx.jenis || tx.Jenis || "").toLowerCase();
      const k = String(tx.keterangan || tx.Keterangan || "");
      const m = k.match(/^\[(.*?)\s*-\s*(.*?)\]/);
      const g = m ? m[1] : ((j.includes("masuk") || j.includes("pendapatan")) ? "Pendapatan Pribadi" : "Pengeluaran Umum");
      return g === aktif;
    }).reverse();
    const rows = list.map(tx => {
      const msk = /masuk|pendapatan/i.test(tx.jenis || tx.Jenis || "");
      const nom = "Rp " + Math.round(Number(tx.nominal || tx.Nominal || 0)).toLocaleString("id-ID");
      return `<tr><td style="font-size:11px;padding:4px 0;border-bottom:1px solid #f1f5f9"><span style="color:#64748b">${tx.tanggal || tx.Tanggal || "-"}</span><br><b>${tx.keterangan || tx.Keterangan || "-"}</b></td><td class="num" style="font-size:12px;font-weight:700;color:${msk ? "#15803d" : "#b91c1c"}">${msk ? "+" : "-"}${nom}</td></tr>`;
    }).join("");
    p.innerHTML = `<div style="display:flex;justify-content:space-between;margin-bottom:6px"><b style="font-size:12px;color:#0369a1">🔍 Detail: ${aktif} (${list.length})</b><button type="button" style="border:none;background:#fee2e2;color:#b91c1c;border-radius:4px;padding:2px 7px;font-size:11px;cursor:pointer">✕</button></div><table style="width:100%">${rows}</table>`;
    p.querySelector("button").onclick = () => { aktif = ""; p.remove(); };
  }
})();
