(function () {
  "use strict";

  const page = window.location.pathname.split("/").pop() || "index.html";
  const storedHome = localStorage.getItem("olive-home") || "home.html";
  let toggle = document.querySelector("[data-home-toggle]");

  if (!toggle && page !== "index.html") {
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
