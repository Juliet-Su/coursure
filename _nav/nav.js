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

  function pageItem(node, cur) {
    var li = document.createElement("li");
    var a = document.createElement("a");
    a.textContent = node.title;
    a.href = new URL(node.path, base).href;
    if (decodeURIComponent(abs(node.path)) === decodeURIComponent(cur)) a.setAttribute("aria-current", "page");
    li.appendChild(a);
    if (node.children && node.children.length) li.appendChild(list(node.children, cur));
    return li;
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
