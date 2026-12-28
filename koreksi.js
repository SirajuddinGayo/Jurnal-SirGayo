/* koreksi.js - File Mandiri untuk Smart Koreksi Riwayat ke Form Input Atas */
(function () {
  function cariDataTransaksi() {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith("sirgayo_")) continue;
      try {
        const d = JSON.parse(localStorage.getItem(k));
        if (Array.isArray(d) && d.length > 0 && (d[0].nominal !== undefined || d[0].Nominal !== undefined)) return { kunci: k, daftar: d };
      } catch (e) {}
    }
    return null;
  }

  function isiKolom(daftarId, nilai) {
    for (const id of daftarId) {
      const el = document.getElementById(id);
      if (el) {
        el.value = nilai ?? "";
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
        return true;
      }
    }
    return false;
  }

  function naikkanKeFormInput(item) {
    const ent = (item.entitas || item.Entitas || "").trim();
    document.querySelectorAll("button, .pil, [data-ent]").forEach(b => {
      if ((b.textContent || "").trim() === ent) b.click();
    });
    isiKolom(["revTanggal", "inTanggal", "tgl", "tanggal"], item.tanggal || item.Tanggal || "");
    isiKolom(["revJenis", "inJenis", "jenis"], item.jenis || item.Jenis || "Pemasukan");
    isiKolom(["revKategori", "inKategori", "kategori"], item.kategori || item.Kategori || "");
    isiKolom(["revMentah", "revKet", "inKeterangan", "keterangan"], item.keterangan || item.Keterangan || "");
    isiKolom(["revNominal", "inNominal", "nominal"], item.nominal || item.Nominal || "");
    isiKolom(["revKonsumen", "inKonsumen", "konsumen"], item.konsumen || item.Konsumen || "");
    isiKolom(["revWaKonsumen", "inWaKonsumen", "wa_konsumen"], item.wa_konsumen || item.WA_Konsumen || "");
    isiKolom(["revDriver", "inDriver", "driver"], item.driver || item.Driver || "");
    isiKolom(["revWaDriver", "inWaDriver", "wa_driver"], item.wa_driver || item.WA_Driver || "");

    const fokusEl = document.getElementById("revMentah") || document.querySelector("input, textarea");
    if (fokusEl) {
      fokusEl.scrollIntoView({ behavior: "smooth", block: "center" });
      fokusEl.focus();
    }
  }

  window.jalankanSmartKoreksi = function (kartu) {
    const paket = cariDataTransaksi();
    if (!paket) return alert("Data transaksi tidak ditemukan.");
    const teks = (kartu.innerText || kartu.textContent || "").replace(/✏️\s*Koreksi|🗑️\s*Hapus/g, "").toLowerCase();
    const angkaKartu = teks.replace(/\D/g, "");
    const idx = paket.daftar.findIndex(x => {
      const ket = String(x.keterangan || x.Keterangan || "").trim().toLowerCase();
      const nom = String(Number(x.nominal || x.Nominal || 0));
      return (ket.length >= 2 && teks.includes(ket)) || (Number(nom) > 0 && angkaKartu.includes(nom));
    });
    if (idx === -1) return alert("Baris transaksi tidak cocok.");

    const item = paket.daftar[idx];
    const idTx = item.id || item.ID || "";
    const urlGas = localStorage.getItem("gasUrl") || localStorage.getItem("urlAppsScript") || "";

    naikkanKeFormInput(item);
    paket.daftar.splice(idx, 1);
    localStorage.setItem(paket.kunci, JSON.stringify(paket.daftar));
    if (urlGas && idTx) fetch(urlGas, { method: "POST", body: JSON.stringify({ action: "delete", id: idTx }) }).catch(() => {});
    if (typeof renderRiwayat === "function") renderRiwayat();
    if (typeof hitungRingkasanKas === "function") hitungRingkasanKas();
  };

  setInterval(() => {
    const wadah = document.getElementById("listRiwayat");
    if (!wadah) return;
    Array.from(wadah.children).forEach(kartu => {
      const btn = kartu.querySelector(".btn-koreksi-patch");
      if (btn && !btn.dataset.smartBound) {
        btn.dataset.smartBound = "1";
        btn.onclick = (e) => { e.stopPropagation(); window.jalankanSmartKoreksi(kartu); };
      }
    });
  }, 600);
})();
