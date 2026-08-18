/* =========================================================
   INOAC · interacciones
   1. Menú móvil
   2. Cabecera con sombra al hacer scroll
   3. Reveal on scroll (respeta prefers-reduced-motion)
   4. Calibrador vernier animado (SH.03 — Producción)
   ========================================================= */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Menú móvil ---------- */
  var navToggle = document.getElementById("navToggle");
  var mainNav = document.getElementById("mainNav");

  if (navToggle && mainNav) {
    navToggle.addEventListener("click", function () {
      var isOpen = mainNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    mainNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        mainNav.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- 2. Cabecera con sombra al hacer scroll ---------- */
  var header = document.getElementById("siteHeader");
  if (header) {
    var applyHeaderState = function () {
      if (window.scrollY > 12) {
        header.style.boxShadow = "0 8px 24px rgba(0,0,0,.35)";
      } else {
        header.style.boxShadow = "none";
      }
    };
    document.addEventListener("scroll", applyHeaderState, { passive: true });
    applyHeaderState();
  }

  /* ---------- 3. Reveal on scroll ---------- */
  var revealTargets = document.querySelectorAll(
    ".cap-card, .caliper-card, .process-step, .client-badge, .plant-plate, .plant-text, .commitment-list li, .commitment-grid > div:first-child"
  );

  revealTargets.forEach(function (el, i) {
    el.setAttribute("data-reveal", "");
    el.style.transitionDelay = reduceMotion ? "0s" : Math.min(i % 6, 5) * 70 + "ms";
  });

  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    document.querySelectorAll("[data-reveal]").forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    document.querySelectorAll("[data-reveal]").forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ---------- 4. Calibrador vernier animado ---------- */
  var MAX_REFERENCE = 5000; // escala superior de referencia para el recorrido de las mordazas
  var MAX_TRAVEL = 68; // px que puede recorrer cada mordaza hacia el centro

  function buildTicks(group) {
    if (!group) return;
    var startX = 34, endX = 226, count = 26;
    var frag = document.createDocumentFragment();
    for (var i = 0; i <= count; i++) {
      var x = startX + ((endX - startX) * i) / count;
      var tall = i % 4 === 0;
      var line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("x1", x);
      line.setAttribute("x2", x);
      line.setAttribute("y1", tall ? 38 : 41);
      line.setAttribute("y2", tall ? 52 : 49);
      frag.appendChild(line);
    }
    group.appendChild(frag);
  }

  function animateCount(el, target, isStatic, suffix) {
    suffix = suffix || "";
    if (isStatic || reduceMotion) {
      el.textContent = target.toLocaleString("es-MX") + suffix;
      return;
    }
    var start = 0;
    var duration = 1400;
    var startTime = null;

    function step(ts) {
      if (!startTime) startTime = ts;
      var progress = Math.min((ts - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var current = Math.round(start + (target - start) * eased);
      el.textContent = current.toLocaleString("es-MX") + (progress >= 1 ? suffix : "");
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target.toLocaleString("es-MX") + suffix;
      }
    }
    requestAnimationFrame(step);
  }

  var caliperCards = document.querySelectorAll(".caliper-card");

  caliperCards.forEach(function (card) {
    buildTicks(card.querySelector(".caliper-ticks"));

    var numberEl = card.querySelector(".caliper-number");
    var value = parseInt(numberEl.getAttribute("data-value"), 10) || 0;
    var isStatic = numberEl.getAttribute("data-static") === "1";
    var suffix = card.getAttribute("data-suffix");

    var fraction = Math.min(value / MAX_REFERENCE, 1);
    var travel = isStatic ? 14 : fraction * MAX_TRAVEL;
    card.style.setProperty("--jaw-l", travel + "px");
    card.style.setProperty("--jaw-r", -travel + "px");

    if (suffix !== null && suffix !== undefined) {
      numberEl.dataset.suffix = suffix;
    }
  });

  if ("IntersectionObserver" in window) {
    var caliperObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var card = entry.target;
            var numberEl = card.querySelector(".caliper-number");
            var value = parseInt(numberEl.getAttribute("data-value"), 10) || 0;
            var isStatic = numberEl.getAttribute("data-static") === "1";
            var suffix = numberEl.dataset.suffix || "";

            requestAnimationFrame(function () {
              card.classList.add("is-measured");
            });
            animateCount(numberEl, value, isStatic, suffix);

            caliperObserver.unobserve(card);
          }
        });
      },
      { threshold: 0.4 }
    );
    caliperCards.forEach(function (card) {
      caliperObserver.observe(card);
    });
  } else {
    caliperCards.forEach(function (card) {
      card.classList.add("is-measured");
      var numberEl = card.querySelector(".caliper-number");
      animateCount(
        numberEl,
        parseInt(numberEl.getAttribute("data-value"), 10) || 0,
        true,
        numberEl.dataset.suffix || ""
      );
    });
  }
  /* ---------- 5. Modal de vacantes activas (simulación) ---------- */
  var vacOverlay = document.getElementById("vacOverlay");
  var vacModal = vacOverlay ? vacOverlay.querySelector(".vac-modal") : null;
  var vacOpenBtn = document.getElementById("btnVerVacantes");
  var vacCloseBtn = document.getElementById("vacClose");
  var vacListItems = document.querySelectorAll(".vac-list-item");
  var vacSheets = document.querySelectorAll(".vac-sheet");
  var lastFocusedEl = null;

  function openVacantes(e) {
    if (e) e.preventDefault();
    if (!vacOverlay) return;
    lastFocusedEl = document.activeElement;
    vacOverlay.hidden = false;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(function () {
      vacOverlay.classList.add("is-open");
    });
    if (vacCloseBtn) vacCloseBtn.focus();
    document.addEventListener("keydown", onVacKeydown);
  }

  function closeVacantes() {
    if (!vacOverlay) return;
    vacOverlay.classList.remove("is-open");
    document.body.style.overflow = "";
    document.removeEventListener("keydown", onVacKeydown);
    window.setTimeout(function () {
      vacOverlay.hidden = true;
    }, 220);
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  function onVacKeydown(e) {
    if (e.key === "Escape") {
      closeVacantes();
      return;
    }
    // trampa de foco básica dentro del modal
    if (e.key === "Tab" && vacModal) {
      var focusable = vacModal.querySelectorAll(
        'button, a[href], [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  function selectJob(jobId) {
    vacListItems.forEach(function (item) {
      item.classList.toggle("is-active", item.getAttribute("data-job") === jobId);
    });
    vacSheets.forEach(function (sheet) {
      sheet.classList.toggle("is-active", sheet.getAttribute("data-job") === jobId);
    });
    var detail = document.getElementById("vacDetail");
    if (detail) detail.scrollTop = 0;
  }

  if (vacOpenBtn) vacOpenBtn.addEventListener("click", openVacantes);
  if (vacCloseBtn) vacCloseBtn.addEventListener("click", closeVacantes);

  if (vacOverlay) {
    vacOverlay.addEventListener("click", function (e) {
      if (e.target === vacOverlay) closeVacantes();
    });
  }

  vacListItems.forEach(function (item) {
    item.addEventListener("click", function () {
      selectJob(item.getAttribute("data-job"));
    });
  });

  document.querySelectorAll(".vac-apply").forEach(function (link) {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      var sheet = link.closest(".vac-sheet");
      var jobName = sheet ? sheet.querySelector("h3").textContent : "esta vacante";
      link.textContent = "Postulación enviada ✓";
      link.style.pointerEvents = "none";
      link.style.opacity = ".7";
      window.setTimeout(function () {
        alert(
          "Esto es una simulación de la propuesta de diseño.\n\nEn el sitio real, este botón enviaría tu postulación a \u201c" +
            jobName +
            "\u201d al equipo de Recursos Humanos de INOAC."
        );
      }, 250);
    });
  });
})();
