(function () {
  "use strict";

  const page = window.location.pathname.split("/").pop() || "index.html";
  if (page === "lesson-viewer.html") return;
  const storedHome = localStorage.getItem("olive-home") || "home.html";
  let toggle = document.querySelector("[data-home-toggle]");

  const oliveSvg = (state = "normal") => {
    const joyful = state === "joyful";
    const thinking = state === "thinking";
    const eyes = joyful
      ? '<path d="M35 43q5 7 10 0M70 43q5 7 10 0" class="olive-line"/>'
      : '<circle cx="40" cy="43" r="3.5" class="olive-eye"/><circle cx="75" cy="43" r="3.5" class="olive-eye"/>';
    const mouth = joyful
      ? '<path d="M40 59q17 19 35 0" class="olive-mouth joyful-mouth"/>'
      : '<path d="M48 60q10 8 20 0" class="olive-mouth"/>';
    const hand = thinking ? '<path d="M78 78q20 5 12 25l-12 7-5-7 10-8-15-3" class="olive-hand"/>' : '';
    return `<svg class="olive-svg ${state}" viewBox="0 0 120 150" role="img" aria-label="زيتونة ${state === 'thinking' ? 'تفكر' : state === 'joyful' ? 'فرحانة' : 'تبتسم'}"><ellipse cx="60" cy="78" rx="38" ry="55" class="olive-body"/><path d="M59 24q-2-19 13-24M66 2q17-4 24 8" class="olive-branch"/><ellipse cx="77" cy="-1" rx="14" ry="6" transform="rotate(25 77 -1)" class="olive-leaf"/>${eyes}${mouth}<path d="M31 83q-13 12-4 28M89 83q13 12 4 28" class="olive-arm"/>${hand}</svg>`;
  };

  const characterSvg = (type) => {
    const shapes = {
      bird: '<ellipse cx="50" cy="52" rx="28" ry="20" fill="#4A90D9"/><circle cx="76" cy="38" r="15" fill="#78B7E6"/><circle cx="80" cy="35" r="3" fill="#24324A"/><path d="M90 39l13 5-13 5M30 50L10 38l5 23" fill="#2F6FA8"/><path d="M39 72h-8m25 0h8" stroke="#8B4513" stroke-width="4"/>',
      bee: '<ellipse cx="55" cy="50" rx="28" ry="21" fill="#FFD43B"/><path d="M38 31v38M54 29v42M70 33v34" stroke="#8B4513" stroke-width="7"/><circle cx="83" cy="48" r="14" fill="#FFD43B"/><circle cx="87" cy="45" r="3" fill="#24324A"/><path d="M84 35q20-20 25 3M65 31q-3-23-19-18" fill="#CFEFF5" opacity=".9"/><path d="M96 50l12 4-12 4" fill="#F5B041"/>',
      turtle: '<ellipse cx="57" cy="55" rx="37" ry="24" fill="#6B8E23"/><path d="M30 48q27-22 54 0v20q-27 22-54 0z" fill="#A8C686"/><path d="M43 49l14 25m0-25 14 25M35 61h44" stroke="#6B8E23" stroke-width="4"/><circle cx="96" cy="53" r="13" fill="#8DBB62"/><circle cx="100" cy="50" r="3" fill="#24324A"/><path d="M27 48l-13-11m13 27-13 11m58-18 14-12m-14 22 14 12" stroke="#6B8E23" stroke-width="9" stroke-linecap="round"/>',
      grandfather: '<circle cx="60" cy="37" r="22" fill="#F0C39B"/><path d="M38 37q7-33 45-5v19q-10 25-23 25T38 51z" fill="#fff"/><path d="M37 32q7-24 25-24t26 24q-25-11-51 0" fill="#F5F5F0"/><circle cx="52" cy="37" r="3" fill="#24324A"/><circle cx="69" cy="37" r="3" fill="#24324A"/><path d="M48 66q12 10 24 0" stroke="#8B4513" stroke-width="5" fill="none"/><path d="M37 72h46l14 52H23z" fill="#8B4513"/><path d="M51 75l9 18 9-18" fill="#F5E6D3"/><path d="M30 124h-13m73 0h13" stroke="#24324A" stroke-width="7" stroke-linecap="round"/>'
    };
    return `<svg class="secondary-svg ${type}" viewBox="0 0 120 140" role="img" aria-label="${type}">${shapes[type] || shapes.bird}</svg>`;
  };

  document.querySelectorAll(".olive-character[data-olive]").forEach(function (olive) {
    const state = olive.classList.contains("joyful") ? "joyful" : olive.classList.contains("thinking") ? "thinking" : "normal";
    olive.innerHTML = oliveSvg(state);
  });
  document.querySelectorAll("[data-olive-svg]").forEach(function (target) {
    target.innerHTML = oliveSvg(target.dataset.oliveSvg || "normal");
  });
  document.querySelectorAll("[data-character]").forEach(function (target) {
    target.innerHTML = characterSvg(target.dataset.character);
  });
  document.querySelectorAll(".brand-mark").forEach(function (target) {
    target.innerHTML = oliveSvg("normal");
  });
  const navIcons = {
    "🏠": '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="m6 23 18-16 18 16v18H29V29h-10v12H6z" fill="#4A90D9" stroke="#24324A" stroke-width="2" stroke-linejoin="round"/></svg>',
    "🌳": '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="17" cy="23" r="10" fill="#789D2D"/><circle cx="30" cy="18" r="12" fill="#6B8E23"/><circle cx="35" cy="29" r="10" fill="#789D2D"/><path d="M24 28v12M16 40h16" stroke="#8B4513" stroke-width="4" stroke-linecap="round"/></svg>',
    "📚": '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 11q8-4 16 2v27q-8-6-16-2zM40 11q-8-4-16 2v27q8-6 16-2z" fill="#4A90D9" stroke="#24324A" stroke-width="2"/><path d="M24 13v27" stroke="#fff" stroke-width="2"/></svg>',
    "⭐": '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="m24 5 5.8 11.8 13 1.9-9.4 9.2 2.2 13L24 34.8 12.4 41l2.2-13L5.2 18.7l13-1.9z" fill="#FFD700" stroke="#B88700" stroke-width="2"/></svg>',
    "⚙️": '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="m20 5 8 0 2 6 5 3 6-2 4 7-5 4v6l5 4-4 7-6-2-5 3-2 6h-8l-2-6-5-3-6 2-4-7 5-4v-6l-5-4 4-7 6 2 5-3z" fill="#6B8E23" stroke="#4D6C19" stroke-width="2"/><circle cx="24" cy="26" r="6" fill="#FFFDF7" stroke="#24324A" stroke-width="2"/></svg>'
  };
  document.querySelectorAll(".nav-item span").forEach(function (target) {
    if (navIcons[target.textContent.trim()]) target.innerHTML = navIcons[target.textContent.trim()];
  });

  const navActivePage = ["progress.html", "passport.html"].includes(page) ? "progress.html" : ["subjects.html", "semesters.html", "units.html", "lessons.html", "lesson.html"].includes(page) ? "subjects.html" : page === "settings.html" ? "settings.html" : "home.html";
  if (!document.querySelector(".bottom-nav") && page !== "index.html") {
    const nav = document.createElement("nav");
    nav.className = "bottom-nav";
    nav.setAttribute("aria-label", "التنقل الرئيسي");
    document.body.appendChild(nav);
  }
  document.querySelectorAll(".bottom-nav").forEach(function (nav) {
    nav.innerHTML = `<a class="nav-item ${navActivePage === 'home.html' ? 'active' : ''}" href="home.html"><span>🏠</span><small>الرئيسية</small></a><a class="nav-item ${navActivePage === 'subjects.html' ? 'active' : ''}" href="subjects.html"><span>📚</span><small>تعلّم</small></a><a class="nav-item ${navActivePage === 'progress.html' ? 'active' : ''}" href="progress.html"><span>🌳</span><small>البستان</small></a><a class="nav-item ${navActivePage === 'settings.html' ? 'active' : ''}" href="settings.html"><span>⚙️</span><small>الإعدادات</small></a>`;
  });
  document.querySelectorAll(".nav-item span").forEach(function (target) {
    if (navIcons[target.textContent.trim()]) target.innerHTML = navIcons[target.textContent.trim()];
  });

  const muteButton = document.createElement("button");
  muteButton.type = "button";
  muteButton.className = "mute-control";
  muteButton.setAttribute("aria-label", "كتم الصوت");
  muteButton.innerHTML = "<span>🔊</span><small>الصوت</small>";
  muteButton.addEventListener("click", function () {
    const muted = document.body.classList.toggle("muted");
    muteButton.innerHTML = muted ? "<span>🔇</span><small>مكتوم</small>" : "<span>🔊</span><small>الصوت</small>";
    muteButton.setAttribute("aria-label", muted ? "إلغاء كتم الصوت" : "كتم الصوت");
  });
  document.body.appendChild(muteButton);

  if (page === "home.html") {
    const main = document.querySelector("main.page-content");
    const orchardCard = document.querySelector(".orchard-card");
    if (main && orchardCard) {
      const festival = document.createElement("div");
      festival.className = "festival-banner embroidery-edge";
      festival.innerHTML = "<span>🌾</span><strong>مهرجان قطف الزيتون — أكتوبر</strong><span>🌾</span>";
      main.insertBefore(festival, orchardCard);
      const task = document.createElement("section");
      task.className = "weekly-task embroidery-edge";
      task.innerHTML = "<div class='task-icon'>🫒</div><div><p class='eyebrow'>مهمة هذا الأسبوع</p><h2>عدّ 5 حبات زيتون في مطبخك</h2><p>انظر حولك، عدّ بهدوء، ثم عد إلينا.</p></div><button class='task-done' type='button'>تم!</button>";
      main.insertBefore(task, main.querySelector(".section-heading"));
      task.querySelector(".task-done").addEventListener("click", function () { this.textContent = "تمت! ✓"; task.classList.add("completed"); });
      const listen = document.createElement("button");
      listen.type = "button";
      listen.className = "sound-listen";
      listen.textContent = "🔊 استمع";
      listen.setAttribute("aria-label", "استمع إلى تعليمات المهمة");
      task.querySelector("p:last-child").appendChild(listen);
      const mini = document.querySelector(".mini-orchard");
      if (mini) {
        ["bird", "bee", "turtle", "grandfather"].forEach(function (type, index) {
          const character = document.createElement("span");
          character.className = "secondary-character secondary-" + type;
          character.dataset.character = type;
          character.style.setProperty("--character-order", index);
          character.innerHTML = characterSvg(type);
          mini.appendChild(character);
        });
        const backdrop = document.createElement("div");
        backdrop.className = "palestine-orchard-svg";
        backdrop.innerHTML = `<svg viewBox="0 0 500 220" aria-label="تلال وبستان زيتون وشمس دافئة"><circle cx="410" cy="48" r="27" fill="#F5B041"/><path d="M0 160Q100 80 220 150T500 125V220H0z" fill="#B68C5A" opacity=".45"/><path d="M0 180Q110 110 260 170T500 145V220H0z" fill="#6B8E23" opacity=".55"/><path d="M345 168q8-70 42-91m-42 42q-34-24-51-4m59-19q31-26 48-8" stroke="#8B4513" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="389" cy="73" r="34" fill="#6B8E23"/><circle cx="363" cy="81" r="25" fill="#789D2D"/><circle cx="413" cy="84" r="25" fill="#789D2D"/></svg>`;
        mini.prepend(backdrop);
      }
    }
    document.querySelectorAll("[data-grade-card]").forEach(function (card) {
      card.addEventListener("click", function () {
        localStorage.setItem("selected-grade", card.dataset.gradeCard);
        document.querySelectorAll("[data-grade-card]").forEach(function (item) { item.classList.remove("selected"); });
        card.classList.add("selected");
        const picker = document.querySelector("#subject-picker");
        if (picker) picker.hidden = false;
        const label = document.querySelector("[data-selected-grade]");
        if (label) label.textContent = card.dataset.gradeCard;
        const start = document.querySelector("[data-start-learning]");
        if (start) { start.removeAttribute("aria-disabled"); start.classList.add("ready"); }
      });
    });
    document.querySelector("[data-change-grade]")?.addEventListener("click", function () { document.querySelector("#subject-picker").hidden = true; window.scrollTo({ top: 0, behavior: "smooth" }); });
  }

  if (["subjects.html", "semesters.html", "units.html", "lessons.html"].includes(page)) {
    const grade = new URLSearchParams(window.location.search).get("grade") || localStorage.getItem("selected-grade") || "1";
    const gradeNames = { "1": "الأول", "2": "الثاني", "3": "الثالث", "4": "الرابع" };
    document.querySelectorAll("[data-grade-label]").forEach(function (label, index) { label.textContent = document.querySelectorAll("[data-grade-label]").length > 1 && index === 1 ? gradeNames[grade] : grade; });
  }

  if (page === "subjects.html") {
    document.querySelectorAll("[data-subject]").forEach(function (subject) { subject.addEventListener("click", function () { localStorage.setItem("selected-subject", subject.dataset.subject); }); });
  }

  if (page === "semesters.html") {
    document.querySelectorAll("[data-semester]").forEach(function (semester) { semester.addEventListener("click", function () { localStorage.setItem("selected-semester", semester.dataset.semester); }); });
  }

  if (page === "units.html") {
    document.querySelectorAll("[data-unit]").forEach(function (unit) { unit.addEventListener("click", function () { localStorage.setItem("selected-unit", unit.dataset.unit); }); });
  }

  if (page === "progress.html") {
    const festivalSlot = document.querySelector(".orchard-festival-slot");
    if (festivalSlot) { festivalSlot.innerHTML = "<div class='festival-banner embroidery-edge'><span>🌾</span><strong>مهرجان قطف الزيتون — أكتوبر</strong><span>🌾</span></div>"; }
    const taskSlot = document.querySelector(".orchard-task-slot");
    if (taskSlot) { taskSlot.innerHTML = "<section class='weekly-task embroidery-edge'><div class='task-icon'>🫒</div><div><p class='eyebrow'>مهمة هذا الأسبوع</p><h2>عدّ 5 حبات زيتون في مطبخك</h2><p>المهمة التحفيزية هنا، بعد أن تنهي دروسك.</p></div><button class='task-done' type='button'>تم!</button></section>"; taskSlot.querySelector(".task-done").addEventListener("click", function () { this.textContent = "تمت! ✓"; taskSlot.querySelector(".weekly-task").classList.add("completed"); }); }
  }

  if (page === "celebration.html") {
    const heading = document.querySelector("h1");
    if (heading) heading.textContent = "زهرة جديدة في بستانك!";
  }

  if (page === "lesson.html") {
    const voiceHint = document.querySelector(".voice-hint");
    if (voiceHint) {
      const guide = document.createElement("span");
      guide.className = "lesson-olive-guide";
      guide.innerHTML = oliveSvg("normal");
      voiceHint.prepend(guide);
      const listen = document.createElement("button");
      listen.type = "button";
      listen.className = "sound-listen";
      listen.textContent = "🔊 استمع";
      listen.setAttribute("aria-label", "استمع إلى تعليمات الدرس");
      voiceHint.appendChild(listen);
    }
  }

  if (page === "progress.html") {
    const tree = document.querySelector(".big-tree");
    if (tree) { tree.innerHTML = oliveSvg("joyful"); tree.setAttribute("aria-label", "شجرة زيتون تنمو"); }
    const badges = document.querySelector(".badges");
    if (badges) { const passport = document.createElement("a"); passport.className = "passport-link primary-action"; passport.href = "passport.html"; passport.innerHTML = "افتح جواز الإتقان <span>←</span>"; badges.after(passport); }
  }

  if (!toggle && page !== "index.html" && page !== "home.html") {
    toggle = document.createElement("a");
    toggle.className = "home-toggle";
    toggle.dataset.homeToggle = "";
    toggle.setAttribute("aria-label", "بدّل الشاشة الرئيسية");
    toggle.innerHTML = "<span>⌂</span><small>جرّب البستان</small>";
    document.body.appendChild(toggle);
  }

  if (toggle) {
    const next = storedHome === "home.html" ? "subjects.html" : "home.html";
    toggle.href = next;
    toggle.querySelector("small").textContent = next === "home.html" ? "جرّب البستان" : "جرّب المواد";
    toggle.addEventListener("click", function () {
      localStorage.setItem("olive-home", next);
    });
  }

  document.querySelectorAll("[data-olive]").forEach(function (olive) {
    olive.addEventListener("click", function () {
      const face = olive.querySelector(".olive-face");
      olive.classList.toggle("thinking");
      if (face) face.textContent = olive.classList.contains("thinking") ? "·‿·" : "◡";
    });
  });

  const lessonSections = document.querySelectorAll("[data-section]");
  if (lessonSections.length && !lessonSections[0].querySelector("[data-next]")) {
    const nextButton = document.createElement("button");
    nextButton.type = "button";
    nextButton.className = "secondary-action big-action lesson-next-injected";
    nextButton.dataset.next = "";
    nextButton.innerHTML = "التالي <span>←</span>";
    lessonSections[0].appendChild(nextButton);
  }

  document.querySelectorAll("[data-next]").forEach(function (button) {
    button.addEventListener("click", function () {
      const sections = Array.from(document.querySelectorAll("[data-section]"));
      const current = sections.findIndex(function (section) { return section.classList.contains("active"); });
      if (current < sections.length - 1) {
        sections[current].classList.remove("active");
        sections[current + 1].classList.add("active");
        const progress = document.querySelectorAll(".lesson-progress span");
        progress.forEach(function (dot, index) { dot.classList.toggle("active", index === current + 1); dot.classList.toggle("done", index < current + 1); });
        const count = document.querySelector(".lesson-count");
        if (count) count.textContent = (current + 2) + "/" + sections.length;
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        window.location.href = "celebration.html";
      }
    });
  });

  document.querySelectorAll("[data-answer]").forEach(function (button) {
    button.addEventListener("click", function () {
      const feedback = document.querySelector("[data-feedback]");
      const correct = button.dataset.answer === "correct";
      document.querySelectorAll("[data-answer]").forEach(function (answer) { answer.style.borderColor = ""; answer.style.background = ""; });
      button.style.borderColor = correct ? "#6B8E23" : "#F5B041";
      button.style.background = correct ? "#EEF5E8" : "#FFF2D5";
      if (feedback) {
        feedback.textContent = correct ? "أحسنت! 🌟" : "لا بأس، جرب مرة أخرى 🌿";
        feedback.classList.toggle("wrong", !correct);
      }
    });
  });

  document.querySelectorAll("[data-setting]").forEach(function (control) {
    control.addEventListener("click", function () {
      const setting = control.dataset.setting;
      if (setting === "contrast") document.body.classList.toggle("high-contrast");
      if (setting === "motion") document.body.classList.toggle("low-motion");
      if (setting === "text") document.body.classList.toggle("large-text");
      if (setting === "sound") control.classList.toggle("on");
      if (control.classList.contains("switch")) control.classList.toggle("on");
    });
  });
})();

window.LessonGames = (function () {
  "use strict";

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (character) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
    });
  }

  function gameItems(item, count) {
    const safeCount = Math.max(0, Math.min(20, Number(count) || 0));
    if (!safeCount) return '<span class="game-empty-basket" aria-label="سلة فارغة">🧺</span>';
    return Array.from({ length: safeCount }, function () {
      return '<span class="game-object" aria-hidden="true">' + escapeHtml(item || "⭐") + "</span>";
    }).join("");
  }

  const interactiveTypes = [
    "build_city", "build_city_large", "place_value_blocks", "expanded_number", "interactive_scale",
    "multiplication_lab", "distribute_candy", "pizza_fraction", "perimeter_fence", "area_grass",
    "interactive_clock", "compare_numberline", "number_line_race", "rounding_slider", "number_sort",
    "addition_build", "subtraction_build", "regrouping_build", "operation_match", "line_ray_builder",
    "angle_rotate", "shape_builder", "triangle_connect", "geometry_review", "pictograph_builder",
    "data_table", "chart_builder"
  ];

  function interactiveMarkup(type, game, title, prompt) {
    const piece = function (value, label, icon) {
      return '<button type="button" class="interactive-piece" draggable="true" data-piece="' + escapeHtml(value) +
        '" aria-label="' + escapeHtml(label || value) + '"><svg viewBox="0 0 100 52" role="img" aria-label="' +
        escapeHtml(label || value) + '"><rect x="3" y="3" width="94" height="46" rx="10" fill="#FFF8DC" stroke="#B88340" stroke-width="3"/>' +
        '<text x="50" y="32" text-anchor="middle" textLength="82" lengthAdjust="spacingAndGlyphs" font-size="18" font-weight="800" fill="#24324A">' +
        escapeHtml(icon || value) + '</text></svg></button>';
    };
    const cityBuilding = function (place) {
      return '<svg class="city-building-icon" viewBox="0 0 64 72" aria-hidden="true"><path d="M5 67h54V28L32 7 5 28z" fill="#F2C879" stroke="#79562E" stroke-width="3"/><path d="M2 29 32 5l30 24" fill="#C96D4B" stroke="#79562E" stroke-width="3" stroke-linejoin="round"/><rect x="25" y="43" width="14" height="24" rx="2" fill="#8DB5D2"/><rect x="11" y="34" width="9" height="9" fill="#FFF6CE"/><rect x="44" y="34" width="9" height="9" fill="#FFF6CE"/><text x="32" y="39" text-anchor="middle" font-size="12" font-weight="800" fill="#24324A">' + escapeHtml(place.key) + '</text></svg>';
    };
    const pieces = (game.pieces || []).map(function (value) { return piece(value, value); }).join("");
    const targetValue = escapeHtml(game.targetValue || game.target || "");
    if (type === "expanded_number" || type === "regrouping_build") {
      const expected = game.order || [];
      return '<p class="game-prompt">' + prompt + '</p><p class="game-equation">' + escapeHtml(game.equation || "ابنِ العدد") +
        '</p><div class="tile-board ' + type + '"><div class="tile-supply">' + (game.pieces || []).map(function (value) {
          return piece(value, value);
        }).join("") + '</div><div class="tile-targets">' + expected.map(function (_, index) {
          return '<button type="button" class="tile-target" data-tile-target="' + index + '">منزلة ' + (index + 1) + '</button>';
        }).join("") + '</div></div><p class="game-feedback" role="status" aria-live="polite"></p>';
    }
    if (type === "build_city" || type === "build_city_large" || type === "place_value_blocks") {
      const places = game.places || (type === "build_city_large"
        ? [{ key: "10000", label: "عشرات الألوف", icon: "🏢" }, { key: "1000", label: "الألوف", icon: "🏬" }, { key: "100", label: "المئات", icon: "🏠" }, { key: "10", label: "العشرات", icon: "🏡" }, { key: "1", label: "الآحاد", icon: "🏘️" }]
        : [{ key: "1000", label: "الألوف", icon: "🏢" }, { key: "100", label: "المئات", icon: "🏬" }, { key: "10", label: "العشرات", icon: "🏠" }, { key: "1", label: "الآحاد", icon: "🏡" }]);
      if (type === "build_city") {
        const lots = places.map(function (place, index) {
          const center = 45 + index * 90;
          return '<g class="city-svg-lot" data-city-place="' + place.key + '" role="button" tabindex="0" aria-label="حي ' +
            escapeHtml(place.label) + '"><rect class="city-lot-card" x="' + (center - 41) + '" y="35" width="82" height="165" rx="15"/>' +
            '<path d="M' + (center - 25) + ' 96v-26l25-19 25 19v26z" fill="#F3CD84" stroke="#76502F" stroke-width="3"/>' +
            '<path d="m' + (center - 30) + ' 71 30-24 30 24" fill="#CF7650" stroke="#76502F" stroke-width="4" stroke-linejoin="round"/>' +
            '<rect x="' + (center - 6) + '" y="78" width="12" height="18" rx="2" fill="#90BED2"/>' +
            '<text class="city-lot-label" x="' + center + '" y="119" text-anchor="middle">' + escapeHtml(place.label) + '</text>' +
            '<text class="city-lot-count" x="' + center + '" y="140" text-anchor="middle" data-city-count="' + place.key + '">٠</text>' +
            '<g data-city-blocks="' + place.key + '" transform="translate(' + (center - 20) + ' 176)"></g></g>';
        }).join("");
        const supplies = places.map(function (place) {
          return '<button type="button" class="interactive-piece city-building-piece" draggable="true" data-piece="' + place.key +
            '" aria-label="مكعب خشبي بقيمة ' + place.key + '"><svg viewBox="0 0 70 58" role="img" aria-label="مكعب خشبي ' +
            place.key + '"><path d="m8 18 27-13 27 13-27 14z" fill="#E7B76B" stroke="#79562E" stroke-width="3"/>' +
            '<path d="M8 18v27l27 9V32z" fill="#B97943" stroke="#79562E" stroke-width="3"/>' +
            '<path d="M35 32v22l27-9V18z" fill="#D99A57" stroke="#79562E" stroke-width="3"/>' +
            '<text x="35" y="26" text-anchor="middle" font-size="12" font-weight="900" fill="#24324A">' + place.key + '</text></svg></button>';
        }).join("");
        return '<p class="game-prompt">' + prompt + '</p><div class="city-target">العدد المطلوب <strong>' + targetValue +
          '</strong></div><div class="city-scene"><svg class="city-ground-svg" viewBox="0 0 360 236" role="img" aria-label="أرض خضراء لبناء مدينة من مكعبات المنازل">' +
          '<rect width="360" height="236" rx="20" fill="#DFF4FF"/><circle cx="318" cy="27" r="15" fill="#FFE17A"/>' +
          '<path d="M0 94q70-19 140 0t140 0 80 0v142H0z" fill="#8BCB70"/><path d="M0 127q90-20 180 0t180 0v109H0z" fill="#72B95D"/>' +
          '<g class="city-success-mark" data-city-success aria-hidden="true"><circle cx="326" cy="58" r="21" fill="#4D9A42"/>' +
          '<path d="m315 58 8 8 15-17" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>' +
          lots + '</svg></div><p class="city-number">المجموع المبني: <strong data-city-number>٠</strong></p><div class="interactive-pieces city-block-supply">' +
          supplies + '</div><p class="game-feedback" role="status" aria-live="polite"></p>';
      }
      return '<p class="game-prompt">' + prompt + '</p><div class="city-target">العدد المطلوب <strong>' + targetValue +
        '</strong></div><div class="city-ground" data-city-ground>' + places.map(function (place) {
          return '<button type="button" class="city-lot" data-city-place="' + place.key + '"><span>' + cityBuilding(place) +
            '</span><strong>' + place.label + '</strong><small data-city-count="' + place.key + '">٠</small></button>';
        }).join("") + '</div><p class="city-number">العدد الذي بنيته: <strong data-city-number>٠</strong></p><div class="interactive-pieces">' +
        places.map(function (place) {
          return '<button type="button" class="interactive-piece city-building-piece" draggable="true" data-piece="' + place.key +
            '" aria-label="' + escapeHtml(place.label) + '">' + cityBuilding(place) + '<strong>' + place.key + '</strong></button>';
        }).join("") +
        '</div><p class="game-feedback" role="status" aria-live="polite"></p>';
    }
    if (type === "interactive_scale") {
      const target = Number(game.targetValue || 125);
      const referenceBoxes = Number(game.referenceBoxes || 0);
      const referenceValue = Number(game.boxValue || 1000);
      const rightBoxes = Array.from({ length: referenceBoxes }, function (_, index) {
        return '<g data-scale-reference-box transform="translate(' + (186 + index * 15) + ' 81)"><rect width="13" height="20" rx="2" fill="#D99A57" stroke="#79562E" stroke-width="2"/>' +
          '<text x="6.5" y="13" text-anchor="middle" textLength="10" lengthAdjust="spacingAndGlyphs" font-size="7" font-weight="800" fill="#24324A">' +
          escapeHtml(referenceValue) + '</text></g>';
      }).join("");
      return '<p class="game-prompt">' + prompt + '</p><div class="scale-target">الوزن المطلوب <strong>' + targetValue +
        '</strong></div><div class="scale-scene"><svg class="scale-svg" viewBox="0 0 300 180" role="img" aria-label="ميزان بكفتين قابل للاتزان">' +
        '<path d="M150 91 113 165h74z" fill="#D39A42" stroke="#9D6B2F" stroke-width="3"/><g data-scale-beam transform="rotate(' +
        Math.max(-18, Math.min(18, target / 8)) + ' 150 40)"><rect x="35" y="31" width="230" height="15" rx="7" fill="#8B5E3C"/>' +
        '<path d="M65 45 45 102M85 45 105 102M215 45 195 102M235 45 255 102" stroke="#79562E" stroke-width="3"/>' +
        '<path d="M35 102Q75 141 115 102zM185 102Q225 141 265 102z" fill="#FFF4D8" stroke="#B88340" stroke-width="4"/>' +
        '<g data-scale-pan><text x="75" y="122" text-anchor="middle" font-size="15" font-weight="700" fill="#24324A">أوزانك</text>' +
        '<text x="75" y="143" text-anchor="middle" font-size="17" font-weight="800" fill="#24324A" data-scale-total>٠</text>' +
        '<g data-scale-weights></g></g>' +
        '<text x="225" y="122" text-anchor="middle" font-size="15" font-weight="700" fill="#24324A">الوزن</text>' +
        (referenceBoxes ? '<text x="225" y="145" text-anchor="middle" font-size="13" font-weight="800" fill="#24324A">' +
          referenceBoxes + ' × ' + referenceValue + '</text>' + rightBoxes :
          '<text x="225" y="145" text-anchor="middle" font-size="19" font-weight="800" fill="#24324A">' + targetValue + '</text>') +
        '</g><circle cx="150" cy="40" r="8" fill="#F2C879" stroke="#79562E" stroke-width="3"/>' +
        '<g class="scene-success-mark" data-scale-success aria-hidden="true"><circle cx="150" cy="15" r="14" fill="#4D9A42"/>' +
        '<path d="m143 15 5 5 9-11" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g></svg></div><div class="interactive-pieces">' + pieces +
        '</div><p class="game-feedback" role="status" aria-live="polite"></p>';
    }
    if (type === "multiplication_lab") {
      return '<p class="game-prompt">' + prompt + '</p><div class="lab-scene"><div class="lab-bags">' +
        Array.from({ length: Number(game.bags) || 3 }, function (_, index) {
          return '<button type="button" class="lab-bag" draggable="true" data-lab-bag="' + index + '"><svg viewBox="0 0 64 64" role="img" aria-label="كيس به ' +
            escapeHtml(game.perBag || 10) + ' كرات"><path d="M22 14q10-10 20 0l8 9 5 31H9l5-31z" fill="#C98552" stroke="#79562E" stroke-width="4"/>' +
            '<path d="M22 16q10 8 20 0m-16-2q2-9 12 0" fill="none" stroke="#79562E" stroke-width="4" stroke-linecap="round"/>' +
            '<circle cx="23" cy="37" r="4" fill="#F5D46F"/><circle cx="33" cy="42" r="4" fill="#F5D46F"/><circle cx="42" cy="35" r="4" fill="#F5D46F"/></svg><small>' +
            escapeHtml(game.perBag || 10) + ' كرات</small></button>';
        }).join("") + '</div><div class="lab-tube" data-lab-tube><span>🧪</span><strong data-lab-total>٠</strong><small>كرة</small></div></div><p class="game-equation">' +
        escapeHtml(game.bags || 3) + ' × ' + escapeHtml(game.perBag || 10) + ' = <span data-lab-answer>؟</span></p><p class="game-feedback" role="status" aria-live="polite"></p>';
    }
    if (type === "distribute_candy") {
      return '<p class="game-prompt">' + prompt + '</p><p class="game-equation">' + escapeHtml(game.total || 12) + ' حلوى ÷ ' +
        escapeHtml(game.groups || 3) + ' أطباق</p><div class="candy-pool">' + Array.from({ length: Number(game.total) || 12 }, function (_, index) {
          return '<button type="button" class="candy" draggable="true" data-candy="' + index + '" aria-label="حلوى ' + (index + 1) +
            '"><svg viewBox="0 0 64 40" role="img" aria-label="قطعة حلوى"><path d="m18 10-13-7 4 14-4 14 13-7m28-14 13-7-4 14 4 14-13-7" fill="#EF9BB0" stroke="#B95270" stroke-width="3" stroke-linejoin="round"/>' +
            '<rect x="16" y="8" width="32" height="24" rx="10" fill="#F6B7C7" stroke="#B95270" stroke-width="3"/></svg></button>';
        }).join("") + '</div><div class="candy-plates">' + Array.from({ length: Number(game.groups) || 3 }, function (_, index) {
          return '<button type="button" class="candy-plate" data-candy-plate="' + index + '">🍽️<strong>طبق ' + (index + 1) +
            '</strong><span data-candy-count="' + index + '">٠</span><small data-candy-items="' + index + '"></small></button>';
        }).join("") + '</div><p class="game-feedback" role="status" aria-live="polite"></p>';
    }
    if (type === "pizza_fraction") {
      return '<p class="game-prompt">' + prompt + '</p><div class="pizza-scene"><svg class="pizza" role="button" tabindex="0" aria-label="اضغط لتقطيع البيتزا" data-pizza viewBox="0 0 200 200">' +
        '<circle cx="100" cy="100" r="88" fill="#F3C75B" stroke="#C98532" stroke-width="16"/><circle cx="100" cy="100" r="73" fill="none" stroke="#FFE89A" stroke-width="7"/>' +
        '<circle cx="69" cy="63" r="9" fill="#C94A3C"/><circle cx="128" cy="58" r="9" fill="#C94A3C"/><circle cx="143" cy="112" r="9" fill="#C94A3C"/>' +
        '<circle cx="90" cy="143" r="9" fill="#C94A3C"/><circle cx="57" cy="110" r="9" fill="#C94A3C"/>' +
        '<line data-pizza-cut="0" x1="100" y1="12" x2="100" y2="188"/><line data-pizza-cut="1" x1="12" y1="100" x2="188" y2="100"/>' +
        '<line data-pizza-cut="2" x1="38" y1="38" x2="162" y2="162"/><line data-pizza-cut="3" x1="162" y1="38" x2="38" y2="162"/></svg>' +
        '<strong data-pizza-result>بيتزا كاملة</strong><button type="button" class="knife-tool" data-pizza-knife>🔪 اسحب السكين أو اضغط البيتزا</button></div>' +
        '<p class="game-feedback" role="status" aria-live="polite"></p>';
    }
    if (type === "perimeter_fence") {
      return '<p class="game-prompt">' + prompt + '</p><div class="fence-board"><div class="fence-plot"><svg class="fence-shape" viewBox="0 0 240 160" role="img" aria-label="بيت داخل قطعة أرض مستطيلة">' +
        '<rect x="24" y="18" width="192" height="124" rx="8" fill="#E8F1D8" stroke="#B88340" stroke-width="5" stroke-dasharray="9 7"/>' +
        '<path d="M78 83 120 48l42 35v43H78z" fill="#F2C879" stroke="#79562E" stroke-width="4"/><path d="m69 84 51-44 51 44" fill="#C96D4B" stroke="#79562E" stroke-width="5" stroke-linejoin="round"/>' +
        '<rect x="111" y="99" width="18" height="27" fill="#8DB5D2" stroke="#79562E" stroke-width="3"/></svg><div class="fence-edges">' +
        ['top', 'right', 'bottom', 'left'].map(function (side) {
          return '<button type="button" class="fence-edge" data-fence-edge="' + side + '" aria-label="ضع سياجاً على الجانب ' + side + '">' +
            '<svg viewBox="0 0 42 34" aria-hidden="true"><path d="M5 26V9m11 17V6m10 20V6m11 20V9M3 15h36M3 24h36" fill="none" stroke="#875B32" stroke-width="3" stroke-linecap="round"/></svg></button>';
        }).join("") + '</div></div></div><div class="interactive-pieces">' + piece("fence", "قطعة سياج", "🪵 سياج") +
        '</div><p class="fence-count">قطع السياج: <strong data-fence-count>٠/٤</strong></p><p class="game-feedback" role="status" aria-live="polite"></p>';
    }
    if (type === "area_grass") {
      const cells = Number(game.rows || 3) * Number(game.columns || 4);
      return '<p class="game-prompt">' + prompt + '</p><div class="grass-board" style="--grass-columns:' + Number(game.columns || 4) + '">' +
        Array.from({ length: cells }, function (_, index) { return '<button type="button" class="grass-cell" data-grass-cell="' + index + '">🟫</button>'; }).join("") +
        '</div><p class="grass-count">مساحة العشب: <strong data-grass-count>٠</strong> مربعات</p><p class="game-feedback" role="status" aria-live="polite"></p>';
    }
    if (type === "interactive_clock") {
      return '<p class="game-prompt">' + prompt + '</p><div class="clock-target">اضبط الساعة على <strong>' + escapeHtml(game.targetHour || 3) +
        ':' + String(game.targetMinute ?? 30).padStart(2, "0") + '</strong></div><div class="clock-setting-board"><svg class="analog-clock interactive-clock" data-interactive-clock viewBox="0 0 200 200" role="img" aria-label="ساعة بعقارب قابلة للتحريك">' +
        '<circle cx="100" cy="100" r="94" fill="#FFFDF7" stroke="#6B8E23" stroke-width="6"/>' +
        Array.from({ length: 12 }, function (_, index) {
          const radians = (index * 30 - 90) * Math.PI / 180;
          return '<text class="clock-number" x="' + (100 + 72 * Math.cos(radians)) + '" y="' + (100 + 72 * Math.sin(radians)) +
            '" text-anchor="middle" dominant-baseline="middle">' + (index === 0 ? 12 : index) + '</text>';
        }).join("") + '<line class="clock-hand clock-hour-hand" data-hand="hour" x1="100" y1="100" x2="100" y2="66" transform="rotate(0 100 100)"/>' +
        '<line class="clock-hand clock-minute-hand" data-hand="minute" x1="100" y1="100" x2="100" y2="40" transform="rotate(0 100 100)"/>' +
        '<circle class="clock-center" cx="100" cy="100" r="6"/></svg>' +
        '<strong class="clock-digital" data-clock-display>12:00</strong></div><p class="game-hint">اسحب العقربين مباشرة على الساعة.</p><p class="game-feedback" role="status" aria-live="polite"></p>';
    }
    if (type === "rounding_slider" || type === "subtraction_build" || type === "regrouping_build" || type === "compare_numberline" || type === "number_line_race" || type === "angle_rotate") {
      const min = Number(game.min ?? 0), max = Number(game.max ?? 100);
      const initialValue = Number(game.start ?? min);
      const markerX = 20 + (max === min ? 0 : (initialValue - min) / (max - min) * 260);
      return '<p class="game-prompt">' + prompt + '</p><div class="dial-scene"><strong class="dial-value" data-dial-value>' +
        escapeHtml(game.start ?? min) + '</strong>' + (type === "angle_rotate"
          ? '<svg class="angle-preview" viewBox="0 0 120 100" role="img" aria-label="زاوية قابلة للتدوير"><path d="M20 78h80" stroke="#A8B5C4" stroke-width="3" stroke-dasharray="5 5"/><g data-angle-preview><path d="M20 78h75M20 78 73 25" stroke="#4A90D9" stroke-width="6" stroke-linecap="round"/><path d="M43 78a23 23 0 0 0-7-17" fill="none" stroke="#C98532" stroke-width="3"/></g></svg>'
          : '<svg class="dial-visual" viewBox="0 0 300 70" role="img" aria-label="خط أعداد تفاعلي"><line x1="20" y1="35" x2="280" y2="35" stroke="#4A90D9" stroke-width="5" stroke-linecap="round"/>' +
            Array.from({ length: 11 }, function (_, index) {
              const x = 20 + index * 26;
              return '<line x1="' + x + '" y1="26" x2="' + x + '" y2="45" stroke="#52647C" stroke-width="2"/>';
            }).join("") + '<circle cx="' + markerX + '" cy="35" r="9" fill="#F5B041" stroke="#24324A" stroke-width="2" data-dial-marker/></svg>') +
        '<input type="range" min="' + min + '" max="' + max + '" step="' + Number(game.step || 1) + '" value="' +
        Number(game.start ?? min) + '" data-dial-input aria-label="' + prompt + '">' +
        '<div class="dial-labels"><span>' + min + '</span><span>' + max + '</span></div><p>' + escapeHtml(game.instruction || "حرّك المؤشر إلى الموضع المطلوب.") +
        '</p><button type="button" class="interactive-check" data-interactive-check>تحقق</button></div><p class="game-feedback" role="status" aria-live="polite"></p>';
    }
    if (type === "geometry_review") {
      const shapeSlots = [
        { name: "مربع", kind: "square", svg: '<rect x="24" y="14" width="72" height="72" rx="4"/>' },
        { name: "مستطيل", kind: "rectangle", svg: '<rect x="14" y="28" width="92" height="46" rx="4"/>' },
        { name: "مثلث", kind: "triangle", svg: '<path d="M60 13 106 88H14z"/>' }
      ];
      return '<p class="game-prompt">' + prompt + '</p><div class="shape-gallery">' + shapeSlots.map(function (shape, index) {
        return '<button type="button" class="shape-card" data-shape-target="' + index + '"><svg viewBox="0 0 120 100" role="img" aria-label="' +
          shape.name + '">' + shape.svg + '</svg><span data-shape-label>اسحب الاسم هنا</span></button>';
      }).join("") + '</div><div class="shape-name-pool">' + (game.pieces || shapeSlots.map(function (shape) { return shape.name; })).map(function (value) {
        return piece(value, value);
      }).join("") + '</div><p class="game-feedback" role="status" aria-live="polite"></p>';
    }
    if (type === "number_sort" || type === "addition_build" || type === "operation_match") {
      const slots = game.order || game.pieces || [];
      return '<p class="game-prompt">' + prompt + '</p><div class="tile-board"><div class="tile-supply">' +
        (game.pieces || []).map(function (value) { return piece(value, value); }).join("") + '</div><div class="tile-targets">' +
        slots.map(function (_, index) { return '<button type="button" class="tile-target" data-tile-target="' + index + '">ضع هنا</button>'; }).join("") +
        '</div></div><p class="game-feedback" role="status" aria-live="polite"></p>';
    }
    if (type === "line_ray_builder" || type === "triangle_connect") {
      if (type === "triangle_connect") {
        const sides = [
          "M55 150 160 35",
          "M160 35 265 150",
          "M265 150 55 150"
        ];
        return '<p class="game-prompt">' + prompt + '</p><div class="triangle-workshop"><svg class="triangle-board" viewBox="0 0 320 205" role="img" aria-label="لوحة بناء مثلث من ثلاثة أعواد خشبية">' +
          '<rect x="5" y="5" width="310" height="195" rx="20" fill="#F3E2C6"/><path d="M18 178h284" stroke="#D3B184" stroke-width="4" stroke-linecap="round"/>' +
          sides.map(function (side, index) {
            return '<g class="triangle-side" data-rod-slot="' + index + '" role="button" tabindex="0" aria-label="ضع عوداً على الضلع ' + (index + 1) + '">' +
              '<path class="triangle-side-guide" d="' + side + '"/><path class="triangle-side-hit" d="' + side + '"/><path class="triangle-built-rod" d="' + side + '"/></g>';
          }).join("") +
          '<circle class="triangle-vertex" cx="55" cy="150" r="11"/><circle class="triangle-vertex" cx="160" cy="35" r="11"/><circle class="triangle-vertex" cx="265" cy="150" r="11"/>' +
          '<g class="triangle-success-mark" data-triangle-success aria-hidden="true"><circle cx="284" cy="30" r="18" fill="#4D9A42"/>' +
          '<path d="m275 30 6 6 12-14" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g></svg>' +
          '<div class="wood-rod-supply" aria-label="أعواد خشبية للسحب">' + [0, 1, 2].map(function (index) {
            return '<button type="button" class="wood-rod" draggable="true" data-wood-rod="' + index + '" data-piece="rod-' + index +
              '" aria-label="عود خشبي ' + (index + 1) + '"><svg viewBox="0 0 110 30" aria-hidden="true"><path d="M10 15h90" stroke="#9A6138" stroke-width="13" stroke-linecap="round"/>' +
              '<path d="M15 11h80" stroke="#D7A36A" stroke-width="3" stroke-linecap="round"/><circle cx="12" cy="15" r="5" fill="#E0B37A"/>' +
              '<circle cx="98" cy="15" r="5" fill="#7B492C"/></svg></button>';
          }).join("") + '</div></div><p class="triangle-build-count">الأضلاع المكتملة: <strong data-triangle-count>٠/٣</strong></p>' +
          '<p class="game-feedback" role="status" aria-live="polite"></p>';
      }
      if (game.scene === "road") {
        return '<p class="game-prompt">' + prompt + '</p><div class="road-scene"><svg class="road-map" viewBox="0 0 320 220" role="img" aria-label="خريطة طريق مستقيم وطريق منحني بين البيت والمدرسة">' +
          '<rect width="320" height="220" rx="18" fill="#DFF2FF"/><circle cx="270" cy="32" r="18" fill="#FFE17A"/>' +
          '<path d="M0 126q80-24 160 0t160 0v94H0z" fill="#9BCB79"/><path d="M0 177q80-18 160 0t160 0" fill="none" stroke="#82B45F" stroke-width="3"/>' +
          '<path d="M73 91H252" stroke="#77818A" stroke-width="28" stroke-linecap="round"/><path d="M73 91H252" stroke="#FFF1B6" stroke-width="3" stroke-dasharray="14 12"/>' +
          '<path d="M73 146Q155 204 252 146" fill="none" stroke="#77818A" stroke-width="28" stroke-linecap="round"/>' +
          '<path d="M73 146Q155 204 252 146" fill="none" stroke="#FFF1B6" stroke-width="3" stroke-dasharray="14 12"/>' +
          '<path class="road-hit-target" data-road-route="straight" d="M73 91H252"/><path class="road-hit-target" data-road-route="curved" d="M73 146Q155 204 252 146"/>' +
          '<path d="m18 73 28-23 28 23v32H18z" fill="#F3CD84" stroke="#76502F" stroke-width="3"/><path d="m12 74 34-28 34 28" fill="#CF7650" stroke="#76502F" stroke-width="5"/>' +
          '<rect x="39" y="82" width="15" height="23" fill="#90BED2"/><text x="46" y="121" text-anchor="middle" font-size="12" font-weight="800" fill="#24324A">البيت</text>' +
          '<path d="M252 62h48v43h-48z" fill="#F8F5E9" stroke="#52647C" stroke-width="3"/><path d="M246 62h60l-8-13h-44z" fill="#E97B67"/>' +
          '<rect x="261" y="72" width="10" height="12" fill="#9CD3E8"/><rect x="278" y="72" width="10" height="12" fill="#9CD3E8"/>' +
          '<rect x="270" y="88" width="12" height="17" fill="#C88D55"/><text x="276" y="121" text-anchor="middle" font-size="12" font-weight="800" fill="#24324A">المدرسة</text>' +
          '<text x="160" y="73" text-anchor="middle" font-size="11" font-weight="800" fill="#24324A">مستقيم</text>' +
          '<text x="160" y="207" text-anchor="middle" font-size="11" font-weight="800" fill="#24324A">منحني</text>' +
          '<g class="road-success-mark" data-road-success aria-hidden="true"><circle cx="292" cy="25" r="17" fill="#4D9A42"/><path d="m284 25 6 6 11-13" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g></svg>' +
          '<button type="button" class="road-car" data-road-car aria-label="اسحب السيارة من البيت إلى المدرسة"><svg viewBox="0 0 90 55" role="img" aria-label="سيارة صغيرة">' +
          '<path d="M12 34 18 20q3-7 11-7h27q7 0 12 7l8 14v10H12z" fill="#F28C55" stroke="#77482F" stroke-width="3"/>' +
          '<path d="m28 17-5 12h38l-8-12z" fill="#BCE4F3" stroke="#77482F" stroke-width="2"/>' +
          '<circle cx="27" cy="44" r="8" fill="#35445C"/><circle cx="63" cy="44" r="8" fill="#35445C"/>' +
          '<circle cx="27" cy="44" r="3" fill="#E6EDF2"/><circle cx="63" cy="44" r="3" fill="#E6EDF2"/></svg></button></div>' +
          '<p class="game-feedback" role="status" aria-live="polite"></p>';
      }
      const points = game.points || [[40, 130], [150, 40], [260, 130]];
      const guide = type === "triangle_connect"
        ? '<polyline class="connect-guide" points="' + points.map(function (point) { return point.join(","); }).join(" ") + " " + points[0].join(",") + '"/>'
        : '<line class="connect-guide" x1="' + points[0][0] + '" y1="' + points[0][1] + '" x2="' + points[points.length - 1][0] + '" y2="' + points[points.length - 1][1] + '"/>';
      return '<p class="game-prompt">' + prompt + '</p><div class="connect-board" data-connect-board><svg viewBox="0 0 300 180" role="img" aria-label="' +
        (type === "triangle_connect" ? "مثلث بثلاثة رؤوس قابلة للتوصيل" : "مستقيم بنقاط قابلة للتوصيل") + '">' + guide +
        '<line data-connect-line="0"></line><line data-connect-line="1"></line><line data-connect-line="2"></line>' +
        points.map(function (point, index) {
          return '<circle class="connect-point" data-connect-point="' + index + '" cx="' + point[0] + '" cy="' + point[1] +
            '" r="14" role="button" tabindex="0" aria-label="الرأس ' + (index + 1) + '"><title>الرأس ' + (index + 1) + '</title></circle>';
        }).join("") + '</svg></div><p class="connect-instruction">المس نقطة ثم النقطة التالية لرسم ضلع.</p><p class="game-feedback" role="status" aria-live="polite"></p>';
    }
    if (type === "shape_builder") {
      const count = Number(game.cells || 12);
      const columns = Number(game.columns || 4);
      const rows = Math.ceil(count / columns);
      return '<p class="game-prompt">' + prompt + '</p><svg class="shape-build-svg" viewBox="0 0 ' + columns * 60 + " " + rows * 60 +
        '" role="img" aria-label="شبكة مربعات وحدة لبناء الأشكال">' + Array.from({ length: count }, function (_, index) {
          return '<rect class="shape-build-cell" data-shape-cell="' + index + '" x="' + index % columns * 60 + '" y="' +
            Math.floor(index / columns) * 60 + '" width="60" height="60" role="button" tabindex="0" aria-label="مربع وحدة ' + (index + 1) + '"/>';
        }).join("") + '</svg><p>المربعات المستخدمة: <strong data-shape-count>٠</strong></p><p class="game-feedback" role="status" aria-live="polite"></p>';
    }
    if (type === "pictograph_builder" || type === "chart_builder" || type === "data_table") {
      const rows = game.rows || [{ label: "تفاح", icon: "🍎", value: 3 }, { label: "موز", icon: "🍌", value: 2 }, { label: "عنب", icon: "🍇", value: 4 }];
      const fruitSvg = function (row) {
        const label = String(row.label || "");
        const isOlive = label.includes("زيتون") || row.icon === "🫒";
        const isOrange = label.includes("برتقال") || row.icon === "🍊";
        const shape = isOlive
          ? '<ellipse cx="32" cy="38" rx="18" ry="12" transform="rotate(-28 32 38)" fill="#788B35"/><path d="M30 25q3-15 17-17m-5 5q9-8 17-2" fill="none" stroke="#4F712B" stroke-width="4" stroke-linecap="round"/>'
          : isOrange
            ? '<circle cx="32" cy="37" r="20" fill="#F39A32" stroke="#C56D20" stroke-width="3"/><path d="M32 17q1-12 13-13m-8 12q-7-8-15-5" fill="#79A34D" stroke="#557A34" stroke-width="3"/>'
            : '<path d="M32 19q-17-15-23 4-6 19 23 34 29-15 23-34-6-19-23-4z" fill="#9562A5" stroke="#674478" stroke-width="3"/><path d="M32 19q-1-12 10-16" fill="none" stroke="#5E813D" stroke-width="4"/>';
        return '<svg viewBox="0 0 64 64" role="img" aria-label="' + escapeHtml(label) + '">' + shape + '</svg>';
      };
      const total = rows.reduce(function (sum, row) { return sum + Math.max(0, Number(row.value) || 0); }, 0);
      const targets = rows.map(function (row, index) {
        const isChart = type === "chart_builder";
        const graphic = isChart
          ? '<svg viewBox="0 0 120 100" role="img" aria-label="عمود بيانات ' + escapeHtml(row.label) + '"><path d="M15 82h90M22 22v60" fill="none" stroke="#64748B" stroke-width="3"/><path d="M22 62h82M22 42h82M22 22h82" fill="none" stroke="#D7DEE7" stroke-width="2"/><rect x="45" y="70" width="36" height="12" rx="4" fill="#74A9D6" data-chart-bar="' + index + '"/><text x="63" y="61" text-anchor="middle" font-size="13" font-weight="800" fill="#24324A" data-harvest-count="' + index + '">٠</text></svg>'
          : '<svg viewBox="0 0 120 96" role="img" aria-label="سلة ' + escapeHtml(row.label) + '"><path d="M18 37h84l-9 48H27z" fill="#D6A75F" stroke="#875B32" stroke-width="4" stroke-linejoin="round"/><path d="M13 38h94M35 42l5 39m18-39v39m18-39-5 39" fill="none" stroke="#875B32" stroke-width="4" stroke-linecap="round"/><text x="60" y="31" text-anchor="middle" font-size="17" font-weight="800" fill="#24324A" data-harvest-count="' + index + '">٠</text></svg>';
        return '<div class="harvest-target-card"><div class="harvest-basket" data-harvest-basket="' + index +
          '" role="button" tabindex="0" aria-label="سلة ' + escapeHtml(row.label) + '">' + graphic +
          '<div class="harvest-basket-items" data-harvest-items="' + index + '"></div><strong>' +
          escapeHtml(row.label) + '</strong></div></div>';
      }).join("");
      let fruitIndex = 0;
      const fruitPool = rows.map(function (row, groupIndex) {
        return Array.from({ length: Math.max(0, Number(row.value) || 0) }, function () {
          const index = fruitIndex++;
          return '<button type="button" class="harvest-fruit" draggable="true" data-harvest-fruit="' + index +
            '" data-harvest-group="' + groupIndex + '" aria-label="ثمرة ' + escapeHtml(row.label) + '">' + fruitSvg(row) + '</button>';
        }).join("");
      }).join("");
      return '<p class="game-prompt">' + prompt + '</p><div class="harvest-board ' + (type === "chart_builder" ? "harvest-chart" : "") +
        '" data-harvest-total="' + total + '"><div class="harvest-targets">' + targets +
        '</div><p class="harvest-pool-label">اسحب كل ثمرة إلى سلتها المناسبة</p><div class="harvest-fruit-pool">' + fruitPool +
        '</div></div><p class="game-feedback" role="status" aria-live="polite"></p>';
    }
    return '<p class="game-prompt">' + prompt + '</p><p class="game-feedback" role="status" aria-live="polite"></p>';
  }

  function render(lesson) {
    const game = lesson.game || {};
    const type = lesson.gameType || game.gameType;
    const title = escapeHtml(game.title || "لعبة الدرس");
    const prompt = escapeHtml(game.prompt || game.title || "جرّب اللعبة");
    let activity = "";

    if (interactiveTypes.includes(type)) {
      activity = interactiveMarkup(type, game, title, prompt);
      return '<div class="lesson-game interactive-game" data-game-root data-game-type="' + escapeHtml(type) + '"><h2 class="game-title">' +
        title + "</h2>" + activity + "</div>";
    }

    if (type === "counting") {
      const options = game.options || [];
      const visual = game.visual
        ? '<span class="game-visual-text" aria-hidden="true">' + escapeHtml(game.visual) + "</span>"
        : gameItems(game.item, game.displayCount ?? game.count);
      activity = '<p class="game-prompt">' + prompt + '</p><div class="counting-items" role="img" aria-label="' + prompt + '">' +
        visual +
        '</div><div class="game-answer-options">' + options.map(function (option) {
          return '<button type="button" class="game-choice" data-count-answer="' + escapeHtml(option) + '">' + escapeHtml(option) + "</button>";
        }).join("") + '</div><p class="game-feedback" role="status" aria-live="polite"></p>';
    } else if (type === "drag-drop") {
      const hasGroups = Number.isFinite(Number(game.leftCount)) && Number.isFinite(Number(game.rightCount));
      const groups = hasGroups
        ? '<div class="operation-groups"><div class="operation-group" aria-label="' + escapeHtml(game.leftCount) + ' عناصر">' + gameItems(game.item, game.leftCount) +
          '</div><strong class="operation-sign">' + escapeHtml(game.operator || "+") + '</strong><div class="operation-group" aria-label="' +
          escapeHtml(game.rightCount) + ' عناصر">' + gameItems(game.item, game.rightCount) + "</div></div>"
        : "";
      const equation = game.equation ? '<p class="game-equation">' + escapeHtml(game.equation) + "</p>" : "";
      activity = '<p class="game-prompt">' + prompt + '</p>' + equation + groups +
        '<button type="button" class="game-drop-zone" data-drop-target><span>' + escapeHtml(game.target || "صندوق الإجابة") +
        '</span><strong data-drop-result>اسحب الإجابة إلى هنا</strong></button><div class="game-answer-options">' +
        (game.options || []).map(function (option) {
          const label = game.choiceItem
            ? '<span class="game-choice-items">' + gameItems(game.choiceItem, option) + "</span>"
            : escapeHtml(option);
          return '<button type="button" class="game-choice game-draggable" aria-label="الإجابة ' + escapeHtml(option) + '" draggable="true" data-drag-choice="' + escapeHtml(option) + '">' + label + "</button>";
        }).join("") + '</div><p class="game-feedback" role="status" aria-live="polite"></p>';
    } else if (type === "matching") {
      const pairs = game.pairs || [];
      activity = '<p class="game-prompt">' + prompt + '</p><div class="matching-board"><div class="matching-column"><h3>' +
        escapeHtml(game.leftLabel || "طابق") + "</h3>" + pairs.map(function (pair, index) {
          return '<button type="button" class="game-choice matching-choice" data-match-side="left" data-match-index="' + index + '">' + escapeHtml(pair.left) + "</button>";
        }).join("") + '</div><div class="matching-column"><h3>' + escapeHtml(game.rightLabel || "مع") + "</h3>" +
        pairs.map(function (pair, index) {
          return '<button type="button" class="game-choice matching-choice" data-match-side="right" data-match-index="' + index + '">' + escapeHtml(pair.right) + "</button>";
        }).join("") + '</div></div><p class="game-feedback" role="status" aria-live="polite"></p>';
    } else if (type === "sorting") {
      const order = game.order || [];
      activity = '<p class="game-prompt">' + prompt + '</p><div class="sorting-options">' + (game.items || []).map(function (item) {
        return '<button type="button" class="game-choice game-draggable" draggable="true" data-sort-choice="' + escapeHtml(item) + '">' + escapeHtml(item) + "</button>";
      }).join("") + '</div><div class="sorting-slots">' + order.map(function (_, index) {
        return '<button type="button" class="sorting-slot" data-sort-slot="' + index + '"' + (index ? " disabled" : "") + ">المكان " + (index + 1) + "</button>";
      }).join("") + '</div><p class="game-feedback" role="status" aria-live="polite"></p>';
    } else if (type === "farm_harvest" || type === "bus_loading") {
      const isBus = type === "bus_loading";
      const leftIcon = game.leftIcon || game.leftItem || (isBus ? "🚌" : "🌳");
      const rightIcon = game.rightIcon || game.rightItem || (isBus ? "🚍" : "🌳");
      const sceneClass = isBus ? "bus-loading-scene" : "farm-harvest-scene";
      activity = '<p class="game-prompt">' + prompt + '</p><div class="story-board ' + sceneClass + '">' +
        '<div class="story-source"><span class="story-icon">' + escapeHtml(leftIcon) + '</span><strong>' + escapeHtml(game.leftLabel || "المجموعة الأولى") +
        '</strong><b>' + escapeHtml(game.leftValue) + '</b></div><strong class="story-operator">' + escapeHtml(game.operator || "+") +
        '</strong><div class="story-source"><span class="story-icon">' + escapeHtml(rightIcon) + '</span><strong>' + escapeHtml(game.rightLabel || "المجموعة الثانية") +
        '</strong><b>' + escapeHtml(game.rightValue) + '</b></div></div><p class="game-equation">' +
        escapeHtml(game.leftValue) + " " + escapeHtml(game.operator || "+") + " " + escapeHtml(game.rightValue) + " = ؟</p>" +
        '<button type="button" class="game-drop-zone story-drop-zone" data-scene-target><span>' + escapeHtml(game.target || "المجموع") +
        '</span><strong data-scene-result>اسحب الإجابة إلى هنا</strong></button><div class="game-answer-options">' +
        (game.options || []).map(function (option) {
          return '<button type="button" class="game-choice game-draggable" draggable="true" data-scene-answer="' + escapeHtml(option) + '">' + escapeHtml(option) + "</button>";
        }).join("") + '</div><p class="game-feedback" role="status" aria-live="polite"></p>';
    } else if (type === "frog_jump") {
      const sequence = game.sequence || [];
      activity = '<p class="game-prompt">' + prompt + '</p><div class="frog-jump-board"><span class="frog-character" aria-hidden="true">🐸</span><div class="frog-leaves">' +
        sequence.map(function (number) { return '<span class="frog-leaf">' + escapeHtml(number) + "</span>"; }).join("") +
        '<span class="frog-leaf frog-next-leaf">?</span></div></div><div class="game-answer-options">' +
        (game.options || []).map(function (option) {
          return '<button type="button" class="game-choice" data-frog-answer="' + escapeHtml(option) + '">' + escapeHtml(option) + "</button>";
        }).join("") + '</div><p class="game-feedback" role="status" aria-live="polite"></p>';
    } else if (type === "multiplication_groups") {
      const groupCount = Math.max(0, Math.min(8, Number(game.groups) || 0));
      const itemCount = Math.max(0, Math.min(10, Number(game.itemsPerGroup) || 0));
      activity = '<p class="game-prompt">' + prompt + '</p><div class="multiplication-board">' +
        Array.from({ length: groupCount }, function (_, index) {
          return '<div class="multiplication-group"><small>' + escapeHtml(game.groupLabel || "مجموعة") + " " + (index + 1) +
            '</small><div class="multiplication-group-items">' + gameItems(game.item || "⭐", itemCount) + "</div></div>";
        }).join("") + '</div><p class="game-equation">' + escapeHtml(game.equation || (game.groups + " × " + game.itemsPerGroup)) +
        ' = ؟</p><div class="game-answer-options">' + (game.options || []).map(function (option) {
          return '<button type="button" class="game-choice" data-multiplication-answer="' + escapeHtml(option) + '">' + escapeHtml(option) + "</button>";
        }).join("") + '</div><p class="game-feedback" role="status" aria-live="polite"></p>';
    } else if (type === "multiplication_review") {
      activity = '<p class="game-prompt">' + prompt + '</p><div class="review-challenge"><span aria-hidden="true">✖️</span><strong class="game-equation">' +
        escapeHtml(game.equation || "") + ' = ؟</strong></div><div class="game-answer-options">' + (game.options || []).map(function (option) {
          return '<button type="button" class="game-choice" data-multiplication-answer="' + escapeHtml(option) + '">' + escapeHtml(option) + "</button>";
        }).join("") + '</div><p class="game-feedback" role="status" aria-live="polite"></p>';
    } else if (type === "share_plates") {
      const total = Math.max(0, Math.min(20, Number(game.total) || 0));
      const groupCount = Math.max(1, Math.min(6, Number(game.groups) || 1));
      activity = '<p class="game-prompt">' + prompt + '</p><p class="game-equation">' + escapeHtml(game.equation || "") + '</p>' +
        '<div class="share-items-pool" aria-label="العناصر التي تحتاج إلى توزيع">' + Array.from({ length: total }, function (_, index) {
          return '<button type="button" class="share-item" draggable="true" data-share-item="' + index + '" aria-label="' +
            escapeHtml(game.item || "عنصر") + " " + (index + 1) + '">' + escapeHtml(game.item || "⭐") + "</button>";
        }).join("") + '</div><div class="share-plates">' + Array.from({ length: groupCount }, function (_, index) {
          return '<div class="share-plate" role="button" tabindex="0" data-share-plate="' + index + '"><strong>' + escapeHtml(game.groupLabel || "مجموعة") +
            " " + (index + 1) + '</strong><span class="share-plate-count" data-share-count="' + index + '">0</span><span class="share-plate-items"></span></div>';
        }).join("") + '</div><button type="button" class="share-reset" data-share-reset hidden>ابدأ التوزيع من جديد</button>' +
        '<p class="game-feedback" role="status" aria-live="polite"></p>';
    } else if (type === "pizza_fraction" || type === "fraction_review") {
      const denominator = Math.max(2, Math.min(12, Number(game.denominator) || 2));
      activity = '<p class="game-prompt">' + prompt + '</p><div class="fraction-scene"><span class="fraction-food" aria-hidden="true">' +
        escapeHtml(game.food || "🍕") + '</span><div class="fraction-partition">' + Array.from({ length: denominator }, function (_, index) {
          return '<span class="fraction-part" aria-hidden="true">' + (index + 1) + "</span>";
        }).join("") + '</div><strong>' + denominator + ' أجزاء متساوية</strong></div><div class="fraction-options">' +
        (game.options || []).map(function (option) {
          return '<button type="button" class="game-choice fraction-choice" data-fraction-answer="' + escapeHtml(option) + '">' + escapeHtml(option) + "</button>";
        }).join("") + '</div><p class="game-feedback" role="status" aria-live="polite"></p>';
    } else if (type === "clock_set") {
      const initialHour = Number(game.initialHour) || 12;
      const initialMinute = Number(game.initialMinute) || 0;
      activity = '<p class="game-prompt">' + prompt + '</p><div class="clock-setting-board"><div class="analog-clock" role="img" aria-label="ساعة بعقارب">' +
        Array.from({ length: 12 }, function (_, index) {
          const number = index === 0 ? 12 : index;
          const angle = index * 30;
          return '<span class="clock-number" style="transform:rotate(' + angle + 'deg) translateY(-76px) rotate(-' + angle + 'deg)">' + number + "</span>";
        }).join("") + '<span class="clock-hand clock-hour-hand" data-clock-hour-hand style="transform:rotate(' +
        (initialHour % 12 * 30 + initialMinute * 0.5) + 'deg)"></span><span class="clock-hand clock-minute-hand" data-clock-minute-hand style="transform:rotate(' +
        (initialMinute * 6) + 'deg)"></span><span class="clock-center"></span></div><strong class="clock-digital" data-clock-display>' +
        initialHour + ":" + String(initialMinute).padStart(2, "0") + '</strong></div><div class="clock-controls"><button type="button" class="game-choice" data-clock-hour-step>قدّم ساعة</button>' +
        '<div class="clock-minute-options">' + (game.minuteChoices || [0, 15, 30, 45]).map(function (minute) {
          return '<button type="button" class="game-choice" data-clock-minute="' + minute + '">' + String(minute).padStart(2, "0") + " دقيقة</button>";
        }).join("") + '</div><button type="button" class="game-choice clock-check" data-clock-check>تحقق من الوقت</button></div>' +
        '<p class="game-feedback" role="status" aria-live="polite"></p>';
    } else if (type === "length_measure") {
      const length = Math.max(1, Math.min(20, Number(game.length) || 1));
      activity = '<p class="game-prompt">' + prompt + '</p><div class="length-measure-scene"><div class="measured-object"><span aria-hidden="true">' +
        escapeHtml(game.object || "📏") + '</span><strong>' + escapeHtml(game.objectLabel || "شيء") + " · " + length + " " + escapeHtml(game.unit || "سم") +
        '</strong></div><div class="ruler-marks">' + Array.from({ length: length + 1 }, function (_, index) {
          return '<span class="' + (index % 5 === 0 ? "long-mark" : "") + '">' + (index % 5 === 0 ? index : "") + "</span>";
        }).join("") + '</div></div><div class="game-answer-options">' + (game.options || []).map(function (option) {
          return '<button type="button" class="game-choice" data-length-answer="' + escapeHtml(option) + '">' + escapeHtml(option) + "</button>";
        }).join("") + '</div><p class="game-feedback" role="status" aria-live="polite"></p>';
    } else if (type === "solid_match") {
      activity = '<p class="game-prompt">' + prompt + '</p><div class="solid-choices">' + (game.choices || []).map(function (choice) {
        return '<button type="button" class="game-choice solid-choice" data-solid-answer="' + escapeHtml(choice.label) + '"><span aria-hidden="true">' +
          escapeHtml(choice.icon || "🔷") + '</span><strong>' + escapeHtml(choice.label) + "</strong></button>";
      }).join("") + '</div><p class="game-feedback" role="status" aria-live="polite"></p>';
    } else if (type === "measure_review") {
      activity = '<p class="game-prompt">' + prompt + '</p><div class="review-challenge"><span aria-hidden="true">📏 ⏰ 🧊</span></div>' +
        '<div class="game-answer-options">' + (game.options || []).map(function (option) {
          return '<button type="button" class="game-choice" data-measure-answer="' + escapeHtml(option) + '">' + escapeHtml(option) + "</button>";
        }).join("") + '</div><p class="game-feedback" role="status" aria-live="polite"></p>';
    } else if (type === "chart_reading") {
      const data = game.data || [];
      const maxValue = Math.max(1, ...data.map(function (entry) { return Number(entry.value) || 0; }));
      activity = '<p class="game-prompt">' + prompt + '</p><div class="bar-chart"><h3>' + escapeHtml(game.chartTitle || "البيانات") +
        '</h3>' + data.map(function (entry) {
          const value = Math.max(0, Number(entry.value) || 0);
          const width = Math.max(4, value / maxValue * 100);
          return '<div class="bar-chart-row"><span class="bar-chart-label">' + escapeHtml(entry.icon || "📊") + " " + escapeHtml(entry.label) +
            '</span><span class="bar-chart-track"><span class="bar-chart-fill" style="width:' + width + '%"></span></span><strong>' + value + "</strong></div>";
        }).join("") + '</div><div class="game-answer-options">' + (game.options || []).map(function (option) {
          return '<button type="button" class="game-choice" data-chart-answer="' + escapeHtml(option) + '">' + escapeHtml(option) + "</button>";
        }).join("") + '</div><p class="game-feedback" role="status" aria-live="polite"></p>';
    } else if (type === "addition_properties" || type === "arithmetic_review") {
      const questions = game.questions || [];
      if (type === "arithmetic_review" && questions.length) {
        activity = '<p class="game-prompt">' + prompt + '</p><div class="review-challenge"><span aria-hidden="true">' +
          escapeHtml(game.sceneIcon || "🧮") + '</span><strong class="game-equation" data-review-equation>' + escapeHtml(questions[0].equation) +
          ' = ؟</strong></div><div class="game-answer-options">' + questions[0].options.map(function (option) {
            return '<button type="button" class="game-choice" data-review-answer="' + escapeHtml(option) + '">' + escapeHtml(option) + "</button>";
          }).join("") + '</div><p class="game-feedback" role="status" aria-live="polite"></p>';
      } else {
        activity = '<p class="game-prompt">' + prompt + '</p><div class="review-challenge"><span aria-hidden="true">🔁</span><strong class="game-equation">' +
          escapeHtml(game.equation || "") + '</strong></div><div class="game-answer-options">' + (game.options || []).map(function (option) {
            return '<button type="button" class="game-choice" data-property-answer="' + escapeHtml(option) + '">' + escapeHtml(option) + "</button>";
          }).join("") + '</div><p class="game-feedback" role="status" aria-live="polite"></p>';
      }
    } else {
      activity = '<p class="game-prompt">' + prompt + '</p><div class="game-answer-options"><button type="button" class="game-choice" data-legacy-game-answer="correct">' +
        title + '</button><button type="button" class="game-choice" data-legacy-game-answer="wrong">خيار آخر</button></div><p class="game-feedback" role="status" aria-live="polite"></p>';
    }

    return '<div class="lesson-game" data-game-root data-game-type="' + escapeHtml(type || "legacy") + '"><h2 class="game-title">' +
      title + "</h2>" + activity + "</div>";
  }

  function bindInteractive(root, type, game, showFeedback) {
    let selectedPiece = null;
    function enablePointerDrop(pieceSelector, targetSelector, onPlace) {
      root.querySelectorAll(pieceSelector).forEach(function (item) {
        let pointerId = null;
        let startX = 0;
        let startY = 0;
        item.addEventListener("pointerdown", function (event) {
          if (event.button !== 0 || item.disabled) return;
          event.preventDefault();
          pointerId = event.pointerId;
          startX = event.clientX;
          startY = event.clientY;
          item.classList.add("is-dragging");
          item.setPointerCapture(pointerId);
        });
        item.addEventListener("pointermove", function (event) {
          if (event.pointerId !== pointerId) return;
          item.style.transform = "translate3d(" + (event.clientX - startX) + "px," +
            (event.clientY - startY) + "px,0) scale(1.05)";
        });
        function finish(event, place) {
          if (event.pointerId !== pointerId) return;
          const target = place ? document.elementFromPoint(event.clientX, event.clientY)?.closest(targetSelector) : null;
          item.classList.remove("is-dragging");
          item.style.transform = "";
          pointerId = null;
          if (target && root.contains(target)) onPlace(item.dataset.piece || item.dataset.woodRod || item.dataset.roadCar, target);
        }
        item.addEventListener("pointerup", function (event) { finish(event, true); });
        item.addEventListener("pointercancel", function (event) { finish(event, false); });
      });
    }

    function playSuccessSound() {
      const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextConstructor) return;
      const audio = new AudioContextConstructor();
      const oscillator = audio.createOscillator();
      const volume = audio.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(740, audio.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(1100, audio.currentTime + 0.18);
      volume.gain.setValueAtTime(0.0001, audio.currentTime);
      volume.gain.exponentialRampToValueAtTime(0.16, audio.currentTime + 0.025);
      volume.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.38);
      oscillator.connect(volume);
      volume.connect(audio.destination);
      oscillator.start();
      oscillator.stop(audio.currentTime + 0.4);
      oscillator.addEventListener("ended", function () { audio.close(); }, { once: true });
    }

    function connectPieces(pieceSelector, targetSelector, onPlace) {
      root.querySelectorAll(pieceSelector).forEach(function (item) {
        item.addEventListener("click", function () {
          selectedPiece = item.dataset.piece ?? item.dataset.candy ?? item.dataset.labBag;
          root.querySelectorAll(pieceSelector).forEach(function (candidate) {
            candidate.classList.toggle("is-selected", candidate === item);
          });
        });
        item.addEventListener("dragstart", function (event) {
          selectedPiece = item.dataset.piece ?? item.dataset.candy ?? item.dataset.labBag;
          event.dataTransfer.setData("text/plain", selectedPiece);
          event.dataTransfer.effectAllowed = "move";
        });
      });
      root.querySelectorAll(targetSelector).forEach(function (target) {
        function place(value) {
          if (value === null || value === undefined || value === "") return;
          onPlace(String(value), target);
        }
        target.addEventListener("click", function () { place(selectedPiece); });
        target.addEventListener("dragover", function (event) { event.preventDefault(); });
        target.addEventListener("drop", function (event) {
          event.preventDefault();
          place(event.dataTransfer.getData("text/plain"));
        });
      });
    }

    if (type === "build_city") {
      const counts = {};
      const target = Number(game.targetValue || game.target || 0);
      function update(place) {
        counts[place] = (counts[place] || 0) + 1;
        const digit = Math.floor(target / Number(place)) % 10;
        if (counts[place] > digit) {
          counts[place] -= 1;
          showFeedback("تحقق من عدد المكعبات في هذه المنزلة.", false);
          return;
        }
        const blockGroup = root.querySelector('[data-city-blocks="' + place + '"]');
        const blockIndex = counts[place] - 1;
        const block = document.createElementNS("http://www.w3.org/2000/svg", "rect");
        block.setAttribute("class", "city-added-block");
        block.setAttribute("x", String((blockIndex % 3) * 13));
        block.setAttribute("y", String(-Math.floor(blockIndex / 3) * 13));
        block.setAttribute("width", "11");
        block.setAttribute("height", "11");
        block.setAttribute("rx", "2");
        blockGroup.appendChild(block);
        root.querySelector('[data-city-count="' + place + '"]').textContent = String(counts[place]);
        const built = Object.keys(counts).reduce(function (sum, key) { return sum + counts[key] * Number(key); }, 0);
        root.querySelector("[data-city-number]").textContent = String(built);
        const complete = built === target && Object.keys(counts).every(function (key) {
          return counts[key] === Math.floor(target / Number(key)) % 10;
        });
        if (complete) {
          root.querySelector("[data-city-success]").classList.add("is-visible");
          playSuccessSound();
        }
        showFeedback(complete ? "أحسنت! اكتمل بناء المدينة. ✓" : "أضف مكعبات إلى المنازل الأخرى.", complete);
      }
      connectPieces("[data-piece]", "[data-city-place]", function (value, targetLot) {
        if (value === targetLot.dataset.cityPlace) update(value);
        else showFeedback("ضع المكعب في الحي الذي يحمل قيمة منزلته.", false);
      });
      enablePointerDrop("[data-piece]", "[data-city-place]", function (value, targetLot) {
        if (value === targetLot.dataset.cityPlace) update(value);
        else showFeedback("ضع المكعب في الحي الذي يحمل قيمة منزلته.", false);
      });
      return;
    }

    if (type === "build_city_large" || type === "place_value_blocks") {
      const counts = {};
      const target = Number(game.targetValue || game.target || 0);
      function update(place) {
        counts[place] = (counts[place] || 0) + 1;
        const digit = Math.floor(target / Number(place)) % 10;
        if (counts[place] > digit) {
          counts[place] -= 1;
          showFeedback("تحقق من عدد المباني في هذه المنزلة.", false);
          return;
        }
        root.querySelector('[data-city-count="' + place + '"]').textContent = String(counts[place]);
        const built = Object.keys(counts).reduce(function (sum, key) { return sum + counts[key] * Number(key); }, 0);
        root.querySelector("[data-city-number]").textContent = String(built);
        const isComplete = built === target && Object.keys(counts).every(function (key) {
          return counts[key] === Math.floor(target / Number(key)) % 10;
        });
        showFeedback(isComplete ? "أحسنت! بنيت العدد الصحيح في المدينة. 🌟" : "أضف مبنى المنزلة التالية.", isComplete);
      }
      connectPieces("[data-piece]", "[data-city-place]", function (value, targetLot) {
        if (value === targetLot.dataset.cityPlace) update(value);
        else showFeedback("ضع المبنى في الحي الذي يحمل اسم منزلته.", false);
      });
      return;
    }

    if (type === "interactive_scale") {
      let total = 0;
      const target = Number(game.targetValue || 125);
      function updateBeam() {
        root.querySelector("[data-scale-beam]").setAttribute("transform",
          "rotate(" + Math.max(-18, Math.min(18, (target - total) / 8)) + " 150 40)");
      }
      updateBeam();
      const placed = new Map();
      function placeWeight(value, pan) {
        if (pan.dataset.scalePan === "used") return;
        const piece = root.querySelector('[data-piece="' + value + '"]');
        if (!piece || piece.disabled) return;
        const weight = Number(value);
        total += weight;
        piece.disabled = true;
        const position = Array.from({ length: 5 }, function (_, index) { return index; }).find(function (index) {
          return Array.from(placed.values()).some(function (existing) { return Number(existing.dataset.slot) === index; }) === false;
        });
        const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
        group.setAttribute("class", "scale-placed-weight");
        group.setAttribute("data-slot", String(position));
        group.setAttribute("transform", "translate(" + (42 + (position % 4) * 17) + " " + (128 - Math.floor(position / 4) * 15) + ")");
        group.setAttribute("data-placed-weight", value);
        group.setAttribute("role", "button");
        group.setAttribute("tabindex", "0");
        group.setAttribute("aria-label", "أزل وزن " + value);
        group.innerHTML = '<rect width="15" height="13" rx="2"/><text x="7.5" y="9" text-anchor="middle" textLength="12" lengthAdjust="spacingAndGlyphs">' + value + '</text>';
        function removeWeight(event) {
          event.stopPropagation();
          total -= weight;
          placed.delete(value);
          group.remove();
          piece.disabled = false;
          root.querySelector("[data-scale-success]").classList.remove("is-visible");
          updateBeam();
          root.querySelector("[data-scale-total]").textContent = String(total);
          showFeedback("أزلت الوزن. أعد المحاولة حتى يتوازن الميزان.", false);
        }
        group.addEventListener("click", removeWeight);
        group.addEventListener("keydown", function (event) {
          if (event.key === "Enter" || event.key === " ") { event.preventDefault(); removeWeight(event); }
        });
        placed.set(value, group);
        root.querySelector("[data-scale-weights]").appendChild(group);
        root.querySelector("[data-scale-total]").textContent = String(total);
        updateBeam();
        const balanced = total === target;
        if (balanced) {
          root.querySelector("[data-scale-success]").classList.add("is-visible");
          playSuccessSound();
        }
        showFeedback(balanced ? "توازن الميزان! أحسنت. ✓" : "حاول مرة أخرى حتى يتوازن الميزان.", balanced);
      }
      connectPieces("[data-piece]", "[data-scale-pan]", function (value, pan) {
        placeWeight(value, pan);
      });
      enablePointerDrop("[data-piece]", "[data-scale-pan]", placeWeight);
      return;
    }

    if (type === "multiplication_lab") {
      const used = new Set();
      const total = Number(game.bags || 3) * Number(game.perBag || 10);
      connectPieces("[data-lab-bag]", "[data-lab-tube]", function (value, tube) {
        if (tube.dataset.filled === "true" || used.has(value)) return;
        used.add(value);
        root.querySelector('[data-lab-bag="' + value + '"]').disabled = true;
        root.querySelector("[data-lab-total]").textContent = String(used.size * Number(game.perBag || 10));
        if (used.size === Number(game.bags || 3)) {
          root.querySelector("[data-lab-answer]").textContent = String(total);
          tube.dataset.filled = "true";
          showFeedback("اكتمل المختبر! " + used.size + " أكياس صنعت " + total + " كرة. 🧪", true);
        } else {
          showFeedback("أضف كيساً آخر إلى الأنبوب.", null);
        }
      });
      return;
    }

    if (type === "distribute_candy") {
      const candies = Array.from(root.querySelectorAll("[data-candy]"));
      const assignments = Array(candies.length).fill(-1);
      let selectedCandy = null;
      function placeCandy(value, plate) {
        const index = Number(value), group = Number(plate.dataset.candyPlate);
        if (!Number.isInteger(index) || assignments[index] !== -1) return;
        assignments[index] = group;
        const candy = candies[index];
        candy.disabled = true;
        candy.classList.remove("is-selected");
        root.querySelector('[data-candy-items="' + group + '"]')?.appendChild(candy);
        const count = assignments.filter(function (assignment) { return assignment === group; }).length;
        root.querySelector('[data-candy-count="' + group + '"]').textContent = String(count);
        selectedCandy = null;
        if (assignments.every(function (assignment) { return assignment !== -1; })) {
          const equal = root.querySelectorAll("[data-candy-count]").length && Array.from(root.querySelectorAll("[data-candy-count]"))
            .every(function (node) { return Number(node.textContent) === candies.length / Number(game.groups || 3); });
          showFeedback(equal ? "وزعت الحلوى بالتساوي على الأطباق! 🍬" : "الأطباق غير متساوية؛ جرّب من جديد.", Boolean(equal));
        } else {
          showFeedback("تابع توزيع الحلوى على الأطباق.", null);
        }
      }
      candies.forEach(function (candy) {
        candy.addEventListener("click", function () { selectedCandy = candy.dataset.candy; });
        candy.addEventListener("dragstart", function (event) {
          event.dataTransfer.setData("text/plain", candy.dataset.candy);
          event.dataTransfer.effectAllowed = "move";
        });
      });
      root.querySelectorAll("[data-candy-plate]").forEach(function (plate) {
        plate.addEventListener("click", function () { if (selectedCandy !== null) placeCandy(selectedCandy, plate); });
        plate.addEventListener("dragover", function (event) { event.preventDefault(); });
        plate.addEventListener("drop", function (event) {
          event.preventDefault();
          placeCandy(event.dataTransfer.getData("text/plain"), plate);
        });
      });
      return;
    }

    if (type === "pizza_fraction") {
      let cuts = 0;
      const requiredCuts = Number(game.targetDenominator || 4) === 2 ? 1 : 2;
      const pizza = root.querySelector("[data-pizza]");
      function cutPizza() {
        if (cuts >= requiredCuts) return;
        cuts += 1;
        root.querySelector('[data-pizza-cut="' + (cuts - 1) + '"]').classList.add("is-visible");
        const denominator = Math.pow(2, cuts);
        root.querySelector("[data-pizza-result]").textContent = "قطعة واحدة من " + denominator + " · ١/" + denominator;
        showFeedback(cuts === requiredCuts ? "قطّعت البيتزا إلى أجزاء متساوية. 🍕" : "أضف قطعاً آخر لتحصل على أرباع.", cuts === requiredCuts);
      }
      root.querySelector("[data-pizza-knife]").addEventListener("click", cutPizza);
      pizza.addEventListener("click", cutPizza);
      pizza.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") { event.preventDefault(); cutPizza(); }
      });
      return;
    }

    if (type === "perimeter_fence") {
      const fenced = new Set();
      connectPieces("[data-piece]", "[data-fence-edge]", function (value, edge) {
        if (value !== "fence" || fenced.has(edge.dataset.fenceEdge)) return;
        fenced.add(edge.dataset.fenceEdge);
        edge.classList.add("is-fenced");
        root.querySelector("[data-fence-count]").textContent = fenced.size + "/4";
        showFeedback(fenced.size === 4 ? "أحطت الشكل بالسياج كاملاً! هذا هو المحيط. 🌳" : "أكمل وضع السياج حول الشكل.", fenced.size === 4);
      });
      return;
    }

    if (type === "line_ray_builder" && game.scene === "road") {
      const car = root.querySelector("[data-road-car]");
      function chooseRoute(value, route) {
        if (route.dataset.roadRoute === "straight") {
          car.classList.add("is-at-school");
          car.classList.remove("is-on-curved-road");
          root.querySelector("[data-road-success]").classList.add("is-visible");
          playSuccessSound();
          showFeedback("أحسنت! اخترت القطعة المستقيمة.", true);
        } else {
          car.classList.remove("is-at-school");
          car.classList.add("is-on-curved-road");
          root.querySelector("[data-road-success]").classList.remove("is-visible");
          showFeedback("هذا خط منحني، جرب الطريق المستقيم.", false);
        }
      }
      enablePointerDrop("[data-road-car]", "[data-road-route]", chooseRoute);
      return;
    }

    if (type === "triangle_connect") {
      const builtSides = new Set();
      const usedRods = new Set();
      function buildSide(value, targetSide) {
        const sideIndex = targetSide.dataset.rodSlot;
        if (usedRods.has(value) || builtSides.has(sideIndex)) return;
        usedRods.add(value);
        builtSides.add(sideIndex);
        const rod = root.querySelector('[data-wood-rod="' + value.replace("rod-", "") + '"]');
        if (rod) rod.disabled = true;
        targetSide.classList.add("is-built");
        const count = builtSides.size;
        root.querySelector("[data-triangle-count]").textContent = count + "/3";
        const complete = count === 3;
        if (complete) {
          root.querySelector("[data-triangle-success]").classList.add("is-visible");
          root.querySelector(".triangle-board").classList.add("is-complete");
          playSuccessSound();
        }
        showFeedback(complete ? "أحسنت! اكتمل المثلث من ثلاثة أعواد. ✓" : "أحسنت! أضف عوداً إلى ضلع آخر.", complete);
      }
      connectPieces("[data-wood-rod]", "[data-rod-slot]", buildSide);
      enablePointerDrop("[data-wood-rod]", "[data-rod-slot]", buildSide);
      return;
    }

    if (type === "area_grass") {
      const cells = root.querySelectorAll("[data-grass-cell]");
      let planted = 0;
      cells.forEach(function (cell) {
        cell.addEventListener("click", function () {
          if (cell.classList.contains("is-planted")) return;
          cell.classList.add("is-planted");
          cell.textContent = "🌱";
          planted += 1;
          root.querySelector("[data-grass-count]").textContent = String(planted);
          showFeedback(planted === cells.length ? "زرعت كل المربعات، وأصبحت المساحة خضراء! 🌱" : "ازرع المربع التالي داخل الشكل.", planted === cells.length);
        });
      });
      return;
    }

    if (type === "interactive_clock") {
      let hour = 12, minute = 0;
      const clock = root.querySelector("[data-interactive-clock]");
      const display = root.querySelector("[data-clock-display]");
      function update(hand, event) {
        const rect = clock.getBoundingClientRect();
        const angle = (Math.atan2(event.clientY - (rect.top + rect.height / 2), event.clientX - (rect.left + rect.width / 2)) * 180 / Math.PI + 90 + 360) % 360;
        if (hand.dataset.hand === "minute") minute = Math.round(angle / 6) % 60;
        else hour = Math.round(angle / 30) % 12 || 12;
        root.querySelector('[data-hand="hour"]').setAttribute("transform", "rotate(" + ((hour % 12) * 30 + minute * .5) + " 100 100)");
        root.querySelector('[data-hand="minute"]').setAttribute("transform", "rotate(" + (minute * 6) + " 100 100)");
        display.textContent = hour + ":" + String(minute).padStart(2, "0");
        const correct = hour === Number(game.targetHour || 3) && minute === Number(game.targetMinute ?? 30);
        showFeedback(correct ? "أحسنت! ضبطت الساعة على الوقت المطلوب. 🕒" : "اسحب العقربين حتى يطابقا الوقت المكتوب.", correct);
      }
      root.querySelectorAll("[data-hand]").forEach(function (hand) {
        hand.addEventListener("pointerdown", function (event) {
          event.preventDefault();
          hand.setPointerCapture(event.pointerId);
          update(hand, event);
        });
        hand.addEventListener("pointermove", function (event) {
          if (hand.hasPointerCapture(event.pointerId)) update(hand, event);
        });
      });
      return;
    }

    if (["rounding_slider", "subtraction_build", "compare_numberline", "number_line_race", "angle_rotate"].includes(type)) {
      const input = root.querySelector("[data-dial-input]");
      const output = root.querySelector("[data-dial-value]");
      const check = root.querySelector("[data-interactive-check]");
      const expected = Number(game.correct ?? game.targetValue ?? game.target);
      input.addEventListener("input", function () {
        output.textContent = input.value;
        const angle = root.querySelector("[data-angle-preview]");
        if (angle) angle.setAttribute("transform", "rotate(" + input.value + " 20 78)");
        const marker = root.querySelector("[data-dial-marker]");
        if (marker) {
          const ratio = (Number(input.value) - Number(input.min)) / (Number(input.max) - Number(input.min));
          marker.setAttribute("cx", String(20 + Math.max(0, Math.min(1, ratio)) * 260));
        }
      });
      check.addEventListener("click", function () {
        const correct = Number(input.value) === expected;
        showFeedback(correct ? "أحسنت! وصلت إلى القيمة المطلوبة. 🌟" : "ما زال المؤشر بعيداً عن القيمة المطلوبة.", correct);
      });
      return;
    }

    if (type === "geometry_review") {
      const expected = game.order || ["مربع", "مستطيل", "مثلث"];
      const placed = new Set();
      connectPieces("[data-piece]", "[data-shape-target]", function (value, target) {
        const index = Number(target.dataset.shapeTarget);
        if (placed.has(index)) return;
        if (String(value) !== String(expected[index])) {
          showFeedback("هذا الاسم لا يطابق شكل البطاقة. جرّب اسماً آخر.", false);
          return;
        }
        placed.add(index);
        target.querySelector("[data-shape-label]").textContent = String(value);
        target.classList.add("is-filled");
        const piece = root.querySelector('[data-piece="' + CSS.escape(String(value)) + '"]');
        if (piece) piece.disabled = true;
        const complete = placed.size === expected.length;
        showFeedback(complete ? "أحسنت! طابقت أسماء الأشكال كلها. 🌟" : "أحسنت! اسحب الاسم التالي إلى شكله.", complete);
      });
      return;
    }

    if (["number_sort", "addition_build", "operation_match", "expanded_number", "regrouping_build"].includes(type)) {
      const expected = game.order || [];
      const placed = Array(expected.length).fill(null);
      const consumed = new Set();
      function placeTile(value, target) {
        const index = Number(target.dataset.tileTarget);
        if (placed[index] !== null || consumed.has(value)) return;
        if (String(value) !== String(expected[index])) {
          showFeedback("هذه القطعة لا تناسب هذا المكان؛ جرّب قطعة أخرى.", false);
          return;
        }
        placed[index] = value;
        consumed.add(value);
        target.textContent = value;
        target.classList.add("is-filled");
        const correct = placed.every(function (item, position) { return item !== null && String(item) === String(expected[position]); });
        showFeedback(correct ? "أحسنت! أكملت ترتيب البطاقات. 🌟" : "أكمل بقية البطاقات في أماكنها.", correct);
      }
      connectPieces("[data-piece]", "[data-tile-target]", function (value, target) { placeTile(value, target); });
      return;
    }

    if (type === "line_ray_builder") {
      const points = root.querySelectorAll("[data-connect-point]");
      const lines = root.querySelectorAll("[data-connect-line]");
      const sequence = [];
      function connectPoint(index) {
        if (sequence.includes(index) || sequence.length >= points.length) return;
        if (sequence.length) {
          const firstIndex = sequence[sequence.length - 1];
          const first = points[firstIndex], second = points[index];
          const line = lines[sequence.length - 1];
          line.setAttribute("x1", first.getAttribute("cx"));
          line.setAttribute("y1", first.getAttribute("cy"));
          line.setAttribute("x2", second.getAttribute("cx"));
          line.setAttribute("y2", second.getAttribute("cy"));
          line.classList.add("is-connected");
        }
        sequence.push(index);
        points[index].classList.add("is-connected");
        if (type === "triangle_connect" && sequence.length === points.length) {
          const last = points[sequence[sequence.length - 1]];
          const first = points[sequence[0]];
          lines[sequence.length - 1].setAttribute("x1", last.getAttribute("cx"));
          lines[sequence.length - 1].setAttribute("y1", last.getAttribute("cy"));
          lines[sequence.length - 1].setAttribute("x2", first.getAttribute("cx"));
          lines[sequence.length - 1].setAttribute("y2", first.getAttribute("cy"));
          lines[sequence.length - 1].classList.add("is-connected");
        }
        const complete = sequence.length === points.length;
        showFeedback(complete ? (type === "triangle_connect" ? "أحسنت! أغلقت المثلث ووصلت رؤوسه. 🔺" : "رسمت الشكل المطلوب! ✏️") :
          "اختر النقطة التالية أو اسحب إليها لرسم الضلع.", complete);
      }
      let dragStart = null;
      points.forEach(function (point) {
        point.addEventListener("click", function () { connectPoint(Number(point.dataset.connectPoint)); });
        point.addEventListener("keydown", function (event) {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            connectPoint(Number(point.dataset.connectPoint));
          }
        });
        point.addEventListener("pointerdown", function () {
          dragStart = Number(point.dataset.connectPoint);
        });
      });
      const board = root.querySelector("[data-connect-board]");
      board.addEventListener("pointerup", function (event) {
        if (dragStart === null) return;
        const end = document.elementFromPoint(event.clientX, event.clientY)?.closest("[data-connect-point]");
        if (end) {
          const start = dragStart;
          if (!sequence.length) connectPoint(start);
          if (Number(end.dataset.connectPoint) !== start) connectPoint(Number(end.dataset.connectPoint));
        }
        dragStart = null;
      });
      return;
    }

    if (type === "shape_builder") {
      let filled = 0;
      root.querySelectorAll("[data-shape-cell]").forEach(function (cell) {
        function plantCell() {
          if (cell.classList.contains("is-filled")) return;
          cell.classList.add("is-filled");
          filled += 1;
          root.querySelector("[data-shape-count]").textContent = String(filled);
          const correct = filled === Number(game.targetCells || 8);
          showFeedback(correct ? "أكملت الشكل بعدد المربعات المطلوب. 🟦" : "أضف المربعات حتى تصل للعدد المطلوب.", correct);
        }
        cell.addEventListener("click", plantCell);
        cell.addEventListener("keydown", function (event) {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            plantCell();
          }
        });
      });
      return;
    }

    if (["pictograph_builder", "chart_builder", "data_table"].includes(type)) {
      const rows = game.rows || [];
      const fruits = Array.from(root.querySelectorAll("[data-harvest-fruit]"));
      const totals = rows.map(function () { return 0; });
      let selectedFruit = null;
      function placeFruit(value, basket) {
        const fruit = fruits.find(function (item) { return item.dataset.harvestFruit === String(value); });
        const basketIndex = Number(basket.dataset.harvestBasket);
        if (!fruit || fruit.disabled) return;
        if (Number(fruit.dataset.harvestGroup) !== basketIndex) {
          showFeedback("هذه الثمرة تنتمي إلى سلة أخرى. ابحث عن السلة المناسبة.", false);
          return;
        }
        totals[basketIndex] += 1;
        fruit.disabled = true;
        fruit.classList.remove("is-selected");
        root.querySelector('[data-harvest-items="' + basketIndex + '"]').appendChild(fruit);
        root.querySelector('[data-harvest-count="' + basketIndex + '"]').textContent = String(totals[basketIndex]);
        const bar = root.querySelector('[data-chart-bar="' + basketIndex + '"]');
        if (bar) {
          const height = Math.min(60, totals[basketIndex] * 12);
          bar.setAttribute("height", String(height));
          bar.setAttribute("y", String(82 - height));
        }
        selectedFruit = null;
        if (fruits.every(function (item) { return item.disabled; })) {
          root.querySelector(".harvest-board").classList.add("is-complete");
          showFeedback("أحسنت! وضعت كل الثمار في سلالها الصحيحة. 🧺", true);
        } else {
          showFeedback("أحسنت! تابع سحب الثمار إلى سلالها.", null);
        }
      }
      fruits.forEach(function (fruit) {
        fruit.addEventListener("click", function () {
          if (fruit.disabled) return;
          selectedFruit = fruit.dataset.harvestFruit;
          fruits.forEach(function (item) { item.classList.toggle("is-selected", item === fruit); });
          showFeedback("اختر سلة الثمرة أو اسحبها إليها.", null);
        });
        fruit.addEventListener("dragstart", function (event) {
          event.dataTransfer.setData("text/plain", fruit.dataset.harvestFruit);
          event.dataTransfer.effectAllowed = "move";
        });
      });
      root.querySelectorAll("[data-harvest-basket]").forEach(function (basket) {
        basket.addEventListener("click", function () {
          if (selectedFruit !== null) placeFruit(selectedFruit, basket);
        });
        basket.addEventListener("keydown", function (event) {
          if ((event.key === "Enter" || event.key === " ") && selectedFruit !== null) {
            event.preventDefault();
            placeFruit(selectedFruit, basket);
          }
        });
        basket.addEventListener("dragover", function (event) { event.preventDefault(); });
        basket.addEventListener("drop", function (event) {
          event.preventDefault();
          placeFruit(event.dataTransfer.getData("text/plain"), basket);
        });
      });
    }
  }

  function bind(root, lesson) {
    if (!root) return;
    const game = lesson.game || {};
    const type = lesson.gameType || game.gameType;
    const feedback = root.querySelector(".game-feedback");
    function showFeedback(message, success) {
      feedback.textContent = message;
      feedback.classList.toggle("is-correct", success === true);
      feedback.classList.toggle("is-wrong", success === false);
    }
    if (interactiveTypes.includes(type)) {
      bindInteractive(root, type, game, showFeedback);
      return;
    }
    function bindAnswerButtons(selector, attribute, answer, successMessage) {
      root.querySelectorAll(selector).forEach(function (button) {
        button.addEventListener("click", function () {
          const correct = String(button.dataset[attribute]) === String(answer);
          if (correct) {
            showFeedback(successMessage || "أحسنت! 🌟", true);
            root.querySelectorAll(selector).forEach(function (choice) { choice.disabled = true; });
          } else {
            showFeedback("جرب مرة أخرى", false);
          }
        });
      });
    }

    if (type === "counting") {
      root.querySelectorAll("[data-count-answer]").forEach(function (button) {
        button.addEventListener("click", function () {
          const correct = String(button.dataset.countAnswer) === String(game.correct);
          if (correct) {
            showFeedback("أحسنت! 🌟", true);
            root.querySelectorAll("[data-count-answer]").forEach(function (answer) { answer.disabled = true; });
          } else {
            showFeedback("جرب مرة أخرى", false);
          }
        });
      });
      return;
    }

    if (type === "drag-drop") {
      const target = root.querySelector("[data-drop-target]");
      const result = root.querySelector("[data-drop-result]");
      let selectedAnswer = null;
      function checkAnswer(value) {
        const correct = String(value) === String(game.correct);
        if (correct) {
          result.textContent = String(value);
          target.disabled = true;
          root.querySelectorAll("[data-drag-choice]").forEach(function (choice) { choice.disabled = true; });
          showFeedback("أحسنت! 🌟", true);
        } else {
          showFeedback("هذه ليست في المكان الصحيح، جرّب مرة أخرى.", false);
        }
      }
      root.querySelectorAll("[data-drag-choice]").forEach(function (choice) {
        choice.addEventListener("click", function () {
          selectedAnswer = choice.dataset.dragChoice;
          root.querySelectorAll("[data-drag-choice]").forEach(function (item) { item.classList.toggle("is-selected", item === choice); });
          showFeedback("اضغط صندوق الإجابة أو اسحب البطاقة إليه.", null);
        });
        choice.addEventListener("dragstart", function (event) {
          selectedAnswer = choice.dataset.dragChoice;
          event.dataTransfer.setData("text/plain", selectedAnswer);
          event.dataTransfer.effectAllowed = "move";
        });
      });
      target.addEventListener("click", function () {
        if (selectedAnswer !== null) checkAnswer(selectedAnswer);
      });
      target.addEventListener("dragover", function (event) { event.preventDefault(); });
      target.addEventListener("drop", function (event) {
        event.preventDefault();
        checkAnswer(event.dataTransfer.getData("text/plain"));
      });
      return;
    }

    if (type === "matching") {
      let selectedLeft = null;
      const matched = new Set();
      root.querySelectorAll("[data-match-side]").forEach(function (button) {
        button.addEventListener("click", function () {
          const index = Number(button.dataset.matchIndex);
          if (matched.has(index)) return;
          if (button.dataset.matchSide === "left") {
            selectedLeft = index;
            root.querySelectorAll('[data-match-side="left"]').forEach(function (item) { item.classList.toggle("is-selected", item === button); });
            showFeedback("اختر البطاقة المطابقة من المجموعة الثانية.", null);
            return;
          }
          if (selectedLeft === null) {
            showFeedback("ابدأ باختيار بطاقة من المجموعة الأولى.", false);
            return;
          }
          if (selectedLeft === index) {
            matched.add(index);
            root.querySelectorAll('[data-match-index="' + index + '"]').forEach(function (item) {
              item.classList.add("is-matched");
              item.classList.remove("is-selected");
              item.disabled = true;
            });
            selectedLeft = null;
            showFeedback(matched.size === (game.pairs || []).length ? "أحسنت! طابقت كل البطاقات. 🌟" : "أحسنت! هذا تطابق صحيح.", true);
            return;
          }
          root.querySelectorAll('[data-match-side="left"]').forEach(function (item) { item.classList.remove("is-selected"); });
          selectedLeft = null;
          showFeedback("جرب مرة أخرى", false);
        });
      });
      return;
    }

    if (type === "sorting") {
      const order = game.order || [];
      let selectedValue = null;
      let nextSlot = 0;
      function place(value, slotIndex) {
        if (slotIndex !== nextSlot || String(value) !== String(order[nextSlot])) {
          showFeedback("جرب مرة أخرى، وابحث عن العدد المناسب للمكان التالي.", false);
          return;
        }
        const slot = root.querySelector('[data-sort-slot="' + slotIndex + '"]');
        slot.textContent = String(value);
        slot.classList.add("is-filled");
        root.querySelectorAll("[data-sort-choice]").forEach(function (choice) {
          if (choice.dataset.sortChoice === String(value)) choice.disabled = true;
        });
        nextSlot += 1;
        if (nextSlot < order.length) {
          root.querySelector('[data-sort-slot="' + nextSlot + '"]').disabled = false;
          showFeedback("أحسنت! اختر العدد التالي.", true);
        } else {
          showFeedback("أحسنت! رتبت الأعداد كلها. 🌟", true);
        }
      }
      root.querySelectorAll("[data-sort-choice]").forEach(function (choice) {
        choice.addEventListener("click", function () {
          selectedValue = choice.dataset.sortChoice;
          root.querySelectorAll("[data-sort-choice]").forEach(function (item) { item.classList.toggle("is-selected", item === choice); });
          showFeedback("اضغط المكان التالي أو اسحب البطاقة إليه.", null);
        });
        choice.addEventListener("dragstart", function (event) {
          event.dataTransfer.setData("text/plain", choice.dataset.sortChoice);
          event.dataTransfer.effectAllowed = "move";
        });
      });
      root.querySelectorAll("[data-sort-slot]").forEach(function (slot) {
        slot.addEventListener("click", function () {
          if (selectedValue !== null) place(selectedValue, Number(slot.dataset.sortSlot));
        });
        slot.addEventListener("dragover", function (event) { event.preventDefault(); });
        slot.addEventListener("drop", function (event) {
          event.preventDefault();
          place(event.dataTransfer.getData("text/plain"), Number(slot.dataset.sortSlot));
        });
      });
      return;
    }

    if (type === "farm_harvest" || type === "bus_loading") {
      const target = root.querySelector("[data-scene-target]");
      const result = root.querySelector("[data-scene-result]");
      let selectedAnswer = null;
      function checkAnswer(value) {
        const correct = String(value) === String(game.correct);
        if (correct) {
          result.textContent = String(value);
          target.disabled = true;
          root.querySelectorAll("[data-scene-answer]").forEach(function (choice) { choice.disabled = true; });
          showFeedback("أحسنت! وصلت الإجابة إلى المكان الصحيح. 🌟", true);
        } else {
          showFeedback("هذه ليست الإجابة المناسبة، جرب مرة أخرى.", false);
        }
      }
      root.querySelectorAll("[data-scene-answer]").forEach(function (choice) {
        choice.addEventListener("click", function () {
          selectedAnswer = choice.dataset.sceneAnswer;
          root.querySelectorAll("[data-scene-answer]").forEach(function (item) { item.classList.toggle("is-selected", item === choice); });
          showFeedback("اسحب الإجابة إلى الهدف أو اضغط عليه.", null);
        });
        choice.addEventListener("dragstart", function (event) {
          selectedAnswer = choice.dataset.sceneAnswer;
          event.dataTransfer.setData("text/plain", selectedAnswer);
          event.dataTransfer.effectAllowed = "move";
        });
      });
      target.addEventListener("click", function () {
        if (selectedAnswer !== null) checkAnswer(selectedAnswer);
      });
      target.addEventListener("dragover", function (event) { event.preventDefault(); });
      target.addEventListener("drop", function (event) {
        event.preventDefault();
        checkAnswer(event.dataTransfer.getData("text/plain"));
      });
      return;
    }

    if (type === "frog_jump") {
      bindAnswerButtons("[data-frog-answer]", "frogAnswer", game.correct, "أحسنت! قفز الضفدع إلى الورقة التالية. 🐸");
      return;
    }

    if (type === "multiplication_groups" || type === "multiplication_review") {
      bindAnswerButtons("[data-multiplication-answer]", "multiplicationAnswer", game.correct);
      return;
    }

    if (type === "addition_properties") {
      bindAnswerButtons("[data-property-answer]", "propertyAnswer", game.correct, "أحسنت! خاصية الجمع أعطت الناتج نفسه. 🌟");
      return;
    }

    if (type === "arithmetic_review") {
      const questions = game.questions || [];
      const equation = root.querySelector("[data-review-equation]");
      const options = root.querySelector(".game-answer-options");
      let currentQuestion = 0;
      options.addEventListener("click", function (event) {
        const button = event.target.closest("[data-review-answer]");
        if (!button) return;
        const question = questions[currentQuestion];
        if (String(button.dataset.reviewAnswer) !== String(question.correct)) {
          showFeedback("جرب مرة أخرى", false);
          return;
        }
        currentQuestion += 1;
        if (currentQuestion === questions.length) {
          options.querySelectorAll("button").forEach(function (choice) { choice.disabled = true; });
          showFeedback("أحسنت! أكملت تحدي المراجعة. 🌟", true);
          return;
        }
        const nextQuestion = questions[currentQuestion];
        equation.textContent = nextQuestion.equation + " = ؟";
        options.innerHTML = nextQuestion.options.map(function (option) {
          return '<button type="button" class="game-choice" data-review-answer="' + escapeHtml(option) + '">' + escapeHtml(option) + "</button>";
        }).join("");
        showFeedback("إجابة صحيحة! إليك المسألة التالية.", true);
      });
      return;
    }

    if (type === "share_plates") {
      const items = Array.from(root.querySelectorAll("[data-share-item]"));
      const plates = Array.from(root.querySelectorAll("[data-share-plate]"));
      const reset = root.querySelector("[data-share-reset]");
      const assignments = Array(items.length).fill(-1);
      let selectedItem = null;
      function allocate(itemIndex, plateIndex) {
        if (itemIndex < 0 || assignments[itemIndex] !== -1) return;
        assignments[itemIndex] = plateIndex;
        const item = items[itemIndex];
        item.disabled = true;
        item.classList.remove("is-selected");
        root.querySelector('[data-share-plate="' + plateIndex + '"] .share-plate-items').appendChild(item);
        root.querySelector('[data-share-count="' + plateIndex + '"]').textContent = String(
          assignments.filter(function (assignment) { return assignment === plateIndex; }).length
        );
        selectedItem = null;
        if (!assignments.every(function (assignment) { return assignment !== -1; })) {
          showFeedback("أحسنت! اختر العنصر التالي ووزعه.", true);
          return;
        }
        const counts = plates.map(function (plate) {
          return assignments.filter(function (assignment) { return assignment === Number(plate.dataset.sharePlate); }).length;
        });
        if (counts.every(function (count) { return count === Number(game.correctPerGroup); })) {
          showFeedback("أحسنت! وزعت العناصر بالتساوي. 🌟", true);
          plates.forEach(function (plate) { plate.setAttribute("aria-disabled", "true"); });
        } else {
          reset.hidden = false;
          showFeedback("لم تتساوَ الكميات بعد. ابدأ من جديد وحاول التوزيع بالتساوي.", false);
        }
      }
      items.forEach(function (item) {
        item.addEventListener("click", function () {
          if (item.disabled) return;
          selectedItem = Number(item.dataset.shareItem);
          items.forEach(function (choice) { choice.classList.toggle("is-selected", choice === item); });
          showFeedback("اختر الطبق أو المجموعة التي ستضع فيها العنصر.", null);
        });
        item.addEventListener("dragstart", function (event) {
          if (item.disabled) return;
          event.dataTransfer.setData("text/plain", item.dataset.shareItem);
          event.dataTransfer.effectAllowed = "move";
        });
      });
      plates.forEach(function (plate) {
        function choosePlate() {
          if (plate.getAttribute("aria-disabled") === "true") return;
          if (selectedItem !== null) allocate(selectedItem, Number(plate.dataset.sharePlate));
        }
        plate.addEventListener("click", choosePlate);
        plate.addEventListener("keydown", function (event) {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            choosePlate();
          }
        });
        plate.addEventListener("dragover", function (event) { event.preventDefault(); });
        plate.addEventListener("drop", function (event) {
          event.preventDefault();
          allocate(Number(event.dataTransfer.getData("text/plain")), Number(plate.dataset.sharePlate));
        });
      });
      reset.addEventListener("click", function () {
        assignments.fill(-1);
        items.forEach(function (item) {
          item.disabled = false;
          item.classList.remove("is-selected");
          root.querySelector(".share-items-pool").appendChild(item);
        });
        root.querySelectorAll("[data-share-count]").forEach(function (count) { count.textContent = "0"; });
        plates.forEach(function (plate) { plate.removeAttribute("aria-disabled"); });
        reset.hidden = true;
        showFeedback("", null);
      });
      return;
    }

    if (type === "pizza_fraction" || type === "fraction_review") {
      bindAnswerButtons("[data-fraction-answer]", "fractionAnswer", game.correct, "أحسنت! اخترت الجزء المتساوي الصحيح. 🌟");
      return;
    }

    if (type === "clock_set") {
      let hour = Number(game.initialHour) || 12;
      let minute = Number(game.initialMinute) || 0;
      const hourHand = root.querySelector("[data-clock-hour-hand]");
      const minuteHand = root.querySelector("[data-clock-minute-hand]");
      const display = root.querySelector("[data-clock-display]");
      function updateClock() {
        hourHand.style.transform = "rotate(" + (hour % 12 * 30 + minute * 0.5) + "deg)";
        minuteHand.style.transform = "rotate(" + (minute * 6) + "deg)";
        display.textContent = hour + ":" + String(minute).padStart(2, "0");
      }
      root.querySelector("[data-clock-hour-step]").addEventListener("click", function () {
        hour = hour % 12 + 1;
        updateClock();
        showFeedback("حرك عقرب الدقائق إلى الوقت المطلوب.", null);
      });
      root.querySelectorAll("[data-clock-minute]").forEach(function (button) {
        button.addEventListener("click", function () {
          minute = Number(button.dataset.clockMinute);
          root.querySelectorAll("[data-clock-minute]").forEach(function (choice) { choice.classList.toggle("is-selected", choice === button); });
          updateClock();
        });
      });
      root.querySelector("[data-clock-check]").addEventListener("click", function () {
        if (hour === Number(game.targetHour) && minute === Number(game.targetMinute)) {
          showFeedback("أحسنت! الساعة تعرض الوقت المطلوب. 🕒", true);
          root.querySelectorAll(".clock-controls button").forEach(function (button) { button.disabled = true; });
        } else {
          showFeedback("الوقت غير مطابق بعد. عدّل العقارب وجرب مرة أخرى.", false);
        }
      });
      return;
    }

    if (type === "length_measure") {
      bindAnswerButtons("[data-length-answer]", "lengthAnswer", game.correct, "أحسنت! اخترت وحدة الطول المناسبة. 🌟");
      return;
    }

    if (type === "solid_match") {
      bindAnswerButtons("[data-solid-answer]", "solidAnswer", game.correct, "أحسنت! هذا هو المجسم الصحيح. 🌟");
      return;
    }

    if (type === "measure_review") {
      bindAnswerButtons("[data-measure-answer]", "measureAnswer", game.correct);
      return;
    }

    if (type === "chart_reading") {
      bindAnswerButtons("[data-chart-answer]", "chartAnswer", game.correct, "أحسنت! قرأت قيمة العمود بشكل صحيح. 🌟");
      return;
    }

    root.querySelectorAll("[data-legacy-game-answer]").forEach(function (button) {
      button.addEventListener("click", function () {
        showFeedback(button.dataset.legacyGameAnswer === "correct" ? "أحسنت! 🌟" : "جرب مرة أخرى", button.dataset.legacyGameAnswer === "correct");
      });
    });
  }

  return { render: render, bind: bind };
})();

window.getSelectedGrade = function () {
  const queryGrade = new URLSearchParams(window.location.search).get("grade");
  return queryGrade || localStorage.getItem("selected-grade") || "1";
};

window.getCurriculumUnits = function (curriculum) {
  if (Array.isArray(curriculum.units)) return curriculum.units;
  return (curriculum.semesters || []).flatMap(function (semester) { return semester.units || []; });
};

window.loadCurriculum = async function (source) {
  const grade = window.getSelectedGrade();
  const gradeFile = grade === "2" ? "2" : grade === "3" ? "3" : "1";
  const curriculumPath = source || `data/curriculum/g${gradeFile}-math.json`;
  const response = await fetch(curriculumPath);
  if (!response.ok) throw new Error(`تعذر تحميل ${curriculumPath}`);
  return response.json();
};
