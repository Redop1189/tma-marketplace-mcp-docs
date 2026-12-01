// TMA Marketplace MCP docs: theme toggle, copy buttons, mobile menu, search (Ctrl/⌘ + K).
(function () {
  var root = document.documentElement;

  // ---- theme (remembered per browser; falls back to the system setting) ----
  function setTheme(t) {
    root.setAttribute("data-theme", t);
    try { localStorage.setItem("tma-docs-theme", t); } catch (e) {}
  }
  var toggle = document.getElementById("theme-toggle");
  if (toggle) toggle.addEventListener("click", function () {
    setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });

  // ---- copy buttons: <button class="copy-btn" data-copy="text"> or data-copy-target="#id" ----
  document.addEventListener("click", function (e) {
    var btn = e.target.closest(".copy-btn");
    if (!btn) return;
    var text = btn.getAttribute("data-copy");
    if (text === null) {
      var target = document.querySelector(btn.getAttribute("data-copy-target"));
      text = target ? target.innerText : "";
    }
    var done = function () {
      var old = btn.textContent;
      btn.classList.add("done");
      btn.textContent = "Copied";
      setTimeout(function () { btn.classList.remove("done"); btn.textContent = old; }, 1600);
    };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, done);
    else {
      var ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (err) {}
      document.body.removeChild(ta); done();
    }
  });

  // ---- "On this page": highlight the section being read ----
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll(".toc a"));
  if (tocLinks.length && "IntersectionObserver" in window) {
    var byId = {};
    tocLinks.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var visible = {};
    var mark = function () {
      var first = null;
      tocLinks.forEach(function (a) { var id = a.getAttribute("href").slice(1); if (!first && visible[id]) first = a; });
      if (!first) return;
      tocLinks.forEach(function (a) { a.classList.toggle("active", a === first); });
    };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { visible[e.target.id] = e.isIntersecting; });
      mark();
    }, { rootMargin: "-110px 0px -55% 0px" });
    Object.keys(byId).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }

  // ---- mobile menu ----
  var menu = document.getElementById("menu-btn");
  if (menu) menu.addEventListener("click", function () { document.body.classList.toggle("menu-open"); });

  // ---- search ----
  var dialog = document.getElementById("search-dialog");
  var input = document.getElementById("search-input");
  var results = document.getElementById("search-results");
  var base = document.body.getAttribute("data-base") || "";
  var index = window.TMA_SEARCH_INDEX || [];
  var sel = 0;

  function render(q) {
    q = (q || "").trim().toLowerCase();
    var hits = index.filter(function (p) {
      if (!q) return true;
      return (p.t + " " + p.d + " " + p.k).toLowerCase().indexOf(q) !== -1;
    }).slice(0, 12);
    sel = 0;
    if (!hits.length) { results.innerHTML = '<div class="search-empty">No pages match “' + q.replace(/</g, "&lt;") + '”.</div>'; return; }
    results.innerHTML = hits.map(function (p, i) {
      return '<a href="' + base + p.u + '"' + (i === 0 ? ' class="sel"' : "") + ">" + p.t + "<small>" + p.d + "</small></a>";
    }).join("");
  }
  function open() { if (!dialog) return; dialog.classList.add("open"); input.value = ""; render(""); setTimeout(function () { input.focus(); }, 10); }
  function close() { if (dialog) dialog.classList.remove("open"); }

  var sb = document.getElementById("search-btn");
  if (sb) sb.addEventListener("click", open);
  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); open(); }
    if (e.key === "Escape") close();
  });
  if (dialog) {
    dialog.addEventListener("click", function (e) { if (e.target === dialog) close(); });
    input.addEventListener("input", function () { render(input.value); });
    input.addEventListener("keydown", function (e) {
      var links = results.querySelectorAll("a");
      if (!links.length) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        links[sel].classList.remove("sel");
        sel = (sel + (e.key === "ArrowDown" ? 1 : links.length - 1)) % links.length;
        links[sel].classList.add("sel");
        links[sel].scrollIntoView({ block: "nearest" });
      }
      if (e.key === "Enter") { e.preventDefault(); window.location.href = links[sel].getAttribute("href"); }
    });
  }
})();
