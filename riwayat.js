(function () {
  const LS_URL = "jurnal_sirgayo_gas_url";
  let lastParsedText = "";
  let isRendering = false;

  if ("serviceWorker" in navigator) {
    let refreshing = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!refreshing) { refreshing = true; window.location.reload(); }
    });
    navigator.serviceWorker.getRegistrations().then(regs => {
      regs.forEach(r => r.update());
    });
  }

  function todayISO() {
    const d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().split("T")[0];
  }

  function normDate(str) {
    if (!str) return "";
    const s = String(str).trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
    const m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
    if (m) return `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
    const d = new Date(s);
    if (!isNaN(d.getTime())) {
      return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().split("T")[0];
    }
    return "";
  }

  function parseNominalSmart(txt) {
    if (!txt) return 0;
    const low = txt.toLowerCase();
    let total = 0, m;
    const reUnit = /(\d+(?:[.,]\d+)?)\s*(juta|jt|ribu|rb|k)\b/g;
    while ((m = reUnit.exec(low)) !== null) {
      const val = parseFloat(m[1].replace(",", "."));
      total += (m[2] === "juta" || m[2] === "jt") ? val * 1000000 : val * 1000;
    }
    if (total > 0) return Math.round(total);
    const nums = low.match(/\b\d{1,3}(?:[.,]\d{3})+\b|\b\d{4,}\b/g);
    return nums ? (parseInt(nums[nums.length - 1].replace(/[.,]/g, ""), 10) || 0) : 0;
  }

  function findTxStorageKey() {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      try {
        const val = JSON.parse(localStorage.getItem(k));
        if (Array.isArray(val) && val.length > 0 && (val[0].nominal !== undefined || val[0].Nominal !== undefined)) {
          return k;
        }
      } catch (e) {}
    }
    return "jurnal_sirgayo_tx";
  }

  function getTxList() {
    const key = findTxStorageKey();
    try {
      const arr = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  function saveTxList(arr) {
    const key = findTxStorageKey();
    localStorage.setItem(key, JSON.stringify(arr));
    if (key !== "jurnal_sirgayo_tx") localStorage.setItem("jurnal_sirgayo_tx", JSON.stringify(arr));
  }

  function getGasUrl() {
    for (let i = 0; i < localStorage.length; i++) {
      const v = localStorage.getItem(localStorage.key(i)) || "";
      if (v.includes("script." + "https://google.com")) return v.trim();
    }
    const inp = document.getElementById("gasUrlInput");
    return inp ? inp.value.trim() : (localStorage.getItem(LS_URL) || "");
  }

  function syncFromSheet() {
    const url = getGasUrl();
    if (!url) return;
    fetch(url + (url.includes("?") ? "&" : "?") + "t=" + Date.now())
      .then(r => r.json())
      .then(res => {
        const rows = res.transaksi || res.data || [];
        if (!Array.isArray(rows) || rows.length === 0) return;
        const mapped = rows.map((r, idx) => ({
          id: r.ID || r.id || ("TX-" + idx),
          tanggal: normDate(r.Tanggal || r.tanggal) || todayISO(),
          entitas: r.Entitas || r.entitas || "Pribadi",
          jenis: r.Jenis || r.jenis || "Pengeluaran",
          kategori: r.Kategori || r.kategori || "Umum",
          keterangan: r.Keterangan || r.keterangan || "",
          nominal: Number(r.Nominal || r.nominal || 0),
          konsumen: r.Konsumen || r.konsumen || "",
          wa_konsumen: r.WA_Konsumen || r.wa_konsumen || "",
          driver: r.Driver || r.driver || "",
          wa_driver: r.WA_Driver || r.wa_driver || ""
        }));
        saveTxList(mapped);
        renderFilterRiwayat();
      }).catch(() => {});
  }
  function ensureDateFilterUI() {
    const listEl = document.getElementById("listRiwayat");
    if (!listEl || document.getElementById("filterTglRiwayat")) return;
    const bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;margin:8px 0;padding:8px 10px;background:#f1f5f9;border-radius:8px;border:1px solid #cbd5e1;";
    bar.innerHTML = `<span style="font-size:12px;font-weight:700;color:#1e3a8a;">📅 Filter Tanggal:</span>
      <input type="date" id="filterTglRiwayat" value="${todayISO()}" style="padding:5px 8px;border:1px solid #94a3b8;border-radius:6px;font-size:13px;font-weight:600;">`;
    listEl.parentNode.insertBefore(bar, listEl);
    document.getElementById("filterTglRiwayat").addEventListener("change", renderFilterRiwayat);
  }

  function renderFilterRiwayat() {
    if (isRendering) return;
    isRendering = true;
    try {
      ensureDateFilterUI();
      const listEl = document.getElementById("listRiwayat");
      const dateInput = document.getElementById("filterTglRiwayat");
      if (!listEl || !dateInput) return;

      const targetTgl = dateInput.value || todayISO();
      const all = getTxList();
      const filtered = all
        .filter(tx => normDate(tx.tanggal || tx.Tanggal) === targetTgl)
        .slice()
        .reverse();

      if (filtered.length === 0) {
        listEl.innerHTML = `<div style="text-align:center;color:#64748b;padding:14px;font-size:13px;background:#fff;border-radius:8px;border:1px dashed #cbd5e1;">Tidak ada transaksi pada tanggal <b>${targetTgl}</b>.</div>`;
        return;
      }

      listEl.innerHTML = filtered.map(tx => {
        const jns = String(tx.jenis || tx.Jenis || "Pengeluaran");
        const isOut = /keluar|beban|beli/i.test(jns);
        const warna = isOut ? "#dc2626" : "#16a34a";
        const tanda = isOut ? "-" : "+";
        const id = tx.id || tx.ID || "";
        const ent = tx.entitas || tx.Entitas || "Pribadi";
        const kat = tx.kategori || tx.Kategori || "Umum";
        const ket = tx.keterangan || tx.Keterangan || "-";
        const nom = Number(tx.nominal || tx.Nominal || 0);

        return `<div style="background:#fff;border:1px solid #e2e8f0;border-left:4px solid ${warna};border-radius:8px;padding:10px;margin-bottom:8px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <strong style="font-size:13px;color:#0f172a;">${ent} • ${kat}</strong>
            <span style="font-weight:700;color:${warna};font-size:14px;white-space:nowrap;">${tanda} Rp ${nom.toLocaleString("id-ID")}</span>
          </div>
          <div style="font-size:12px;color:#334155;margin:4px 0;">${ket}</div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;">
            <small style="color:#64748b;font-size:11px;">${targetTgl} • ${jns}</small>
            <div style="display:flex;gap:6px;">
              <button type="button" onclick="window.koreksiById('${id}')" style="padding:4px 8px;font-size:11px;background:#fef3c7;color:#92400e;border:1px solid #f59e0b;border-radius:6px;cursor:pointer;">✏️ Koreksi</button>
              <button type="button" onclick="window.hapusById('${id}')" style="padding:4px 8px;font-size:11px;background:#fee2e2;color:#991b1b;border:1px solid #ef4444;border-radius:6px;cursor:pointer;">🗑️ Hapus</button>
            </div>
          </div>
        </div>`;
      }).join("");
    } finally {
      setTimeout(() => { isRendering = false; }, 50);
    }
  }

  window.koreksiById = function (id) {
    const tx = getTxList().find(x => String(x.id || x.ID) === String(id));
    if (!tx) return;
    const setVal = (elId, val) => { const el = document.getElementById(elId); if (el) el.value = val; };
    const tgl = normDate(tx.tanggal || tx.Tanggal) || todayISO();
    setVal("tglTransaksi", tgl);
    setVal("revTanggal", tgl);
    setVal("entitasSelect", tx.entitas || tx.Entitas || "Pribadi");
    setVal("revEntitas", tx.entitas || tx.Entitas || "Pribadi");

    const jns = String(tx.jenis || tx.Jenis || "Pengeluaran");
    const jenisEl = document.getElementById("revJenis") || document.getElementById("jenisTransaksi");
    if (jenisEl) {
      const isOut = /keluar/i.test(jns);
      const isTrf = /transfer|mutasi/i.test(jns);
      for (const opt of jenisEl.options) {
        if (isTrf && /transfer|mutasi/i.test(opt.value + opt.text)) { jenisEl.value = opt.value; break; }
        if (isOut && /keluar/i.test(opt.value + opt.text)) { jenisEl.value = opt.value; break; }
        if (!isOut && !isTrf && /masuk/i.test(opt.value + opt.text)) { jenisEl.value = opt.value; break; }
      }
    }
    setVal("revKategori", tx.kategori || tx.Kategori || "");
    setVal("revNominal", tx.nominal || tx.Nominal || 0);
    setVal("revKet", tx.keterangan || tx.Keterangan || "");
    setVal("revMentah", tx.keterangan || tx.Keterangan || "");
    setVal("revKonsumen", tx.konsumen || tx.Konsumen || "");
    setVal("revWaKonsumen", tx.wa_konsumen || tx.WA_Konsumen || "");
    setVal("revDriver", tx.driver || tx.Driver || "");
    setVal("revWaDriver", tx.wa_driver || tx.WA_Driver || "");
    window.editingTxId = tx.id || tx.ID;
    const panel = document.getElementById("panelKoreksi") || document.getElementById("revNominal");
    if (panel) panel.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  window.hapusById = function (id) {
    if (!confirm("Hapus transaksi ini?")) return;
    const sisa = getTxList().filter(x => String(x.id || x.ID) !== String(id));
    saveTxList(sisa);
    renderFilterRiwayat();
    const url = getGasUrl();
    if (url) fetch(url, { method: "POST", body: JSON.stringify({ action: "delete", id: id }) }).catch(() => {});
  };

  setInterval(() => {
    const mentah = document.getElementById("revMentah");
    const nom = document.getElementById("revNominal");
    if (mentah && nom) {
      const txt = mentah.value.trim();
      if (txt && txt !== lastParsedText) {
        lastParsedText = txt;
        const angka = parseNominalSmart(txt);
        if (angka > 0 && (!nom.value || Number(nom.value) === 0)) nom.value = angka;
      }
    }
  }, 500);

  function lockRiwayatContainer() {
    const listEl = document.getElementById("listRiwayat");
    if (!listEl) return;
    const obs = new MutationObserver(() => {
      if (!isRendering) renderFilterRiwayat();
    });
    obs.observe(listEl, { childList: true });
    renderFilterRiwayat();
  }

  window.addEventListener("DOMContentLoaded", () => {
    lockRiwayatContainer();
    syncFromSheet();
  });
})();
