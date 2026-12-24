const PRO_KEYS_BLANK = ["PRO2026", "BLANKUA", "VIP2026", "UA777", "KIEV26", "DOC999"];
const TRIBUTE_URL = "https://tribute.tg";
const isPro = () => localStorage.getItem("blank_pro_active") === "1";
const buyPro = () => window.open(TRIBUTE_URL, "_blank");

function activatePro() {
  const k = prompt("Введіть Pro-ключ із закритого каналу Tribute:");
  if (!k) return;
  const clean = k.trim().toUpperCase();
  if (PRO_KEYS_BLANK.includes(clean) || /^UA-[A-Z0-9]{6}$/.test(clean)) {
    localStorage.setItem("blank_pro_active", "1");
    alert("✅ PRO-доступ активовано! Водяний знак прибрано.");
    location.reload();
  } else alert("❌ Невірний ключ.");
}

function initSigPad(cvId, imgId) {
  const cv = document.getElementById(cvId); if (!cv) return;
  const ctx = cv.getContext("2d"); ctx.strokeStyle = "#1e3a8a"; ctx.lineWidth = 2.2; ctx.lineCap = "round";
  let dr = false;
  const pos = (e) => { const r = cv.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return { x: (t.clientX - r.left) * (cv.width / r.width), y: (t.clientY - r.top) * (cv.height / r.height) }; };
  const st = (e) => { e.preventDefault(); dr = true; const p = pos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); };
  const mv = (e) => { if (!dr) return; e.preventDefault(); const p = pos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); };
  const en = () => { if (!dr) return; dr = false; const im = document.getElementById(imgId); if (im) { im.src = cv.toDataURL(); im.style.display = "inline-block"; } };
  cv.addEventListener("mousedown", st); cv.addEventListener("mousemove", move = mv); window.addEventListener("mouseup", en);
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
  updatePreview(docKey); initSigPad("sig1", "sigImg1"); initSigPad("sig2", "sigImg2");
}

function cleanDots(str) {
  return (str || "").replace(/\.\.+/g, ".").replace(/\s+\./g, ".").trim();
}

function getInitials(fullName) {
  const parts = (fullName || "").trim().split(/\s+/);
  if (parts.length >= 3) return `${parts[1][0].toUpperCase()}. ${parts[2][0].toUpperCase()}. ${parts[0]}`;
  if (parts.length === 2) return `${parts[1][0].toUpperCase()}. ${parts[0]}`;
  return fullName || "________________";
}

function updatePreview(docKey) {
  const tpl = DOC_TEMPLATES[docKey] || DOC_TEMPLATES.rent;
  const vals = {}; let filled = 0, clChecked = 0, activeCl = [];
  tpl.fields.forEach(f => {
    const el = document.getElementById("f_" + f.id);
    vals[f.id] = el ? el.value.trim() : f.val;
    if (vals[f.id].length >= 2) filled++;
  });
  tpl.clauses.forEach(c => {
    const el = document.getElementById("c_" + c.id);
    if (el && el.checked) { activeCl.push(c.txt); clChecked++; }
  });
  const score = Math.min(100, Math.round((filled / tpl.fields.length) * 75 + (tpl.clauses.length ? (clChecked / tpl.clauses.length) * 25 : 25)));
  document.getElementById("strengthBar").style.width = score + "%";
  document.getElementById("strengthTxt").textContent = "Юридична захищеність документа: " + score + "%";

  const body = document.getElementById("docPaperBody");
  body.innerHTML = "";
  body.style.cssText = "font-family:'Times New Roman',Times,serif;font-size:14px;line-height:1.5;color:#000;";

  // Офіційна права "шапка" адресата для Акта-претензії
  if (docKey === "heat" && vals.org) {
    const cap = document.createElement("div");
    cap.style.cssText = "margin-left:auto;width:58%;text-align:left;font-size:13px;line-height:1.35;margin-bottom:16px;";
    cap.innerHTML = `<b>Керівнику ${cleanDots(vals.org)}</b><br>від споживача: ${cleanDots(vals.p1)}<br>адреса: ${cleanDots(vals.addr)}`;
    body.appendChild(cap);
  }

  const h2 = document.createElement("h2");
  h2.style.cssText = "text-align:center;font-size:15px;font-weight:bold;text-transform:uppercase;margin:0;letter-spacing:0.3px;";
  h2.textContent = tpl.title.split("(")[0].trim().toUpperCase();
  body.appendChild(h2);

  const lw = document.createElement("p");
  lw.style.cssText = "text-align:center;font-size:11.5px;color:#334155;font-style:italic;margin:2px 0 14px;";
  lw.textContent = tpl.law;
  body.appendChild(lw);

  const meta = document.createElement("div");
  meta.style.cssText = "display:flex;justify-content:space-between;font-weight:bold;margin-bottom:12px;font-size:13.5px;";
  meta.innerHTML = `<span>${cleanDots(vals.city)}</span><span>${cleanDots(vals.date)}</span>`;
  body.appendChild(meta);

  tpl.paras(vals, activeCl.join(" ")).forEach(txt => {
    const p = document.createElement("p");
    p.style.cssText = "margin:0 0 8px 0;text-align:justify;text-indent:1.25cm;";
    p.textContent = cleanDots(txt);
    body.appendChild(p);
  });

  const signs = document.createElement("div");
  signs.style.cssText = "margin-top:24px;display:grid;grid-template-columns:1fr 1fr;gap:20px;border-top:1px solid #94a3b8;padding-top:12px;font-size:12.5px;line-height:1.4;";
  if (docKey === "heat") {
    signs.innerHTML = `
      <div><b>Споживач:</b><br>${cleanDots(vals.p1)}<br><br>____________ / ${getInitials(vals.p1)} /<br><img id="sigImg1" style="height:30px;display:none"></div>
      <div><b>Свідки (сусіди):</b><br>${cleanDots(vals.p2)}<br><br>1) ____________ / підпис свідка /<br>2) ____________ / підпис свідка /<img id="sigImg2" style="height:30px;display:none"></div>`;
  } else {
    signs.innerHTML = `
      <div><b>Сторона 1:</b><br>${cleanDots(vals.p1)}<br><br>____________ / ${getInitials(vals.p1)} /<br><img id="sigImg1" style="height:30px;display:none"></div>
      <div><b>Сторона 2:</b><br>${cleanDots(vals.p2)}<br><br>____________ / ${getInitials(vals.p2)} /<br><img id="sigImg2" style="height:30px;display:none"></div>`;
  }
  body.appendChild(signs);
  const wm = document.getElementById("paperWatermark");
  if (wm) wm.style.display = isPro() ? "none" : "block";
}

function downloadWordDoc() {
  if (!isPro()) {
    if (confirm("Завантаження у редагований файл Word (.doc) та друк чистого офіційного бланку без водяного знаку «ЗРАЗОК» доступні у PRO (1.5 € / ~65 грн).\n\nОтримати ключ?")) buyPro();
    return;
  }
  const blob = new Blob(["\ufeff", "<html><head><meta charset='utf-8'></head><body style='font-family:Times New Roman,serif;font-size:14pt;line-height:1.5'>" + document.getElementById("docPaperBody").innerHTML + "</body></html>"], { type: "application/msword" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "dokument_blank_ua_2026.doc"; a.click();
}
