/* Page interactions: reveal, services, portfolio, destinations, gallery,
   testimonials, lightbox, enquiry form */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* Reveal on scroll ----------------------------------------------------- */
  (function () {
    var els = $$('[data-reveal]');
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.classList.add('reveal');
      io.observe(el);
    });
  })();

  /* Signature services: tabs drive the spotlight ------------------------ */
  (function () {
    var tabs = $$('.svc-tab');
    var slides = $$('.svc-slide');
    if (!tabs.length) return;
    var current = 0;

    function select(i, focusTab) {
      current = (i + tabs.length) % tabs.length;
      tabs.forEach(function (t, k) {
        var on = k === current;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      slides.forEach(function (s, k) {
        var on = k === current;
        s.classList.toggle('is-active', on);
        s.hidden = !on;
      });
      if (focusTab) tabs[current].focus();
      var strip = tabs[current].parentElement;
      if (strip.scrollWidth > strip.clientWidth) strip.scrollTo({ left: tabs[current].offsetLeft - 16, behavior: 'smooth' });
    }

    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(i); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); select(current + 1, true); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); select(current - 1, true); }
      });
    });
    var prev = $('[data-svc-prev]'), next = $('[data-svc-next]');
    if (prev) prev.addEventListener('click', function () { select(current - 1); });
    if (next) next.addEventListener('click', function () { select(current + 1); });

    $$('.svc-slide__link').forEach(function (link) {
      link.addEventListener('click', function () {
        var chip = $('.chip[data-service="' + link.getAttribute('data-service') + '"]');
        if (chip) chip.setAttribute('aria-pressed', 'true');
      });
    });
    select(0);
  })();

  /* Lightbox ------------------------------------------------------------- */
  var lightbox = (function () {
    var box = $('#lightbox');
    if (!box) return { open: function () {} };
    var img = $('.lightbox__img', box), cat = $('.lightbox__cat', box),
        title = $('.lightbox__title', box), count = $('.lightbox__count', box);
    var items = [], idx = 0, lastFocus = null;

    function render() {
      var it = items[idx];
      img.src = it.src; img.alt = it.alt;
      cat.textContent = it.cat; title.textContent = it.title;
      count.textContent = (idx + 1) + ' / ' + items.length;
    }
    function open(list, i) {
      items = list; idx = i; lastFocus = document.activeElement;
      render(); box.hidden = false; document.body.classList.add('menu-open');
      $('.lightbox__close', box).focus();
    }
    function close() {
      box.hidden = true; document.body.classList.remove('menu-open');
      if (lastFocus) lastFocus.focus();
    }
    function step(d) { idx = (idx + d + items.length) % items.length; render(); }

    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    $('.lightbox__close', box).addEventListener('click', close);
    $('.lightbox__prev', box).addEventListener('click', function () { step(-1); });
    $('.lightbox__next', box).addEventListener('click', function () { step(1); });
    document.addEventListener('keydown', function (e) {
      if (box.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    });
    return { open: open };
  })();

  function toItem(btn) {
    var im = $('img', btn);
    return {
      src: btn.getAttribute('data-full') || im.currentSrc || im.src,
      alt: im.alt,
      cat: btn.getAttribute('data-label') || '',
      title: btn.getAttribute('data-title') || im.alt
    };
  }

  /* Portfolio filter + asymmetric layout -------------------------------- */
  (function () {
    var grid = $('.pf-grid');
    if (!grid) return;
    var items = $$('.pf-item', grid);
    var filters = $$('.filter');
    var SPANS = ['7x5', '5x5', '4x4', '4x4', '4x4', '5x4', '7x4', '6x4', '6x4', '4x4', '4x4', '4x4'];

    function layout(cat) {
      var visible = items.filter(function (it) { return cat === 'All' || it.getAttribute('data-cat') === cat; });
      items.forEach(function (it) { it.hidden = visible.indexOf(it) === -1; });
      visible.forEach(function (it, k) {
        it.setAttribute('data-span', visible.length <= 2 ? '6x6' : SPANS[k % SPANS.length]);
        it.setAttribute('data-mspan', k % 3 === 0 ? 'full' : 'half');
      });
      return visible;
    }

    filters.forEach(function (f) {
      f.addEventListener('click', function () {
        filters.forEach(function (x) {
          var on = x === f;
          x.classList.toggle('is-active', on);
          x.setAttribute('aria-selected', String(on));
        });
        layout(f.getAttribute('data-filter'));
      });
    });

    items.forEach(function (it) {
      it.addEventListener('click', function () {
        var visible = items.filter(function (x) { return !x.hidden; });
        lightbox.open(visible.map(toItem), visible.indexOf(it));
      });
    });

    layout('All');
  })();

  /* Destinations --------------------------------------------------------- */
  (function () {
    var btns = $$('.dest__btn');
    var imgs = $$('.dest__frame img');
    var labels = $$('.dest__label'), descs = $$('.dest__desc');
    var explore = $('[data-explore-destination]');
    if (!btns.length) return;
    var current = 0;

    function select(i) {
      current = i;
      btns.forEach(function (b, k) {
        var on = k === i;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      imgs.forEach(function (im, k) { im.classList.toggle('is-active', k === i); });
      labels.forEach(function (el, k) { el.classList.toggle('is-active', k === i); });
      descs.forEach(function (el, k) { el.classList.toggle('is-active', k === i); });
    }

    btns.forEach(function (b, i) {
      ['mouseenter', 'focus', 'click'].forEach(function (ev) {
        b.addEventListener(ev, function () { if (current !== i || ev === 'click') select(i); });
      });
    });

    if (explore) explore.addEventListener('click', function () {
      var sel = $('#f-destination');
      if (sel) { sel.value = btns[current].getAttribute('data-destination'); clearError(sel); }
    });

    select(0);
  })();

  /* Cinematic gallery ---------------------------------------------------- */
  (function () {
    var track = $('.gallery__track');
    if (!track) return;
    var step = function () { return Math.min(600, window.innerWidth * 0.8); };
    var p = $('[data-gallery-prev]'), n = $('[data-gallery-next]');
    if (p) p.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); });
    if (n) n.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: 'smooth' }); });

    var btns = $$('.gallery__btn', track);
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { lightbox.open(btns.map(toItem), i); });
    });
  })();

  /* Testimonials --------------------------------------------------------- */
  (function () {
    var quotes = $$('.quote');
    var imgs = $$('.testi__photo img');
    var thumbs = $$('.testi__thumb');
    var count = $('.testi__count');
    if (!quotes.length) return;
    var i = 0;
    function show(k) {
      i = (k + quotes.length) % quotes.length;
      quotes.forEach(function (q, x) { q.classList.toggle('is-active', x === i); q.setAttribute('aria-hidden', String(x !== i)); });
      imgs.forEach(function (im, x) { im.classList.toggle('is-active', x === i); });
      thumbs.forEach(function (t, x) { t.classList.toggle('is-active', x === i); t.setAttribute('aria-selected', String(x === i)); });
      if (count) count.textContent = (i + 1) + ' / ' + quotes.length;
    }
    var p = $('[data-quote-prev]'), n = $('[data-quote-next]');
    if (p) p.addEventListener('click', function () { show(i - 1); });
    if (n) n.addEventListener('click', function () { show(i + 1); });
    thumbs.forEach(function (t, x) { t.addEventListener('click', function () { show(x); }); });
    show(0);
  })();

  /* Enquiry form --------------------------------------------------------- */
  function fieldWrap(el) { return el.closest('.field'); }
  function setError(el, msg) {
    var w = fieldWrap(el); if (!w) return;
    w.classList.add('is-invalid');
    el.setAttribute('aria-invalid', 'true');
    var e = $('.field__error', w); if (e) e.textContent = msg;
  }
  function clearError(el) {
    var w = fieldWrap(el); if (!w) return;
    w.classList.remove('is-invalid');
    el.removeAttribute('aria-invalid');
  }

  (function () {
    var form = $('#enquiry-form');
    var success = $('#form-success');
    if (!form) return;

    var date = $('#f-date');
    if (date) date.min = new Date().toISOString().slice(0, 10);

    $$('.chip', form).forEach(function (c) {
      c.addEventListener('click', function () {
        c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      });
    });

    $$('input, select, textarea', form).forEach(function (el) {
      el.addEventListener('input', function () { clearError(el); });
      el.addEventListener('change', function () { clearError(el); });
    });

    var rules = {
      'f-name': function (v) { return v.trim().length >= 2 ? '' : 'Please enter your full name.'; },
      'f-email': function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter a valid email address.'; },
      'f-phone': function (v) { return v.replace(/\D/g, '').length >= 7 ? '' : 'Please enter a valid phone number.'; },
      'f-date': function (v) {
        if (!v) return 'Please choose a wedding date.';
        return new Date(v) < new Date(new Date().toDateString()) ? 'The date should be in the future.' : '';
      },
      'f-destination': function (v) { return v ? '' : 'Please choose a destination.'; },
      'f-guests': function (v) { return v ? '' : 'Please choose a guest count.'; }
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var first = null;
      Object.keys(rules).forEach(function (id) {
        var el = document.getElementById(id);
        var msg = rules[id](el.value);
        if (msg) { setError(el, msg); if (!first) first = el; } else clearError(el);
      });
      if (first) { first.focus(); return; }

      var name = $('#f-name').value.trim().split(' ')[0] || 'there';
      $('[data-first-name]', success).textContent = name;
      form.hidden = true;
      success.hidden = false;
      success.focus();
    });

    var reset = $('[data-form-reset]');
    if (reset) reset.addEventListener('click', function () {
      form.reset();
      $$('.chip', form).forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
      $$('.field', form).forEach(function (w) { w.classList.remove('is-invalid'); });
      success.hidden = true;
      form.hidden = false;
      $('#f-name').focus();
    });
  })();

  /* "Schedule a Consultation" focuses the first field after scrolling --- */
  $$('[data-focus-form]').forEach(function (a) {
    a.addEventListener('click', function () {
      setTimeout(function () { var f = $('#f-name'); if (f) f.focus({ preventScroll: true }); }, 700);
    });
  });
})();




/* ==========================================================================
   Vivaah Atelier · Enquiry section (refined)
   Services multi-select dropdown. Load after main.js.
   Scoped to .enquire--refined; does not change main.js validation or submit.
   ========================================================================== */
(function () {
  'use strict';
  var section = document.querySelector('.enquire--refined');
  if (!section) return;
  var ms = section.querySelector('[data-enq-ms]');
  if (!ms) return;

  var value = ms.querySelector('[data-enq-ms-value]');
  var count = ms.querySelector('[data-enq-ms-count]');
  var boxes = ms.querySelectorAll('input[type="checkbox"]');
  var placeholder = value.getAttribute('data-placeholder');

  function update() {
    var picked = [];
    boxes.forEach(function (b) {
      if (b.checked) picked.push(b.closest('.enq-ms__opt').querySelector('.enq-ms__label').textContent);
    });
    value.textContent = picked.length ? picked.join(', ') : placeholder;
    ms.classList.toggle('has-value', picked.length > 0);
    count.hidden = picked.length < 2;
    count.textContent = picked.length;
  }

  boxes.forEach(function (b) { b.addEventListener('change', update); });
  ms.querySelector('[data-enq-ms-clear]').addEventListener('click', function () {
    boxes.forEach(function (b) { b.checked = false; });
    update();
  });
  ms.querySelector('[data-enq-ms-done]').addEventListener('click', function () {
    ms.open = false;
    ms.querySelector('summary').focus();
  });

  /* Close on outside click or Escape */
  document.addEventListener('click', function (e) { if (ms.open && !ms.contains(e.target)) ms.open = false; });
  ms.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && ms.open) { ms.open = false; ms.querySelector('summary').focus(); }
  });

  /* main.js calls form.reset() for "Send another enquiry" */
  var form = section.querySelector('#enquiry-form');
  if (form) form.addEventListener('reset', function () { setTimeout(update, 0); });

  /* "Explore Service" links elsewhere on the page pre-select a service */
  document.querySelectorAll('a[data-service]').forEach(function (link) {
    link.addEventListener('click', function () {
      var box = ms.querySelector('input[value="' + link.getAttribute('data-service') + '"]');
      if (box) { box.checked = true; update(); }
    });
  });

  update();
})();
