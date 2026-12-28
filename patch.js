/* patch.js - Jembatan Laporan, Pil Kategori SAK EMKM, Koreksi ke Form Atas & Hapus */
(function () {
  const DAFTAR_AKUN = [
    "Pendapatan Usaha", "Pendapatan Lain-lain", "Harga Pokok Penjualan (HPP)",
    "Beban Gaji & Upah", "Beban Utilitas (Listrik/Air/Gas)", "Beban Sewa Tempat & Alat",
    "Beban Pemasaran & Lokapasar", "Beban Operasional Lainnya", "Prive / Penarikan Pemilik"
  ];
  let kategoriTerpilih = "Pendapatan Usaha";

  function tebakKategori(teks) {
    const q = (teks || "").toLowerCase();
    if (!q) return "Pendapatan Usaha";
    if (q.includes("bahan") || q.includes("biji") || q.includes("ikan") || q.includes("pvc") || q.includes("susu") || q.includes("gula") || q.includes("cup") || q.includes("beli ")) return "Harga Pokok Penjualan (HPP)";
    if (q.includes("gaji") || q.includes("upah") || q.includes("tukang")) return "Beban Gaji & Upah";
    if (q.includes("listrik") || q.includes("air") || q.includes("gas") || q.includes("kuota") || q.includes("internet")) return "Beban Utilitas (Listrik/Air/Gas)";
    if (q.includes("sewa") || q.includes("scaffolding") || q.includes("bor")) return "Beban Sewa Tempat & Alat";
    if (q.includes("iklan") || q.includes("promo") || q.includes("admin") || q.includes("komisi") || q.includes("ongkir")) return "Beban Pemasaran & Lokapasar";
    if (q.includes("prive") || q.includes("pribadi") || q.includes("tarik")) return "Prive / Penarikan Pemilik";
    if (q.includes("lain") || q.includes("bunga") || q.includes("bonus")) return "Pendapatan Lain-lain";
    if (q.includes("bayar") || q.includes("biaya") || q.includes("keluar")) return "Beban Operasional Lainnya";
    return "Pendapatan Usaha";
  }

  function ekstrakNominal(teks) {
    if (!teks) return 0;
    const t = teks.toLowerCase().replace(/rp\.?\s*/g, "").trim();
    const sat = t.match(/(\d+(?:[.,]\d+)?)\s*(juta|jt|ribu|rb|k)\b/);
    if (sat) {
      const a = parseFloat(sat[1].replace(",", "."));
      return Math.round(a * (sat[2].startsWith("j") ? 1000000 : 1000));
    }
    const ang = t.match(/\b(\d{1,3}(?:[.,]\d{3})+|\d{4,})\b/);
    return ang ? (parseInt(ang[1].replace(/[.,]/g, ""), 10) || 0) : 0;
  }

  function pasangPilKategoriDanLink() {
    const hdr = document.querySelector("header, .header, .hdr");
    if (hdr && !document.getElementById("btnKeLaporan")) {
      const a = document.createElement("a");
      a.id = "btnKeLaporan"; a.href = "laporan.html"; a.textContent = "📊 Laporan";
      a.style.cssText = "background:#fff;color:#1e3a8a;padding:6px 10px;border-radius:8px;font-size:12px;font-weight:700;text-decoration:none;margin-left:8px;";
      hdr.appendChild(a);
    }
    const elMentah = document.getElementById("revMentah");
    if (elMentah && !document.getElementById("pilKategoriBox")) {
      const box = document.createElement("div");
      box.id = "pilKategoriBox";
      box.style.cssText = "margin:6px 0;display:flex;align-items:center;gap:6px;flex-wrap:wrap;";
      box.innerHTML = `<span style="font-size:11px;color:#475569">Kategori:</span><button type="button" id="btnPilKat" style="padding:4px 10px;border-radius:99px;border:1px solid #2563eb;background:#eff6ff;color:#1e3a8a;font-size:11px;font-weight:600;cursor:pointer;">🏷️ ${kategoriTerpilih} ▾</button>`;
      elMentah.parentNode.insertBefore(box, elMentah.nextSibling);
      document.getElementById("btnPilKat").onclick = () => {
        const idx = (DAFTAR_AKUN.indexOf(kategoriTerpilih) + 1) % DAFTAR_AKUN.length;
        kategoriTerpilih = DAFTAR_AKUN[idx];
        document.getElementById("btnPilKat").textContent = `🏷️ ${kategoriTerpilih} ▾`;
      };
    }
  }
  function sinkronInput() {
    const elMentah = document.getElementById("revMentah");
    const elNom = document.getElementById("revNominal");
    if (!elMentah) return;
    const teks = elMentah.value || "";
    const nom = ekstrakNominal(teks);
    if (nom > 0 && elNom && (!elNom.value || Number(elNom.value) === 0)) elNom.value = nom;
    kategoriTerpilih = tebakKategori(teks);
    const pil = document.getElementById("btnPilKat");
    if (pil) pil.textContent = `🏷️ ${kategoriTerpilih} ▾`;
  }

  function cariPaket() {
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

  function muatKeFormAtas(item) {
    const isi = (ids, val) => { for (const id of ids) { const el = document.getElementById(id); if (el) { el.value = val ?? ""; el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); break; } } };
    const ent = (item.entitas || item.Entitas || "").trim();
    document.querySelectorAll("button, .pil, [data-ent]").forEach(b => { if ((b.textContent || "").trim() === ent) b.click(); });
    isi(["revTanggal", "inTanggal", "tgl", "tanggal"], item.tanggal || item.Tanggal || "");
    isi(["revJenis", "inJenis", "jenis"], item.jenis || item.Jenis || "Pemasukan");
    isi(["revKategori", "inKategori", "kategori"], item.kategori || item.Kategori || "");
    isi(["revMentah", "revKet", "inKeterangan", "keterangan"], item.keterangan || item.Keterangan || "");
    isi(["revNominal", "inNominal", "nominal"], item.nominal || item.Nominal || 0);
    isi(["revKonsumen", "inKonsumen", "konsumen"], item.konsumen || item.Konsumen || "");
    isi(["revWaKonsumen", "inWaKonsumen", "wa_konsumen"], item.wa_konsumen || item.WA_Konsumen || "");
    isi(["revDriver", "inDriver", "driver"], item.driver || item.Driver || "");
    isi(["revWaDriver", "inWaDriver", "wa_driver"], item.wa_driver || item.WA_Driver || "");
    const targetScroll = document.getElementById("revMentah") || document.body;
    targetScroll.scrollIntoView({ behavior: "smooth", block: "center" });
    if (targetScroll.focus) targetScroll.focus();
  }

  window.aksiRiwayat = function (teksKartu, mode) {
    const paket = cariPaket();
    if (!paket) return alert("Data lokal tidak ditemukan.");
    const bersih = teksKartu.replace(/✏️\s*Koreksi|🗑️\s*Hapus/g, "").toLowerCase();
    const angkaKartu = parseInt(bersih.replace(/\D/g, ""), 10) || 0;
    const idx = paket.daftar.findIndex(x => {
      const ket = String(x.keterangan || x.Keterangan || "").trim().toLowerCase();
      const nom = Number(x.nominal || x.Nominal || 0);
      return (ket.length >= 2 && bersih.includes(ket)) || (nom > 0 && String(angkaKartu).includes(String(nom)));
    });
    if (idx === -1) return alert("Transaksi tidak cocok.");
    const item = paket.daftar[idx];
    const idTx = item.id || item.ID || "";
    const urlGas = localStorage.getItem("gasUrl") || localStorage.getItem("urlAppsScript") || "";
    if (mode === "hapus") {
      if (!confirm("Hapus transaksi: " + (item.keterangan || item.Keterangan || "") + "?")) return;
      paket.daftar.splice(idx, 1);
      if (urlGas && idTx) fetch(urlGas, { method: "POST", body: JSON.stringify({ action: "delete", id: idTx }) }).catch(() => {});
    } else {
      muatKeFormAtas(item);
      paket.daftar.splice(idx, 1);
      if (urlGas && idTx) fetch(urlGas, { method: "POST", body: JSON.stringify({ action: "delete", id: idTx }) }).catch(() => {});
    }
    localStorage.setItem(paket.kunci, JSON.stringify(paket.daftar));
    if (typeof renderRiwayat === "function") renderRiwayat();
    if (typeof hitungRingkasanKas === "function") hitungRingkasanKas();
  };

  function pasangTombolRiwayat() {
    const wadah = document.getElementById("listRiwayat");
    if (!wadah) return;
    Array.from(wadah.children).forEach(kartu => {
      if (kartu.querySelector(".btn-koreksi-patch") || (kartu.textContent || "").trim().length < 5) return;
      const b1 = document.createElement("button");
      b1.type = "button"; b1.className = "btn-koreksi-patch"; b1.textContent = "✏️ Koreksi";
      b1.style.cssText = "margin-top:6px;padding:4px 10px;font-size:12px;border:1px solid #2563eb;background:#eff6ff;color:#1d4ed8;border-radius:6px;cursor:pointer;";
      b1.onclick = () => window.aksiRiwayat(kartu.innerText || kartu.textContent, "edit");
      const b2 = document.createElement("button");
      b2.type = "button"; b2.textContent = "🗑️ Hapus";
      b2.style.cssText = "margin-top:6px;margin-left:6px;padding:4px 10px;font-size:12px;border:1px solid #dc2626;background:#fef2f2;color:#b91c1c;border-radius:6px;cursor:pointer;";
      b2.onclick = () => window.aksiRiwayat(kartu.innerText || kartu.textContent, "hapus");
      kartu.append(b1, b2);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    pasangPilKategoriDanLink();
    const el = document.getElementById("revMentah");
    if (el) { el.addEventListener("input", sinkronInput); el.addEventListener("change", sinkronInput); }
    setInterval(pasangTombolRiwayat, 1000);
  });
})();
