/* akses.js - Layar Sambutan, Hak Akses Peran & Ubah Password Mandiri */
(function () {
  const LS_ROLE = "sg_active_role", LS_PASS = "sg_staff_passwords";
  const DEF = { Keuangan: "sirgayo", Gudang: "sirgayo", Pelayanan: "sirgayo" };
  const getPass = () => { try { return Object.assign({}, DEF, JSON.parse(localStorage.getItem(LS_PASS) || "{}")); } catch (e) { return Object.assign({}, DEF); } };
  const savePass = (o) => localStorage.setItem(LS_PASS, JSON.stringify(o));

  function getGasUrl() {
    const u = localStorage.getItem("sg_pribadi_url") || localStorage.getItem("gasUrl") || localStorage.getItem("urlAppsScript");
    if (u && u.startsWith("https:")) return u.trim();
    for (let i = 0; i < localStorage.length; i++) {
      const v = localStorage.getItem(localStorage.key(i)) || "";
      if (v.startsWith("https:") && v.includes("script.google")) return v.trim();
    }
    return "";
  }

  function syncPass() {
    const url = getGasUrl();
    if (!url) return;
    fetch(url + (url.includes("?") ? "&" : "?") + "t=" + Date.now()).then(r => r.json()).then(res => {
      if (res && res.passwords) savePass(Object.assign({}, getPass(), res.passwords));
    }).catch(() => {});
  }

  function pushPass(role, password) {
    const url = getGasUrl();
    if (!url) return;
    fetch(url, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ action: "savePassword", role, password }) }).catch(() => {});
  }

  function showWelcome() {
    if (document.getElementById("sgWelcomeOverlay")) return;
    const ov = document.createElement("div");
    ov.id = "sgWelcomeOverlay";
    ov.style.cssText = "position:fixed;inset:0;z-index:99999;background:linear-gradient(135deg,#0f172a,#1e3a8a 60%,#0f766e);display:flex;align-items:center;justify-content:center;padding:16px;overflow-y:auto;font-family:system-ui,sans-serif;";
    ov.innerHTML = `<div style="width:100%;max-width:430px;background:#fff;color:#0f172a;border-radius:18px;padding:22px;box-shadow:0 20px 45px rgba(0,0,0,.35);">
      <div style="text-align:center;margin-bottom:14px;">
        <div style="display:inline-flex;align-items:center;justify-content:center;width:52px;height:52px;border-radius:14px;background:linear-gradient(135deg,#0f766e,#0284c7);color:#fff;font-weight:800;font-size:21px;margin-bottom:8px;">SG</div>
        <h2 style="margin:0;font-size:18px;">Sistem Terpadu SirGayo</h2>
        <p style="margin:8px 0 0;font-size:12.5px;line-height:1.5;color:#475569;">Selamat datang di <b>Sistem Terpadu SirGayo</b>. Satu aplikasi praktis untuk mencatat transaksi harian dengan suara, mengontrol stok bahan baku otomatis, mengelola pelanggan, dan menyajikan laporan keuangan akurat secara <i>real-time</i>.</p>
      </div>
      <div style="font-size:12px;font-weight:700;color:#1e3a8a;margin-bottom:8px;text-align:center;">Pilih Akses Pengguna:</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;">
        <button type="button" data-pick="Owner" style="padding:12px 8px;border-radius:12px;border:2px solid #0f766e;background:#f0fdfa;color:#0f766e;font-weight:700;font-size:13px;cursor:pointer;">👑 Owner<br><span style="font-size:10px;font-weight:500;color:#475569;">Semua Fitur (Tanpa Sandi)</span></button>
        <button type="button" data-pick="Keuangan" style="padding:12px 8px;border-radius:12px;border:1.5px solid #cbd5e1;background:#fff;color:#1e3a8a;font-weight:700;font-size:13px;cursor:pointer;">💼 Keuangan<br><span style="font-size:10px;font-weight:500;color:#64748b;">Jurnal & Laporan Usaha</span></button>
        <button type="button" data-pick="Gudang" style="padding:12px 8px;border-radius:12px;border:1.5px solid #cbd5e1;background:#fff;color:#b45309;font-weight:700;font-size:13px;cursor:pointer;">📦 Gudang<br><span style="font-size:10px;font-weight:500;color:#64748b;">Stok Bahan & BOM</span></button>
        <button type="button" data-pick="Pelayanan" style="padding:12px 8px;border-radius:12px;border:1.5px solid #cbd5e1;background:#fff;color:#0369a1;font-weight:700;font-size:13px;cursor:pointer;">🤝 Pelayanan<br><span style="font-size:10px;font-weight:500;color:#64748b;">Kasir & Pelanggan</span></button>
      </div>
      <div id="sgAuthBox" style="display:none;background:#f8fafc;border:1px solid #cbd5e1;border-radius:12px;padding:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <b id="sgAuthTitle" style="font-size:13px;">Login Staf</b>
          <button type="button" id="sgChgBtn" style="background:none;border:none;color:#0284c7;font-size:11px;font-weight:700;cursor:pointer;text-decoration:underline;">🔑 Ubah Password</button>
        </div>
        <div id="sgLoginForm">
          <input type="password" id="sgInPass" placeholder="Masukkan password..." style="width:100%;box-sizing:border-box;padding:9px 10px;border:1px solid #94a3b8;border-radius:8px;font-size:13px;margin-bottom:8px;">
          <button type="button" id="sgGoBtn" style="width:100%;padding:9px;border:none;border-radius:8px;background:#1e3a8a;color:#fff;font-weight:700;font-size:13px;cursor:pointer;">Masuk ke Ruang Kerja</button>
        </div>
        <div id="sgChgForm" style="display:none;">
          <input type="password" id="sgOldP" placeholder="Password lama (bawaan: sirgayo)" style="width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid #94a3b8;border-radius:8px;font-size:12px;margin-bottom:6px;">
          <input type="password" id="sgNewP" placeholder="Password baru (min. 4 karakter)" style="width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid #94a3b8;border-radius:8px;font-size:12px;margin-bottom:8px;">
          <div style="display:flex;gap:6px;">
            <button type="button" id="sgSavePBtn" style="flex:1;padding:8px;border:none;border-radius:8px;background:#0f766e;color:#fff;font-weight:700;font-size:12px;cursor:pointer;">Simpan Password</button>
            <button type="button" id="sgCancelPBtn" style="padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;color:#475569;font-size:12px;cursor:pointer;">Batal</button>
          </div>
        </div>
        <div id="sgAuthMsg" style="font-size:11.5px;margin-top:6px;font-weight:600;"></div>
      </div>
    </div>`;
    document.body.appendChild(ov);
    let sel = "";
    ov.querySelectorAll("[data-pick]").forEach(b => b.onclick = () => {
      const r = b.dataset.pick;
      if (r === "Owner") { sessionStorage.setItem(LS_ROLE, "Owner"); ov.remove(); applyRole("Owner"); return; }
      sel = r;
      ov.querySelectorAll("[data-pick]").forEach(x => { if (x.dataset.pick !== "Owner") { x.style.borderColor = x.dataset.pick === r ? "#1e3a8a" : "#cbd5e1"; x.style.background = x.dataset.pick === r ? "#eff6ff" : "#fff"; } });
      document.getElementById("sgAuthBox").style.display = "block";
      document.getElementById("sgAuthTitle").textContent = "Login Staf " + r;
      document.getElementById("sgLoginForm").style.display = "block";
      document.getElementById("sgChgForm").style.display = "none";
      document.getElementById("sgAuthMsg").textContent = "";
      const inp = document.getElementById("sgInPass"); inp.value = ""; inp.focus();
    });
    const login = () => {
      if (!sel) return;
      const v = document.getElementById("sgInPass").value.trim(), msg = document.getElementById("sgAuthMsg");
      if (v === (getPass()[sel] || "sirgayo")) { sessionStorage.setItem(LS_ROLE, sel); ov.remove(); applyRole(sel); }
      else { msg.style.color = "#dc2626"; msg.textContent = "❌ Password salah. Silakan coba lagi."; }
    };
    document.getElementById("sgGoBtn").onclick = login;
    document.getElementById("sgInPass").onkeydown = e => { if (e.key === "Enter") login(); };
    document.getElementById("sgChgBtn").onclick = () => { document.getElementById("sgLoginForm").style.display = "none"; document.getElementById("sgChgForm").style.display = "block"; document.getElementById("sgAuthMsg").textContent = ""; };
    document.getElementById("sgCancelPBtn").onclick = () => { document.getElementById("sgChgForm").style.display = "none"; document.getElementById("sgLoginForm").style.display = "block"; document.getElementById("sgAuthMsg").textContent = ""; };
    document.getElementById("sgSavePBtn").onclick = () => {
      const o = document.getElementById("sgOldP").value.trim(), n = document.getElementById("sgNewP").value.trim(), msg = document.getElementById("sgAuthMsg"), ap = getPass();
      if (o !== (ap[sel] || "sirgayo")) { msg.style.color = "#dc2626"; msg.textContent = "❌ Password lama tidak sesuai."; return; }
      if (n.length < 4) { msg.style.color = "#dc2626"; msg.textContent = "❌ Password baru minimal 4 karakter."; return; }
      ap[sel] = n; savePass(ap); pushPass(sel, n);
      msg.style.color = "#15803d"; msg.textContent = "✅ Password " + sel + " berhasil diperbarui!";
      document.getElementById("sgOldP").value = ""; document.getElementById("sgNewP").value = "";
      setTimeout(() => { document.getElementById("sgChgForm").style.display = "none"; document.getElementById("sgLoginForm").style.display = "block"; }, 800);
    };
  }

    function lockPribadi() {
    document.querySelectorAll("button, .pil, [data-ent], option").forEach(el => {
      if (/^pribadi$/i.test((el.textContent || el.value || "").trim())) el.style.display = "none";
    });
    ["panelPribadiBox", "boxLaporanPribadi"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = "none";
    });
    const sel = document.getElementById("entitasSelect");
    if (sel && /^pribadi$/i.test(sel.value)) {
      sel.value = "SirGayo Coffee";
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    }
    const act = document.querySelector(".pil.aktif");
    if (act && /^pribadi$/i.test(act.textContent.trim())) {
      const alt = Array.from(document.querySelectorAll(".pil")).find(p => /sirgayo coffee|semua unit|semua usaha/i.test(p.textContent));
      if (alt) alt.click();
    }
  }

  function applyRole(role) {
    const hdr = document.querySelector("header, .header, .hdr");
    if (hdr) {
      let bg = document.getElementById("sgRoleBadge");
      if (!bg) {
        bg = document.createElement("button");
        bg.id = "sgRoleBadge";
        bg.type = "button";
        bg.style.cssText = "background:#fef3c7;color:#92400e;border:1px solid #f59e0b;padding:5px 9px;border-radius:8px;font-size:11px;font-weight:700;cursor:pointer;margin-left:6px;";
        bg.onclick = () => { sessionStorage.removeItem(LS_ROLE); showWelcome(); };
        hdr.appendChild(bg);
      }
      const ikon = role === "Owner" ? "👑" : role === "Keuangan" ? "💼" : role === "Gudang" ? "📦" : "🤝";
      bg.textContent = ikon + " " + role + " (Ganti)";
    }
    if (role === "Owner") return;
    lockPribadi();
    const tKeu = document.querySelector('.tab[data-tab="keuangan"]');
    const tStok = document.querySelector('.tab[data-tab="stok"]');
    const tCrm = document.querySelector('.tab[data-tab="crm"]');
    if (role === "Keuangan" && tKeu) tKeu.click();
    if (role === "Gudang") {
      if (tKeu) tKeu.style.display = "none";
      if (tCrm) tCrm.style.display = "none";
      if (tStok) tStok.click();
    }
    if (role === "Pelayanan") {
      if (tKeu) tKeu.style.display = "none";
      if (tStok) tStok.style.display = "none";
      if (tCrm) tCrm.click();
    }
    document.querySelectorAll("h3, div, section").forEach(el => {
      if (el.children.length <= 4 && /pengaturan cloud|apps script web app/i.test(el.textContent || "")) {
        const card = el.closest(".card, section, div");
        if (card && card.querySelector("#gasUrlInput")) card.style.display = "none";
      }
    });
  }

  function startAkses() {
    syncPass();
    const r = sessionStorage.getItem(LS_ROLE);
    if (!r) showWelcome();
    else applyRole(r);
    setInterval(() => {
      const cur = sessionStorage.getItem(LS_ROLE);
      if (cur && cur !== "Owner") lockPribadi();
    }, 600);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startAkses);
  } else {
    startAkses();
  }
})();
