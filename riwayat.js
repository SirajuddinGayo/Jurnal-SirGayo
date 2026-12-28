(function () {
  const LS_TX = "jurnal_sirgayo_tx";
  const LS_URL = "jurnal_sirgayo_gas_url";
  let lastParsedText = "";

  function todayISO() {
    const d = new Date();
    const off = d.getTimezoneOffset();
    return new Date(d.getTime() - off * 60000).toISOString().split("T")[0];
  }

  function normDate(str) {
    if (!str) return todayISO();
    const s = String(str).trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
    const m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
    if (m) return `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
    return todayISO();
  }

  function parseNominalSmart(txt) {
    if (!txt) return 0;
    const low = txt.toLowerCase();
    let total = 0;
    const reUnit = /(\d+(?:[.,]\d+)?)\s*(juta|jt|ribu|rb|k)\b/g;
    let m;
    while ((m = reUnit.exec(low)) !== null) {
      const val = parseFloat(m[1].replace(",", "."));
      const u = m[2];
      if (u === "juta" || u === "jt") total += val * 1000000;
      else total += val * 1000;
    }
    if (total > 0) return Math.round(total);
    const nums = low.match(/\b\d{1,3}(?:[.,]\d{3})+\b|\b\d{4,}\b/g);
    if (nums && nums.length) {
      const clean = nums[nums.length - 1].replace(/[.,]/g, "");
      return parseInt(clean, 10) || 0;
    }
    return 0;
  }

  function getTxList() {
    try { return JSON.parse(localStorage.getItem(LS_TX) || "[]"); }
    catch (e) { return []; }
  }

  function saveTxList(arr) {
    localStorage.setItem(LS_TX, JSON.stringify(arr));
  }

  function getGasUrl() {
    return localStorage.getItem(LS_URL) ||
      (document.getElementById("gasUrlInput") ? document.getElementById("gasUrlInput").value.trim() : "");
  }

  function syncFromSheet() {
    const url = getGasUrl();
    if (!url) return;
    fetch(url)
      .then(r => r.json())
      .then(res => {
        const rows = res.transaksi || res.data || [];
        if (!Array.isArray(rows) || rows.length === 0) return;
        const mapped = rows.map((r, idx) => ({
          id: r.ID || r.id || ("TX-" + idx),
          tanggal: normDate(r.Tanggal || r.tanggal),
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
      })
      .catch(() => {});
  }

  function ensureDateFilterUI() {
    const listEl = document.getElementById("listRiwayat");
    if (!listEl || document.getElementById("filterTglRiwayat")) return;
    const bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;margin:8px 0;padding:8px 10px;background:#f1f5f9;border-radius:8px;border:1px solid #cbd5e1;";
    bar.innerHTML = `<span style="font-size:12px;font-weight:600;color:#1e3a8a;">📅 Filter Tanggal:</span>
      <input type="date" id="filterTglRiwayat" value="${todayISO()}" style="padding:4px 8px;border:1px solid #94a3b8;border-radius:6px;font-size:13px;">`;
    listEl.parentNode.insertBefore(bar, listEl);
    document.getElementById("filterTglRiwayat").addEventListener("change", renderFilterRiwayat);
  }
  function renderFilterRiwayat() {
    ensureDateFilterUI();
    const listEl = document.getElementById("listRiwayat");
    const dateInput = document.getElementById("filterTglRiwayat");
    if (!listEl || !dateInput) return;
    const targetTgl = dateInput.value || todayISO();
    const all = getTxList();
    const filtered = all.filter(tx => normDate(tx.tanggal) === targetTgl).reverse();

    if (filtered.length === 0) {
      listEl.innerHTML = `<div style="text-align:center;color:#64748b;padding:12px;font-size:13px;">Tidak ada transaksi pada tanggal ${targetTgl}.</div>`;
      return;
    }

    listEl.innerHTML = filtered.map(tx => {
      const isOut = /keluar|beban|beli/i.test(tx.jenis);
      const warna = isOut ? "#dc2626" : "#16a34a";
      const tanda = isOut ? "-" : "+";
      return `<div style="background:#fff;border:1px solid #e2e8f0;border-left:4px solid ${warna};border-radius:8px;padding:10px;margin-bottom:8px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong style="font-size:13px;color:#0f172a;">${tx.entitas} • ${tx.kategori}</strong>
          <span style="font-weight:700;color:${warna};font-size:14px;">${tanda} Rp ${Number(tx.nominal).toLocaleString("id-ID")}</span>
        </div>
        <div style="font-size:12px;color:#334155;margin:4px 0;">${tx.keterangan || "-"}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;">
          <small style="color:#64748b;font-size:11px;">ID: ${tx.id} | ${tx.jenis}</small>
          <div style="display:flex;gap:6px;">
            <button type="button" onclick="window.koreksiById('${tx.id}')" style="padding:4px 8px;font-size:11px;background:#fef3c7;color:#92400e;border:1px solid #f59e0b;border-radius:6px;cursor:pointer;">✏️ Koreksi</button>
            <button type="button" onclick="window.hapusById('${tx.id}')" style="padding:4px 8px;font-size:11px;background:#fee2e2;color:#991b1b;border:1px solid #ef4444;border-radius:6px;cursor:pointer;">🗑️ Hapus</button>
          </div>
        </div>
      </div>`;
    }).join("");
  }

  window.koreksiById = function (id) {
    const tx = getTxList().find(x => String(x.id) === String(id));
    if (!tx) return;
    const setVal = (elId, val) => { const el = document.getElementById(elId); if (el) el.value = val; };
    setVal("tglTransaksi", normDate(tx.tanggal));
    setVal("revTanggal", normDate(tx.tanggal));
    setVal("entitasSelect", tx.entitas);
    setVal("revEntitas", tx.entitas);

    const jenisEl = document.getElementById("revJenis") || document.getElementById("jenisTransaksi");
    if (jenisEl) {
      const isOut = /keluar/i.test(tx.jenis);
      const isTrf = /transfer|mutasi/i.test(tx.jenis);
      for (const opt of jenisEl.options) {
        if (isTrf && /transfer|mutasi/i.test(opt.value + opt.text)) { jenisEl.value = opt.value; break; }
        if (isOut && /keluar/i.test(opt.value + opt.text)) { jenisEl.value = opt.value; break; }
        if (!isOut && !isTrf && /masuk/i.test(opt.value + opt.text)) { jenisEl.value = opt.value; break; }
      }
    }
    setVal("revKategori", tx.kategori);
    setVal("revNominal", tx.nominal);
    setVal("revKet", tx.keterangan);
    setVal("revMentah", tx.keterangan);
    setVal("revKonsumen", tx.konsumen || "");
    setVal("revWaKonsumen", tx.wa_konsumen || "");
    setVal("revDriver", tx.driver || "");
    setVal("revWaDriver", tx.wa_driver || "");
    window.editingTxId = tx.id;
    const panel = document.getElementById("panelKoreksi") || document.getElementById("revNominal");
    if (panel) panel.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  window.hapusById = function (id) {
    if (!confirm("Hapus transaksi ID " + id + "?")) return;
    const sisa = getTxList().filter(x => String(x.id) !== String(id));
    saveTxList(sisa);
    renderFilterRiwayat();
    const url = getGasUrl();
    if (url) {
      fetch(url, { method: "POST", body: JSON.stringify({ action: "delete", id: id }) }).catch(() => {});
    }
  };

  setInterval(() => {
    const mentah = document.getElementById("revMentah");
    const nom = document.getElementById("revNominal");
    if (!mentah || !nom) return;
    const txt = mentah.value.trim();
    if (txt && txt !== lastParsedText) {
      lastParsedText = txt;
      const angka = parseNominalSmart(txt);
      if (angka > 0 && (!nom.value || Number(nom.value) === 0)) {
        nom.value = angka;
      }
    }
  }, 500);

  window.addEventListener("DOMContentLoaded", () => {
    ensureDateFilterUI();
    renderFilterRiwayat();
    syncFromSheet();
  });
})();
