/* Hero slider: autoplay, fade, arrows, indicators, hover pause, swipe */
(function () {
  'use strict';

  var hero = document.querySelector('.hero');
  if (!hero) return;

  var slides = hero.querySelectorAll('.hero__slide');
  var texts = hero.querySelectorAll('.hero__text');
  var tabs = hero.querySelectorAll('.hero__tab');
  var prev = hero.querySelector('[data-hero-prev]');
  var next = hero.querySelector('[data-hero-next]');
  var total = slides.length;
  var current = 0;
  var duration = parseInt(hero.getAttribute('data-duration'), 10) || 6000;

  hero.style.setProperty('--hero-duration', duration + 'ms');

  function goTo(index) {
    current = ((index % total) + total) % total;
    for (var i = 0; i < total; i++) {
      var on = i === current;
      slides[i].classList.toggle('is-active', on);
      slides[i].setAttribute('aria-hidden', String(!on));
      texts[i].classList.toggle('is-active', on);
      texts[i].setAttribute('aria-hidden', String(!on));
      tabs[i].classList.remove('is-active');
      tabs[i].setAttribute('aria-selected', String(on));
    }
    // Force reflow so the progress animation restarts even on the same tab
    void tabs[current].offsetWidth;
    tabs[current].classList.add('is-active');
  }

  // Advance when the active indicator finishes filling
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { goTo(i); });
    var bar = tab.querySelector('.hero__bar');
    if (bar) bar.addEventListener('animationend', function () {
      if (i === current) goTo(current + 1);
    });
  });

  if (prev) prev.addEventListener('click', function () { goTo(current - 1); });
  if (next) next.addEventListener('click', function () { goTo(current + 1); });

  // Pause on hover (pointer devices only, so a tap doesn't freeze it)
  var canHover = window.matchMedia && window.matchMedia('(hover: hover)').matches;
  hero.addEventListener('mouseenter', function () { if (canHover) hero.classList.add('is-paused'); });
  hero.addEventListener('mouseleave', function () { hero.classList.remove('is-paused'); });

  // Pause while the tab is in the background
  document.addEventListener('visibilitychange', function () {
    hero.classList.toggle('is-hidden-tab', document.hidden);
    if (document.hidden) hero.classList.add('is-paused');
    else if (!hero.matches(':hover')) hero.classList.remove('is-paused');
  });

  // Swipe
  var sx = null, sy = null;
  hero.addEventListener('touchstart', function (e) {
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
  }, { passive: true });
  hero.addEventListener('touchend', function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx;
    var dy = e.changedTouches[0].clientY - sy;
    sx = sy = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) goTo(current + (dx < 0 ? 1 : -1));
  }, { passive: true });

  // Keyboard arrows when focus is inside the hero
  hero.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') goTo(current + 1);
    if (e.key === 'ArrowLeft') goTo(current - 1);
  });

  goTo(0);
  requestAnimationFrame(function () {
    setTimeout(function () { hero.classList.add('is-loaded'); }, 60);
  });
})();
