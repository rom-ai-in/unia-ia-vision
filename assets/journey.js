(function () {
  var lang = "fr";
  try { lang = localStorage.getItem("unia_pres_lang") || "fr"; } catch (e) {}
  if (lang !== "de" && lang !== "it") lang = "fr";

  function apply(next) {
    lang = next;
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-k]").forEach(function (el) {
      var pack = window.COPY && window.COPY[el.getAttribute("data-k")];
      if (pack && pack[lang]) el.textContent = pack[lang];
    });
    var title = window.COPY && window.COPY["doc.title"];
    if (title && title[lang]) document.title = title[lang];
    var nav = document.querySelector(".v-steps");
    var lab = window.COPY && window.COPY["nav.aria"];
    if (nav && lab && lab[lang]) nav.setAttribute("aria-label", lab[lang]);
    document.querySelectorAll(".v-langs button").forEach(function (b) {
      var on = b.getAttribute("data-l") === lang;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    try { localStorage.setItem("unia_pres_lang", lang); } catch (e) {}
  }

  var steps = ["e1", "e2", "e3", "e4", "e5", "e6"];
  function onScroll() {
    var y = window.scrollY + 190;
    var cur = steps[0];
    steps.forEach(function (id) {
      var el = document.getElementById(id);
      if (el && el.offsetTop <= y) cur = id;
    });
    document.querySelectorAll(".v-steps a").forEach(function (a) {
      var on = a.getAttribute("href") === "#" + cur;
      a.classList.toggle("on", on);
      if (on) a.setAttribute("aria-current", "step");
      else a.removeAttribute("aria-current");
    });
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var bar = document.getElementById("prog");
    if (bar) bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest(".v-langs button");
    if (b) { apply(b.getAttribute("data-l")); return; }
    var a = e.target.closest('a[href^="#UC-"]');
    if (!a) return;
    var el = document.querySelector(a.getAttribute("href"));
    if (el && el.tagName === "DETAILS") el.open = true;
  });

  function hashOpen() {
    var id = decodeURIComponent(location.hash.slice(1));
    var el = id && document.getElementById(id);
    if (el && el.tagName === "DETAILS") el.open = true;
  }

  apply(lang);
  hashOpen();
  window.addEventListener("hashchange", hashOpen);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();
