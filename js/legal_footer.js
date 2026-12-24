const LEGAL_DOCS = {
  oferta: {
    title: "Договір публічної оферти (ст. 633, 641 ЦКУ)",
    text: `1. ЗАГАЛЬНІ ПОЛОЖЕННЯ. Цей документ є офіційною публічною пропозицією (Офертою) сервісу «Бланк.UA» (далі — Виконавець) укласти договір про надання цифрової послуги — розширеного PRO-доступу до онлайн-конструктора шаблонів документів.\n\n2. ПРЕДМЕТ ДОГОВОРУ. Виконавець надає Користувачу індивідуальний цифровий ключ активації, який знімає візуальне маркування «ЗРАЗОК» при друці PDF та відкриває функцію експорту сформованого документа у формат Microsoft Word (.doc).\n\n3. ВАРТІСТЬ ТА ПОРЯДОК ОПЛАТИ. Вартість PRO-доступу вказується на сторінці оплати платіжного сервісу Tribute. Оплата здійснюється безготівково. Після підтвердження платежу Користувач миттєво отримує доступ до ключа активації.\n\n4. ПОВЕРНЕННЯ КОШТІВ. Відповідно до Закону України «Про захист прав споживачів» та Постанови КМУ № 172, цифровий контент та програмні ключі належної якості після їх надання Користувачу поверненню не підлягають.`
  },
  privacy: {
    title: "Політика конфіденційності та захисту даних (Закон № 2297-VI)",
    text: `1. ЛОКАЛЬНА ОБРОБКА ДАНИХ (ZERO-SERVER STORAGE). Сервіс «Бланк.UA» працює за принципом повної приватності: усі персональні дані, які ви вводите у поля конструктора (ПІБ, серія та номер паспорта, РНОКПП, адреса нерухомості, VIN-код автомобіля та графічний підпис), обробляються виключно оперативною пам'яттю вашого браузера на вашому пристрої.\n\n2. ВІДСУТНІСТЬ ПЕРЕДАЧІ ТРЕТІМ ОСОБАМ. Сервіс не має серверної бази даних, не збирає, не записує та не передає введені вами реквізити документів адміністрації сайту чи третім особам. Після закриття або оновлення вкладки браузера введені дані автоматично очищуються.\n\n3. АНАЛІТИКА ТА COOKIE. Сайт може використовувати технічне локальне сховище браузера (localStorage) виключно для збереження статусу вашого PRO-ключа.`
  },
  disclaimer: {
    title: "Юридичне застереження та контактна інформація",
    text: `1. ТЕХНІЧНИЙ ХАРАКТЕР СЕРВІСУ. Онлайн-конструктор «Бланк.UA» є автоматизованим програмним інструментом для формування типових текстових шаблонів відповідно до Цивільного кодексу України, Постанов КМУ № 1388 та № 1145.\n\n2. ВІДСУТНІСТЬ АДВОКАТСЬКОЇ ДІЯЛЬНОСТІ. Використання сервісу не є наданням професійної правничої (адвокатської) допомоги. Користувач самостійно перевіряє правильність внесених паспортних даних, реквізитів сторін та відповідність умов договору своїй конкретній життєвій ситуації перед підписанням.\n\n3. ПІДТРИМКА КОРИСТУВАЧІВ. З технічних питань роботи конструктора або активації PRO-ключа звертайтеся через офіційний Telegram-канал підтримки у платіжному віджеті Tribute або на e-mail: @javas_admin`
  }
};

function openLegalModal(key) {
  const doc = LEGAL_DOCS[key];
  if (!doc) return;
  let modal = document.getElementById("legalModalBox");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "legalModalBox";
    modal.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.75);z-index:9999;display:flex;align-items:center;justify-content:center;padding:14px;";
    modal.onclick = (e) => { if (e.target === modal) modal.style.display = "none"; };
    document.body.appendChild(modal);
  }
  modal.innerHTML = `
    <div style="background:#fff;max-width:600px;width:100%;max-height:82vh;overflow-y:auto;border-radius:12px;padding:18px;box-shadow:0 10px 30px rgba(0,0,0,0.3);font-family:system-ui,sans-serif;color:#0f172a;">
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #e2e8f0;padding-bottom:10px;margin-bottom:12px;">
        <b style="font-size:15px;">${doc.title}</b>
        <button onclick="document.getElementById('legalModalBox').style.display='none'" style="background:#e2e8f0;border:none;border-radius:6px;padding:4px 10px;font-weight:700;cursor:pointer;">✕</button>
      </div>
      <div style="font-size:13px;line-height:1.55;white-space:pre-line;color:#334155;">${doc.text}</div>
    </div>
  `;
  modal.style.display = "flex";
}

window.addEventListener("DOMContentLoaded", () => {
  const f = document.createElement("footer");
  f.className = "no-p";
  f.style.cssText = "max-width:1060px;margin:20px auto 30px;padding:14px 12px;border-top:1px solid #cbd5e1;text-align:center;font-size:12px;color:#475569;line-height:1.6;";
  f.innerHTML = `
    <div style="margin-bottom:6px;">
      <a href="#" onclick="openLegalModal('oferta');return false" style="color:#1e293b;font-weight:600;text-decoration:underline;margin:0 8px;">Договір публічної оферти</a> ·
      <a href="#" onclick="openLegalModal('privacy');return false" style="color:#1e293b;font-weight:600;text-decoration:underline;margin:0 8px;">Політика конфіденційності</a> ·
      <a href="#" onclick="openLegalModal('disclaimer');return false" style="color:#1e293b;font-weight:600;text-decoration:underline;margin:0 8px;">Юридичне застереження</a>
    </div>
    <div>© 2026–2027 Бланк.UA · Усі дані заповнюються локально у вашому браузері без передачі на сервер. Підтримка: <a href='https://t.me' target='_blank' style='color:#0284c7;font-weight:700;text-decoration:none;'>@javas_admin</a></div>
  `;
  document.body.appendChild(f);
});
