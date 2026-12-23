// GameCore addons — what every page draws the same way (see shared/ui/DESIGN.md).
// gcIcon(name, extraClass): inline SVG, 24 px grid, 1.75 stroke; no emoji is used as an icon.
// gcBand(color): the page takes a console's colour. gcHead({...}): the band of the page.
(function () {
  const P = {
    download: '<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>',
    upload: '<path d="M12 20V9"/><path d="m7 14 5-5 5 5"/><path d="M5 4h14"/>',
    trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>',
    restore: '<path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M4 4v5h5"/>',
    plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
    save: '<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4"/><path d="M8 20v-6h8v6"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    card: '<path d="M6 3h9l3 3v15H6z"/><path d="M9 3v4"/><path d="M12 3v4"/><path d="M15 3v4"/>',
    state: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
    history: '<path d="M12 7v5l3 2"/><circle cx="12" cy="12" r="8"/>',
    gamepad: '<path d="M7 8h10a4 4 0 0 1 4 4v1a3 3 0 0 1-5.4 1.8L14 13h-4l-1.6 1.8A3 3 0 0 1 3 13v-1a4 4 0 0 1 4-4z"/><path d="M7 11v2"/><path d="M6 12h2"/><path d="M16 11h.01"/><path d="M18 13h.01"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    alert: '<path d="M12 4 2.5 20h19z"/><path d="M12 10v4"/><path d="M12 17h.01"/>',
    book: '<path d="M5 4h9a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h9"/>',
    sliders: '<path d="M4 7h10"/><path d="M18 7h2"/><circle cx="16" cy="7" r="2"/><path d="M4 17h2"/><path d="M10 17h10"/><circle cx="8" cy="17" r="2"/>',
    patch: '<path d="M8 3h8v5l3 3v10H5V11l3-3z"/><path d="M9 14h6"/><path d="M12 11v6"/>',
    image: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-9 7"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>',
    close: '<path d="m6 6 12 12"/><path d="M18 6 6 18"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13 7 4 4"/>',
  };
  window.gcIcon = function (name, cls) {
    const body = P[name] || P.alert;
    return `<svg class="icon${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
  };

  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const EMBER = '#b8501b', DARK = '#09090f';

  function luminance(hex) {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map(c => c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  // White or near-black, whichever reads better: one of the two is always above 4.5:1.
  window.gcBand = function (color) {
    const sys = /^#[0-9a-f]{6}$/i.test(color) ? color : EMBER;
    const lum = luminance(sys);
    const ink = 1.05 / (lum + 0.05) >= (lum + 0.05) / (luminance(DARK) + 0.05) ? '#fff' : DARK;
    document.documentElement.style.setProperty('--sys', sys);
    document.documentElement.style.setProperty('--sys-ink', ink);
  };

  // A console without a picture keeps its place in the list, not in the band.
  window.gcLogo = (src, cls) => `<img class="${cls}" src="${esc(src)}" alt="" onerror="${
    cls === 'page-logo' ? 'this.remove()' : "this.style.visibility='hidden'"}">`;

  // title and meta are plain text, actions is markup. `pick` names the button that
  // unfolds the list on a phone, where the band is the way to change console.
  window.gcHead = function ({ title, meta, actions, logo, pick }) {
    return `<header class="page-head${actions ? '' : ' plain'}">
      <div class="page-id">
        <div class="page-name"><h1 class="page-title${title.length > 18 ? ' long' : ''}">${esc(title)}</h1>
          ${pick ? `<button class="picker" aria-expanded="false" aria-label="${esc(pick)}">${window.gcIcon('chevron')}</button>` : ''}</div>
        <div class="page-meta" id="page-meta">${esc(meta || '')}</div>
      </div>
      ${logo ? window.gcLogo(logo, 'page-logo') : ''}
      <div class="page-actions">${actions || ''}</div>
    </header>`;
  };

  document.addEventListener('click', e => {
    const app = document.querySelector('.app');
    const picker = e.target.closest('.picker');
    if (!app || !(picker || e.target.closest('.rail-item'))) return;
    const open = !!picker && app.classList.toggle('picking');
    if (!open) app.classList.remove('picking');
    if (picker) picker.setAttribute('aria-expanded', open);
    else if (matchMedia('(max-width: 760px)').matches) scrollTo(0, 0);
  });
})();
