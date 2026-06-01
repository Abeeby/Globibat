/* ============================================================
   GLOBIBAT — Services page: scroll-spy nav highlighting
   ============================================================ */
(function () {
  'use strict';
  var sections = document.querySelectorAll('.svc[id]');
  var navLinks = document.querySelectorAll('.svc-nav a');
  if (!sections.length || !navLinks.length) return;

  function syncNav() {
    var active = null;
    var y = window.scrollY + 240;
    sections.forEach(function (s) { if (s.offsetTop <= y) active = s.id; });
    navLinks.forEach(function (a) {
      a.classList.toggle('is-active', a.getAttribute('href') === '#' + active);
    });
  }

  /* Throttle via rAF for smoother scrolling */
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { syncNav(); ticking = false; });
  }, { passive: true });
  syncNav();
})();
