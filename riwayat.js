(function () {
  const LS_TX = "sg_pribadi_tx";
  
  const LS_URL = "sg_pribadi_url";
  let lastParsedSig = "";
  let isRendering = false;

  if ("serviceWorker" in navigator) {
    let refreshing = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!refreshing) { refreshing = true; window.location.reload(); }
    });
    navigator.serviceWorker.getRegistrations().then(regs => regs.forEach(r => r.update()));
  }

  function todayWIB() {
    return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
  }

  function normDate(str) {
    if (!str) return "";
    const s = String(str).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    if (/^\d{4}-\d{2}-\d{2}T/.test(s)) {
      const d = new Date(s);
      if (!isNaN(d.getTime())) return d.toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
      return s.slice(0, 10);
    }
    const m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
    if (m) return `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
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

  function setInputSmart(el, val) {
    if (!el) return;
    el.value = val;
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function getTxList() {
    try {
      const arr = JSON.parse(localStorage.getItem(LS_TX) || "[]");
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  function saveTxList(arr) {
    localStorage.setItem(LS_TX, JSON.stringify(arr));
  }

  function getGasUrl() {
    const saved = localStorage.getItem(LS_URL);
    if (saved) return saved.trim();
    const inp = document.getElementById("gasUrlInput");
    return inp ? inp.value.trim() : "";
  }

  function syncFromSheet() {
    const url = getGasUrl();
    if (!url) return;
    fetch(url + (url.includes("?") ? "&" : "?") + "t=" + Date.now())
      .then(r => r.json())
      .then(res => {
        const rows = res.transaksi || res.data || [];
        if (!Array.isArray(rows)) return;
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
      }).catch(() => {});
  }
  function ensureDateFilterUI() {
    const listEl = document.getElementById("listRiwayat");
    if (!listEl || document.getElementById("filterTglRiwayat")) return;
    const bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;margin:8px 0;padding:8px 10px;background:#f1f5f9;border-radius:8px;border:1px solid #cbd5e1;";
    bar.innerHTML = `<span style="font-size:12px;font-weight:700;color:#1e3a8a;">📅 Filter Tanggal:</span>
      <input type="date" id="filterTglRiwayat" value="${todayWIB()}" style="padding:5px 8px;border:1px solid #94a3b8;border-radius:6px;font-size:13px;font-weight:600;">`;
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

      const targetTgl = dateInput.value || todayWIB();
      const filtered = getTxList()
        .filter(tx => normDate(tx.tanggal || tx.Tanggal) === targetTgl)
        .slice().reverse();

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

  function collectAllTexts() {
    const texts = [];
    document.querySelectorAll("input[type='text'], textarea").forEach(el => {
      if (el.id !== "gasUrlInput" && el.value && el.value.trim()) texts.push(el.value.trim());
    });
    return texts.join(" | ");
  }

  function syncNominalFields() {
    const combined = collectAllTexts();
    const angka = parseNominalSmart(combined);
    const nomInputs = Array.from(document.querySelectorAll("input[type='number'], #revNominal, input[id*='nominal' i], input[placeholder*='nominal' i]"))
      .filter(el => el.id !== "revQty" && !/qty/i.test(el.id + el.placeholder));

    let manualVal = 0;
    nomInputs.forEach(el => {
      const v = Number(String(el.value || "").replace(/[^\d]/g, ""));
      if (v > 0 && el.id !== "revNominal") manualVal = v;
    });

    const revNom = document.getElementById("revNominal");
    if (manualVal > 0 && revNom && Number(revNom.value || 0) === 0) {
      setInputSmart(revNom, manualVal);
      return;
    }

    if (angka > 0 && combined !== lastParsedSig) {
      lastParsedSig = combined;
      nomInputs.forEach(el => {
        if (!el.value || Number(el.value) === 0) setInputSmart(el, angka);
      });
    }
  }

  function fallbackSaveIfStuck(beforeCount) {
    setTimeout(() => {
      const nowList = getTxList();
      if (nowList.length > beforeCount) {
        renderFilterRiwayat();
        return;
      }
      let nom = 0;
      document.querySelectorAll("#revNominal, input[type='number'], input[id*='nominal' i]").forEach(el => {
        if (el.id !== "revQty" && !/qty/i.test(el.id + el.placeholder)) {
          const v = Number(String(el.value || "").replace(/[^\d]/g, ""));
          if (v > nom) nom = v;
        }
      });
      if (nom <= 0) nom = parseNominalSmart(collectAllTexts());
      if (nom <= 0) return;

      const tgl = (document.getElementById("tglTransaksi") || {}).value || todayWIB();
      const ent = (document.getElementById("entitasSelect") || {}).value || "Pribadi";
      const jenisEl = document.getElementById("revJenis") || document.getElementById("jenisTransaksi");
      const jns = jenisEl ? (jenisEl.options[jenisEl.selectedIndex]?.text || jenisEl.value || "Pengeluaran") : "Pengeluaran";
      const katEl = document.getElementById("revKategori");
      const kat = katEl ? (katEl.value || "Pengeluaran Keluarga") : "Pengeluaran Keluarga";
      const ket = (document.getElementById("revKet") || document.getElementById("revMentah") || {}).value || collectAllTexts() || "Transaksi Pribadi";

      const newTx = {
        id: window.editingTxId || ("TX-" + Date.now()),
        tanggal: normDate(tgl) || todayWIB(),
        entitas: ent,
        jenis: /masuk/i.test(jns) ? "Pemasukan" : (/transfer|mutasi/i.test(jns) ? "Transfer" : "Pengeluaran"),
        kategori: kat,
        keterangan: ket,
        nominal: nom
      };

      const updated = nowList.filter(x => String(x.id) !== String(newTx.id));
      updated.push(newTx);
      saveTxList(updated);
      window.editingTxId = null;
      lastParsedSig = "";
      document.querySelectorAll("#revNominal, #revKet, #revMentah").forEach(el => setInputSmart(el, ""));
      renderFilterRiwayat();

      const url = getGasUrl();
      if (url) {
        fetch(url, { method: "POST", body: JSON.stringify({ action: "create", ...newTx }) }).catch(() => {});
      }
    }, 450);
  }

  window.koreksiById = function (id) {
    const tx = getTxList().find(x => String(x.id || x.ID) === String(id));
    if (!tx) return;
    const tgl = normDate(tx.tanggal || tx.Tanggal) || todayWIB();
    setInputSmart(document.getElementById("tglTransaksi"), tgl);
    setInputSmart(document.getElementById("entitasSelect"), tx.entitas || "Pribadi");
    const jenisEl = document.getElementById("revJenis") || document.getElementById("jenisTransaksi");
    if (jenisEl) {
      const isOut = /keluar/i.test(String(tx.jenis));
      for (const opt of jenisEl.options) {
        if (isOut && /keluar/i.test(opt.value + opt.text)) { setInputSmart(jenisEl, opt.value); break; }
        if (!isOut && /masuk/i.test(opt.value + opt.text)) { setInputSmart(jenisEl, opt.value); break; }
      }
    }
    setInputSmart(document.getElementById("revKategori"), tx.kategori || "");
    setInputSmart(document.getElementById("revNominal"), tx.nominal || 0);
    setInputSmart(document.getElementById("revKet"), tx.keterangan || "");
    setInputSmart(document.getElementById("revMentah"), tx.keterangan || "");
    window.editingTxId = tx.id || tx.ID;
    const panel = document.getElementById("panelKoreksi") || document.getElementById("revNominal");
    if (panel) panel.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  window.hapusById = function (id) {
    if (!confirm("Hapus transaksi ini?")) return;
    saveTxList(getTxList().filter(x => String(x.id || x.ID) !== String(id)));
    renderFilterRiwayat();
    const url = getGasUrl();
    if (url) fetch(url, { method: "POST", body: JSON.stringify({ action: "delete", id: id }) }).catch(() => {});
  };

  setInterval(syncNominalFields, 400);

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const txt = (btn.textContent || "").toLowerCase();
    if (txt.includes("proses")) setTimeout(syncNominalFields, 150);
    if (txt.includes("konfirmasi") || txt.includes("simpan")) {
      syncNominalFields();
      fallbackSaveIfStuck(getTxList().length);
    }
  }, true);

  window.addEventListener("DOMContentLoaded", () => {
    const listEl = document.getElementById("listRiwayat");
    if (listEl) {
      new MutationObserver(() => { if (!isRendering) renderFilterRiwayat(); }).observe(listEl, { childList: true });
    }
    renderFilterRiwayat();
    syncFromSheet();
  });
})();
