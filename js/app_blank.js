const PRO_KEYS_BLANK = ["PRO2026", "BLANKUA", "VIP2026", "UA777", "KIEV26", "DOC999"];
const TRIBUTE_URL = "https://tribute.tg";
const TG_SUPPORT_URL = "https://t.me";
const isPro = () => localStorage.getItem("blank_pro_active") === "1";
const buyPro = () => window.open(TRIBUTE_URL, "_blank");
const openSupport = () => window.open(TG_SUPPORT_URL, "_blank");

function activatePro() {
  const k = prompt("Введіть Pro-ключ із закритого каналу Tribute:");
  if (!k) return;
  const clean = k.trim().toUpperCase();
  if (PRO_KEYS_BLANK.includes(clean) || /^UA-[A-Z0-9]{6}$/.test(clean)) {
    localStorage.setItem("blank_pro_active", "1");
    alert("✅ PRO-доступ активовано назавжди!");
    location.reload();
  } else alert("❌ Невірний ключ.");
}

function cleanDots(s) { return (s || "").replace(/\.\.+/g, ".").replace(/\s+\./g, ".").trim(); }
function getInitials(fullName) {
  let clean = (fullName || "").split(",")[0].trim();
  if (!clean || clean.includes("___")) return "підпис, ініціали";
  if (/^ТОВ|^ПП|^АТ|^КП|^ОСББ/i.test(clean)) return "Керівник / Представник";
  clean = clean.replace(/^(ФОП|солдата|сержанта|лейтенанта|менеджера|бухгалтера)[^\s]*\s+/i, "").trim();
  const parts = clean.split(/\s+/);
  if (parts.length >= 3) return `${parts[1][0].toUpperCase()}. ${parts[2][0].toUpperCase()}. ${parts[0]}`;
  if (parts.length === 2) return `${parts[1][0].toUpperCase()}. ${parts[0]}`;
  return clean;
}

window.emptyMode = false;
window.signMode = "paper";

function toggleEmptyMode() {
  window.emptyMode = !window.emptyMode;
  const btn = document.getElementById("btnEmptyToggle");
  if (btn) {
    btn.textContent = window.emptyMode ? "✍️ Заповнити свої дані на сайті" : "📋 Порожній бланк (заповню від руки)";
    btn.style.background = window.emptyMode ? "#2563eb" : "#e2e8f0";
    btn.style.color = window.emptyMode ? "#fff" : "#0f172a";
  }
  updatePreview(window.curDocKey);
}

function setSignMode(mode) {
  window.signMode = mode;
  const box = document.getElementById("sigPadsContainer");
  if (box) box.style.display = mode === "screen" ? "grid" : "none";
  document.getElementById("btnSigPaper").style.background = mode === "paper" ? "#0f172a" : "#e2e8f0";
  document.getElementById("btnSigPaper").style.color = mode === "paper" ? "#fff" : "#0f172a";
  document.getElementById("btnSigScreen").style.background = mode === "screen" ? "#0f172a" : "#e2e8f0";
  document.getElementById("btnSigScreen").style.color = mode === "screen" ? "#fff" : "#0f172a";
  if (mode === "screen") { initSigPad("sig1", "sigImg1"); initSigPad("sig2", "sigImg2"); }
  updatePreview(window.curDocKey);
}

function copyDocText() {
  const txt = document.getElementById("docPaperBody").innerText;
  if (navigator.clipboard) navigator.clipboard.writeText(txt);
  alert("✅ Текст документа скопійовано! Тепер можете вставити його у Word, Google Документи або нотатки.");
}

function initSigPad(cvId, imgId) {
  const cv = document.getElementById(cvId); if (!cv) return;
  const ctx = cv.getContext("2d"); ctx.strokeStyle = "#1e3a8a"; ctx.lineWidth = 2.2; ctx.lineCap = "round";
  let dr = false;
  const pos = (e) => { const r = cv.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return { x: (t.clientX - r.left) * (cv.width / r.width), y: (t.clientY - r.top) * (cv.height / r.height) }; };
  const st = (e) => { e.preventDefault(); dr = true; const p = pos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); };
  const mv = (e) => { if (!dr) return; e.preventDefault(); const p = pos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); };
  const en = () => { if (!dr) return; dr = false; const im = document.getElementById(imgId); if (im) { im.src = cv.toDataURL(); im.style.display = "inline-block"; } };
  cv.addEventListener("mousedown", st); cv.addEventListener("mousemove", mv); window.addEventListener("mouseup", en);
  cv.addEventListener("touchstart", st, { passive: false }); cv.addEventListener("touchmove", mv, { passive: false }); cv.addEventListener("touchend", en);
}

function clearSig(cvId, imgId) {
  const cv = document.getElementById(cvId); if (cv) cv.getContext("2d").clearRect(0, 0, cv.width, cv.height);
  const im = document.getElementById(imgId); if (im) { im.src = ""; im.style.display = "none"; }
}

function renderDocEditor(docKey) {
  const tpl = DOC_TEMPLATES[docKey] || DOC_TEMPLATES.rent;
  document.getElementById("docForm").innerHTML = tpl.fields.map(f => `<div class="fld"><label>${f.lbl}</label><input id="f_${f.id}" value="${f.val}" oninput="updatePreview('${docKey}')"></div>`).join("");
  document.getElementById("docClauses").innerHTML = tpl.clauses.map(c => `<label class="chk-row"><input type="checkbox" id="c_${c.id}" ${c.on ? "checked" : ""} onchange="updatePreview('${docKey}')"><span>${c.lbl}</span></label>`).join("");
  updatePreview(docKey);
}

function updatePreview(docKey) {
  window.curDocKey = docKey;
  const tpl = DOC_TEMPLATES[docKey] || DOC_TEMPLATES.rent;
  const vals = {}; let filled = 0, clChecked = 0, activeCl = [];
  tpl.fields.forEach(f => {
    const el = document.getElementById("f_" + f.id);
    const raw = el ? el.value.trim() : f.val;
    if (raw.length >= 2) filled++;
    vals[f.id] = window.emptyMode ? (f.id === "sum" || f.id === "dep" ? "0" : "_________________________") : raw;
  });
  tpl.clauses.forEach(c => { const el = document.getElementById("c_" + c.id); if (el && el.checked) { activeCl.push(c.txt); clChecked++; } });
  const score = Math.min(100, Math.round((filled / tpl.fields.length) * 75 + (tpl.clauses.length ? (clChecked / tpl.clauses.length) * 25 : 25)));
  document.getElementById("strengthBar").style.width = score + "%";
  document.getElementById("strengthTxt").textContent = "Юридична захищеність документа: " + score + "%";

  const body = document.getElementById("docPaperBody");
  body.innerHTML = "";
  body.style.cssText = "font-family:'Times New Roman',Times,serif;font-size:13px;line-height:1.45;color:#000;";

  if (["heat", "resign", "vacation", "raport"].includes(docKey) && vals.org) {
    const cap = document.createElement("div");
    cap.style.cssText = "margin-left:auto;width:58%;text-align:left;font-size:12.5px;line-height:1.35;margin-bottom:16px;";
    cap.innerHTML = `<b>${cleanDots(vals.org)}</b><br>від: ${cleanDots(vals.p1)}${vals.addr ? "<br>адреса: " + cleanDots(vals.addr) : ""}`;
    body.appendChild(cap);
  }

  const h2 = document.createElement("h2");
  h2.style.cssText = "text-align:center;font-size:15px;font-weight:bold;text-transform:uppercase;margin:0;";
  h2.textContent = tpl.title.split("(")[0].trim().toUpperCase();
  body.appendChild(h2);

  const lw = document.createElement("p");
  lw.style.cssText = "text-align:center;font-size:10.5pt;color:#334155;font-style:italic;margin:2px 0 12px;";
  lw.textContent = tpl.law;
  body.appendChild(lw);

  const meta = document.createElement("div");
  meta.style.cssText = "display:flex;justify-content:space-between;font-weight:bold;margin-bottom:12px;font-size:12.5px;";
  meta.innerHTML = `<span>${cleanDots(vals.city)}</span><span>${cleanDots(vals.date)}</span>`;
  body.appendChild(meta);

  tpl.paras(vals, activeCl.join(" ")).forEach(txt => {
    const p = document.createElement("p");
    p.style.cssText = "margin:0 0 8px 0;text-align:justify;text-indent:18px;";
    p.textContent = cleanDots(txt);
    body.appendChild(p);
  });

  const signs = document.createElement("div");
  signs.style.cssText = "margin-top:24px;display:grid;grid-template-columns:1fr 1fr;gap:24px;border-top:1px solid #94a3b8;padding-top:12px;font-size:11.5px;";
  const cv1 = document.getElementById("sig1"), cv2 = document.getElementById("sig2");
  const u1 = cv1 ? cv1.toDataURL() : "", u2 = cv2 ? cv2.toDataURL() : "";
  const sImg1 = window.signMode === "screen" ? `<img id="sigImg1" src="${u1}" style="height:36px;display:block;margin:2px 0 -10px 12px;">` : `<div style="height:22px"></div>`;
  const sImg2 = window.signMode === "screen" ? `<img id="sigImg2" src="${u2}" style="height:36px;display:block;margin:2px 0 -10px 12px;">` : `<div style="height:22px"></div>`;

  if (["resign", "vacation", "raport"].includes(docKey)) {
    signs.innerHTML = `<div><b>Дата:</b> ${cleanDots(vals.date)}</div><div><b>Підпис:</b>${sImg1}____________ / ${getInitials(vals.p1)} /</div>`;
  } else {
    signs.innerHTML = `<div><b>Сторона 1:</b><br>${cleanDots(vals.p1)}${sImg1}____________ / ${getInitials(vals.p1)} /</div><div><b>Сторона 2:</b><br>${cleanDots(vals.p2)}${sImg2}____________ / ${getInitials(vals.p2)} /</div>`;
  }
  body.appendChild(signs);
  const wm = document.getElementById("paperWatermark"); if (wm) wm.style.display = isPro() ? "none" : "block";
}

function downloadWordDoc() {
  if (!isPro()) { if (confirm("Експорт у Word (.doc) та друк чистого бланку А4 без водяного знаку доступні у PRO (1.5 € / ~65 грн). Отримати ключ?")) buyPro(); return; }
  const blob = new Blob(["\ufeff", "<html><head><meta charset='utf-8'></head><body style='font-family:Times New Roman,serif;font-size:13px;line-height:1.45'>" + document.getElementById("docPaperBody").innerHTML + "</body></html>"], { type: "application/msword" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "dokument_blank_ua_2026.doc"; a.click();
}
