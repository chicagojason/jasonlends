/* Shared site behavior: footer year, mobile nav, Calendly pop-over. */
(function () {
  "use strict";
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  var menuBtn = document.getElementById("menuBtn");
  var navLinks = document.getElementById("navLinks");
  if (menuBtn && navLinks && !menuBtn.dataset.bound) {
    menuBtn.dataset.bound = "1";
    menuBtn.addEventListener("click", function () {
      var open = navLinks.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      menuBtn.textContent = open ? "✕" : "☰";
    });
    navLinks.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        navLinks.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.textContent = "☰";
      }
    });
  }

  /* Calendly pop-over: intercept every Calendly link; plain href is the fallback. */
  var CALENDLY_URL = "https://calendly.com/jason-finn-lends/consult";
  function openCalendly(e) {
    if (window.Calendly && window.Calendly.initPopupWidget) {
      e.preventDefault();
      window.Calendly.initPopupWidget({ url: CALENDLY_URL });
      return false;
    }
    return true; /* widget unavailable: follow the link normally */
  }
  document.querySelectorAll('a[href*="calendly.com"]').forEach(function (a) {
    a.removeAttribute("target");
    a.addEventListener("click", openCalendly);
  });
  var s = document.createElement("script");
  s.src = "https://assets.calendly.com/assets/external/widget.js";
  s.async = true;
  document.head.appendChild(s);

  /* Copy-to-clipboard buttons (referrals page). */
  document.querySelectorAll(".copy-btn[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy");
      function done() {
        btn.textContent = "Copied ✓";
        btn.classList.add("copied");
        setTimeout(function () { btn.textContent = "Copy"; btn.classList.remove("copied"); }, 1800);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { fallback(); });
      } else { fallback(); }
      function fallback() {
        var ta = document.createElement("textarea");
        ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); done(); } catch (e) {}
        document.body.removeChild(ta);
      }
    });
  });

  /* Referrals search: filter categories, auto-open matches. */
  var refSearch = document.getElementById("refSearch");
  if (refSearch) {
    var refItems = Array.prototype.slice.call(document.querySelectorAll(".ref-item"));
    refSearch.addEventListener("input", function () {
      var q = refSearch.value.trim().toLowerCase();
      refItems.forEach(function (item) {
        var hit = !q || item.textContent.toLowerCase().indexOf(q) !== -1;
        item.style.display = hit ? "" : "none";
        if (q && hit) item.open = true;
        if (!q) item.open = false;
      });
    });
  }
})();
