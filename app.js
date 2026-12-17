(function () {
  "use strict";

  const cfg = window.AUTO_CONFIG;
  if (!cfg) return;

  const fmtRub = (num) => Math.round(Number(num)).toLocaleString("ru-RU") + " ₽";

  // =========================================================================
  // 1. ТЕМА, URL-ПРИМЕРКА ПОД КЛИЕНТА И ДЕМО-ПАНЕЛЬ
  // =========================================================================
  const params = new URLSearchParams(window.location.search);
  const liveClient = {
    studioName: params.get("name") || cfg.studioName,
    city: params.get("city") || cfg.city,
    address: params.get("addr") || cfg.address,
    phoneDisplay: params.get("phone") || cfg.phoneDisplay,
  };

  let currentTheme = params.get("theme") || localStorage.getItem("auto_demo_theme") || cfg.theme || "carbon-amber";

  function buildQrHref() {
    const q = new URLSearchParams();
    q.set("name", liveClient.studioName);
    q.set("city", liveClient.city);
    q.set("addr", liveClient.address);
    q.set("phone", liveClient.phoneDisplay);
    q.set("theme", currentTheme);
    return `qr-table-card.html?${q.toString()}`;
  }

  function syncClientIdentity() {
    document.title = `${liveClient.studioName} — ${cfg.studioSubtitle}`;
    const parts = liveClient.studioName.trim().split(/\s+/);
    document.getElementById("brandLogo").innerHTML =
      parts.length >= 2
        ? `${parts[0]} <span>${parts.slice(1).join(" ")}</span>`
        : liveClient.studioName;

    document.querySelectorAll('[data-bind="studioName"]').forEach((el) => {
      el.textContent = liveClient.studioName;
    });
    document.getElementById("vkHeaderName").textContent = `${liveClient.studioName} • Бот`;
    document.getElementById("contactAddress").textContent = `${liveClient.city}, ${liveClient.address}`;
    document.getElementById("mapPinText").textContent = `📍 ${liveClient.city}, ${liveClient.address}`;

    const phoneEl = document.getElementById("contactPhone");
    phoneEl.textContent = liveClient.phoneDisplay;
    phoneEl.href = `tel:${liveClient.phoneDisplay.replace(/[^\d+]/g, "")}`;

    const qrHref = buildQrHref();
    const demoQr = document.getElementById("demoQrLink");
    const vkQr = document.getElementById("vkQrLink");
    if (demoQr) demoQr.href = qrHref;
    if (vkQr) vkQr.href = qrHref;
  }

  function applyTheme(themeName) {
    currentTheme = themeName;
    document.documentElement.setAttribute("data-theme", themeName);
    localStorage.setItem("auto_demo_theme", themeName);
    document.querySelectorAll("[data-set-theme]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-set-theme") === themeName);
    });
    const qrHref = buildQrHref();
    const demoQr = document.getElementById("demoQrLink");
    const vkQr = document.getElementById("vkQrLink");
    if (demoQr) demoQr.href = qrHref;
    if (vkQr) vkQr.href = qrHref;
  }

  applyTheme(currentTheme);

  const demoBar = document.getElementById("demoBar");
  const customizerDrawer = document.getElementById("customizerDrawer");
  const isCleanLink = params.get("clean") === "1";

  if ((!cfg.demoMode || isCleanLink) && demoBar) {
    demoBar.classList.add("hidden");
  }

  document.querySelectorAll("[data-set-theme]").forEach((btn) => {
    btn.addEventListener("click", () => applyTheme(btn.getAttribute("data-set-theme")));
  });

  const hideDemoBarBtn = document.getElementById("hideDemoBarBtn");
  if (hideDemoBarBtn) {
    hideDemoBarBtn.addEventListener("click", () => {
      demoBar.classList.add("hidden");
      customizerDrawer.classList.remove("open");
    });
  }

  // Панель живой примерки под конкретного клиента
  const fitName = document.getElementById("fitName");
  const fitCity = document.getElementById("fitCity");
  const fitAddr = document.getElementById("fitAddr");
  const fitPhone = document.getElementById("fitPhone");

  if (fitName) {
    fitName.value = liveClient.studioName;
    fitCity.value = liveClient.city;
    fitAddr.value = liveClient.address;
    fitPhone.value = liveClient.phoneDisplay;

    const onFitInput = () => {
      liveClient.studioName = fitName.value.trim() || cfg.studioName;
      liveClient.city = fitCity.value.trim() || cfg.city;
      liveClient.address = fitAddr.value.trim() || cfg.address;
      liveClient.phoneDisplay = fitPhone.value.trim() || cfg.phoneDisplay;
      syncClientIdentity();
    };

    [fitName, fitCity, fitAddr, fitPhone].forEach((inp) => inp.addEventListener("input", onFitInput));

    document.getElementById("toggleCustomizerBtn").addEventListener("click", () => {
      customizerDrawer.classList.toggle("open");
    });

    document.getElementById("resetFitBtn").addEventListener("click", () => {
      fitName.value = cfg.studioName;
      fitCity.value = cfg.city;
      fitAddr.value = cfg.address;
      fitPhone.value = cfg.phoneDisplay;
      onFitInput();
    });

    document.getElementById("copyClientLinkBtn").addEventListener("click", () => {
      const q = new URLSearchParams();
      q.set("name", liveClient.studioName);
      q.set("city", liveClient.city);
      q.set("addr", liveClient.address);
      q.set("phone", liveClient.phoneDisplay);
      q.set("theme", currentTheme);
      q.set("clean", "1");
      const base = window.location.href.split("?")[0];
      const fullUrl = `${base}?${q.toString()}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(fullUrl).catch(() => {});
      }
      const btn = document.getElementById("copyClientLinkBtn");
      const old = btn.textContent;
      btn.textContent = "✅ Персональная ссылка скопирована!";
      setTimeout(() => (btn.textContent = old), 2600);
    });
  }

  const burgerBtn = document.getElementById("burgerBtn");
  const mainNav = document.getElementById("mainNav");
  if (burgerBtn && mainNav) {
    burgerBtn.addEventListener("click", () => mainNav.classList.toggle("open"));
    mainNav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => mainNav.classList.remove("open")));
  }

  // =========================================================================
  // 2. ЗАПОЛНЕНИЕ ДАННЫХ ИЗ CONFIG.JS + LIVE CLIENT
  // =========================================================================
  document.querySelectorAll("[data-bind]").forEach((el) => {
    const key = el.getAttribute("data-bind");
    if (cfg[key] !== undefined) el.textContent = cfg[key];
  });

  document.getElementById("heroRatingText").textContent = `${cfg.rating} на Яндекс.Картах • ${cfg.reviewsCount} отзывов`;
  document.getElementById("heroBonus").textContent = `🎁 ${cfg.firstVisitBonus}`;
  document.getElementById("footerYear").textContent = new Date().getFullYear();

  syncClientIdentity();

  document.getElementById("calcTgBtn").href = cfg.links.telegram;
  document.getElementById("realVkBotLink").href = cfg.links.vkBot;
  document.getElementById("allReviewsLink").href = cfg.links.yandexReviews;
  document.getElementById("contactVkBtn").href = cfg.links.vkBot;
  document.getElementById("contactTgBtn").href = cfg.links.telegram;
  document.getElementById("yandexMapsBtn").href = cfg.links.yandexMaps;
  document.getElementById("twoGisBtn").href = cfg.links.twoGis;

  // =========================================================================
  // 3. ИНТЕРАКТИВНЫЕ ЗОНЫ АВТО В HERO
  // =========================================================================
  const zoneMeta = {
    ppf: {
      note: "<strong>Бронеплёнка PPF (200 мкм):</strong> капот, бампер, фары, крылья, зеркала — защита от сколов на 5+ лет.",
      price: "от 55 000 ₽",
    },
    ceramic: {
      note: "<strong>Полировка + Керамика 9H:</strong> убираем до 90% царапин, зеркальный блеск и гидрофоб на 24 месяца.",
      price: "от 16 000 ₽",
    },
    salon: {
      note: "<strong>Детейлинг-химчистка салона:</strong> бережная чистка кожи, потолка, пластика, озонация и защита кожи.",
      price: "от 12 000 ₽",
    },
  };

  function setCarZone(zone) {
    document.querySelectorAll("[data-zone]").forEach((b) =>
      b.classList.toggle("active", b.getAttribute("data-zone") === zone)
    );
    document.getElementById("zonePpf").setAttribute("opacity", zone === "ppf" ? "0.38" : "0");
    document.getElementById("zoneCeramic").setAttribute("opacity", zone === "ceramic" ? "0.28" : "0");
    document.getElementById("zoneSalon").setAttribute("fill", zone === "salon" ? "var(--accent)" : "var(--bg)");
    document.getElementById("zoneSalon").setAttribute("opacity", zone === "salon" ? "0.42" : "1");

    document.getElementById("zoneNoteText").innerHTML = zoneMeta[zone].note;
    document.getElementById("zoneNotePrice").textContent = zoneMeta[zone].price;
  }

  document.querySelectorAll("[data-zone]").forEach((btn) => {
    btn.addEventListener("click", () => setCarZone(btn.getAttribute("data-zone")));
  });

  // =========================================================================
  // 4. СТАНДАРТЫ, КЕЙСЫ, ОТЗЫВЫ
  // =========================================================================
  document.getElementById("standardsGrid").innerHTML = cfg.standards
    .map(
      (s) => `
      <div class="card">
        <div class="card__num">${s.num}</div>
        <h3 class="card__title">${s.title}</h3>
        <p class="card__text">${s.text}</p>
      </div>`
    )
    .join("");

  const caseIcons = {
    polish: `<svg class="case-visual-svg" viewBox="0 0 140 90" fill="none"><circle cx="75" cy="45" r="34" stroke="var(--accent)" stroke-width="3" stroke-dasharray="8 6"/><path d="M56 45 L72 28 L88 45 L72 62 Z" stroke="var(--accent)" stroke-width="2.5"/></svg>`,
    ppf: `<svg class="case-visual-svg" viewBox="0 0 140 90" fill="none"><path d="M75 10 L118 26 V52 C118 70 98 81 75 86 C52 81 32 70 32 52 V26 Z" stroke="var(--accent)" stroke-width="3"/><path d="M58 48 L70 60 L94 34" stroke="var(--accent)" stroke-width="3.5" stroke-linecap="round"/></svg>`,
    clean: `<svg class="case-visual-svg" viewBox="0 0 140 90" fill="none"><rect x="34" y="18" width="82" height="54" rx="14" stroke="var(--accent)" stroke-width="3"/><path d="M56 45 H94 M75 28 V62" stroke="var(--accent)" stroke-width="3" stroke-linecap="round"/></svg>`,
  };

  document.getElementById("casesGrid").innerHTML = cfg.cases
    .map(
      (c) => `
      <article class="case-card">
        <div class="case-card__visual">
          ${c.image ? `<img src="${c.image}" alt="${c.car}" loading="lazy" />` : caseIcons[c.visualType] || ""}
          <span class="case-tag">${c.tag}</span>
          <div class="case-metrics">
            ${c.metrics.map((m) => `<span class="case-metric">${m}</span>`).join("")}
          </div>
        </div>
        <div class="case-card__body">
          <div>
            <div class="case-card__car">${c.car}</div>
            <div class="case-card__work">${c.work}</div>
          </div>
          <div class="case-card__foot">
            <span class="cost">${c.price}</span>
            <span style="color:var(--text-muted); font-size:0.82rem;">⏱ ${c.time}</span>
          </div>
        </div>
      </article>`
    )
    .join("");

  // Интерактивный слайдер До / После
  const baRange = document.getElementById("baRange");
  const baBefore = document.getElementById("baBefore");
  const baDivider = document.getElementById("baDivider");
  if (baRange && baBefore && baDivider) {
    const updateBa = (val) => {
      baBefore.style.clipPath = `inset(0 ${100 - val}% 0 0)`;
      baDivider.style.left = `${val}%`;
    };
    baRange.addEventListener("input", () => updateBa(Number(baRange.value)));
    updateBa(50);
  }

  const baBookBtn = document.getElementById("baBookBtn");
  if (baBookBtn) {
    baBookBtn.addEventListener("click", () => {
      calcState.selectedIds = new Set(["polish", "ceramic"]);
      renderCalculator();
      document.getElementById("calculator").scrollIntoView({ behavior: "smooth" });
    });
  }

  // Модалка быстрой записи в бокс
  const bookingModal = document.getElementById("bookingModal");
  const openModalBtn = document.getElementById("openModalBtn");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const quickBookForm = document.getElementById("quickBookForm");

  const closeModal = () => bookingModal && bookingModal.classList.remove("open");
  if (openModalBtn && bookingModal) {
    openModalBtn.addEventListener("click", () => bookingModal.classList.add("open"));
    closeModalBtn.addEventListener("click", closeModal);
    bookingModal.addEventListener("click", (e) => {
      if (e.target === bookingModal) closeModal();
    });
    quickBookForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const carVal = document.getElementById("qbCar").value.trim();
      const srvVal = document.getElementById("qbService").value;
      const phoneVal = document.getElementById("qbPhone").value.trim();
      closeModal();
      quickBookForm.reset();
      showMasterNotification(
        `<strong>Заявка с сайта ${liveClient.studioName}!</strong><br>🚗 Авто: ${carVal}<br>🔧 Услуга: ${srvVal}<br>📞 Контакт: ${phoneVal}`
      );
    });
  }

  document.getElementById("reviewsGrid").innerHTML = cfg.reviews
    .map(
      (r) => `
      <div class="card">
        <div class="review-top">
          <div>
            <div class="review-author">${r.author}</div>
            <div class="review-car">🚗 ${r.car} • ${r.date}</div>
          </div>
          <span class="review-source">${r.source}</span>
        </div>
        <div style="color:#f5b335; margin-bottom:10px;">★★★★★</div>
        <p class="card__text">${r.text}</p>
      </div>`
    )
    .join("");

  // =========================================================================
  // 5. ПРАЙС + GOOGLE ТАБЛИЦА CSV
  // =========================================================================
  let currentServices = [...cfg.services];
  let activeCat = "all";

  function renderServices() {
    const filtered = activeCat === "all" ? currentServices : currentServices.filter((s) => s.category === activeCat);
    document.getElementById("priceGrid").innerHTML = filtered
      .map(
        (s) => `
        <div class="price-item">
          <div>
            <div class="price-item__head">
              <span class="price-item__title">${s.title}</span>
              ${s.badge ? `<span class="price-badge">${s.badge}</span>` : ""}
            </div>
            <p class="price-item__desc">${s.desc}</p>
          </div>
          <div class="price-item__right">
            <div class="price-item__cost">от ${fmtRub(s.price)}</div>
            <div class="price-item__time">${s.duration}</div>
          </div>
        </div>`
      )
      .join("");
  }

  document.querySelectorAll("#priceTabs .tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll("#priceTabs .tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      activeCat = tab.getAttribute("data-cat");
      renderServices();
    });
  });

  if (cfg.googleSheetCsvUrl) {
    fetch(cfg.googleSheetCsvUrl)
      .then((res) => (res.ok ? res.text() : Promise.reject()))
      .then((csv) => {
        const lines = csv.trim().split(/\r?\n/);
        const parsed = [];
        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i].split(",").map((c) => c.replace(/^"|"$/g, "").trim());
          if (cols[1] && !isNaN(Number(cols[3]))) {
            parsed.push({
              category: cols[0] || "polish",
              title: cols[1],
              desc: cols[2] || "",
              price: Number(cols[3]),
              duration: cols[4] || "по запросу",
              badge: cols[5] || "",
            });
          }
        }
        if (parsed.length > 0) {
          currentServices = parsed;
          renderServices();
          document.getElementById("sheetStatus").innerHTML = `<span class="dot"></span><span>Синхронизировано с Google Таблицей</span>`;
        }
      })
      .catch(() => {});
  }

  renderServices();

  // =========================================================================
  // 6. КАЛЬКУЛЯТОР ПО КЛАССУ АВТО + КОМПЛЕКСНАЯ СКИДКА -10%
  // =========================================================================
  const calcState = {
    classId: "sedan",
    selectedIds: new Set(["polish"]),
  };

  function getCalcResult() {
    const car = cfg.calculator.carClasses.find((c) => c.id === calcState.classId) || cfg.calculator.carClasses[0];
    const items = [];
    let rawSum = 0;
    let hours = 0;

    cfg.calculator.services.forEach((srv) => {
      if (calcState.selectedIds.has(srv.id)) {
        // Для планового ТО коэффициент класса мягче
        const price = srv.id === "to" ? srv.basePrice : Math.round((srv.basePrice * car.mult) / 100) * 100;
        items.push({ label: srv.label, price });
        rawSum += price;
        hours += srv.hours;
      }
    });

    const hasCombo = items.length >= 2;
    const discount = hasCombo ? Math.round((rawSum * (cfg.comboDiscountPercent || 10)) / 100) : 0;
    const finalSum = rawSum - discount;

    return { car, items, rawSum, discount, finalSum, hours, hasCombo };
  }

  function renderCalculator() {
    const c = cfg.calculator;
    const car = c.carClasses.find((x) => x.id === calcState.classId) || c.carClasses[0];

    document.getElementById("calcClassOptions").innerHTML = c.carClasses
      .map(
        (cl) => `
        <button class="calc-opt ${calcState.classId === cl.id ? "selected" : ""}" data-car-class="${cl.id}">
          <span class="calc-opt__label">${cl.label}</span>
          <span class="calc-opt__meta">${cl.examples}</span>
        </button>`
      )
      .join("");

    document.getElementById("calcServiceOptions").innerHTML = c.services
      .map((s) => {
        const isSel = calcState.selectedIds.has(s.id);
        const price = s.id === "to" ? s.basePrice : Math.round((s.basePrice * car.mult) / 100) * 100;
        return `
          <button class="calc-opt ${isSel ? "selected" : ""}" data-srv-id="${s.id}">
            <div class="calc-opt__top">
              <span class="calc-opt__label">${isSel ? "✓ " : ""}${s.label}</span>
              <span class="calc-opt__tag">${s.tag}</span>
            </div>
            <span class="calc-opt__meta">${fmtRub(price)} • ~${s.hours} ч</span>
          </button>`;
      })
      .join("");

    const res = getCalcResult();
    document.getElementById("calcCarLabel").textContent = `Класс: ${res.car.label}`;
    document.getElementById("calcTotal").textContent = res.items.length ? fmtRub(res.finalSum) : "0 ₽";

    const timeText = res.hours === 0
      ? "Выберите хотя бы 1 услугу"
      : res.hours <= 10
      ? `⏱ Срок работ: ~${res.hours} ч (в течение 1 дня)`
      : `⏱ Срок работ: ~${Math.ceil(res.hours / 10)} дн. (в тёплом боксе)`;
    document.getElementById("calcTime").textContent = timeText;

    document.getElementById("calcList").innerHTML = res.items.length
      ? res.items.map((i) => `<li><span>${i.label}</span><strong>${fmtRub(i.price)}</strong></li>`).join("")
      : `<li style="color:var(--text-muted);">Ничего не выбрано</li>`;

    const noteEl = document.getElementById("calcDiscountNote");
    if (res.hasCombo) {
      noteEl.textContent = `🔥 Применена комплексная скидка −${cfg.comboDiscountPercent}%: вы экономите ${fmtRub(res.discount)}!`;
    } else {
      noteEl.textContent = `💡 Отметьте ещё 1 услугу и получите комплексную скидку −${cfg.comboDiscountPercent}%`;
    }

    document.querySelectorAll("[data-car-class]").forEach((b) =>
      b.addEventListener("click", () => {
        calcState.classId = b.getAttribute("data-car-class");
        renderCalculator();
      })
    );
    document.querySelectorAll("[data-srv-id]").forEach((b) =>
      b.addEventListener("click", () => {
        const id = b.getAttribute("data-srv-id");
        if (calcState.selectedIds.has(id)) {
          calcState.selectedIds.delete(id);
        } else {
          calcState.selectedIds.add(id);
        }
        renderCalculator();
      })
    );
  }

  renderCalculator();

  // =========================================================================
  // 7. ИНТЕРАКТИВНЫЙ СИМУЛЯТОР ВК-БОТА АВТОСЕРВИСА
  // =========================================================================
  const vkMessages = document.getElementById("vkMessages");
  const vkKeyboard = document.getElementById("vkKeyboard");
  const masterToast = document.getElementById("masterToast");
  const masterToastBody = document.getElementById("masterToastBody");
  let toastTimer = null;

  let botOrder = { car: "Кроссовер", sum: 0, items: [] };

  function showMasterNotification(html) {
    masterToastBody.innerHTML = html;
    masterToast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => masterToast.classList.remove("show"), 6500);
  }

  function addBotMsg(text) {
    const div = document.createElement("div");
    div.className = "vk-msg vk-msg--bot";
    div.textContent = text;
    vkMessages.appendChild(div);
    vkMessages.scrollTop = vkMessages.scrollHeight;
  }

  function addUserMsg(text) {
    const div = document.createElement("div");
    div.className = "vk-msg vk-msg--user";
    div.textContent = text;
    vkMessages.appendChild(div);
    vkMessages.scrollTop = vkMessages.scrollHeight;
  }

  function setKeyboard(rows) {
    vkKeyboard.innerHTML = "";
    rows.forEach((row) => {
      const rowEl = document.createElement("div");
      rowEl.className = "vk-key-row";
      row.forEach((btnCfg) => {
        const b = document.createElement("button");
        b.className = `vk-key vk-key--${btnCfg.color || "secondary"}`;
        b.textContent = btnCfg.label;
        b.addEventListener("click", btnCfg.onClick);
        rowEl.appendChild(b);
      });
      vkKeyboard.appendChild(rowEl);
    });
  }

  function openMainMenu(showWelcome = true) {
    if (showWelcome) {
      addBotMsg(
        `Привет! 🚗 Я помощник студии ${liveClient.studioName}.\n\nПока мастер-приёмщик ${cfg.managerName} в боксе, помогу за 20 секунд:\n• рассчитать цену по классу авто;\n• принять фото царапины на оценку;\n• забронировать удобное окно в боксе.\n\n🎁 ${cfg.firstVisitBonus}!`
      );
    }
    setKeyboard([
      [
        { label: "Рассчитать цену 🚗", color: "positive", onClick: () => { addUserMsg("Рассчитать цену 🚗"); startBotCalc(); } },
        { label: "Записаться в бокс 🗓", color: "primary", onClick: () => { addUserMsg("Записаться в бокс 🗓"); openBotBooking(); } },
      ],
      [
        { label: "Оценка по фото 📸", color: "secondary", onClick: () => { addUserMsg("Оценка по фото 📸"); openBotPhotoEval(); } },
        { label: "Окна со скидкой 🔥", color: "secondary", onClick: () => { addUserMsg("Окна со скидкой 🔥"); openBotHot(); } },
      ],
      [
        { label: "Адрес и заезд 📍", color: "secondary", onClick: () => { addUserMsg("Адрес и заезд 📍"); openBotInfo(); } },
        { label: "Позвать мастера 🔧", color: "secondary", onClick: () => { addUserMsg("Позвать мастера 🔧"); openBotHuman(); } },
      ],
    ]);
  }

  function startBotCalc() {
    botOrder = { car: "", sum: 0, items: [] };
    addBotMsg("Шаг 1 из 2. Какой класс у вашего автомобиля?");
    setKeyboard([
      [
        { label: "Седан / Хэтчбек", color: "secondary", onClick: () => pickBotCar(cfg.calculator.carClasses[0]) },
        { label: "Кроссовер", color: "primary", onClick: () => pickBotCar(cfg.calculator.carClasses[1]) },
      ],
      [
        { label: "Внедорожник", color: "secondary", onClick: () => pickBotCar(cfg.calculator.carClasses[2]) },
        { label: "Премиум / Спорт", color: "secondary", onClick: () => pickBotCar(cfg.calculator.carClasses[3]) },
      ],
    ]);
  }

  function pickBotCar(carObj) {
    addUserMsg(carObj.label);
    botOrder.car = carObj.label;
    addBotMsg("Шаг 2 из 2. Что нужно сделать по авто? 🔧");
    setKeyboard([
      [
        { label: "Полировка + Керамика", color: "positive", onClick: () => finishBotCalc("Полировка + Керамика 9H", Math.round(34000 * carObj.mult * 0.9)) },
        { label: "Химчистка салона", color: "primary", onClick: () => finishBotCalc("Детейлинг-химчистка салона", Math.round(12000 * carObj.mult)) },
      ],
      [
        { label: "Броня PPF (зоны риска)", color: "secondary", onClick: () => finishBotCalc("Бронеплёнка PPF (зоны риска)", Math.round(55000 * carObj.mult)) },
        { label: "Плановое ТО", color: "secondary", onClick: () => finishBotCalc("Плановое ТО + диагностика", 4900) },
      ],
    ]);
  }

  function finishBotCalc(serviceLabel, price) {
    addUserMsg(serviceLabel);
    botOrder.items = [serviceLabel];
    botOrder.sum = price;
    addBotMsg(
      `Готово! Предварительная смета 📋\n\n🚗 Класс: ${botOrder.car}\n🔧 Работы: ${serviceLabel}\n💰 Ориентировочно: ${fmtRub(price)}\n🎁 Бонус: ${cfg.firstVisitBonus}\n\nЗабронируем удобный день в боксе?`
    );
    setKeyboard([
      [{ label: "Записаться с этой сметой 🗓", color: "positive", onClick: () => { addUserMsg("Записаться с этой сметой 🗓"); openBotBooking(); } }],
      [{ label: "Главное меню 🏠", color: "secondary", onClick: () => openMainMenu(false) }],
    ]);
  }

  function openBotBooking() {
    addBotMsg("На какой день удобнее поставить авто в бокс? 🗓");
    setKeyboard([
      [
        { label: "Завтра утром (10:00)", color: "positive", onClick: () => finishBotBooking("Завтра в 10:00") },
        { label: "На выходных", color: "primary", onClick: () => finishBotBooking("На выходных") },
      ],
      [{ label: "Главное меню 🏠", color: "secondary", onClick: () => openMainMenu(false) }],
    ]);
  }

  function finishBotBooking(slot) {
    addUserMsg(slot);
    const workSummary = botOrder.items.length ? `${botOrder.items.join(" + ")} (${fmtRub(botOrder.sum)})` : "Консультация / осмотр в боксе";
    addBotMsg(
      `Заявка передана приёмщику ${cfg.managerName}! ✅\nВ течение 10–15 минут свяжемся с вами и закрепим пост в боксе.\n\n📍 Заезд: ${liveClient.address}`
    );
    showMasterNotification(
      `<strong>Новая заявка в бокс!</strong><br>👤 Клиент: Дмитрий (демо)<br>🚗 Авто: ${botOrder.car || "Уточнить"}<br>🔧 ${workSummary}<br>🗓 Время: ${slot}`
    );
    setKeyboard([[{ label: "Главное меню 🏠", color: "secondary", onClick: () => openMainMenu(false) }]]);
  }

  function openBotPhotoEval() {
    addBotMsg(`Отправьте сюда 1–2 фото царапины, скола или салона — мастер-приёмщик ${cfg.managerName} лично оценит стоимость и срок ремонта.\n\nЯ уже переключил диалог на мастера и поставил бота на паузу 🔧`);
    showMasterNotification(`<strong>Запрос оценки по фото!</strong><br>Клиент готов прислать фото повреждений — бот поставлен на паузу.`);
    setKeyboard([[{ label: "Вернуться к боту ↺", color: "secondary", onClick: () => openMainMenu(false) }]]);
  }

  function openBotHot() {
    addBotMsg("Когда клиент переносит визит, у нас освобождается пост на завтра — отдаём его со скидкой 15% 🔥\nПодписать вас на такие окна?");
    setKeyboard([
      [
        {
          label: "Да, присылать горящие окна 🔥",
          color: "positive",
          onClick: () => {
            addUserMsg("Да, присылать горящие окна 🔥");
            addBotMsg("Готово! Как только освободится пост со скидкой 15% — напишем вам первым ✅");
            setKeyboard([[{ label: "Главное меню 🏠", color: "secondary", onClick: () => openMainMenu(false) }]]);
          },
        },
      ],
      [{ label: "Главное меню 🏠", color: "secondary", onClick: () => openMainMenu(false) }],
    ]);
  }

  function openBotInfo() {
    addBotMsg(`📍 ${liveClient.city}, ${liveClient.address}\n\n🧭 ${cfg.routeHint}\n🕒 ${cfg.workHours}\n📞 ${liveClient.phoneDisplay}`);
    setKeyboard([
      [{ label: "Записаться в бокс 🗓", color: "positive", onClick: () => { addUserMsg("Записаться в бокс 🗓"); openBotBooking(); } }],
      [{ label: "Главное меню 🏠", color: "secondary", onClick: () => openMainMenu(false) }],
    ]);
  }

  function openBotHuman() {
    addBotMsg(`Позвал приёмщика ${cfg.managerName} и поставил бота на паузу. Ответим в чате в ближайшие минуты! 🔧`);
    showMasterNotification(`<strong>Клиент позвал мастера-приёмщика!</strong><br>Бот на паузе — можно отвечать лично.`);
    setKeyboard([[{ label: "Вернуться к боту ↺", color: "secondary", onClick: () => openMainMenu(false) }]]);
  }

  // Передача сметы с сайта прямо в бота
  document.getElementById("sendCalcToBotBtn").addEventListener("click", () => {
    const res = getCalcResult();
    if (!res.items.length) return;
    botOrder = {
      car: res.car.label,
      sum: res.finalSum,
      items: res.items.map((i) => i.label),
    };
    document.getElementById("vk-bot").scrollIntoView({ behavior: "smooth" });
    setTimeout(() => {
      addUserMsg(`Смета с сайта: ${res.car.label} — ${fmtRub(res.finalSum)}`);
      addBotMsg(
        `Принял ваш расчёт с сайта! 📋\n\n🚗 ${res.car.label}\n🔧 ${botOrder.items.join(" + ")}\n💰 Итого: ${fmtRub(res.finalSum)}${res.hasCombo ? ` (со скидкой −${cfg.comboDiscountPercent}%)` : ""}\n\nПодберём удобный день в боксе?`
      );
      setKeyboard([
        [{ label: "Записаться с этой сметой 🗓", color: "positive", onClick: () => { addUserMsg("Записаться с этой сметой 🗓"); openBotBooking(); } }],
        [{ label: "Главное меню 🏠", color: "secondary", onClick: () => openMainMenu(false) }],
      ]);
    }, 350);
  });

  document.getElementById("vkResetBtn").addEventListener("click", () => {
    vkMessages.innerHTML = "";
    openMainMenu(true);
  });

  openMainMenu(true);
})();
