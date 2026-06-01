/* ============================================================
   GLOBIBAT — Blog: newsletter subscribe handler
   Uses Formsubmit.co (zero signup, 1-time activation by info@globibat.com).
   ============================================================ */
(function () {
  'use strict';

  /* Same endpoint as contact form — Formsubmit differentiates by _subject */
  var FORM_ENDPOINT = 'https://formsubmit.co/ajax/info@globibat.com';

  var form = document.querySelector('form[data-newsletter]');
  if (!form) return;

  var btn = form.querySelector('button');
  var input = form.querySelector('input[type="email"]');

  function showStatus(message, isError) {
    var status = form.querySelector('.newsletter-status');
    if (!status) {
      status = document.createElement('div');
      status.className = 'newsletter-status';
      status.setAttribute('role', isError ? 'alert' : 'status');
      status.setAttribute('aria-live', isError ? 'assertive' : 'polite');
      form.appendChild(status);
    }
    status.style.cssText = 'margin-top: 10px; font-size: 13px; color: ' +
      (isError ? 'var(--error, #B73E3E)' : 'var(--success, #2E7D5B)') + ';';
    status.textContent = message;
  }

  async function submitNewsletter(email) {
    var data = new FormData();
    data.append('email', email);
    data.append('_subject', 'Newsletter Globibat — nouvelle inscription');
    data.append('_template', 'table');
    data.append('source', 'blog newsletter form');
    /* Honeypot */
    data.append('_honey', '');
    try {
      var res = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: data
      });
      var json = await res.json().catch(function () { return null; });
      if (!res.ok || !json || json.success === 'false') {
        return { ok: false, reason: (json && json.message) || ('http_' + res.status) };
      }
      return { ok: true };
    } catch (e) {
      return { ok: false, reason: e && e.message };
    }
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    if (!input || !input.value.trim()) return;
    var email = input.value.trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      showStatus('Adresse e-mail invalide.', true);
      try { input.focus(); } catch (_) {}
      return;
    }
    var originalText = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Envoi…'; }
    var result = await submitNewsletter(email);
    if (result.ok) {
      if (btn) { btn.textContent = '✓ Inscrit'; }
      if (input) { input.disabled = true; input.setAttribute('aria-disabled', 'true'); }
      showStatus('Merci ! Vous êtes inscrit·e à nos conseils mensuels.');
    } else {
      if (btn) { btn.disabled = false; btn.textContent = originalText; }
      showStatus('Erreur d\'envoi. Merci de réessayer dans quelques instants.', true);
    }
  });
})();
