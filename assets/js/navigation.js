/* Navigation: sticky header state + Bootstrap collapse menu */
(function () {
  'use strict';

  var header = document.querySelector('.site-header');
  var panel = document.getElementById('siteNav');
  if (!header) return;

  var isOpen = false;

  function updateHeader() {
    header.classList.toggle('is-solid', window.scrollY > 40 && !isOpen);
  }

  if (panel && window.bootstrap) {
    var collapse = window.bootstrap.Collapse.getOrCreateInstance(panel, { toggle: false });

    panel.addEventListener('show.bs.collapse', function () {
      isOpen = true;
      document.body.classList.add('menu-open');
      updateHeader();
    });
    panel.addEventListener('hidden.bs.collapse', function () {
      isOpen = false;
      document.body.classList.remove('menu-open');
      updateHeader();
    });

    // Close the mobile menu after choosing a link
    panel.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { if (isOpen) collapse.hide(); });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen) collapse.hide();
    });

    // Bootstrap xl breakpoint: desktop navigation takes over
    window.addEventListener('resize', function () {
      if (isOpen && window.innerWidth >= 1200) collapse.hide();
    });
  }

  // Highlight the nav link for the section currently in view
  var links = Array.prototype.slice.call(document.querySelectorAll('.primary-nav .nav-link'));
  var targets = links.map(function (a) {
    var id = (a.getAttribute('href') || '').slice(1);
    return id === 'top' ? document.querySelector('.hero') : document.getElementById(id);
  });
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var k = targets.indexOf(e.target);
        links.forEach(function (a, x) { a.classList.toggle('is-current', x === k); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    targets.forEach(function (t) { if (t) spy.observe(t); });
  }

  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();
})();
