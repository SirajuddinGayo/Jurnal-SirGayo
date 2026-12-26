(function() {
  function bacaAngkaSuara(teks) {
    if (!teks) return 0;
    let s = String(teks).toLowerCase()
      .replace(/(?:paket|porsi|gelas|cup|pcs|bungkus|kg|gram|gr|m2|meter)\s*\d+/gi, "")
      .replace(/\b\d+\s*(?:paket|porsi|gelas|cup|pcs|bungkus|kg|gram|gr|m2|meter)\b/gi, "");
    let jt = s.match(/(\d+(?:[.,]\d+)?)\s*(?:juta|jt)\b/i);
    if (jt) return Math.round(parseFloat(jt[1].replace(",", ".")) * 1000000);
    let rb = s.match(/(\d+(?:[.,]\d+)?)\s*(?:ribu|rb|k)\b/i);
    if (rb) return Math.round(parseFloat(rb[1].replace(",", ".")) * 1000);
    let titik = s.match(/\b(\d{1,3}(?:\.\d{3})+)\b/);
    if (titik) return parseInt(titik[1].replace(/\./g, ""), 10);
    let polos = s.match(/\b(\d{4,9})\b/);
    return polos ? parseInt(polos[1], 10) : 0;
  }

  const cekPanel = setInterval(function() {
    const elMentah = document.getElementById("revMentah");
    const elNom = document.getElementById("revNominal");
    if (elMentah && elNom && elMentah.value && (!elNom.value || Number(elNom.value) <= 0)) {
      const hasil = bacaAngkaSuara(elMentah.value);
      if (hasil > 0) elNom.value = hasil;
    }
  }, 500);

  window.bukaKoreksiTx = function(idTx) {
    const list = typeof dbTx !== "undefined" ? dbTx : [];
    const tx = list.find(x => String(x.id) === String(idTx));
    if (!tx) return;
    const ketBaru = prompt("Koreksi Keterangan (" + tx.id + "):", tx.keterangan || "");
    if (ketBaru === null) return;
    const nomBaru = parseInt(String(prompt("Koreksi Nominal (Rp):", tx.nominal || 0) || "").replace(/[^\d]/g, ""), 10) || 0;
    if (nomBaru <= 0) return;

    tx.keterangan = ketBaru.trim();
    tx.nominal = nomBaru;
    localStorage.setItem("sg_pribadi_tx", JSON.stringify(list));
    if (typeof sinkronTampilanAtas === "function") sinkronTampilanAtas();
    if (typeof gasUrl !== "undefined" && gasUrl) {
      fetch(gasUrl, {
        method: "POST",
        body: JSON.stringify({
          action: "update", id: tx.id, tanggal: tx.tanggal, entitas: tx.entitas,
          jenis: tx.jenis, kategori: tx.kategori, keterangan: tx.keterangan, nominal: tx.nominal
        })
      }).catch(function() {});
    }
  };

  const renderAsli = window.renderRiwayat;
  if (typeof renderAsli === "function") {
    window.renderRiwayat = function() {
      renderAsli.apply(this, arguments);
      const box = document.getElementById("listRiwayat");
      if (!box) return;
      box.querySelectorAll(".tx-item").forEach(function(item) {
        if (item.querySelector(".btn-kor-patch")) return;
        const teks = item.textContent || "";
        const list = typeof dbTx !== "undefined" ? dbTx : [];
        const cocok = list.find(t => teks.includes(t.keterangan) && teks.includes(Number(t.nominal || 0).toLocaleString("id-ID")));
        if (cocok) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "btn-kor-patch";
          btn.textContent = "✏️ Koreksi";
          btn.style.cssText = "margin-left:8px;padding:3px 8px;font-size:11px;border-radius:6px;border:1px solid #cbd5e1;background:#f8fafc;cursor:pointer;";
          btn.onclick = function() { window.bukaKoreksiTx(cocok.id); };
          item.appendChild(btn);
        }
      });
    };
  }
})();
