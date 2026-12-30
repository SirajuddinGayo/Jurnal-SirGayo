/* grafik-pribadi.js Bagian 1 - Mesin Diagram Bulat Interaktif Laporan Pribadi */
window.GRAFIK_PRIBADI = {
  WARNA: [
    "#1e3a8a", "#0f766e", "#d97706", "#b91c1c", "#7c3aed",
    "#0284c7", "#15803d", "#db2777", "#ea580c", "#475569"
  ],
  dataKategori: [],
  totalKeluar: 0,
  indeksAktif: -1,
  sudutIrisan: [],

  rp: function (n) {
    return "Rp " + Math.round(Number(n) || 0).toLocaleString("id-ID");
  },

  kumpulkanDataPribadi: function () {
    let list = [];
    if (typeof semuaData !== "undefined" && Array.isArray(semuaData) && semuaData.length > 0) {
      list = semuaData;
    } else {
      const kunciKandidat = ["sirgayo_jurnal_v1", "sirgayo_jurnal_data", "sirgayo_transaksi_v2", "sg_pribadi_trx"];
      for (let i = 0; i < kunciKandidat.length; i++) {
        const raw = localStorage.getItem(kunciKandidat[i]);
        if (raw && raw.length > 5) {
          try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.length > 0) { list = parsed; break; }
          } catch (e) {}
        }
      }
    }

    const mapKat = {};
    let total = 0;

    list.forEach(function (t) {
      const ent = String(t.entitas || t.Entitas || "").trim();
      if (ent !== "Pribadi") return;

      const tipe = String(t.tipe || t.Tipe || t.jenis || "").toUpperCase();
      const isKeluar = tipe.includes("KELUAR") || tipe.includes("BEBAN") || tipe.includes("BIAYA");
      if (!isKeluar) return;

      const nom = Math.abs(Number(t.nominal || t.Nominal || 0));
      if (!nom) return;

      const ketAsli = String(t.ket || t.Keterangan || "-").trim();
      const akunAsli = String(t.akun || t.Kategori || "Pengeluaran Umum").trim();


      let kelompok = "Pengeluaran Umum";
      const matchSiku = ketAsli.match(/^\[([^\]]+)\]/);
      if (matchSiku && matchSiku[1]) {
        const bagianDepan = matchSiku[1].split("-")[0].trim();
        if (bagianDepan) kelompok = bagianDepan;
      } else if (akunAsli) {
        kelompok = akunAsli.replace(/^Beban\s+/i, "");
      }

      if (!mapKat[kelompok]) {
        mapKat[kelompok] = { nama: kelompok, total: 0, items: [] };
      }
      mapKat[kelompok].total += nom;
      mapKat[kelompok].items.push({
        tanggal: String(t.tanggal || t.Tanggal || "-").slice(0, 10),
        ket: ketAsli,
        nominal: nom
      });
      total += nom;
    });

    const arr = Object.values(mapKat).sort(function (a, b) {
      return b.total - a.total;
    });

    this.dataKategori = arr;
    this.totalKeluar = total;
    this.indeksAktif = arr.length > 0 ? 0 : -1;
  },


  gambarLingkaran: function () {
    const canvas = document.getElementById("cvPiePribadi");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const r = Math.min(cx, cy) - 18;

    ctx.clearRect(0, 0, w, h);
    this.sudutIrisan = [];

    if (!this.dataKategori.length || this.totalKeluar <= 0) {
      ctx.fillStyle = "#64748b";
      ctx.font = "13px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Belum ada data pengeluaran Pribadi", cx, cy);
      return;
    }

    let sudutMulai = -Math.PI / 2;
    const self = this;

    this.dataKategori.forEach(function (item, idx) {
      const porsi = item.total / self.totalKeluar;
      const sudutBesar = porsi * Math.PI * 2;
      const sudutAkhir = sudutMulai + sudutBesar;
      const tengah = sudutMulai + sudutBesar / 2;
      const isAktif = idx === self.indeksAktif;

      const geserX = isAktif ? Math.cos(tengah) * 10 : 0;
      const geserY = isAktif ? Math.sin(tengah) * 10 : 0;
      const warna = self.WARNA[idx % self.WARNA.length];

      ctx.beginPath();
      ctx.moveTo(cx + geserX, cy + geserY);
      ctx.arc(cx + geserX, cy + geserY, r, sudutMulai, sudutAkhir);
      ctx.closePath();
      ctx.fillStyle = warna;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();

      const pct = Math.round(porsi * 100);
      if (pct >= 5) {
        const lx = cx + geserX + Math.cos(tengah) * (r * 0.64);
        const ly = cy + geserY + Math.sin(tengah) * (r * 0.64);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 11px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(pct + "%", lx, ly);
      }

      self.sudutIrisan.push({
        idx: idx,
        mulai: sudutMulai,
        akhir: sudutAkhir
      });

      sudutMulai = sudutAkhir;
    });

    // Lubang tengah (Donut) agar tampilan modern & ringkas
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.36, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
  }
};
/* grafik-pribadi.js Bagian 2A - Panel Legenda & Rincian Transaksi */
(function () {
  const GP = window.GRAFIK_PRIBADI;
  if (!GP) return;

  window._renderPanelDetailGP = function () {
    const boxLegenda = document.getElementById("gpLegendaBox");
    const boxDetail = document.getElementById("gpDetailBox");
    if (!boxLegenda || !boxDetail) return;

    if (!GP.dataKategori.length) {
      boxLegenda.innerHTML = "";
      boxDetail.innerHTML = '<p style="text-align:center;color:#64748b;font-size:12px;">Tidak ada transaksi pengeluaran pribadi pada periode ini.</p>';
      return;
    }

    let legHtml = '<div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-bottom:12px;">';
    GP.dataKategori.forEach(function (item, idx) {
      const warna = GP.WARNA[idx % GP.WARNA.length];
      const pct = GP.totalKeluar > 0 ? Math.round((item.total / GP.totalKeluar) * 100) : 0;
      const aktif = idx === GP.indeksAktif;
      const border = aktif ? "2px solid #0f172a" : "1px solid #cbd5e1";
      const bg = aktif ? "#f1f5f9" : "#ffffff";

      legHtml += '<button type="button" class="gp-chip-kat" data-idx="' + idx + '" style="display:flex;align-items:center;gap:5px;padding:5px 9px;border-radius:999px;border:' + border + ';background:' + bg + ';font-size:11px;font-weight:700;cursor:pointer;">' +
        '<span style="width:10px;height:10px;border-radius:50%;background:' + warna + ';display:inline-block;"></span>' +
        '<span>' + item.nama + ' (' + pct + '%)</span>' +
        '</button>';
    });
    legHtml += '</div>';
    boxLegenda.innerHTML = legHtml;

    boxLegenda.querySelectorAll(".gp-chip-kat").forEach(function (btn) {
      btn.onclick = function () {
        GP.indeksAktif = Number(btn.getAttribute("data-idx"));
        GP.gambarLingkaran();
        window._renderPanelDetailGP();
      };
    });

    const katAktif = GP.dataKategori[GP.indeksAktif];
    if (!katAktif) { boxDetail.innerHTML = ""; return; }

    const warnaAktif = GP.WARNA[GP.indeksAktif % GP.WARNA.length];
    const pctAktif = GP.totalKeluar > 0 ? ((katAktif.total / GP.totalKeluar) * 100).toFixed(1) : "0";

    let detHtml = '<div style="background:#f8fafc;border:1.5px solid ' + warnaAktif + ';border-radius:10px;padding:10px;">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;padding-bottom:6px;border-bottom:1px solid #e2e8f0;">' +
      '<div><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:' + warnaAktif + ';margin-right:6px;"></span><b style="font-size:13px;color:#0f172a;">' + katAktif.nama + '</b></div>' +
      '<div style="text-align:right;"><b style="font-size:13px;color:#b91c1c;">' + GP.rp(katAktif.total) + '</b><div style="font-size:10.5px;color:#475569;">' + pctAktif + '% dari total</div></div>' +
      '</div><table style="width:100%;font-size:11.5px;border-collapse:collapse;">';

    katAktif.items.forEach(function (it) {
      detHtml += '<tr style="border-bottom:1px solid #e2e8f0;">' +
        '<td style="padding:5px 2px;color:#64748b;width:78px;">' + it.tanggal + '</td>' +
        '<td style="padding:5px 4px;color:#1e293b;">' + it.ket + '</td>' +
        '<td style="padding:5px 2px;text-align:right;font-weight:700;color:#0f172a;">' + GP.rp(it.nominal) + '</td></tr>';
    });

    detHtml += '</table></div>';
    boxDetail.innerHTML = detHtml;
  };
})();
/* grafik-pribadi.js Bagian 2B - Interaksi Lingkaran, Layar Penuh & Tombol Grafik */
(function () {
  const GP = window.GRAFIK_PRIBADI;
  if (!GP) return;

  function ikatKlikCanvas() {
    const canvas = document.getElementById("cvPiePribadi");
    if (!canvas) return;
    canvas.onclick = function (e) {
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) * (canvas.width / rect.width) - canvas.width / 2;
      const y = (e.clientY - rect.top) * (canvas.height / rect.height) - canvas.height / 2;
      const jarak = Math.sqrt(x * x + y * y);
      const rMax = Math.min(canvas.width, canvas.height) / 2 - 10;
      if (jarak > rMax || jarak < rMax * 0.32) return;

      let sudut = Math.atan2(y, x);
      if (sudut < -Math.PI / 2) sudut += Math.PI * 2;

      for (let i = 0; i < GP.sudutIrisan.length; i++) {
        const s = GP.sudutIrisan[i];
        if (sudut >= s.mulai && sudut <= s.akhir) {
          GP.indeksAktif = s.idx;
          GP.gambarLingkaran();
          if (typeof window._renderPanelDetailGP === "function") window._renderPanelDetailGP();
          break;
        }
      }
    };
  }

  window.bukaDiagramPribadi = function () {
    GP.kumpulkanDataPribadi();
    let overlay = document.getElementById("overlayDiagramPribadi");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "overlayDiagramPribadi";
      overlay.style.cssText = "position:fixed;inset:0;background:#ffffff;z-index:9999;overflow-y:auto;padding:12px 14px 28px;";
      document.body.appendChild(overlay);
    }

    overlay.innerHTML =
      '<div style="max-width:540px;margin:0 auto;">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid #e2e8f0;">' +
      '<button type="button" id="btnTutupDiagramPribadi" style="padding:7px 12px;background:#1e3a8a;color:#fff;border:none;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer;">← Kembali ke Laporan</button>' +
      '<span style="font-size:12px;font-weight:800;color:#0f172a;">📊 Diagram Pengeluaran Pribadi</span>' +
      '</div>' +
      '<div style="text-align:center;font-size:11.5px;color:#475569;margin-bottom:4px;">Total Pengeluaran: <b style="color:#b91c1c;">' + GP.rp(GP.totalKeluar) + '</b></div>' +
      '<div style="text-align:center;font-size:10.5px;color:#64748b;margin-bottom:6px;">👆 Ketuk bagian lingkaran atau label kategori untuk lihat rincian</div>' +
      '<div style="display:flex;justify-content:center;"><canvas id="cvPiePribadi" width="270" height="270" style="cursor:pointer;max-width:100%;"></canvas></div>' +
      '<div id="gpLegendaBox"></div>' +
      '<div id="gpDetailBox"></div>' +
      '</div>';

    overlay.style.display = "block";
    document.getElementById("btnTutupDiagramPribadi").onclick = function () {
      overlay.style.display = "none";
      overlay.innerHTML = "";
    };

    GP.gambarLingkaran();
    if (typeof window._renderPanelDetailGP === "function") window._renderPanelDetailGP();
    ikatKlikCanvas();
  };

   function sisipkanTombolGrafik() {
    const seluruhJudul = document.querySelectorAll("h1, h2, h3, div, strong, b");
    for (let i = 0; i < seluruhJudul.length; i++) {
      const el = seluruhJudul[i];
      if (el.children.length > 2) continue;
      const teks = (el.textContent || "").trim();
      if (teks.includes("Ringkasan & Rincian Jurnal Pribadi")) {
        if (document.getElementById("btnBukaGrafikPribadi")) return;
        el.style.display = "flex";
        el.style.justifyContent = "space-between";
        el.style.alignItems = "center";
        const btn = document.createElement("button");
        btn.id = "btnBukaGrafikPribadi";
        btn.type = "button";
        btn.textContent = "📊 Grafik";
        btn.style.cssText = "padding:5px 10px;background:#0f766e;color:#fff;border:none;border-radius:7px;font-size:11.5px;font-weight:700;cursor:pointer;margin-left:8px;flex-shrink:0;";
        btn.onclick = function (e) {
          e.stopPropagation();
          window.bukaDiagramPribadi();
        };
        el.appendChild(btn);
        break;
      }
    }
  }

  document.addEventListener("click", function () {
    setTimeout(sisipkanTombolGrafik, 60);
  });
  setInterval(sisipkanTombolGrafik, 700);
})();

