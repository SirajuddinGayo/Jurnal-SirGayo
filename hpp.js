/* hpp.js Bagian 1 - Mesin Hitung & Sinkronisasi Harga Bahan / Resep ke Sheets */
window.HPP_APP = {
  LS_RESEP: "sirgayo_resep_sheet",
  LS_BAHAN: "sirgayo_bahan_baku",
  produkTerbuka: "",
  subTabAktif: "produk",

  rp: function (n) {
    return "Rp " + Math.round(Number(n) || 0).toLocaleString("id-ID");
  },

  cariUrlGas: function () {
    const kunci = ["sg_pribadi_url", "gasUrl", "urlAppsScript", "sirgayo_gas_url"];
    for (let i = 0; i < kunci.length; i++) {
      const v = localStorage.getItem(kunci[i]);
      if (v && v.startsWith("https:")) return v.trim();
    }
    for (let j = 0; j < localStorage.length; j++) {
      const v = localStorage.getItem(localStorage.key(j)) || "";
      if (v.startsWith("https:") && v.includes("script.google")) return v.trim();
    }
    return "";
  },

  postKeSheets: function (payload) {
    const url = this.cariUrlGas();
    if (!url) {
      alert("URL Google Apps Script belum diatur.");
      return Promise.reject(new Error("no_url"));
    }
    return fetch(url, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify(payload)
    });
  },

  deteksiUnitProduk: function (namaProduk, kodeContoh) {
    const p = String(namaProduk || "").toLowerCase();
    const k = String(kodeContoh || "").toUpperCase();
    if (p.includes("nila") || p.includes("lele") || k.startsWith("MR-")) return "SirGayo Marinasi";
    if (p.includes("plafon") || p.includes("pvc") || k.startsWith("PF-")) return "Deplafon";
    return "SirGayo Coffee";
  },

  deteksiUnitBahan: function (kode) {
    const k = String(kode || "").toUpperCase();
    if (k.startsWith("MR-")) return "SirGayo Marinasi";
    if (k.startsWith("PF-")) return "Deplafon";
    if (k.startsWith("KP-")) return "SirGayo Coffee";
    return "Umum";
  },

  ambilPetaHargaBahan: function () {
    const list = JSON.parse(localStorage.getItem(this.LS_BAHAN) || "[]");
    const map = {};
    list.forEach(function (b) {
      const k = String(b.kode || "").trim().toUpperCase();
      if (k) {
        map[k] = {
          nama: b.nama || k,
          satuan: b.satuan || b.sat || "",
          harga: Number(b.harga) || 0
        };
      }
    });
    return map;
  },

  hitungLiveProduk: function (slug) {
    const self = this;
    const inputs = document.querySelectorAll(".in-tak-" + slug);
    let tot = 0;
    inputs.forEach(function (inp, idx) {
      const tak = Number(inp.value) || 0;
      const hrg = Number(inp.getAttribute("data-harga")) || 0;
      const sub = tak * hrg;
      tot += sub;
      const cell = document.getElementById("subBiaya_" + slug + "_" + idx);
      if (cell) cell.textContent = self.rp(sub);
    });

    const elJual = document.getElementById("inJual_" + slug);
    const jual = elJual ? (Number(elJual.value) || 0) : 0;
    const laba = jual - tot;
    const pct = jual > 0 ? Math.round((laba / jual) * 100) : 0;

    const elHpp = document.getElementById("liveHpp_" + slug);
    const elMar = document.getElementById("liveMargin_" + slug);
    if (elHpp) elHpp.textContent = self.rp(tot);
    if (elMar) {
      elMar.textContent = "Laba: " + self.rp(laba) + " (" + pct + "%)";
      elMar.style.color = laba >= 0 ? "#15803d" : "#dc2626";
    }
  },

  simpanHargaBahan: function (kode) {
    const self = this;
    const inp = document.getElementById("inHrgBhn_" + kode);
    const btn = document.getElementById("btnHrgBhn_" + kode);
    if (!inp) return;
    const hargaBaru = Number(inp.value);
    if (isNaN(hargaBaru) || hargaBaru < 0) {
      alert("Masukkan angka harga yang valid.");
      return;
    }

    const list = JSON.parse(localStorage.getItem(this.LS_BAHAN) || "[]");
    const item = list.find(function (x) {
      return String(x.kode).toUpperCase() === kode.toUpperCase();
    });
    if (item) {
      item.harga = hargaBaru;
      localStorage.setItem(this.LS_BAHAN, JSON.stringify(list));
    }

    if (btn) {
      btn.textContent = "...";
      btn.disabled = true;
    }

    this.postKeSheets({
      action: "update_harga_bahan",
      kode: kode,
      harga: hargaBaru
    }).then(function () {
      alert("Harga " + (item ? item.nama : kode) + " diperbarui ke " + self.rp(hargaBaru) + " di Google Sheets!");
      if (typeof window.renderStokDanBom === "function") window.renderStokDanBom();
    }).catch(function () {
      if (btn) {
        btn.textContent = "Simpan";
        btn.disabled = false;
      }
    });
  },

  simpanResepProduk: function (btnEl) {
    const self = this;
    const namaProduk = decodeURIComponent(btnEl.getAttribute("data-prod") || "");
    const slug = btnEl.getAttribute("data-slug") || "";
    const elJual = document.getElementById("inJual_" + slug);
    const jualBaru = elJual ? (Number(elJual.value) || 0) : 0;

    const inputs = document.querySelectorAll(".in-tak-" + slug);
    const itemsPayload = [];
    const takaranMap = {};

    inputs.forEach(function (inp) {
      const k = inp.getAttribute("data-kode") || "";
      const t = Number(inp.value) || 0;
      itemsPayload.push({ kode_bahan: k, takaran: t });
      takaranMap[k.toUpperCase()] = t;
    });

    const resepRaw = localStorage.getItem(this.LS_RESEP) || localStorage.getItem("sg_pribadi_resep") || "[]";
    const resepList = JSON.parse(resepRaw);
    resepList.forEach(function (r) {
      if (String(r.Nama_Produk || "").trim() === namaProduk) {
        r.Harga_Jual_Acuan = jualBaru;
        const kBhn = String(r.Kode_Bahan || "").trim().toUpperCase();
        if (Object.prototype.hasOwnProperty.call(takaranMap, kBhn)) {
          r.Takaran_Per_Unit = takaranMap[kBhn];
        }
      }
    });
    localStorage.setItem(this.LS_RESEP, JSON.stringify(resepList));
    localStorage.setItem("sg_pribadi_resep", JSON.stringify(resepList));

    btnEl.textContent = "Menyimpan...";
    btnEl.disabled = true;

    this.postKeSheets({
      action: "update_resep_hpp",
      produk: namaProduk,
      harga_jual: jualBaru,
      items: itemsPayload
    }).then(function () {
      alert("Resep & Harga Jual " + namaProduk + " berhasil disimpan ke Google Sheets!");
      if (typeof window.renderStokDanBom === "function") window.renderStokDanBom();
    }).catch(function () {
      btnEl.textContent = "Simpan Perubahan Resep & Harga ke Google Sheets";
      btnEl.disabled = false;
    });
  }
};
/* hpp.js Bagian 2 - Tampilan Tabel HPP Dinamis & Sinkronisasi Master */
(function () {
  const APP = window.HPP_APP;
  if (!APP) return;

  function ubahJudulTab() {
    const tabBtn = document.querySelector('.tabs .tab[data-tab="bom"]');
    if (tabBtn) tabBtn.textContent = "Tabel HPP";
  }

  window.renderStokDanBom = function () {
    ubahJudulTab();
    const boxAtas = document.getElementById("boxStok");
    const boxBawah = document.getElementById("boxBom");
    if (!boxAtas || !boxBawah) return;

    const kartuAtas = boxAtas.closest(".kartu");
    if (kartuAtas) {
      const h2 = kartuAtas.querySelector("h2");
      if (h2) h2.textContent = "🧮 Tabel HPP & Harga Bahan Dinamis (Live Edit)";
    }
    const kartuBawah = boxBawah.closest(".kartu");
    if (kartuBawah) kartuBawah.style.display = "none";

    const ent = typeof entitasAktif !== "undefined" ? entitasAktif : "ALL";
    const resepRaw = localStorage.getItem(APP.LS_RESEP) || localStorage.getItem("sg_pribadi_resep") || "[]";
    const resepList = JSON.parse(resepRaw);
    const bahanList = JSON.parse(localStorage.getItem(APP.LS_BAHAN) || "[]");
    const hargaMap = APP.ambilPetaHargaBahan();

    const stProd = APP.subTabAktif === "produk"
      ? "background:#1e3a8a;color:#fff;border:1px solid #1e3a8a;"
      : "background:#fff;color:#1e3a8a;border:1px solid #1e3a8a;";
    const stBhn = APP.subTabAktif === "bahan"
      ? "background:#0f766e;color:#fff;border:1px solid #0f766e;"
      : "background:#fff;color:#0f766e;border:1px solid #0f766e;";

    let html = '<div style="display:flex;gap:6px;margin-bottom:10px;">' +
      '<button type="button" id="btnSubHppProd" style="flex:1;padding:8px;border-radius:8px;font-size:11.5px;font-weight:700;cursor:pointer;' + stProd + '">🍽️ Resep & HPP Produk</button>' +
      '<button type="button" id="btnSubHppBhn" style="flex:1;padding:8px;border-radius:8px;font-size:11.5px;font-weight:700;cursor:pointer;' + stBhn + '">📦 Harga Beli Bahan Baku</button>' +
      '</div>';

    if (APP.subTabAktif === "bahan") {
      const fBahan = bahanList.filter(function (b) {
        if (ent === "ALL" || ent === "Pribadi" || ent === "DBA") return true;
        const u = APP.deteksiUnitBahan(b.kode);
        return u === ent || u === "Umum";
      });

      if (!fBahan.length) {
        boxAtas.innerHTML = html + '<p style="font-size:12px;color:#64748b;">Data bahan baku belum dimuat.</p>';
        ikatTombolSubTab();
        return;
      }

      html += '<div style="font-size:11px;color:#475569;margin-bottom:8px;">💡 Ubah harga satuan jika harga pasar berubah, lalu tekan <b>Simpan</b>.</div>';
      html += '<table><tr><th>Bahan Baku</th><th class="num">Harga Beli / Satuan</th><th class="num">Aksi</th></tr>';

      fBahan.forEach(function (b) {
        const sat = b.satuan || b.sat || "";
        const kode = String(b.kode || "").trim();
        html += '<tr>' +
          '<td><b>' + b.nama + '</b><br><span style="font-size:10px;color:#64748b">' + kode + ' • per ' + sat + '</span></td>' +
          '<td class="num"><input type="number" id="inHrgBhn_' + kode + '" value="' + (Number(b.harga) || 0) + '" step="any" style="width:88px;padding:6px;border:1px solid #94a3b8;border-radius:6px;text-align:right;font-size:12px;font-weight:700;"></td>' +
          '<td class="num"><button type="button" id="btnHrgBhn_' + kode + '" onclick="window.HPP_APP.simpanHargaBahan(\'' + kode + '\')" style="padding:6px 10px;background:#0f766e;color:#fff;border:none;border-radius:6px;font-size:11px;font-weight:700;cursor:pointer;">Simpan</button></td>' +
          '</tr>';
      });

      html += '</table>';
      boxAtas.innerHTML = html;
      ikatTombolSubTab();
      return;
    }

    const grupProduk = {};
    resepList.forEach(function (r) {
      const namaP = String(r.Nama_Produk || "").trim();
      if (!namaP) return;
      if (!grupProduk[namaP]) {
        grupProduk[namaP] = {
          nama: namaP,
          channel: r.Channel || "Umum",
          hargaJual: Number(r.Harga_Jual_Acuan) || 0,
          items: []
        };
      }
      grupProduk[namaP].items.push({
        kode: String(r.Kode_Bahan || "").trim(),
        nama: String(r.Nama_Bahan || "").trim(),
        takaran: Number(r.Takaran_Per_Unit) || 0,
        satuan: String(r.Satuan || "").trim()
      });
    });

    const daftarProduk = Object.values(grupProduk).filter(function (p) {
      if (ent === "ALL" || ent === "Pribadi" || ent === "DBA") return true;
      const kodePertama = p.items[0] ? p.items[0].kode : "";
      return APP.deteksiUnitProduk(p.nama, kodePertama) === ent;
    });

    if (!daftarProduk.length) {
      boxAtas.innerHTML = html + '<p style="font-size:12px;color:#64748b;">Data resep belum tersedia untuk unit ini.</p>';
      ikatTombolSubTab();
      return;
    }

    html += '<div style="font-size:11px;color:#475569;margin-bottom:8px;">👆 Ketuk nama produk untuk mengedit <b>Takaran Bahan</b> & <b>Harga Jual</b>.</div>';
    html += '<table><tr><th>Produk / Menu</th><th class="num">HPP Modal</th><th class="num">Harga Jual & Laba</th></tr>';

    daftarProduk.forEach(function (p) {
      let totalHpp = 0;
      p.items.forEach(function (it) {
        const infoB = hargaMap[it.kode.toUpperCase()];
        const hrgSat = infoB ? infoB.harga : 0;
        totalHpp += it.takaran * hrgSat;
      });

      const laba = p.hargaJual - totalHpp;
      const persen = p.hargaJual > 0 ? Math.round((laba / p.hargaJual) * 100) : 0;
      const isOpen = APP.produkTerbuka === p.nama;
      const slug = p.nama.replace(/[^a-zA-Z0-9]/g, "_");
      const warnaLaba = laba >= 0 ? "#15803d" : "#dc2626";
      const bgRow = isOpen ? "#eff6ff" : "#fff";
      const panah = isOpen ? "▼" : "▶";
      const encNama = encodeURIComponent(p.nama);

      html += '<tr class="row-hpp-prod" data-prod="' + encNama + '" style="cursor:pointer;background:' + bgRow + ';">' +
        '<td><b>' + panah + ' ' + p.nama + '</b><br><span style="font-size:10px;color:#64748b">' + p.channel + ' • ' + p.items.length + ' bahan</span></td>' +
        '<td class="num" style="font-weight:700;color:#b91c1c;">' + APP.rp(totalHpp) + '</td>' +
        '<td class="num"><b>' + APP.rp(p.hargaJual) + '</b><br><span style="font-size:10px;font-weight:700;color:' + warnaLaba + ';">Laba ' + APP.rp(laba) + ' (' + persen + '%)</span></td>' +
        '</tr>';

      if (isOpen) {
        let subRows = "";
        p.items.forEach(function (it, idx) {
          const infoB = hargaMap[it.kode.toUpperCase()];
          const hrgSat = infoB ? infoB.harga : 0;
          const subBiaya = it.takaran * hrgSat;
          subRows += '<tr>' +
            '<td style="font-size:11px;"><b>' + it.nama + '</b><br><span style="font-size:9.5px;color:#64748b">@ ' + APP.rp(hrgSat) + '/' + it.satuan + '</span></td>' +
            '<td class="num"><input type="number" class="in-tak-' + slug + '" data-kode="' + it.kode + '" data-harga="' + hrgSat + '" value="' + it.takaran + '" step="any" oninput="window.HPP_APP.hitungLiveProduk(\'' + slug + '\')" style="width:66px;padding:5px;border:1px solid #94a3b8;border-radius:5px;text-align:right;font-size:11.5px;font-weight:700;"> <span style="font-size:10px;color:#475569;">' + it.satuan + '</span></td>' +
            '<td class="num" id="subBiaya_' + slug + '_' + idx + '" style="font-size:11px;font-weight:600;">' + APP.rp(subBiaya) + '</td>' +
            '</tr>';
        });

        html += '<tr><td colspan="3" style="background:#f8fafc;padding:8px;border-bottom:2px solid #93c5fd;">' +
          '<div style="background:#fff;border:1px solid #cbd5e1;border-radius:8px;padding:8px;">' +
          '<table style="width:100%;margin-bottom:8px;"><tr><th style="font-size:10.5px;">Bahan</th><th class="num" style="font-size:10.5px;">Takaran</th><th class="num" style="font-size:10.5px;">Biaya</th></tr>' + subRows + '</table>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:center;background:#f0fdf4;padding:8px;border-radius:8px;border:1px solid #bbf7d0;margin-bottom:8px;">' +
          '<div><div style="font-size:10px;color:#475569;">Total HPP Baru:</div><div id="liveHpp_' + slug + '" style="font-size:13px;font-weight:800;color:#b91c1c;">' + APP.rp(totalHpp) + '</div><div id="liveMargin_' + slug + '" style="font-size:10.5px;font-weight:700;color:' + warnaLaba + ';">Laba: ' + APP.rp(laba) + ' (' + persen + '%)</div></div>' +
          '<div><label style="font-size:10px;font-weight:700;color:#1e3a8a;display:block;margin-bottom:2px;">Harga Jual (Rp):</label><input type="number" id="inJual_' + slug + '" value="' + p.hargaJual + '" oninput="window.HPP_APP.hitungLiveProduk(\'' + slug + '\')" style="width:100%;padding:6px;border:1.5px solid #2563eb;border-radius:6px;font-size:12.5px;font-weight:800;text-align:right;"></div>' +
          '</div>' +
          '<button type="button" data-prod="' + encNama + '" data-slug="' + slug + '" onclick="window.HPP_APP.simpanResepProduk(this)" style="width:100%;padding:9px;background:#1e3a8a;color:#fff;border:none;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer;">💾 Simpan Perubahan ke Google Sheets</button>' +
          '</div></td></tr>';
      }
    });

    html += '</table>';
    boxAtas.innerHTML = html;
    ikatTombolSubTab();

    boxAtas.querySelectorAll(".row-hpp-prod").forEach(function (tr) {
      tr.onclick = function () {
        const nama = decodeURIComponent(tr.getAttribute("data-prod") || "");
        APP.produkTerbuka = APP.produkTerbuka === nama ? "" : nama;
        window.renderStokDanBom();
      };
    });
  };

  function ikatTombolSubTab() {
    const b1 = document.getElementById("btnSubHppProd");
    const b2 = document.getElementById("btnSubHppBhn");
    if (b1) b1.onclick = function () { APP.subTabAktif = "produk"; window.renderStokDanBom(); };
    if (b2) b2.onclick = function () { APP.subTabAktif = "bahan"; window.renderStokDanBom(); };
  }

  async function tarikMasterHpp() {
    const url = APP.cariUrlGas();
    if (!url) return;
    try {
      const res = await fetch(url + (url.includes("?") ? "&" : "?") + "mode=master&t=" + Date.now());
      const json = await res.json();
      if (Array.isArray(json.resep) && json.resep.length > 0) {
        localStorage.setItem(APP.LS_RESEP, JSON.stringify(json.resep));
        localStorage.setItem("sg_pribadi_resep", JSON.stringify(json.resep));
      }
      if (Array.isArray(json.bahan) && json.bahan.length > 0) {
        const mapped = json.bahan.map(function (r) {
          const awal = Number(r.Stok_Awal) || 0;
          const masuk = Number(r.Stok_Masuk) || 0;
          const terpakai = Number(r.Stok_Terpakai) || 0;
          const sisaSheet = Number(r.Sisa_Stok);
          const sisa = (!isNaN(sisaSheet) && sisaSheet > 0) ? sisaSheet : Math.max(0, awal + masuk - terpakai);
          return {
            kode: String(r.Kode_Bahan || ""),
            nama: String(r.Nama_Bahan || ""),
            satuan: String(r.Satuan || ""),
            awal: awal,
            masuk: masuk,
            terpakai: terpakai,
            sisa: sisa,
            harga: Number(r.Harga_Beli_Satuan) || 0
          };
        });
        localStorage.setItem(APP.LS_BAHAN, JSON.stringify(mapped));
      }
      jalankanHppPaksa();
    } catch (e) {}
  }

  function jalankanHppPaksa() {
    ubahJudulTab();
    window.renderStokDanBom();
  }

  document.addEventListener("click", function (e) {
    const t = e.target && e.target.closest ? e.target.closest('.tabs .tab[data-tab="bom"]') : null;
    if (t) {
      setTimeout(jalankanHppPaksa, 30);
    }
  });

  jalankanHppPaksa();
  setTimeout(jalankanHppPaksa, 400);
  setTimeout(jalankanHppPaksa, 1200);
  tarikMasterHpp();
})();
