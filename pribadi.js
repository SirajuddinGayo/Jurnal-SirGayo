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
  let tipePribadi = "keluar", katAktif = "", subAktif = "", modePribadiAktif = true;

  function aturTampilanKategori(isPribadi) {
    modePribadiAktif = isPribadi;
    const box = document.getElementById("panelPribadiBox");
    if (box) box.style.display = isPribadi ? "block" : "none";
    const katUsaha = document.getElementById("revKategori");
    if (katUsaha && katUsaha.parentElement) {
      katUsaha.parentElement.style.display = isPribadi ? "none" : "";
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
    aturTampilanKategori(true);
  }

  function sinkronJenis() {
    const jEl = document.getElementById("revJenis");
    if (!jEl) return;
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
    }
    const revKet = document.getElementById("revKet");
    if (revKet) {
      const lamaK = revKet.value.replace(/^\[.*?\]\s*\(.*?\)\s*/, "").trim();
      revKet.value = lamaK ? `${prefix} ${lamaK}` : `${prefix} `;
    }
    const katUsaha = document.getElementById("revKategori");
    if (katUsaha) {
      let opt = Array.from(katUsaha.options).find(o => o.value === pos);
      if (!opt) { opt = new Option(pos, pos); katUsaha.add(opt); }
      katUsaha.value = pos;
    }
  }

  document.addEventListener("click", (e) => {
    const txt = (e.target.textContent || "").trim();
    if (txt === "Pribadi") aturTampilanKategori(true);
    else if (["Semua Usaha", "SirGayo Coffee", "SirGayo Marinasi", "Deplafon", "DBA"].includes(txt)) aturTampilanKategori(false);
  });

  window.addEventListener("DOMContentLoaded", pasangPanelInputPribadi);
})();

/* pribadi.js Bagian 3 - Laporan Rinci Anggota Keluarga & Rumah Tangga di laporan.html */
(function () {
  const rpPrib = (n) => "Rp " + Math.round(Number(n) || 0).toLocaleString("id-ID");

  function ambilTransaksiPribadi() {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith("sirgayo_")) continue;
      try {
        const d = JSON.parse(localStorage.getItem(k));
        if (Array.isArray(d) && d.length > 0 && (d[0].nominal !== undefined || d[0].Nominal !== undefined)) {
          return d.filter(x => (x.entitas || x.Entitas || "") === "Pribadi");
        }
      } catch (e) {}
    }
    return [];
  }

  function pasangTabLaporanPribadi() {
    const tabsBar = document.querySelector(".tabs");
    if (!tabsBar || document.getElementById("tabBtnPribadi")) return;

    const btn = document.createElement("button");
    btn.id = "tabBtnPribadi"; btn.className = "tab"; btn.dataset.tab = "pribadi";
    btn.textContent = "🏠 Pribadi";
    tabsBar.appendChild(btn);

    const sec = document.createElement("div");
    sec.id = "sec-pribadi"; sec.className = "seksi hidden";
    sec.innerHTML = `<div class="card"><h3>🏠 Ringkasan Kas & Pendapatan Pribadi</h3><div id="boxRingkasPribadi"></div></div>
      <div class="card"><h3>👨‍👩‍👧‍👦 Rincian Pengeluaran per Anggota Keluarga</h3><div id="boxAnggotaPribadi"></div></div>
      <div class="card"><h3>🏡 Rincian Rumah, Kendaraan & Belanja Dapur</h3><div id="boxRumahPribadi"></div></div>
      <div class="card"><h3>⚖️ Pemetaan ke Laporan Keuangan & Neraca</h3><div id="boxNeracaPribadi"></div></div>`;
    const lastSec = document.querySelectorAll(".seksi");
    if (lastSec.length) lastSec[lastSec.length - 1].parentNode.appendChild(sec);

    btn.onclick = () => {
      document.querySelectorAll(".tabs .tab").forEach(b => b.classList.remove("aktif"));
      document.querySelectorAll(".seksi").forEach(s => s.classList.add("hidden"));
      btn.classList.add("aktif"); sec.classList.remove("hidden");
      renderLaporanPribadi();
    };
  }

  function renderLaporanPribadi() {
    const txs = ambilTransaksiPribadi();
    const anggotaList = ["Papa", "Mama", "Frydo", "Win", "Yola", "Dinda"];
    const asetList = ["Rumah Sei Rotan", "Rumah Perjuangan", "Mobil", "Motor", "Transportasi Lainnya", "Belanja Dapur"];
    let masuk = 0, keluar = 0;
    const perGrup = {}, detailGrup = {}, perPos = {};

    txs.forEach(tx => {
      const nom = Number(tx.nominal || tx.Nominal || 0);
      const tipe = (tx.tipe || tx.Tipe || tx.jenis || tx.Jenis || "").toLowerCase();
      const isMasuk = tipe.includes("masuk") || tipe.includes("pendapatan");
      const ket = String(tx.keterangan || tx.Keterangan || "");
      const mKat = ket.match(/\[(.*?)\]/), mPos = ket.match(/\((.*?)\)/);
      const rawKat = mKat ? mKat[1] : (tx.kategori || tx.Kategori || "Lainnya");
      const parts = rawKat.split(" - ");
      const grup = parts[0].trim();
      const sub = parts[1] ? parts[1].trim() : ket;
      const labelPos = mPos ? mPos[1] : (isMasuk ? "Pendapatan Pribadi & Keluarga" : "Beban Pribadi, Penampilan & Sosial");

      if (isMasuk) { masuk += nom; }
      else {
        keluar += nom;
        perGrup[grup] = (perGrup[grup] || 0) + nom;
        if (!detailGrup[grup]) detailGrup[grup] = {};
        detailGrup[grup][sub] = (detailGrup[grup][sub] || 0) + nom;
      }
      perPos[labelPos] = (perPos[labelPos] || 0) + nom;
    });

    const buatTabelGrup = (daftar) => daftar.map(g => {
      const tot = perGrup[g] || 0;
      const subObj = detailGrup[g] || {};
      const subTxt = Object.keys(subObj).map(s => `${s}: ${rpPrib(subObj[s])}`).join(" • ");
      return `<tr><td><b>${g}</b>${subTxt ? `<br><span style="font-size:11px;color:#475569">${subTxt}</span>` : ""}</td><td class="num" style="font-weight:700;color:${tot > 0 ? '#dc2626' : '#64748b'}">${rpPrib(tot)}</td></tr>`;
    }).join("");

    document.getElementById("boxRingkasPribadi").innerHTML = `<table>
      <tr><td>Total Pendapatan Pribadi (Papa & Mama)</td><td class="num" style="color:#15803d;font-weight:700">${rpPrib(masuk)}</td></tr>
      <tr><td>Total Pengeluaran Pribadi & Keluarga</td><td class="num" style="color:#dc2626;font-weight:700">${rpPrib(keluar)}</td></tr>
      <tr class="tot"><td>Surplus / (Defisit) Kas Pribadi</td><td class="num">${rpPrib(masuk - keluar)}</td></tr>
    </table>`;
    document.getElementById("boxAnggotaPribadi").innerHTML = `<table><tr><th>Anggota Keluarga & Rincian</th><th class="num">Total</th></tr>${buatTabelGrup(anggotaList)}</table>`;
    document.getElementById("boxRumahPribadi").innerHTML = `<table><tr><th>Pos Rumah, Kendaraan & Dapur</th><th class="num">Total</th></tr>${buatTabelGrup(asetList)}</table>`;
    const rPos = Object.keys(perPos).map(p => `<tr><td>${p}</td><td class="num">${rpPrib(perPos[p])}</td></tr>`).join("");
    document.getElementById("boxNeracaPribadi").innerHTML = rPos ? `<table><tr><th>Pos Standar Akuntansi / Neraca</th><th class="num">Nilai</th></tr>${rPos}</table>` : "<p style='font-size:12px;color:#64748b'>Belum ada pemetaan pos neraca.</p>";
  }

  window.addEventListener("DOMContentLoaded", pasangTabLaporanPribadi);
})();
