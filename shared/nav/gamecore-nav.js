/*
 * GameCore — shared addon navigation bar.
 *
 * Drop this file (with gamecore-nav.css) in your addon's web root and add:
 *   <link rel="stylesheet" href="gamecore-nav.css">
 *   <script src="gamecore-nav.js" defer></script>
 *
 * Everything is served on ONE origin behind the Caddy reverse-proxy
 * (https://box:8443): the core answers /gc/addons and each web addon
 * lives under its own path prefix (addon.json "path", e.g. /roms).
 * Links and the registry fetch are origin-relative — no host, no port.
 *
 * Accessed directly on the addon's loopback port (dev), /gc/addons does
 * not exist: the bar renders bare and the addon stays usable.
 */
(function () {
  'use strict';

  function link(href, label, active) {
    var a = document.createElement('a');
    a.href = href;
    a.textContent = label;
    a.className = 'gc-nav-item' + (active ? ' active' : '');
    if (active) a.setAttribute('aria-current', 'page');
    return a;
  }

  function render(addons) {
    var nav = document.createElement('nav');
    nav.className = 'gc-nav';
    nav.setAttribute('aria-label', 'GameCore pages');

    // The brand is the way home; a phone keeps only its mark, so the pages' names fit.
    var brand = link('/', '', false);
    brand.className = 'gc-nav-brand';
    brand.setAttribute('aria-label', 'GameCore home');
    brand.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">'
      + '<path fill="currentColor" fill-rule="evenodd"'
      + ' d="M9.5 2h5A1.5 1.5 0 0 1 16 3.5V8h4.5A1.5 1.5 0 0 1 22 9.5v5a1.5 1.5 0 0 1-1.5 1.5H16v4.5a1.5 1.5 0 0 1-1.5 1.5h-5A1.5 1.5 0 0 1 8 20.5V16H3.5A1.5 1.5 0 0 1 2 14.5v-5A1.5 1.5 0 0 1 3.5 '
      + '8H8V3.5A1.5 1.5 0 0 1 9.5 2zM12 8.6l-2.9 1.7v3.4l2.9 1.7 2.9-1.7v-3.4z"/></svg><span>GameCore</span>';
    nav.appendChild(brand);

    addons
      .filter(function (a) { return a.type === 'web' && a.path; })
      .forEach(function (a) {
        var href = a.path.replace(/\/+$/, '') + '/';
        var active = location.pathname === href || location.pathname.indexOf(href) === 0;
        nav.appendChild(link(href, a.label || a.name, active));
      });

    document.body.prepend(nav);
    document.body.classList.add('gc-nav-present');
    var here = nav.querySelector('.active');
    if (here) nav.scrollLeft = here.offsetLeft - 60;
  }

  fetch('/gc/addons')
    .then(function (r) { return r.ok ? r.json() : []; })
    .then(function (addons) { render(Array.isArray(addons) ? addons : []); })
    .catch(function () { render([]); }); // registry unreachable → bare bar, addon still usable
})();
