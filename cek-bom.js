/* cek-bom.js - Otomatis Isi Qty & Pratinjau Potongan Bahan Baku */

(function () {
  let sigTeks = "";
  const RESEP_CADANGAN = {
    "Nila Marinasi": [{ n: "Ikan nila kotor", t: 650, s: "g" }, { n: "Bumbu & Kemasan", t: 1, s: "pkt" }],
    "Nila Marinasi Online": [{ n: "Ikan nila kotor", t: 650, s: "g" }, { n: "Box Kirim+Es", t: 1, s: "pcs" }],
    "Lele Marinasi": [{ n: "Ikan lele kotor", t: 650, s: "g" }, { n: "Bumbu & Kemasan", t: 1, s: "pkt" }],
    "Lele Marinasi Online": [{ n: "Ikan lele kotor", t: 650, s: "g" }, { n: "Box Kirim+Es", t: 1, s: "pcs" }],
    "AN-H": [{ n: "Arabika Natural", t: 12, s: "g" }, { n: "Gula", t: 10, s: "g" }, { n: "Cup", t: 1, s: "pcs" }],
    "AN-S": [{ n: "Arabika Natural", t: 15, s: "g" }, { n: "SKM", t: 25, s: "g" }, { n: "Gula", t: 5, s: "g" }, { n: "Cup", t: 1, s: "pcs" }],
    "AW-H": [{ n: "Arabika Wine", t: 12, s: "g" }, { n: "Gula", t: 10, s: "g" }, { n: "Cup", t: 1, s: "pcs" }],
    "AW-S": [{ n: "Arabika Wine", t: 15, s: "g" }, { n: "SKM", t: 25, s: "g" }, { n: "Gula", t: 5, s: "g" }, { n: "Cup", t: 1, s: "pcs" }],
    "RN-H": [{ n: "Robusta Natural", t: 12, s: "g" }, { n: "Gula", t: 10, s: "g" }, { n: "Cup", t: 1, s: "pcs" }],
    "RN-S": [{ n: "Robusta Natural", t: 15, s: "g" }, { n: "SKM", t: 25, s: "g" }, { n: "Gula", t: 5, s: "g" }, { n: "Cup", t: 1, s: "pcs" }],
    "RW-H": [{ n: "Robusta Wine", t: 12, s: "g" }, { n: "Gula", t: 10, s: "g" }, { n: "Cup", t: 1, s: "pcs" }],
    "RW-S": [{ n: "Robusta Wine", t: 15, s: "g" }, { n: "SKM", t: 25, s: "g" }, { n: "Gula", t: 5, s: "g" }, { n: "Cup", t: 1, s: "pcs" }]
  };

  function cariDropdownBom() {
    for (const sel of document.querySelectorAll("select")) {
      const txt = Array.from(sel.options).map(o => o.text).join(" ");
      if (/non-bom|an-h|nila marinasi/i.test(txt)) return sel;
    }
    return null;
  }

  function cariInputQty() {
    return document.getElementById("revQty") ||
      Array.from(document.querySelectorAll("input[type='number']")).find(i => /qty/i.test(i.id + i.name + i.placeholder));
  }

  function ambilRincianResep(namaProduk) {
    const sheetResep = JSON.parse(localStorage.getItem("sirgayo_resep_sheet") || localStorage.getItem("sirgayo_resep") || "[]");
    const cocok = sheetResep.filter(r => String(r.Nama_Produk || "").trim().toLowerCase() === namaProduk.toLowerCase());
    if (cocok.length > 0) {
      return cocok.map(r => ({ n: r.Nama_Bahan, t: Number(r.Takaran_Per_Unit) || 0, s: r.Satuan || "" }));
    }
    return RESEP_CADANGAN[namaProduk] || [];
  }

  function isiQtyOtomatis() {
    const qtyEl = cariInputQty();
    if (!qtyEl) return;
    const teks = Array.from(document.querySelectorAll("input[type='text'], textarea"))
      .filter(el => el.id !== "gasUrlInput" && el.value.trim())
      .map(el => el.value.trim()).join(" ");
    if (!teks || teks === sigTeks) return;
    sigTeks = teks;
    const bersih = teks.toLowerCase().replace(/\b\d{1,3}(?:[.,]\d{3})+\b|\b\d+(?:[.,]\d+)?\s*(?:juta|jt|ribu|rb|k)\b/g, "");
    const m = bersih.match(/\b(\d+(?:[.,]\d+)?)\s*(?:x|pcs|cup|gelas|bungkus|bks|porsi|paket|ekor|pack|kg|m2|meter|arabika|robusta|wine|sanger|kopi|nila|lele|plafon|pvc)\b/i) ||
              bersih.match(/(?:terjual|jual|pesan|order|beli)\s+(\d+(?:[.,]\d+)?)\b/i);
    if (m && parseFloat(m[1].replace(",", ".")) > 0) {
      qtyEl.value = parseFloat(m[1].replace(",", "."));
      qtyEl.dispatchEvent(new Event("input", { bubbles: true }));
      qtyEl.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }

  function updatePratinjau() {
    isiQtyOtomatis();
    const selBom = cariDropdownBom();
    if (!selBom) return;

    let box = document.getElementById("boxPratinjauBom");
    if (!box) {
      box = document.createElement("div");
      box.id = "boxPratinjauBom";
      box.style.cssText = "margin:6px 0;padding:7px 10px;border-radius:8px;font-size:11.5px;line-height:1.4;";
      const qtyEl = cariInputQty();
      const target = (qtyEl && qtyEl.parentElement) ? qtyEl.parentElement : selBom.parentElement;
      target.insertAdjacentElement("afterend", box);
    }

    const val = (selBom.value || "").trim();
    const label = (selBom.options[selBom.selectedIndex]?.text || "").trim();
    const qtyEl = cariInputQty();
    const qty = Math.max(1, Number(qtyEl ? qtyEl.value : 1) || 1);

    if (!val || /non-bom/i.test(val + label)) {
      box.style.background = "#fefce8";
      box.style.border = "1px solid #fde047";
      box.style.color = "#854d0e";
      box.innerHTML = "⚠️ <b>Non-BOM:</b> Tidak memotong stok gudang. Pilih <b>Produk BOM</b> di atas jika ini pesanan menu.";
      return;
    }

    const daftarBahan = ambilRincianResep(val).length ? ambilRincianResep(val) : ambilRincianResep(label);
    if (!daftarBahan.length) {
      box.style.background = "#eff6ff";
      box.style.border = "1px solid #bfdbfe";
      box.style.color = "#1e3a8a";
      box.innerHTML = `✅ <b>Menu Terpilih:</b> ${label} (${qty}x) — Rincian takaran mengikuti Sheet Resep.`;
      return;
    }

    const rincianTeks = daftarBahan.map(b => `${b.n} <b>${Math.round(b.t * qty * 100) / 100}${b.s}</b>`).join(", ");
    box.style.background = "#f0fdf4";
    box.style.border = "1px solid #86efac";
    box.style.color = "#166534";
    box.innerHTML = `✅ <b>Akan Memotong (${qty}x ${label}):</b> ${rincianTeks}`;
  }

  setInterval(updatePratinjau, 400);

  // Tambahkan tombol tautan Gudang di sebelah tombol Laporan
  function pasangTombolGudang() {
    if (document.getElementById("btnLinkGudang")) return;
    const linkLap = Array.from(document.querySelectorAll("a, button")).find(el => /laporan\.html|laporan/i.test((el.getAttribute("href") || "") + el.textContent));
    if (!linkLap || !linkLap.parentElement) return;
    const btn = document.createElement("a");
    btn.id = "btnLinkGudang";
    btn.href = "gudang.html";
    btn.textContent = "📦 Gudang";
    btn.style.cssText = linkLap.style.cssText || "background:#0f766e;color:#fff;padding:6px 10px;border-radius:8px;font-size:12px;font-weight:700;text-decoration:none;margin-left:6px;display:inline-block;";
    linkLap.insertAdjacentElement("afterend", btn);
  }
  setInterval(pasangTombolGudang, 600);
})();
