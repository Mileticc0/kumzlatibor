/* Apartmani Kum — interakcije. Sajt radi i bez ovog fajla. */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var EN = root.lang === 'en';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var T = EN ? {
    open: 'Open menu', close: 'Close menu',
    req: 'Please fill in this field.', phone: 'Please enter a valid phone number.', email: 'Please enter a valid email address.',
    dates: 'Check-out must be after check-in.', past: 'Please choose a date from today onwards.', fix: 'Please check the highlighted fields.',
    sending: 'Sending…', ok: 'Thank you! Your inquiry has been sent. Predrag will reply with availability and the exact price.',
    bad: 'The inquiry could not be sent. Please call or message us on Viber: +381 62 337 305.',
    off: 'The online form is not active yet. Please call or message us on Viber: +381 62 337 305.', slide: 'photo'
  } : {
    open: 'Otvori meni', close: 'Zatvori meni',
    req: 'Popunite ovo polje.', phone: 'Unesite ispravan broj telefona.', email: 'Unesite ispravnu email adresu.',
    dates: 'Datum odlaska mora biti posle datuma dolaska.', past: 'Izaberite datum od danas nadalje.', fix: 'Proverite označena polja.',
    sending: 'Šaljem…', ok: 'Hvala! Upit je poslat. Predrag će vam odgovoriti sa dostupnošću i tačnom cenom.',
    bad: 'Upit nije poslat. Pozovite ili pišite na Viber: 062 337 305.',
    off: 'Forma za upit još nije aktivna. Pozovite ili pišite na Viber: 062 337 305.', slide: 'fotografija'
  };

  root.classList.add('js');
  requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('ready'); }); });

  /* Header */
  var header = d.querySelector('.site-header');
  var hero = d.querySelector('.hero');
  function onScroll() { if (header) header.classList.toggle('is-solid', !hero || scrollY > hero.offsetHeight - 90); }
  onScroll(); addEventListener('scroll', onScroll, { passive: true });

  /* Meni */
  var burger = d.querySelector('.burger'), menu = d.getElementById('meni');
  function setMenu(open) {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? T.close : T.open);
    menu.classList.toggle('is-open', open); menu.inert = !open;
    header.classList.toggle('menu-open', open);
    d.body.classList.toggle('locked', open);
    if (open) { var a = menu.querySelector('a'); if (a) a.focus({ preventScroll: true }); }
  }
  if (burger && menu) {
    menu.inert = true;
    burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('is-open')) { setMenu(false); burger.focus(); } });
    matchMedia('(min-width:1140px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });
  }

  /* Pojavljivanje pri skrolu */
  var els = d.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.04 });
    els.forEach(function (el) { io.observe(el); });
  } else els.forEach(function (el) { el.classList.add('in'); });

  /* Donja traka: sakrij dok je tastatura otvorena */
  var mbar = d.querySelector('.mbar');
  if (mbar) {
    d.addEventListener('focusin', function (e) { if (e.target.matches('input,textarea,select')) mbar.classList.add('is-hidden'); });
    d.addEventListener('focusout', function (e) { if (e.target.matches('input,textarea,select')) mbar.classList.remove('is-hidden'); });
  }

  /* Mapa: učitava se tek na klik */
  var mapBtn = d.querySelector('.map-load');
  if (mapBtn) mapBtn.addEventListener('click', function () {
    var f = d.createElement('iframe');
    f.src = mapBtn.dataset.src; f.title = mapBtn.dataset.title; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade'; f.allowFullscreen = true;
    mapBtn.closest('.map').appendChild(f); mapBtn.remove();
  });

  /* Forma za upit (Web3Forms) */
  var form = d.getElementById('upit');
  function iso(x) { return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); }
  var today = iso(new Date());
  if (form) {
    var el = form.elements, status = form.querySelector('.form-status');
    el.dolazak.min = today; el.odlazak.min = today;
    el.dolazak.addEventListener('change', function () {
      if (!el.dolazak.value) return;
      var n = new Date(el.dolazak.value + 'T12:00:00'); n.setDate(n.getDate() + 1);
      el.odlazak.min = iso(n);
      if (!el.odlazak.value || el.odlazak.value <= el.dolazak.value) el.odlazak.value = iso(n);
    });
    var setErr = function (name, msg) {
      var f = el[name].closest('.field'), e = f.querySelector('.err');
      f.classList.toggle('has-error', !!msg); e.textContent = msg || ''; el[name].setAttribute('aria-invalid', msg ? 'true' : 'false');
    };
    var validate = function () {
      var bad = [];
      function check(n, ok, msg) { if (!ok) { setErr(n, msg); bad.push(n); } else setErr(n, ''); }
      check('ime', el.ime.value.trim().length > 1, T.req);
      var ph = el.telefon.value.replace(/[\s\-\/().]/g, '');
      check('telefon', /^\+?\d{6,15}$/.test(ph), el.telefon.value.trim() ? T.phone : T.req);
      var em = el.email.value.trim();
      check('email', !em || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em), T.email);
      check('dolazak', !!el.dolazak.value && el.dolazak.value >= today, el.dolazak.value ? T.past : T.req);
      check('odlazak', !!el.odlazak.value && (!el.dolazak.value || el.odlazak.value > el.dolazak.value), el.odlazak.value ? T.dates : T.req);
      return bad;
    };
    form.addEventListener('input', function (e) { var f = e.target.closest('.field'); if (f && f.classList.contains('has-error')) validate(); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = validate();
      if (bad.length) { status.className = 'full form-status bad'; status.textContent = T.fix; el[bad[0]].focus(); return; }
      var key = el.access_key.value;
      if (!key || key.charAt(0) === '[') { status.className = 'full form-status'; status.textContent = T.off; return; }
      var btn = form.querySelector('[type=submit]'), label = btn.innerHTML;
      btn.disabled = true; btn.textContent = T.sending;
      var data = Object.fromEntries(new FormData(form).entries());
      data.subject = (EN ? 'Inquiry – Apartmani Kum: ' : 'Upit – Apartmani Kum: ') + data.dolazak + ' → ' + data.odlazak;
      fetch(form.action, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (j && j.success) { status.className = 'full form-status ok'; status.textContent = T.ok; form.reset(); }
          else { status.className = 'full form-status bad'; status.textContent = T.bad; }
        })
        .catch(function () { status.className = 'full form-status bad'; status.textContent = T.bad; })
        .then(function () { btn.disabled = false; btn.innerHTML = label; status.focus(); });
    });
  }

  /* Lightbox */
  var dataEl = d.getElementById('lb-data'), lb = d.getElementById('lightbox');
  if (!dataEl || !lb) return;
  var items = JSON.parse(dataEl.textContent), base = dataEl.dataset.base;
  var track = lb.querySelector('.lb-track'), nowEl = lb.querySelector('.lb-now'), catEl = lb.querySelector('.lb-cat'),
      altEl = lb.querySelector('.lb-alt'), dots = lb.querySelector('.lb-dots');
  var built = false, cur = 0, last = null;
  lb.querySelector('.lb-total').textContent = String(items.length).padStart(2, '0');
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
  function build() {
    if (built) return; built = true;
    var html = '', dh = '';
    items.forEach(function (it, i) {
      var p = base + it.n;
      html += '<div class="lb-slide" role="group" aria-roledescription="' + T.slide + '" aria-label="' + (i + 1) + ' / ' + items.length + '"><picture>' +
        '<source type="image/webp" srcset="' + p + '-800.webp 800w, ' + p + '-1200.webp 1200w" sizes="100vw">' +
        '<img src="' + p + '-1200.jpg" srcset="' + p + '-800.jpg 800w, ' + p + '-1200.jpg 1200w" sizes="100vw" width="1200" height="840" alt="' + esc(it.a) + '" loading="lazy" decoding="async" draggable="false"></picture></div>';
      dh += '<i></i>';
    });
    track.innerHTML = html; dots.innerHTML = dh;
    track.addEventListener('scroll', function () { var i = Math.round(track.scrollLeft / track.clientWidth); if (i !== cur) update(i); }, { passive: true });
  }
  function update(i) {
    cur = Math.max(0, Math.min(items.length - 1, i));
    nowEl.textContent = String(cur + 1).padStart(2, '0');
    catEl.textContent = items[cur].c; altEl.textContent = items[cur].a;
    Array.prototype.forEach.call(dots.children, function (x, k) { x.classList.toggle('on', k === cur); });
  }
  function go(i, smooth) {
    i = (i + items.length) % items.length;
    track.scrollTo({ left: i * track.clientWidth, behavior: smooth && !reduce ? 'smooth' : 'auto' });
    update(i);
  }
  function open(name, trigger) {
    build();
    var i = items.findIndex(function (it) { return it.n === name; });
    last = trigger; lb.hidden = false; lb.inert = false; d.body.classList.add('locked');
    requestAnimationFrame(function () { lb.classList.add('is-open'); go(i < 0 ? 0 : i, false); lb.querySelector('.lb-close').focus({ preventScroll: true }); });
  }
  function close() {
    lb.classList.remove('is-open'); lb.inert = true; d.body.classList.remove('locked');
    setTimeout(function () { if (!lb.classList.contains('is-open')) lb.hidden = true; }, reduce ? 0 : 230);
    if (last) last.focus({ preventScroll: true });
  }
  d.addEventListener('click', function (e) { var t = e.target.closest('[data-lb]'); if (t) { e.preventDefault(); open(t.dataset.lb, t); } });
  lb.querySelector('.lb-close').addEventListener('click', close);
  lb.querySelector('.lb-prev').addEventListener('click', function () { go(cur - 1, true); });
  lb.querySelector('.lb-next').addEventListener('click', function () { go(cur + 1, true); });
  lb.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1, true); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1, true); }
    else if (e.key === 'Tab') {
      var b = Array.prototype.filter.call(lb.querySelectorAll('button'), function (x) { return x.offsetParent !== null; });
      if (e.shiftKey && d.activeElement === b[0]) { e.preventDefault(); b[b.length - 1].focus(); }
      else if (!e.shiftKey && d.activeElement === b[b.length - 1]) { e.preventDefault(); b[0].focus(); }
    }
  });
  addEventListener('resize', function () { if (lb.classList.contains('is-open')) go(cur, false); });
  lb.inert = true;
})();
