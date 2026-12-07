// Будує бокове меню з _nav/tree.js. Корінь репо береться з data-root на тезі script.
(function () {
  var script = document.currentScript;
  var root = script.getAttribute("data-root") || "";
  var base = new URL(root, location.href);

  function abs(path) { return new URL(path, base).pathname; }
  function here() {
    var p = location.pathname;
    return p.endsWith("/") ? p + "index.html" : p;
  }

  // Пункт із children стає випадаючим списком (кнопка-стрілка).
  // Пункт із #якорем веде на розділ сторінки; на поточній сторінці його підсвічує scroll spy.
  function pageItem(node, cur) {
    var li = document.createElement("li");
    var row = document.createElement("div");
    row.className = "nav-row";
    var a = document.createElement("a");
    a.textContent = node.title;
    a.href = new URL(node.path, base).href;
    var samePage = decodeURIComponent(abs(node.path)) === decodeURIComponent(cur);
    var hash = node.path.indexOf("#") >= 0 ? node.path.split("#")[1] : "";
    if (samePage && !hash) a.setAttribute("aria-current", "page");
    if (samePage && hash) { a.setAttribute("data-anchor", hash); anchors.push(a); }
    row.appendChild(a);
    li.appendChild(row);
    if (node.children && node.children.length) {
      li.classList.add("nav-has-kids");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "nav-toggle";
      btn.setAttribute("aria-label", "Розгорнути: " + node.title);
      btn.addEventListener("click", function () { setOpen(li, !li.classList.contains("nav-open")); });
      row.appendChild(btn);
      li.appendChild(list(node.children, cur));
      setOpen(li, samePage && !hash && window.innerWidth > 700);
    }
    return li;
  }
  function setOpen(li, on) {
    li.classList.toggle("nav-open", on);
    var b = li.querySelector(":scope > .nav-row > .nav-toggle");
    if (b) b.setAttribute("aria-expanded", on ? "true" : "false");
  }

  var anchors = [];
  function spy() {
    if (!anchors.length) return;
    var act = null;
    anchors.forEach(function (a) {
      var t = document.getElementById(a.getAttribute("data-anchor"));
      if (t && t.getBoundingClientRect().top < 120) act = a;
    });
    anchors.forEach(function (a) { a.classList.toggle("nav-active", a === act); });
    if (act) {
      var li = act.closest("li").parentElement.closest("li.nav-has-kids");
      while (li) { setOpen(li, true); li = li.parentElement.closest("li.nav-has-kids"); }
    }
  }
  function list(nodes, cur) {
    var ul = document.createElement("ul");
    nodes.forEach(function (n) {
      if (n.branch) {
        var h = document.createElement("li");
        h.className = "nav-branch";
        h.textContent = n.branch;
        ul.appendChild(h);
        n.pages.forEach(function (p) { ul.appendChild(pageItem(p, cur)); });
      } else {
        ul.appendChild(pageItem(n, cur));
      }
    });
    return ul;
  }

  function build() {
    var nav = document.createElement("nav");
    nav.id = "site-nav";
    nav.setAttribute("aria-label", "Навігатор репо");
    var t = document.createElement("div");
    t.className = "nav-title";
    t.textContent = "Чесний курс";
    nav.appendChild(t);
    nav.appendChild(list(window.NAV_TREE || [], here()));
    document.body.classList.add("has-nav");
    document.body.insertBefore(nav, document.body.firstChild);
    if (anchors.length) {
      window.addEventListener("scroll", spy, { passive: true });
      spy();
    }
  }

  var css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = new URL("_nav/nav.css", base).href;
  document.head.appendChild(css);

  var tree = document.createElement("script");
  tree.src = new URL("_nav/tree.js", base).href;
  tree.onload = build;
  document.head.appendChild(tree);
})();
