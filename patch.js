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
    if (cocokAngka) return parseInt(cocokAngka[1].replace(/[.,]/g, ""), 10) || 0;
    return 0;
  }

  function hitungDariMasterResep(teks, qty) {
    if (typeof masterResep === "undefined" || !Array.isArray(masterResep)) return 0;
    const q = teks.toLowerCase();
    const temu = masterResep.find(r => r.Nama_Produk && q.includes(r.Nama_Produk.toLowerCase()));
    if (temu && Number(temu.Harga_Jual_Acuan) > 0) return Number(temu.Harga_Jual_Acuan) * (qty || 1);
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
    if (hasil > 0 && (!elNominal.value || Number(elNominal.value) === 0)) elNominal.value = hasil;
  }

  function cariDataTransaksi() {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      try {
        const d = JSON.parse(localStorage.getItem(k));
        if (Array.isArray(d) && d.length > 0 && (d[0].nominal !== undefined || d[0].Nominal !== undefined)) {
          return { kunci: k, daftar: d };
        }
      } catch (e) {}
    }
    return null;
  }

  window.koreksiByTeks = function (teksKartu) {
    const paket = cariDataTransaksi();
    if (!paket) return alert("Data transaksi lokal tidak ditemukan.");
    const { kunci, daftar } = paket;
    const bersih = teksKartu.replace(/✏️\s*Koreksi|🗑️\s*Hapus/g, "").toLowerCase();

    let idx = daftar.findIndex(x => {
      const ket = String(x.keterangan || x.Keterangan || "").toLowerCase();
      return ket.length >= 3 && bersih.includes(ket);
    });
    if (idx === -1) return alert("Baris transaksi tidak cocok dengan memori lokal.");

    const item = daftar[idx];
    const ketLama = item.keterangan || item.Keterangan || "";
    const nomLama = item.nominal || item.Nominal || 0;
    const idTx = item.id || item.ID || "";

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
    if (urlGas && idTx) {
      fetch(urlGas, {
        method: "POST",
        body: JSON.stringify({ action: "update", id: idTx, keterangan: ketBaru.trim(), nominal: nomBaru })
      }).catch(() => {});
    }
    if (typeof renderRiwayat === "function") renderRiwayat();
    if (typeof hitungRingkasanKas === "function") hitungRingkasanKas();
  };
  window.hapusByTeks = function (teksKartu) {
    const paket = cariDataTransaksi();
    if (!paket) return alert("Data transaksi lokal tidak ditemukan.");
    const { kunci, daftar } = paket;
    const bersih = teksKartu.replace(/✏️\s*Koreksi|🗑️\s*Hapus/g, "").toLowerCase();
    const idx = daftar.findIndex(x => {
      const ket = String(x.keterangan || x.Keterangan || "").toLowerCase();
      return ket.length >= 3 && bersih.includes(ket);
    });
    if (idx === -1) return alert("Baris transaksi tidak cocok dengan memori lokal.");
    const item = daftar[idx];
    if (!confirm("Yakin hapus transaksi: " + (item.keterangan || item.Keterangan || "") + "?")) return;
    const idTx = item.id || item.ID || "";
    daftar.splice(idx, 1);
    localStorage.setItem(kunci, JSON.stringify(daftar));
    const urlGas = localStorage.getItem("gasUrl") || localStorage.getItem("urlAppsScript") || "";
    if (urlGas && idTx) {
      fetch(urlGas, { method: "POST", body: JSON.stringify({ action: "delete", id: idTx }) }).catch(() => {});
    }
    if (typeof renderRiwayat === "function") renderRiwayat();
    if (typeof hitungRingkasanKas === "function") hitungRingkasanKas();
  };

  function pasangTombolKoreksi() {
    const wadah = document.getElementById("listRiwayat");
    if (!wadah) return;
    Array.from(wadah.children).forEach(kartu => {
      if (kartu.querySelector(".btn-koreksi-patch")) return;
      if (!kartu.textContent || kartu.textContent.trim().length < 5) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-koreksi-patch";
      btn.textContent = "✏️ Koreksi";
      btn.style.cssText = "display:inline-block;margin-top:6px;padding:4px 10px;font-size:12px;border:1px solid #2563eb;background:#eff6ff;color:#1d4ed8;border-radius:6px;cursor:pointer;";
      btn.onclick = () => window.koreksiByTeks(kartu.innerText || kartu.textContent);
      kartu.appendChild(btn);
            const btnHapus = document.createElement("button");
      btnHapus.type = "button";
      btnHapus.className = "btn-hapus-patch";
      btnHapus.textContent = "🗑️ Hapus";
      btnHapus.style.cssText = "display:inline-block;margin-top:6px;margin-left:6px;padding:4px 10px;font-size:12px;border:1px solid #dc2626;background:#fef2f2;color:#b91c1c;border-radius:6px;cursor:pointer;";
      btnHapus.onclick = () => window.hapusByTeks(kartu.innerText || kartu.textContent);
      kartu.appendChild(btnHapus);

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
    setTimeout(pasangTombolKoreksi, 500);
  });
})();
