// Будує бокове меню з _nav/tree.js. Корінь репо береться з data-root на тезі script.
// Вузол дерева: { title, path, icon?, children? }. icon: "home" | "search".
// Пункт із children розгортається стрілкою зліва. Пункт із #якорем веде на розділ сторінки;
// на поточній сторінці його підсвічує scroll spy.
(function () {
  var script = document.currentScript;
  var root = script.getAttribute("data-root") || "";
  var base = new URL(root, location.href);

  var ICONS = {
    home: '<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>'
  };
  function svg(inner, cls) {
    return '<svg class="' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + "</svg>";
  }

  function abs(path) { return new URL(path, base).pathname; }
  function here() {
    var p = location.pathname;
    return p.endsWith("/") ? p + "index.html" : p;
  }

  var anchors = [];

  function pageItem(node, cur, depth) {
    var li = document.createElement("li");
    var row = document.createElement("div");
    row.className = "nav-row";
    var a = document.createElement("a");
    a.href = new URL(node.path, base).href;
    a.innerHTML = (node.icon && ICONS[node.icon] ? svg(ICONS[node.icon], "nav-icon") : "") + "<span></span>";
    a.lastChild.textContent = node.title;
    var samePage = decodeURIComponent(abs(node.path)) === decodeURIComponent(cur);
    var hash = node.path.indexOf("#") >= 0 ? node.path.split("#")[1] : "";
    if (samePage && !hash) a.setAttribute("aria-current", "page");
    if (samePage && hash) { a.setAttribute("data-anchor", hash); anchors.push(a); }

    if (node.children && node.children.length) {
      li.classList.add("nav-has-kids");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "nav-toggle";
      btn.setAttribute("aria-label", "Розгорнути: " + node.title);
      btn.innerHTML = svg('<path d="m9 6 6 6-6 6"/>', "nav-caret");
      btn.addEventListener("click", function () { setOpen(li, !li.classList.contains("nav-open")); });
      row.appendChild(btn);
      row.appendChild(a);
      li.appendChild(row);
      li.appendChild(list(node.children, cur, depth + 1));
      setOpen(li, samePage && !hash);
    } else {
      if (depth === 0) row.classList.add("nav-row-pad");
      row.appendChild(a);
      li.appendChild(row);
    }
    return li;
  }
  function setOpen(li, on) {
    li.classList.toggle("nav-open", on);
    var b = li.querySelector(":scope > .nav-row > .nav-toggle");
    if (b) b.setAttribute("aria-expanded", on ? "true" : "false");
  }
  function list(nodes, cur, depth) {
    var ul = document.createElement("ul");
    nodes.forEach(function (n) { ul.appendChild(pageItem(n, cur, depth || 0)); });
    return ul;
  }

  function spy() {
    var act = null;
    anchors.forEach(function (a) {
      var t = document.getElementById(a.getAttribute("data-anchor"));
      if (t && t.getBoundingClientRect().top < 120) act = a;
    });
    anchors.forEach(function (a) { a.classList.toggle("nav-active", a === act); });
  }

  function setCollapsed(on) {
    document.body.classList.toggle("nav-collapsed", on);
    try { localStorage.setItem("navCollapsed", on ? "1" : ""); } catch (e) {}
  }

  function build() {
    var nav = document.createElement("nav");
    nav.id = "site-nav";
    nav.setAttribute("aria-label", "Навігатор репо");
    var head = document.createElement("div");
    head.className = "nav-head";
    head.innerHTML = '<span class="nav-title">Чесний курс</span>';
    var hide = document.createElement("button");
    hide.type = "button";
    hide.className = "nav-hide";
    hide.setAttribute("aria-label", "Сховати меню");
    hide.innerHTML = svg('<path d="m15 6-6 6 6 6"/>', "nav-caret");
    hide.addEventListener("click", function () { setCollapsed(true); });
    head.appendChild(hide);
    nav.appendChild(head);
    nav.appendChild(list(window.NAV_TREE || [], here(), 0));

    var show = document.createElement("button");
    show.type = "button";
    show.id = "nav-show";
    show.setAttribute("aria-label", "Показати меню");
    show.innerHTML = svg('<path d="m9 6 6 6-6 6"/>', "nav-caret");
    show.addEventListener("click", function () { setCollapsed(false); });

    document.body.classList.add("has-nav");
    document.body.insertBefore(show, document.body.firstChild);
    document.body.insertBefore(nav, document.body.firstChild);
    var saved = "";
    try { saved = localStorage.getItem("navCollapsed"); } catch (e) {}
    if (saved) setCollapsed(true);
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
