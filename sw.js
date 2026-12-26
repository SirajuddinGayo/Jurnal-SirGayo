<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <meta name="theme-color" content="#1e3a8a" />
  <title>Jurnal Harian SirGayo</title>
  <link rel="manifest" href="manifest.json" />
  <style>
    :root { --primary: #1e3a8a; --accent: #f59e0b; --bg: #f1f5f9; --card: #ffffff; --text: #0f172a; --muted: #64748b; --ok: #15803d; --err: #b91c1c; }
    * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    body { margin: 0; background: var(--bg); color: var(--text); padding-bottom: 40px; }
    header { background: var(--primary); color: #fff; padding: 14px 16px; display: flex; align-items: center; justify-content: space-between; position: sticky; top: 0; z-index: 20; box-shadow: 0 2px 8px rgba(0,0,0,0.15); }
    .brand { display: flex; align-items: center; gap: 10px; }
    .brand img { width: 38px; height: 38px; border-radius: 50%; border: 2px solid var(--accent); background: #fff; }
    .brand h1 { margin: 0; font-size: 16px; font-weight: 700; }
    .brand small { display: block; font-size: 11px; color: #cbd5e1; }
    .btn-icon { background: rgba(255,255,255,0.15); border: none; color: #fff; padding: 8px 10px; border-radius: 8px; font-size: 13px; cursor: pointer; }
    .container { max-width: 540px; margin: 0 auto; padding: 12px; }
    .card { background: var(--card); border-radius: 12px; padding: 14px; margin-bottom: 12px; box-shadow: 0 1px 4px rgba(0,0,0,0.06); }
    .row { margin-bottom: 10px; }
    label { display: block; font-size: 12px; font-weight: 600; color: var(--muted); margin-bottom: 4px; }
    input, select, textarea { width: 100%; padding: 10px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 14px; background: #fff; }
    input:focus, select:focus, textarea:focus { outline: none; border-color: var(--primary); }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .grid-3 { display: grid; grid-template-columns: 1.4fr 0.6fr 1fr; gap: 8px; }
    .btn { width: 100%; padding: 12px; border: none; border-radius: 10px; font-size: 14px; font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; }
    .btn-primary { background: var(--primary); color: #fff; }
    .btn-voice { background: #dc2626; color: #fff; }
    .btn-voice.listening { background: #16a34a; animation: pulse 1.2s infinite; }
    .btn-warn { background: var(--accent); color: #0f172a; }
    .btn-outline { background: #e2e8f0; color: var(--text); }
    .chip-wrap { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }
    .chip { background: #eff6ff; border: 1px solid #bfdbfe; color: #1e3a8a; border-radius: 20px; padding: 6px 11px; font-size: 12px; font-weight: 600; cursor: pointer; }
    .chip:active { background: #1e3a8a; color: #fff; }
    @keyframes pulse { 0% { opacity: 1; } 50% { opacity: 0.65; } 100% { opacity: 1; } }
    .review-box { border: 2px solid var(--accent); background: #fffbeb; }
    .review-title { font-size: 14px; font-weight: 800; color: #92400e; margin: 0 0 8px 0; display: flex; justify-content: space-between; }
    .bom-preview { background: #fef3c7; border-radius: 8px; padding: 8px 10px; font-size: 12px; color: #78350f; margin-top: 6px; }
    .badge { display: inline-block; padding: 2px 7px; border-radius: 6px; font-size: 11px; font-weight: 700; }
    .badge-in { background: #dcfce7; color: var(--ok); }
    .badge-out { background: #fee2e2; color: var(--err); }
    .tx-item { border-bottom: 1px solid #e2e8f0; padding: 10px 0; display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
    .tx-item:last-child { border-bottom: none; }
    .modal { display: none; position: fixed; inset: 0; background: rgba(15,23,42,0.6); z-index: 50; align-items: center; justify-content: center; padding: 14px; }
    .modal.open { display: flex; }
    .modal-body { background: #fff; border-radius: 14px; padding: 16px; width: 100%; max-width: 440px; max-height: 90vh; overflow-y: auto; }
    .status-bar { font-size: 12px; padding: 6px 10px; border-radius: 8px; margin-bottom: 10px; display: none; }
    .status-ok { background: #dcfce7; color: var(--ok); display: block; }
    .status-err { background: #fee2e2; color: var(--err); display: block; }
  </style>
</head>
<body>
  <header>
    <div class="brand">
      <img id="appLogo" alt="Logo" />
      <div>
        <h1>Jurnal Harian SirGayo</h1>
        <small id="syncBadge">Mode Pribadi • Siap</small>
      </div>
    </div>
    <div style="display:flex;gap:6px;">
      <button class="btn-icon" onclick="tarikMasterData()" title="Sinkron Resep & WA">↻ Resep</button>
      <button class="btn-icon" onclick="bukaPengaturan()">⚙️</button>
    </div>
  </header>

  <div class="container">
    <div id="statusBar" class="status-bar"></div>

    <div class="card">
      <div class="grid-2 row">
        <div>
          <label>1. Tanggal</label>
          <input type="date" id="inpTanggal" />
        </div>
        <div>
          <label>2. Unit Usaha</label>
          <select id="inpEntitas" onchange="onGantiEntitas()">
            <option value="Pribadi">Pribadi</option>
            <option value="SirGayo Coffee">SirGayo Coffee</option>
            <option value="SirGayo Marinasi">SirGayo Marinasi</option>
            <option value="Deplafon">Deplafon</option>
            <option value="DBA">DBA</option>
          </select>
        </div>
      </div>

      <div class="row" id="boxSubProyek" style="display:none;">
        <label>Sub-Proyek / Lokasi Kerja (Opsional)</label>
        <input type="text" id="inpSubProyek" placeholder="Contoh: Proyek Rumah Pak Budi 24 m2" />
      </div>

      <div class="row" id="boxMenuCepat" style="display:none;">
        <label>⚡ Ketuk Menu Cepat (Tanpa Hafal Kode — Ketuk berulang untuk tambah Qty)</label>
        <div class="chip-wrap" id="wrapMenuCepat"></div>
      </div>

      <div class="row">
        <label>3. Suara Pintar (Otomatis masuk ke Panel Koreksi)</label>
        <button type="button" id="btnVoice" class="btn btn-voice" onclick="mulaiSuara()">🎤 Tekan & Bicara Transaksi</button>
      </div>

      <div class="row">
        <label>4. Ketik Pintar (Contoh: Terjual 3 Wine Coffee oleh customer Budi 0812xxx driver Andi)</label>
        <textarea id="inpPintar" rows="2" placeholder="Ketik transaksi atau pakai suara di atas..."></textarea>
        <button type="button" class="btn btn-warn" style="margin-top:6px;" onclick="prosesTeksKePratinjau()">🔍 Proses ke Panel Koreksi</button>
      </div>
    </div>
    <div class="card review-box" id="panelKoreksi">
      <div class="review-title">
        <span>✍️ PANEL KOREKSI & KONFIRMASI</span>
        <span style="font-size:11px;font-weight:600;">Cek sebelum simpan</span>
      </div>

      <div class="row" id="boxTranskrip" style="display:none;">
        <label>Teks Terdengar / Mentah (Bisa diedit lalu klik Ulangi)</label>
        <div style="display:flex;gap:6px;">
          <input type="text" id="revMentah" />
          <button type="button" class="btn-outline" style="border:none;border-radius:8px;padding:0 10px;font-weight:700;cursor:pointer;" onclick="deteksiUlangDariMentah()">Ulangi</button>
        </div>
      </div>

      <div class="grid-2 row">
        <div>
          <label>Jenis Transaksi</label>
          <select id="revJenis" onchange="updateKategoriOpsi()">
            <option value="Pemasukan">Pemasukan (+)</option>
            <option value="Pengeluaran">Pengeluaran (-)</option>
            <option value="Transfer">Transfer / Mutasi</option>
          </select>
        </div>
        <div>
          <label>Kategori Akuntansi</label>
          <select id="revKategori"></select>
        </div>
      </div>

      <div class="grid-3 row">
        <div>
          <label>Produk BOM</label>
          <select id="revProduk" onchange="hitungPreviewBOM()">
            <option value="">-- Non-BOM / Umum --</option>
          </select>
        </div>
        <div>
          <label>Qty</label>
          <input type="number" id="revQty" value="1" min="0" step="0.1" oninput="hitungPreviewBOM()" />
        </div>
        <div>
          <label>Nominal (Rp)</label>
          <input type="number" id="revNominal" placeholder="0" />
        </div>
      </div>

      <div class="row">
        <label>Keterangan Jurnal (Tercatat di Sheet1)</label>
        <input type="text" id="revKeterangan" placeholder="Uraian transaksi..." />
        <div id="bomPreviewBox" class="bom-preview" style="display:none;"></div>
      </div>

      <div class="grid-2 row">
        <div>
          <label>Nama Konsumen / Pembeli</label>
          <input type="text" id="revKonsumen" list="listKonsumen" placeholder="Nama pembeli" oninput="autoIsiWA('Konsumen')" />
          <datalist id="listKonsumen"></datalist>
        </div>
        <div>
          <label>No. WA Konsumen</label>
          <input type="tel" id="revWaKonsumen" placeholder="0812..." />
        </div>
      </div>

      <div class="grid-2 row">
        <div>
          <label>Nama Driver / Kurir</label>
          <input type="text" id="revDriver" list="listDriver" placeholder="Nama driver" oninput="autoIsiWA('Driver')" />
          <datalist id="listDriver"></datalist>
        </div>
        <div>
          <label>No. WA Driver</label>
          <input type="tel" id="revWaDriver" placeholder="0852..." />
        </div>
      </div>

      <div class="grid-2" style="margin-top:8px;">
        <button type="button" class="btn btn-outline" onclick="resetForm()">Batal / Reset</button>
        <button type="button" class="btn btn-primary" onclick="konfirmasiSimpan()">✅ Konfirmasi & Simpan</button>
      </div>
    </div>

    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <strong style="font-size:14px;">📋 Riwayat Hari Ini (<span id="jmlTx">0</span>)</strong>
        <button type="button" class="btn-outline" style="border:none;border-radius:6px;padding:5px 9px;font-size:12px;font-weight:600;cursor:pointer;" onclick="eksporCSV()">📥 CSV</button>
      </div>
      <div id="listRiwayat" style="font-size:13px;color:var(--muted);">Belum ada transaksi hari ini.</div>
    </div>
  </div>

  <div class="modal" id="modalSetting">
    <div class="modal-body">
      <h3 style="margin-top:0;color:var(--primary);">⚙️ Pengaturan Database Pribadi</h3>
      <div class="row">
        <label>URL Google Apps Script Web App (`KasTerpadu_DB`)</label>
        <input type="text" id="cfgUrl" placeholder="Tempel URL Web App /exec di sini..." />
      </div>
      <div class="row">
        <button type="button" class="btn btn-primary" onclick="simpanPengaturan()">Simpan & Tarik Data Resep</button>
      </div>
      <div class="row">
        <button type="button" class="btn btn-outline" onclick="tutupPengaturan()">Tutup</button>
      </div>
    </div>
  </div>
  <script>
    const KAT_IN = ["Penjualan Produk", "Penjualan Online", "Pendapatan Jasa / Proyek", "Modal Masuk", "Piutang Diterima", "Pemasukan Lainnya"];
    const KAT_OUT = ["Pembelian Bahan Baku", "Kemasan & Ongkir", "Upah & Tenaga Kerja", "Sewa Alat & Operasional", "Listrik, Air & Internet", "Iklan & Komisi Lokapasar", "Peralatan & Aset", "Pengeluaran Pribadi", "Pengeluaran Lainnya"];
    const KAT_TRF = ["Setor Tunai ke Bank", "Tarik Tunai dari Bank", "Pindah Dana Antar Unit"];

    const KAMUS_MENU = [
      { kode: "AW-H", label: "Arabika Wine Hitam", unit: "SirGayo Coffee", alias: ["wine coffee", "white coffee", "win coffee", "kopi wine", "arabika wine hitam", "aw-h"] },
      { kode: "AW-S", label: "Arabika Wine Sanger", unit: "SirGayo Coffee", alias: ["sanger wine", "wine sanger", "white sanger", "arabika wine sanger", "aw-s"] },
      { kode: "AN-H", label: "Arabika Natural Hitam", unit: "SirGayo Coffee", alias: ["arabika natural", "kopi natural", "hitam natural", "an-h"] },
      { kode: "AN-S", label: "Arabika Natural Sanger", unit: "SirGayo Coffee", alias: ["sanger natural", "sanger arabika", "an-s"] },
      { kode: "RN-H", label: "Robusta Natural Hitam", unit: "SirGayo Coffee", alias: ["robusta hitam", "kopi robusta", "rn-h"] },
      { kode: "RN-S", label: "Robusta Natural Sanger", unit: "SirGayo Coffee", alias: ["sanger robusta", "rn-s"] },
      { kode: "RW-H", label: "Robusta Wine Hitam", unit: "SirGayo Coffee", alias: ["robusta wine", "rw-h"] },
      { kode: "RW-S", label: "Robusta Wine Sanger", unit: "SirGayo Coffee", alias: ["sanger robusta wine", "rw-s"] },
      { kode: "AW-H Online", label: "Wine Hitam (Online)", unit: "SirGayo Coffee", alias: ["wine coffee online", "white coffee online", "aw-h online"] },
      { kode: "AW-S Online", label: "Wine Sanger (Online)", unit: "SirGayo Coffee", alias: ["sanger wine online", "aw-s online"] },
      { kode: "Arabika Wine 1 Kg", label: "Bubuk Wine 1 Kg", unit: "SirGayo Coffee", alias: ["wine 1 kg", "bubuk wine", "arabika wine 1 kg"] },
      { kode: "Arabika Natural 1 Kg", label: "Bubuk Natural 1 Kg", unit: "SirGayo Coffee", alias: ["natural 1 kg", "bubuk natural"] },
      { kode: "Nila Marinasi", label: "Nila Marinasi (500g)", unit: "SirGayo Marinasi", alias: ["nila marinasi", "nila mari nasi", "ikan nila"] },
      { kode: "Nila Marinasi Online", label: "Nila Marinasi (Online)", unit: "SirGayo Marinasi", alias: ["nila online", "nila shopee", "nila marinasi online"] },
      { kode: "Lele Marinasi", label: "Lele Marinasi (500g)", unit: "SirGayo Marinasi", alias: ["lele marinasi", "lele mari nasi", "ikan lele"] },
      { kode: "Lele Marinasi Online", label: "Lele Marinasi (Online)", unit: "SirGayo Marinasi", alias: ["lele online", "lele shopee", "lele marinasi online"] },
      { kode: "Plafon PVC Standar", label: "Plafon PVC Standar (/m2)", unit: "Deplafon", alias: ["plafon standar", "pvc standar"] },
      { kode: "Plafon PVC 8 mm", label: "Plafon PVC 8 mm (/m2)", unit: "Deplafon", alias: ["plafon 8 mm", "pvc 8 mm", "plafon tebal"] }
    ];

    let dbTx = JSON.parse(localStorage.getItem("sg_pribadi_tx") || "[]");
    let masterResep = JSON.parse(localStorage.getItem("sg_pribadi_resep") || "[]");
    let masterDir = JSON.parse(localStorage.getItem("sg_pribadi_dir") || "[]");
    let gasUrl = localStorage.getItem("sg_pribadi_url") || "";

    function buatLogo() {
      const c = document.createElement("canvas");
      c.width = 128; c.height = 128;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#1e3a8a"; ctx.beginPath(); ctx.arc(64, 64, 62, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 6; ctx.stroke();
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 42px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("SG", 64, 66);
      document.getElementById("appLogo").src = c.toDataURL("image/png");
    }

    function initApp() {
      buatLogo();
      document.getElementById("inpTanggal").value = new Date().toISOString().slice(0, 10);
      updateKategoriOpsi();
      isiDropdownProduk();
      isiDatalistDirektori();
      onGantiEntitas();
      renderRiwayat();
      if (gasUrl && masterResep.length === 0) tarikMasterData();
    }

    function tampilStatus(msg, ok) {
      const el = document.getElementById("statusBar");
      el.textContent = msg;
      el.className = "status-bar " + (ok ? "status-ok" : "status-err");
      setTimeout(() => { el.className = "status-bar"; }, 4500);
    }

    function onGantiEntitas() {
      const ent = document.getElementById("inpEntitas").value;
      document.getElementById("boxSubProyek").style.display = (ent === "Deplafon" || ent === "DBA") ? "block" : "none";
      const menuUnit = KAMUS_MENU.filter(m => m.unit === ent);
      const box = document.getElementById("boxMenuCepat");
      const wrap = document.getElementById("wrapMenuCepat");
      if (menuUnit.length > 0) {
        box.style.display = "block";
        wrap.innerHTML = menuUnit.map(m => `<button type="button" class="chip" onclick="pilihMenuCepat('${m.kode}','${m.label}')">+ ${m.label}</button>`).join("");
      } else {
        box.style.display = "none";
      }
    }

    function pilihMenuCepat(kode, label) {
      document.getElementById("revJenis").value = "Pemasukan";
      updateKategoriOpsi();
      const sel = document.getElementById("revProduk");
      const curProd = sel.value;
      const qtyEl = document.getElementById("revQty");
      if (curProd === kode) {
        qtyEl.value = (Number(qtyEl.value) || 0) + 1;
      } else {
        sel.value = kode;
        qtyEl.value = 1;
      }
      document.getElementById("revNominal").value = "";
      hitungPreviewBOM();
      const q = Number(qtyEl.value) || 1;
      document.getElementById("revKeterangan").value = `Penjualan ${q} ${label} (${kode})`;
    }
    function updateKategoriOpsi() {
      const j = document.getElementById("revJenis").value;
      const sel = document.getElementById("revKategori");
      const list = j === "Pemasukan" ? KAT_IN : (j === "Pengeluaran" ? KAT_OUT : KAT_TRF);
      sel.innerHTML = list.map(k => `<option value="${k}">${k}</option>`).join("");
    }

    function namaRamah(kode) {
      const k = KAMUS_MENU.find(m => m.kode === kode);
      return k ? `${k.label} [${kode}]` : kode;
    }

    function isiDropdownProduk() {
      const sel = document.getElementById("revProduk");
      const unik = [...new Set(masterResep.map(r => r.Nama_Produk).filter(Boolean))];
      sel.innerHTML = `<option value="">-- Non-BOM / Umum --</option>` + unik.map(p => `<option value="${p}">${namaRamah(p)}</option>`).join("");
    }

    function isiDatalistDirektori() {
      document.getElementById("listKonsumen").innerHTML = masterDir.filter(d => d.Tipe === "Konsumen").map(d => `<option value="${d.Nama}">`).join("");
      document.getElementById("listDriver").innerHTML = masterDir.filter(d => d.Tipe === "Driver").map(d => `<option value="${d.Nama}">`).join("");
    }

    function autoIsiWA(tipe) {
      const nama = document.getElementById(tipe === "Konsumen" ? "revKonsumen" : "revDriver").value.trim().toLowerCase();
      if (!nama) return;
      const hit = masterDir.find(d => d.Tipe === tipe && String(d.Nama).toLowerCase() === nama);
      if (hit && hit.No_WA) {
        let wa = String(hit.No_WA);
        if (wa.startsWith("62")) wa = "0" + wa.slice(2);
        document.getElementById(tipe === "Konsumen" ? "revWaKonsumen" : "revWaDriver").value = wa;
      }
    }

    function hitungPreviewBOM() {
      const prod = document.getElementById("revProduk").value;
      const qty = parseFloat(document.getElementById("revQty").value) || 0;
      const box = document.getElementById("bomPreviewBox");
      if (!prod || qty <= 0) { box.style.display = "none"; return; }
      const itemResep = masterResep.filter(r => r.Nama_Produk === prod);
      if (itemResep.length === 0) { box.style.display = "none"; return; }
      const rincian = itemResep.map(r => `${r.Nama_Bahan}: -${(Number(r.Takaran_Per_Unit) * qty).toLocaleString("id-ID")} ${r.Satuan}`).join(" • ");
      box.innerHTML = `<strong>Estimasi Potong Stok (${qty} ${namaRamah(prod)}):</strong><br>${rincian}`;
      box.style.display = "block";
      const nomEl = document.getElementById("revNominal");
      if ((!nomEl.value || Number(nomEl.value) === 0) && itemResep[0].Harga_Jual_Acuan) {
        nomEl.value = Math.round(Number(itemResep[0].Harga_Jual_Acuan) * qty);
      }
    }

    function rapatkanNomorHP(str) {
      return str.replace(/((?:08|\+628|628)(?:[\s-]?\d){7,12})/g, m => m.replace(/[\s-]/g, ""));
    }

    function mulaiSuara() {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) { tampilStatus("Browser tidak mendukung fitur suara.", false); return; }
      const rec = new SR();
      rec.lang = "id-ID";
      rec.interimResults = false;
      const btn = document.getElementById("btnVoice");
      btn.classList.add("listening");
      btn.textContent = "🎙️ Mendengarkan... Silakan bicara";
      rec.onresult = (ev) => {
        const hasil = ev.results[0][0].transcript;
        document.getElementById("inpPintar").value = hasil;
        document.getElementById("revMentah").value = hasil;
        document.getElementById("boxTranskrip").style.display = "block";
        uraiKalimatKePanel(hasil);
        tampilStatus("Suara tertangkap! Silakan cek di Panel Koreksi.", true);
      };
      rec.onerror = () => tampilStatus("Gagal menangkap suara, coba ulangi.", false);
      rec.onend = () => {
        btn.classList.remove("listening");
        btn.textContent = "🎤 Tekan & Bicara Transaksi";
      };
      rec.start();
    }

    function prosesTeksKePratinjau() {
      const teks = document.getElementById("inpPintar").value.trim();
      if (!teks) { tampilStatus("Ketik atau ucapkan transaksi dulu.", false); return; }
      document.getElementById("revMentah").value = teks;
      document.getElementById("boxTranskrip").style.display = "block";
      uraiKalimatKePanel(teks);
    }

    function deteksiUlangDariMentah() {
      uraiKalimatKePanel(document.getElementById("revMentah").value.trim());
    }
    function uraiKalimatKePanel(teksAsli) {
      const teks = rapatkanNomorHP(teksAsli);
      const low = teks.toLowerCase();

      const isJual = /terjual|jual|pemasukan|masuk|terima|dp|lunas|order|customer|pelanggan|pembeli|cup|gelas|porsi/.test(low);
      if (isJual) {
        document.getElementById("revJenis").value = "Pemasukan";
      } else if (/transfer|setor|tarik/.test(low)) {
        document.getElementById("revJenis").value = "Transfer";
      } else {
        document.getElementById("revJenis").value = "Pengeluaran";
      }
      updateKategoriOpsi();

      const mKons = teks.match(/(?:oleh\s+)?(?:dibeli|pembeli|konsumen|customer|pelanggan)\s+([a-zA-Z\s]{2,25}?)(?:\s+(08\d{7,12}|628\d{7,12}))?(?=\s+(?:oleh|diantar|driver|kurir|rp|\d)|$)/i);
      if (mKons) {
        document.getElementById("revKonsumen").value = mKons[1].trim();
        document.getElementById("revWaKonsumen").value = mKons[2] || "";
        if (!mKons[2]) autoIsiWA("Konsumen");
      }

      const mDrv = teks.match(/(?:oleh\s+)?(?:diantar|driver|kurir)\s+([a-zA-Z\s]{2,25}?)(?:\s+(08\d{7,12}|628\d{7,12}))?(?=\s+(?:oleh|dibeli|pembeli|konsumen|customer|rp|\d)|$)/i);
      if (mDrv) {
        document.getElementById("revDriver").value = mDrv[1].trim();
        document.getElementById("revWaDriver").value = mDrv[2] || "";
        if (!mDrv[2]) autoIsiWA("Driver");
      }

      let ketemuKode = "";
      let aliasCocok = "";
      for (const item of KAMUS_MENU) {
        for (const al of item.alias) {
          if (low.includes(al) && al.length > aliasCocok.length) {
            ketemuKode = item.kode;
            aliasCocok = al;
          }
        }
      }

      document.getElementById("revProduk").value = ketemuKode;
      document.getElementById("revNominal").value = "";
      if (ketemuKode) {
        const esc = aliasCocok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const mQ1 = low.match(new RegExp("(\\d+(?:[.,]\\d+)?)\\s*(?:x|pcs|porsi|paket|bungkus|bks|gelas|cup|m2|kg)?\\s*" + esc, "i"));
        const mQ2 = low.match(new RegExp(esc + "\\s*(\\d+(?:[.,]\\d+)?)\\s*(?:x|pcs|porsi|paket|bungkus|bks|gelas|cup|m2|kg)?", "i"));
        const qtyVal = mQ1 ? parseFloat(mQ1[1].replace(",", ".")) : (mQ2 ? parseFloat(mQ2[1].replace(",", ".")) : 1);
        document.getElementById("revQty").value = qtyVal;
        hitungPreviewBOM();
      } else {
        document.getElementById("revQty").value = 1;
        document.getElementById("bomPreviewBox").style.display = "none";
      }

      let bersihNom = teks.replace(/(?:08|628|\+628)\d{7,12}/g, " ");
      const mNom = bersihNom.match(/(\d+(?:[.,]\d+)?)\s*(juta|jt|ribu|rb)/i);
      if (mNom) {
        const angka = parseFloat(mNom[1].replace(",", "."));
        document.getElementById("revNominal").value = mNom[2].toLowerCase().startsWith("j") ? angka * 1000000 : angka * 1000;
      } else {
        const allNums = bersihNom.match(/\b\d{4,9}\b/g);
        if (allNums) document.getElementById("revNominal").value = Number(allNums[allNums.length - 1]);
      }

      const sub = document.getElementById("inpSubProyek").value.trim();
      document.getElementById("revKeterangan").value = sub ? `[${sub}] ${teks}` : teks;
      document.getElementById("panelKoreksi").scrollIntoView({ behavior: "smooth" });
    }

    function resetForm() {
      document.getElementById("inpPintar").value = "";
      document.getElementById("revMentah").value = "";
      document.getElementById("boxTranskrip").style.display = "none";
      document.getElementById("revProduk").value = "";
      document.getElementById("revQty").value = 1;
      document.getElementById("revNominal").value = "";
      document.getElementById("revKeterangan").value = "";
      document.getElementById("revKonsumen").value = "";
      document.getElementById("revWaKonsumen").value = "";
      document.getElementById("revDriver").value = "";
      document.getElementById("revWaDriver").value = "";
      document.getElementById("bomPreviewBox").style.display = "none";
    }

    async function konfirmasiSimpan() {
      const nom = Number(document.getElementById("revNominal").value) || 0;
      const ket = document.getElementById("revKeterangan").value.trim();
      if (nom <= 0 || !ket) { tampilStatus("Nominal dan Keterangan wajib diisi sebelum simpan.", false); return; }

      const tx = {
        action: "create",
        id: "SG-" + Date.now(),
        tanggal: document.getElementById("inpTanggal").value,
        entitas: document.getElementById("inpEntitas").value,
        jenis: document.getElementById("revJenis").value,
        kategori: document.getElementById("revKategori").value,
        produk: document.getElementById("revProduk").value,
        qty: Number(document.getElementById("revQty").value) || 1,
        keterangan: ket,
        nominal: nom,
        konsumen: document.getElementById("revKonsumen").value.trim(),
        wa_konsumen: document.getElementById("revWaKonsumen").value.trim(),
        driver: document.getElementById("revDriver").value.trim(),
        wa_driver: document.getElementById("revWaDriver").value.trim(),
        synced: false
      };

      dbTx.unshift(tx);
      localStorage.setItem("sg_pribadi_tx", JSON.stringify(dbTx));
      renderRiwayat();
      resetForm();

      if (!gasUrl) { tampilStatus("Tersimpan lokal (URL Sheets belum diatur).", true); return; }
      try {
        document.getElementById("syncBadge").textContent = "Mengirim ke Sheets...";
        const res = await fetch(gasUrl, { method: "POST", body: JSON.stringify(tx) });
        const out = await res.json();
        if (out.status === "success" || out.status === "duplicate") {
          tx.synced = true;
          localStorage.setItem("sg_pribadi_tx", JSON.stringify(dbTx));
          renderRiwayat();
          document.getElementById("syncBadge").textContent = "Mode Pribadi • Tersinkron";
          tampilStatus("Berhasil disimpan ke Google Sheets & stok diperbarui!", true);
        } else {
          tampilStatus("Tersimpan lokal, Sheets membalas: " + out.message, false);
        }
      } catch (e) {
        document.getElementById("syncBadge").textContent = "Mode Offline • Antre Sync";
        tampilStatus("Offline: Tersimpan di HP, akan dikirim saat online.", true);
      }
    }

    function renderRiwayat() {
      const tgl = document.getElementById("inpTanggal").value;
      const hariIni = dbTx.filter(t => t.tanggal === tgl);
      document.getElementById("jmlTx").textContent = hariIni.length;
      const box = document.getElementById("listRiwayat");
      if (hariIni.length === 0) { box.innerHTML = "Belum ada transaksi hari ini."; return; }
      box.innerHTML = hariIni.map(t => `<div class="tx-item"><div><span class="badge ${t.jenis === "Pemasukan" ? "badge-in" : "badge-out"}">${t.entitas}</span> <strong style="margin-left:4px;">${t.keterangan}</strong><div style="font-size:11px;color:var(--muted);margin-top:2px;">${t.konsumen ? `👤 ${t.konsumen} (${t.wa_konsumen || "-"}) ` : ""}${t.driver ? `🛵 ${t.driver} (${t.wa_driver || "-"})` : ""}</div></div><div style="text-align:right;white-space:nowrap;"><strong style="color:${t.jenis === "Pemasukan" ? "var(--ok)" : "var(--err)"}">Rp ${Number(t.nominal).toLocaleString("id-ID")}</strong><div style="font-size:10px;color:var(--muted);">${t.synced ? "☁️ OK" : "📱 Lokal"}</div></div></div>`).join("");
    }

    async function tarikMasterData() {
      if (!gasUrl) { tampilStatus("Isi URL Web App di menu Pengaturan dulu.", false); return; }
      try {
        document.getElementById("syncBadge").textContent = "Memuat Resep & Direktori...";
        const res = await fetch(gasUrl + "?mode=master");
        const data = await res.json();
        if (data.status === "success") {
          masterResep = data.resep || [];
          masterDir = data.direktori || [];
          localStorage.setItem("sg_pribadi_resep", JSON.stringify(masterResep));
          localStorage.setItem("sg_pribadi_dir", JSON.stringify(masterDir));
          isiDropdownProduk();
          isiDatalistDirektori();
          document.getElementById("syncBadge").textContent = `Aktif • ${[...new Set(masterResep.map(r=>r.Nama_Produk))].length} Produk BOM`;
          tampilStatus("Resep BOM & Direktori WA berhasil diperbarui!", true);
        }
      } catch (e) {
        tampilStatus("Gagal menarik data master. Cek koneksi & URL Web App.", false);
      }
    }

    function eksporCSV() {
      const header = ["ID,Tanggal,Entitas,Jenis,Kategori,Keterangan,Nominal,Konsumen,WA_Konsumen,Driver,WA_Driver"];
      const rows = dbTx.map(t => [t.id, t.tanggal, t.entitas, t.jenis, t.kategori, `"${String(t.keterangan).replace(/"/g, '""')}"`, t.nominal, t.konsumen, t.wa_konsumen, t.driver, t.wa_driver].join(","));
      const blob = new Blob([header.concat(rows).join("\n")], { type: "text/csv;charset=utf-8;" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "jurnal_sirgayo_" + new Date().toISOString().slice(0, 10) + ".csv";
      a.click();
    }

    function bukaPengaturan() {
      document.getElementById("cfgUrl").value = gasUrl;
      document.getElementById("modalSetting").classList.add("open");
    }
    function tutupPengaturan() { document.getElementById("modalSetting").classList.remove("open"); }
    function simpanPengaturan() {
      gasUrl = document.getElementById("cfgUrl").value.trim();
      localStorage.setItem("sg_pribadi_url", gasUrl);
      tutupPengaturan();
      tarikMasterData();
    }

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    }
    window.addEventListener("DOMContentLoaded", initApp);
  </script>
</body>
</html>
