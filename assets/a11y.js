/* ============================================================
   GLOBIBAT — Runtime accessibility enhancements
   Loaded once per page; uses progressive enhancement.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- 1. Image placeholders ----------
     Wraps every .img-ph / .svc-img-ph / .hero-media / .proj
     with role="img" + aria-label derived from visible label
     text or surrounding context.
  */
  function labelImagePlaceholder(el) {
    if (el.getAttribute('role') === 'img') return;
    /* Try to find a visible text label inside */
    var labelEl = el.querySelector('.img-ph-label, .lbl, .meta h4, .meta .city, .meta .tag-corner');
    var label = labelEl ? labelEl.textContent.trim() : null;

    /* Fallbacks based on class */
    if (!label) {
      if (el.classList.contains('hero-media')) label = 'Photo de chantier Globibat à Nyon';
      else if (el.classList.contains('svc-img-ph')) label = 'Illustration du service';
      else if (el.classList.contains('story-photos')) label = 'Photo de l’atelier Globibat';
      else if (el.classList.contains('team-photo')) label = 'Photo d’un membre de l’équipe Globibat';
      else if (el.classList.contains('case-imgs')) label = 'Photo avant/après d’une réalisation';
      else if (el.classList.contains('article-hero-img')) label = 'Photo d’illustration de l’article';
      else if (el.classList.contains('proj')) label = 'Photo d’une réalisation Globibat';
      else label = 'Illustration';
    }
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', label);
  }

  function enhanceImagePlaceholders() {
    var selectors = [
      '.img-ph',
      '.svc-img-ph',
      '.hero-media',
      '.story-photos .ph',
      '.team-photo',
      '.case-imgs',
      '.article-hero-img',
      '.proj'
    ];
    document.querySelectorAll(selectors.join(',')).forEach(labelImagePlaceholder);
  }

  /* ---------- 2. Mark current page in nav ----------
     Adds aria-current="page" to the matching nav link.
  */
  function markCurrentNav() {
    var path = window.location.pathname.replace(/\/$/, '') || '/';
    document.querySelectorAll('.nav a, .footer-col a').forEach(function (a) {
      var href = (a.getAttribute('href') || '').replace(/\/$/, '');
      if (href === path) {
        a.setAttribute('aria-current', 'page');
        if (a.closest('.nav')) a.classList.add('is-current');
      }
    });
  }

  /* ---------- 3. Initial aria-pressed state on filter buttons ----------
     For pages with .filter-pill that has .is-active in HTML but not aria-pressed.
  */
  function initFilterPills() {
    document.querySelectorAll('.filter-pill').forEach(function (p) {
      if (!p.hasAttribute('aria-pressed')) {
        p.setAttribute('aria-pressed', p.classList.contains('is-active') ? 'true' : 'false');
      }
    });
  }

  /* ---------- 4. Ensure focus-visible polyfill behavior ----------
     Adds .using-keyboard on body when Tab is used, so styles can differentiate.
  */
  function trackKeyboardUsage() {
    var hadKeyboard = false;
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Tab' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (!hadKeyboard) { document.body.classList.add('using-keyboard'); hadKeyboard = true; }
      }
    });
    document.addEventListener('mousedown', function () {
      if (hadKeyboard) { document.body.classList.remove('using-keyboard'); hadKeyboard = false; }
    });
  }

  /* ---------- 5. ARIA landmarks consistency ----------
     Ensure every <footer.footer> has aria-label even if HTML forgot.
  */
  function ensureLandmarkLabels() {
    document.querySelectorAll('footer.footer').forEach(function (f) {
      if (!f.hasAttribute('aria-label')) f.setAttribute('aria-label', 'Pied de page');
    });
    document.querySelectorAll('header.header nav.nav').forEach(function (n) {
      if (!n.hasAttribute('aria-label')) n.setAttribute('aria-label', 'Navigation principale');
    });
  }

  /* ---------- 6. Skip-link improved focus ----------
     When skip-link is activated, also scroll to top of main + focus reset.
  */
  function enhanceSkipLink() {
    var skip = document.querySelector('.skip-link');
    var main = document.getElementById('main');
    if (!skip || !main) return;
    skip.addEventListener('click', function (e) {
      e.preventDefault();
      main.focus();
      main.scrollIntoView({ behavior: 'auto', block: 'start' });
    });
  }

  /* ---------- 7. Mobile hamburger nav ----------
     Dynamically injects a toggle button + makes the .nav accessible
     on small viewports. Avoids per-page HTML edits.
  */
  function setupMobileNav() {
    var header = document.querySelector('.header .header-inner');
    var nav = document.querySelector('.header nav.nav');
    if (!header || !nav) return;
    if (header.querySelector('.nav-toggle')) return; /* idempotent */

    nav.id = nav.id || 'navMenu';

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nav-toggle';
    btn.setAttribute('aria-label', 'Ouvrir le menu');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', nav.id);
    /* 3 bars — built via DOM (no innerHTML) */
    for (var i = 0; i < 3; i++) btn.appendChild(document.createElement('span'));

    /* Place button after header-cta (or last child) to remain visible on right */
    header.appendChild(btn);

    function focusables() {
      return Array.from(nav.querySelectorAll('a, button')).filter(function (el) {
        return !el.disabled && el.offsetParent !== null;
      });
    }

    /* Teleport the nav out of .header (which has backdrop-filter creating
       a containing block) into <body> so position:fixed targets the viewport. */
    var originalParent = nav.parentNode;
    var originalNext = nav.nextSibling;

    function closeMenu() {
      nav.classList.remove('is-open');
      document.body.classList.remove('nav-open');
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-label', 'Ouvrir le menu');
      /* Restore nav to its original DOM position */
      if (nav.parentNode === document.body) {
        if (originalNext && originalNext.parentNode === originalParent) {
          originalParent.insertBefore(nav, originalNext);
        } else {
          originalParent.appendChild(nav);
        }
      }
      try { btn.focus({ preventScroll: true }); } catch (_) {}
    }

    function openMenu() {
      /* Move nav to body to escape any ancestor containing block */
      if (nav.parentNode !== document.body) document.body.appendChild(nav);
      nav.classList.add('is-open');
      document.body.classList.add('nav-open');
      btn.setAttribute('aria-expanded', 'true');
      btn.setAttribute('aria-label', 'Fermer le menu');
      var first = focusables()[0];
      if (first) { try { first.focus({ preventScroll: true }); } catch (_) {} }
    }

    btn.addEventListener('click', function () {
      if (nav.classList.contains('is-open')) closeMenu(); else openMenu();
    });

    /* Close on Escape */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) closeMenu();
    });

    /* Close on link click (anchor navigation) */
    nav.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (a && nav.classList.contains('is-open')) closeMenu();
    });

    /* Focus trap while menu is open */
    nav.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab' || !nav.classList.contains('is-open')) return;
      var items = focusables();
      if (!items.length) return;
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    /* Close menu if viewport grows past mobile breakpoint */
    var mql = window.matchMedia('(min-width: 961px)');
    var onChange = function () { if (mql.matches && nav.classList.contains('is-open')) closeMenu(); };
    if (mql.addEventListener) mql.addEventListener('change', onChange);
    else mql.addListener(onChange);
  }

  /* ---------- INIT ---------- */
  function init() {
    enhanceImagePlaceholders();
    markCurrentNav();
    initFilterPills();
    trackKeyboardUsage();
    ensureLandmarkLabels();
    enhanceSkipLink();
    setupMobileNav();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
