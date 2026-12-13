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
})();
