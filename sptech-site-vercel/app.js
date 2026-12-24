// Navegação por #, alto contraste, tamanho da letra, menu, abas e perguntas. Nada é enviado a lugar nenhum.
(function () {
  var root = document.documentElement;
  var main = document.getElementById('conteudo');
  var views = Array.prototype.slice.call(document.querySelectorAll('.view'));
  var menu = document.getElementById('menu');
  var opener = document.querySelector('.menu-open');
  var row = document.querySelector('.top .top-row');
  var SIZES = [0.9, 1, 1.125, 1.25, 1.4];

  function load(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function save(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }
  function all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

  // cabeçalho: se os itens não cabem (também com letra grande), a navegação desce uma linha;
  // em telas estreitas vira menu, e só em último caso A− e A+ ficam dentro dele
  function over() { return row.scrollWidth > row.clientWidth + 1; }
  function fit() {
    root.classList.remove('stacked', 'compact', 'tight');
    if (!over()) return;
    root.classList.add(window.innerWidth >= 1000 ? 'stacked' : 'compact');
    if (over()) { root.classList.remove('stacked'); root.classList.add('compact'); }
    if (over()) root.classList.add('tight');
  }

  function setContrast(on) {
    root.classList.toggle('hc', on);
    all('.contrast').forEach(function (b) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  }
  var stored = load('contraste');
  setContrast(stored ? stored === '1' : window.matchMedia('(prefers-contrast: more)').matches);
  all('.contrast').forEach(function (b) {
    b.addEventListener('click', function () {
      var on = !root.classList.contains('hc');
      setContrast(on); save('contraste', on ? '1' : '0'); fit();
    });
  });

  var size = SIZES.indexOf(parseFloat(load('letra')));
  if (size < 0) size = 1;
  function setSize() {
    root.style.setProperty('--scale', SIZES[size]);
    all('[data-size]').forEach(function (b) {
      var dir = Number(b.getAttribute('data-size'));
      b.setAttribute('aria-disabled', (dir < 0 ? size === 0 : size === SIZES.length - 1) ? 'true' : 'false');
    });
    fit();
  }
  all('[data-size]').forEach(function (b) {
    b.addEventListener('click', function () {
      size = Math.max(0, Math.min(SIZES.length - 1, size + Number(b.getAttribute('data-size'))));
      save('letra', SIZES[size]); setSize();
    });
  });

  function openMenu(open) {
    menu.hidden = !open;
    opener.setAttribute('aria-expanded', open ? 'true' : 'false');
    root.classList.toggle('locked', open);
    all('.top, main, .foot').forEach(function (el) { el.inert = open; });
    if (open) { menu.scrollTop = 0; menu.querySelector('.menu-close').focus(); }
  }
  opener.addEventListener('click', function () { openMenu(true); });
  menu.querySelector('.menu-close').addEventListener('click', function () { openMenu(false); opener.focus(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { openMenu(false); opener.focus(); } });

  function current() {
    var key = location.hash.slice(1);
    return views.some(function (v) { return v.dataset.view === key; }) ? key : 'inicio';
  }
  function show(moved) {
    var key = current();
    views.forEach(function (v) { v.hidden = v.dataset.view !== key; });
    all('[data-nav]').forEach(function (a) {
      if (a.dataset.nav === key) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (!menu.hidden) openMenu(false);
    if (moved) {
      window.scrollTo(0, 0);
      var h = document.querySelector('.view[data-view="' + key + '"] h1');
      if (h) h.focus({ preventScroll: true });
    }
  }
  window.addEventListener('hashchange', function () { show(true); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var href = a.getAttribute('href');
    if (href === '#conteudo') { e.preventDefault(); main.focus(); main.scrollIntoView(); }
    else if (href.slice(1) === current()) { if (!menu.hidden) openMenu(false); window.scrollTo(0, 0); }
  });

  all('[role="tablist"]').forEach(function (list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    function pick(tab) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).toggleAttribute('data-off', !on);
      });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(t); });
      t.addEventListener('keydown', function (e) {
        var step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (!step) return;
        e.preventDefault();
        var next = tabs[(i + step + tabs.length) % tabs.length];
        pick(next); next.focus();
      });
    });
  });

  // perguntas: sanfona no celular, todas abertas em telas largas
  var wide = window.matchMedia('(min-width: 860px)');
  var faqs = all('.faq');
  function syncFaq() {
    faqs.forEach(function (li) {
      var b = li.querySelector('button');
      b.disabled = wide.matches;
      b.setAttribute('aria-expanded', wide.matches || li.classList.contains('open') ? 'true' : 'false');
      li.querySelector('.chev').style.display = wide.matches ? 'none' : '';
    });
  }
  faqs.forEach(function (li) {
    li.querySelector('button').addEventListener('click', function () { li.classList.toggle('open'); syncFaq(); });
  });
  if (wide.addEventListener) wide.addEventListener('change', syncFaq);
  syncFaq();

  window.addEventListener('resize', fit);
  setSize();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  show(false);
})();
