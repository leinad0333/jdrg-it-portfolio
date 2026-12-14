/* ==========================================================
   Personal IT Portfolio: script.js
   No dependencies. Content lives in index.html, so you rarely
   need to edit this file.
   ========================================================== */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Footer year ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Mobile navigation ---------- */
  var toggle = document.getElementById("menu-toggle");
  var sidebar = document.getElementById("sidebar");
  var scrim = document.querySelector(".scrim");

  function setNavOpen(open) {
    document.body.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  if (toggle && sidebar) {
    toggle.addEventListener("click", function () {
      setNavOpen(!document.body.classList.contains("nav-open"));
    });
    if (scrim) scrim.addEventListener("click", function () { setNavOpen(false); });
    sidebar.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { setNavOpen(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("nav-open")) {
        setNavOpen(false);
        toggle.focus();
      }
    });
    window.matchMedia("(min-width: 961px)").addEventListener("change", function (e) {
      if (e.matches) setNavOpen(false);
    });
  }

  /* ---------- Highlight the current section in the nav ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav a"));
  var sections = Array.prototype.slice.call(document.querySelectorAll("main section[id]"));

  function setActive(id) {
    navLinks.forEach(function (link) {
      if (link.getAttribute("href") === "#" + id) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  if ("IntersectionObserver" in window && sections.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { rootMargin: "-35% 0px -60% 0px" });
    sections.forEach(function (section) { observer.observe(section); });
  }

  // The last section is short, so make sure it highlights at the bottom of the page.
  window.addEventListener("scroll", function () {
    var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom && sections.length) setActive(sections[sections.length - 1].id);
  }, { passive: true });

  setActive("home");

  /* ---------- Hero console typing effect (runs once) ---------- */
  function runConsole() {
    var box = document.querySelector("[data-console]");
    if (!box) return;

    var lines = Array.prototype.slice.call(box.querySelectorAll(".line"));
    if (!lines.length) return;

    var cursor = document.createElement("span");
    cursor.className = "cursor";
    cursor.setAttribute("aria-hidden", "true");

    // With reduced motion, show everything immediately.
    if (reduceMotion) {
      lines[lines.length - 1].appendChild(cursor);
      return;
    }

    function wait(ms) {
      return new Promise(function (resolve) { setTimeout(resolve, ms); });
    }

    var prepared = lines.map(function (line) {
      var typed = line.querySelector(".typed");
      var text = typed ? typed.textContent : "";
      if (typed) typed.textContent = "";
      line.hidden = true;
      return { line: line, typed: typed, text: text };
    });

    (async function () {
      for (var i = 0; i < prepared.length; i++) {
        var item = prepared[i];
        await wait(item.typed ? 350 : 130);
        item.line.hidden = false;
        item.line.appendChild(cursor);
        if (item.typed) {
          for (var c = 0; c < item.text.length; c++) {
            item.typed.textContent += item.text.charAt(c);
            await wait(38);
          }
        }
      }
    })();
  }

  runConsole();

  /* ---------- Contact form (opens the visitor's email app) ---------- */
  var form = document.getElementById("contact-form");
  var statusEl = document.getElementById("form-status");

  if (form && statusEl) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var fields = form.querySelectorAll("input, textarea");
      var firstInvalid = null;
      fields.forEach(function (field) {
        var valid = field.checkValidity();
        field.classList.toggle("is-invalid", !valid);
        if (!valid && !firstInvalid) firstInvalid = field;
      });

      if (firstInvalid) {
        statusEl.textContent = "Fill in your name, a valid email and a message, then send again.";
        statusEl.classList.add("is-error");
        firstInvalid.focus();
        return;
      }

      var to = form.getAttribute("data-email");
      var name = form.elements.name.value.trim();
      var from = form.elements.email.value.trim();
      var message = form.elements.message.value.trim();

      var subject = "Portfolio inquiry from " + name;
      var body = message + "\n\n" + name + "\n" + from;

      statusEl.classList.remove("is-error");
      statusEl.textContent = "Your email app should open with the message ready to send. If it doesn't, write to " + to + ".";

      window.location.href =
        "mailto:" + to +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(body);
    });

    form.addEventListener("input", function (e) {
      if (e.target.classList) e.target.classList.remove("is-invalid");
    });
  }
})();
