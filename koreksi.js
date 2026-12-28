/* koreksi.js - Smart Koreksi Otomatis ke Kolom 4 & Panel Koreksi Tanpa Edit index.html */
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

  function isiByLabel(kataKunciLabel, nilai) {
    if (nilai === undefined || nilai === null) return;
    const labels = Array.from(document.querySelectorAll("label, div, span, p, small, b, strong"));
    for (const lbl of labels) {
      if (lbl.children.length > 2) continue;
      const txt = (lbl.textContent || "").trim().toLowerCase();
      if (txt.includes(kataKunciLabel.toLowerCase())) {
        let wadah = lbl.parentElement;
        for (let step = 0; step < 3 && wadah; step++) {
          const inp = wadah.querySelector("input:not([type='hidden']), textarea, select");
          if (inp && inp.id !== "selPosPribadi") {
            inp.value = nilai;
            inp.dispatchEvent(new Event("input", { bubbles: true }));
            inp.dispatchEvent(new Event("change", { bubbles: true }));
            return inp;
          }
          wadah = wadah.parentElement;
        }
      }
    }
    return null;
  }

  function naikkanKeFormInput(item) {
    const ent = (item.entitas || item.Entitas || "").trim();
    document.querySelectorAll("button, .pil, [data-ent]").forEach(b => {
      if ((b.textContent || "").trim() === ent) b.click();
    });

    const ket = item.keterangan || item.Keterangan || "";
    const nom = Number(item.nominal || item.Nominal || 0);
    const teksPintar = `${ket} ${nom > 0 ? nom : ""}`.trim();

    const kotak4 = isiByLabel("4. ketik pintar", teksPintar) || isiByLabel("ketik pintar", teksPintar);
    const btnProses = Array.from(document.querySelectorAll("button")).find(b => (b.textContent || "").includes("Proses ke Panel Koreksi"));
    if (btnProses) btnProses.click();

    setTimeout(() => {
      isiByLabel("tanggal", item.tanggal || item.Tanggal || "");
      isiByLabel("jenis transaksi", item.jenis || item.Jenis || "Pemasukan");
      isiByLabel("kategori akuntansi", item.kategori || item.Kategori || "");
      isiByLabel("teks terdengar", teksPintar);
      isiByLabel("nominal", nom);
      isiByLabel("keterangan jurnal", ket);
      isiByLabel("nama konsumen", item.konsumen || item.Konsumen || "");
      isiByLabel("no. wa konsumen", item.wa_konsumen || item.WA_Konsumen || "");
      isiByLabel("nama driver", item.driver || item.Driver || "");
      isiByLabel("no. wa driver", item.wa_driver || item.WA_Driver || "");

      const target = kotak4 || document.getElementById("revMentah") || document.body;
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 150);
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
  }, 500);
})();
