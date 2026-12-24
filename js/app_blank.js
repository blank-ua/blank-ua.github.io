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

function updatePreview(docKey) {
  const tpl = DOC_TEMPLATES[docKey] || DOC_TEMPLATES.rent;
  const vals = {}; let filled = 0, clChecked = 0, activeCl = [];
  tpl.fields.forEach(f => { const el = document.getElementById("f_" + f.id); vals[f.id] = el ? el.value.trim() : f.val; if (vals[f.id].length >= 2) filled++; });
  tpl.clauses.forEach(c => { const el = document.getElementById("c_" + c.id); if (el && el.checked) { activeCl.push(c.txt); clChecked++; } });
  const score = Math.min(100, Math.round((filled / tpl.fields.length) * 75 + (tpl.clauses.length ? (clChecked / tpl.clauses.length) * 25 : 25)));
  document.getElementById("strengthBar").style.width = score + "%";
  document.getElementById("strengthTxt").textContent = "Юридична захищеність документа: " + score + "%";

  const body = document.getElementById("docPaperBody");
  body.innerHTML = "";
  const h2 = document.createElement("h2"); h2.style.cssText = "text-align:center;margin:0"; h2.textContent = tpl.title.toUpperCase(); body.appendChild(h2);
  const lw = document.createElement("p"); lw.style.cssText = "text-align:center;font-size:11px;color:#475569;margin:2px 0 10px"; lw.textContent = tpl.law; body.appendChild(lw);
  const meta = document.createElement("div"); meta.style.cssText = "display:flex;justify-content:space-between;font-weight:bold;margin-bottom:10px";
  meta.innerHTML = `<span>${vals.city || ""}</span><span>${vals.date || ""}</span>`; body.appendChild(meta);

  tpl.paras(vals, activeCl.join(" ")).forEach(txt => { const p = document.createElement("p"); p.textContent = txt; body.appendChild(p); });

  const signs = document.createElement("div");
  signs.style.cssText = "margin-top:22px;display:grid;grid-template-columns:1fr 1fr;gap:16px;border-top:1px solid #cbd5e1;padding-top:10px;font-size:12px";
  signs.innerHTML = `<div><b>Сторона 1:</b><br>${vals.p1 || ""}<br><br>Підпис: __________ <img id="sigImg1" style="height:32px;display:none"></div><div><b>Сторона 2:</b><br>${vals.p2 || ""}<br><br>Підпис: __________ <img id="sigImg2" style="height:32px;display:none"></div>`;
  body.appendChild(signs);
  const wm = document.getElementById("paperWatermark"); if (wm) wm.style.display = isPro() ? "none" : "block";
}

function downloadWordDoc() {
  if (!isPro()) { if (confirm("Завантаження у Word (.doc) та друк без водяного знаку доступні у PRO (1.5 € / ~65 грн). Отримати ключ?")) buyPro(); return; }
  const blob = new Blob(["\ufeff", "<html><head><meta charset='utf-8'></head><body>" + document.getElementById("docPaperBody").innerHTML + "</body></html>"], { type: "application/msword" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "dokument_blank_ua.doc"; a.click();
}
