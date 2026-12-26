/* patch.js - Penyempurnaan Auto-Nominal & Koreksi Riwayat (Tanpa Ubah index.html) */
(function () {
  function ekstrakNominalPintar(teks) {
    if (!teks) return 0;
    const t = teks.toLowerCase().replace(/rp\.?\s*/g, "").trim();
    const cocokSatuan = t.match(/(\d+(?:[.,]\d+)?)\s*(juta|jt|ribu|rb|k)\b/);
    if (cocokSatuan) {
      let angka = parseFloat(cocokSatuan[1].replace(",", "."));
      const unit = cocokSatuan[2];
      if (unit === "juta" || unit === "jt") return Math.round(angka * 1000000);
      return Math.round(angka * 1000);
    }
    const cocokAngka = t.match(/\b(\d{1,3}(?:[.,]\d{3})+|\d{4,})\b/);
    if (cocokAngka) {
      return parseInt(cocokAngka[1].replace(/[.,]/g, ""), 10) || 0;
    }
    return 0;
  }

  function hitungDariMasterResep(teks, qty) {
    if (typeof masterResep === "undefined" || !Array.isArray(masterResep)) return 0;
    const q = teks.toLowerCase();
    const temu = masterResep.find(r => r.Nama_Produk && q.includes(r.Nama_Produk.toLowerCase()));
    if (temu && Number(temu.Harga_Jual_Acuan) > 0) {
      return Number(temu.Harga_Jual_Acuan) * (qty || 1);
    }
    return 0;
  }

  function sinkronNominalOtomatis() {
    const elMentah = document.getElementById("revMentah");
    const elNominal = document.getElementById("revNominal");
    const elQty = document.getElementById("revQty");
    if (!elMentah || !elNominal) return;
    const mentah = elMentah.value || "";
    const qty = elQty ? (parseFloat(elQty.value) || 1) : 1;
    let hasil = ekstrakNominalPintar(mentah);
    if (hasil <= 0) hasil = hitungDariMasterResep(mentah, qty);
    if (hasil > 0 && (!elNominal.value || Number(elNominal.value) === 0)) {
      elNominal.value = hasil;
    }
  }

  window.koreksiItemRiwayat = function (idTx) {
    const kunci = Object.keys(localStorage).find(k => {
      try {
        const d = JSON.parse(localStorage.getItem(k));
        return Array.isArray(d) && d.some(x => String(x.id || x.ID) === String(idTx));
      } catch (e) { return false; }
    });
    if (!kunci) return alert("Data transaksi tidak ditemukan di penyimpanan lokal.");
    const daftar = JSON.parse(localStorage.getItem(kunci));
    const idx = daftar.findIndex(x => String(x.id || x.ID) === String(idTx));
    if (idx === -1) return;

    const item = daftar[idx];
    const ketLama = item.keterangan || item.Keterangan || "";
    const nomLama = item.nominal || item.Nominal || 0;

    const ketBaru = prompt("Koreksi Keterangan:", ketLama);
    if (ketBaru === null) return;
    const nomInput = prompt("Koreksi Nominal (angka saja):", nomLama);
    if (nomInput === null) return;
    const nomBaru = parseInt(String(nomInput).replace(/\D/g, ""), 10);
    if (isNaN(nomBaru) || nomBaru <= 0) return alert("Nominal tidak valid.");

    if ("keterangan" in item) item.keterangan = ketBaru.trim();
    if ("Keterangan" in item) item.Keterangan = ketBaru.trim();
    if ("nominal" in item) item.nominal = nomBaru;
    if ("Nominal" in item) item.Nominal = nomBaru;

    localStorage.setItem(kunci, JSON.stringify(daftar));
    const urlGas = localStorage.getItem("gasUrl") || localStorage.getItem("urlAppsScript") || "";
    if (urlGas) {
      fetch(urlGas, {
        method: "POST",
        body: JSON.stringify({ action: "update", id: idTx, keterangan: ketBaru.trim(), nominal: nomBaru })
      }).catch(() => {});
    }
    if (typeof renderRiwayat === "function") renderRiwayat();
    if (typeof hitungRingkasanKas === "function") hitungRingkasanKas();
  };

  function pasangTombolKoreksi() {
    const wadah = document.getElementById("listRiwayat");
    if (!wadah) return;
    wadah.querySelectorAll("[data-id]").forEach(kartu => {
      if (kartu.querySelector(".btn-koreksi-patch")) return;
      const idTx = kartu.getAttribute("data-id");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-koreksi-patch";
      btn.textContent = "✏️ Koreksi";
      btn.style.cssText = "margin-top:6px;padding:4px 10px;font-size:12px;border:1px solid #2563eb;background:#eff6ff;color:#1d4ed8;border-radius:6px;cursor:pointer;";
      btn.onclick = () => window.koreksiItemRiwayat(idTx);
      kartu.appendChild(btn);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const elMentah = document.getElementById("revMentah");
    if (elMentah) {
      elMentah.addEventListener("input", sinkronNominalOtomatis);
      elMentah.addEventListener("change", sinkronNominalOtomatis);
    }
    const obs = new MutationObserver(() => {
      sinkronNominalOtomatis();
      pasangTombolKoreksi();
    });
    obs.observe(document.body, { childList: true, subtree: true });
    pasangTombolKoreksi();
  });
})();
