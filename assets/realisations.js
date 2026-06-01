/* ============================================================
   GLOBIBAT — Réalisations: gallery filter
   - Uses aria-pressed for button state (a11y)
   - Hides via class (CSS handles display:none)
   ============================================================ */
(function () {
  'use strict';
  var pills = document.querySelectorAll('.filter-pill');
  var projects = document.querySelectorAll('.proj');
  var visibleCount = document.getElementById('visibleCount');
  if (!pills.length) return;

  /* Ensure aria-pressed is initialized */
  pills.forEach(function (p) {
    p.setAttribute('aria-pressed', p.classList.contains('is-active') ? 'true' : 'false');
  });

  pills.forEach(function (p) {
    p.addEventListener('click', function () {
      pills.forEach(function (x) {
        x.classList.remove('is-active');
        x.setAttribute('aria-pressed', 'false');
      });
      p.classList.add('is-active');
      p.setAttribute('aria-pressed', 'true');

      var f = p.dataset.filter;
      var count = 0;
      projects.forEach(function (pr) {
        var match = f === 'all' || pr.dataset.cat === f;
        pr.classList.toggle('is-hidden', !match);
        if (match) count++;
      });
      if (visibleCount) visibleCount.textContent = count;
    });
  });
})();
