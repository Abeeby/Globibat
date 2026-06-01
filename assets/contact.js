/* ============================================================
   GLOBIBAT — Multi-step contact form
   - Formsubmit.co integration (zero signup, 1-time email activation)
   - XSS-safe pre-fill from ?service= (whitelist enforced)
   - aria-invalid + inline error messages (no alert())
   - Honeypot field for bot protection
   - HTML-escaped summary rendering (no innerHTML with raw user input)
   ============================================================ */
(function () {
  'use strict';

  /* ------------------------------------------------------------ CONFIG */
  // Formsubmit.co — no signup, no key, no account.
  // First submission triggers ONE confirmation email to info@globibat.com;
  // owner clicks the activation link once, then all subsequent submissions
  // are delivered to that mailbox. See DEPLOY.md for the one-time step.
  var FORM_ENDPOINT = 'https://formsubmit.co/ajax/info@globibat.com';

  var ALLOWED_SERVICES = ['electricite', 'serrurerie', 'renovation', 'metallique', 'demenagement', 'nettoyage', 'autre'];
  var SERVICE_LABELS = {
    electricite: '⚡ Électricité',
    serrurerie:  '🔑 Serrurerie',
    renovation:  '🏠 Rénovation',
    metallique:  '⚙ Métallique',
    demenagement:'📦 Déménagement',
    nettoyage:   '🧹 Nettoyage & conciergerie',
    autre:       '⋯ Autre'
  };

  /* ------------------------------------------------------------ UTILS */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function clearError(field) {
    field.removeAttribute('aria-invalid');
    var existing = document.getElementById('error-' + field.name);
    if (existing) existing.remove();
    field.removeAttribute('aria-describedby');
  }

  function showError(field, message) {
    field.setAttribute('aria-invalid', 'true');
    var id = 'error-' + (field.name || field.id || 'field');
    var existing = document.getElementById(id);
    if (existing) existing.remove();
    var msg = document.createElement('div');
    msg.id = id;
    msg.className = 'field-error';
    msg.setAttribute('role', 'alert');
    msg.textContent = message;
    var anchor = field.closest('.field') || field.parentNode;
    anchor.appendChild(msg);
    field.setAttribute('aria-describedby', id);
    try { field.focus({ preventScroll: false }); } catch (_) { field.focus(); }
  }

  function showStepError(paneEl, message) {
    var existing = paneEl.querySelector('.step-error');
    if (existing) existing.remove();
    var box = document.createElement('div');
    box.className = 'step-error field-error';
    box.setAttribute('role', 'alert');
    box.setAttribute('aria-live', 'assertive');
    box.setAttribute('aria-atomic', 'true');
    box.style.cssText = 'margin: 16px 0 0; padding: 12px 14px; background: rgba(183,62,62,0.08); border: 1px solid rgba(183,62,62,0.3); border-radius: 4px;';
    box.textContent = message;
    paneEl.appendChild(box);
    setTimeout(function () { try { box.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (_) {} }, 50);
  }

  function clearStepErrors(paneEl) {
    paneEl.querySelectorAll('.step-error, .field-error').forEach(function (n) { n.remove(); });
    paneEl.querySelectorAll('[aria-invalid]').forEach(function (f) { f.removeAttribute('aria-invalid'); });
  }

  /* ------------------------------------------------------------ MAIN */
  var form = document.getElementById('quoteForm');
  if (!form) return;

  var panes = form.querySelectorAll('.step-pane');
  var segs = document.querySelectorAll('.progress .seg');
  var stepNumEl = document.getElementById('stepNum');
  var prevBtn = document.getElementById('prevBtn');
  var nextBtn = document.getElementById('nextBtn');
  var success = document.getElementById('successScreen');
  var summary = document.getElementById('summary');
  var step = 1;
  var total = panes.length;

  /* Pre-fill service from ?service= — STRICT WHITELIST (XSS fix) */
  var urlSvc = new URLSearchParams(location.search).get('service');
  if (urlSvc && ALLOWED_SERVICES.indexOf(urlSvc) !== -1) {
    var preEl = form.querySelector('input[name="service"][value="' + urlSvc + '"]');
    if (preEl) {
      preEl.checked = true;
      var optParent = preEl.closest('.opt');
      if (optParent) optParent.classList.add('is-checked');
    }
  }

  function render() {
    panes.forEach(function (p) {
      p.classList.toggle('is-active', +p.dataset.step === step);
    });
    segs.forEach(function (s, i) {
      s.classList.remove('done', 'current');
      if (i + 1 < step) s.classList.add('done');
      if (i + 1 === step) s.classList.add('current');
    });
    if (stepNumEl) stepNumEl.textContent = step;
    if (prevBtn) prevBtn.style.visibility = step === 1 ? 'hidden' : 'visible';
    if (nextBtn) nextBtn.textContent = step === total ? 'Envoyer ma demande →' : 'Suivant →';
    if (step === total) renderSummary();
    /* Focus management for screen readers — move to first interactive element */
    var active = form.querySelector('.step-pane.is-active');
    if (active) {
      active.setAttribute('tabindex', '-1');
      try { active.focus({ preventScroll: true }); } catch (_) {}
      /* After the step container gets focus, move it to the first input/checkbox/textarea */
      setTimeout(function () {
        var firstInteractive = active.querySelector(
          'input:not([type="hidden"]):not([disabled]), textarea:not([disabled]), select:not([disabled]), button:not([disabled])'
        );
        if (firstInteractive) {
          try { firstInteractive.focus({ preventScroll: true }); } catch (_) { firstInteractive.focus(); }
        }
      }, 80);
    }
  }

  function validateStep() {
    var pane = form.querySelector('.step-pane[data-step="' + step + '"]');
    clearStepErrors(pane);
    if (step === 1) {
      var checked = pane.querySelectorAll('input[name="service"]:checked').length;
      if (checked === 0) { showStepError(pane, 'Veuillez sélectionner au moins une prestation.'); return false; }
    }
    if (step === 2) {
      var postal = pane.querySelector('input[name="postal"]');
      if (!/^[0-9]{4}$/.test(postal.value.trim())) {
        showError(postal, 'Code postal suisse invalide (4 chiffres attendus).');
        return false;
      }
    }
    if (step === 3) {
      var details = pane.querySelector('textarea[name="details"]');
      if (details.value.trim().length < 30) {
        showError(details, 'Merci de décrire votre projet en au moins 30 caractères pour qu\'on prépare un devis pertinent.');
        return false;
      }
    }
    if (step === 4) {
      var required = pane.querySelectorAll('[required]');
      for (var i = 0; i < required.length; i++) {
        if (!required[i].value.trim()) {
          showError(required[i], 'Ce champ est requis.');
          return false;
        }
      }
      var mail = pane.querySelector('input[name="email"]');
      // HTML5 type=email handles the strict regex; light client-side sanity check
      if (mail && !/^\S+@\S+\.\S+$/.test(mail.value.trim())) {
        showError(mail, 'Adresse e-mail invalide.');
        return false;
      }
    }
    if (step === 5) {
      var rgpd = pane.querySelector('input[name="rgpd"]');
      if (!rgpd.checked) {
        showError(rgpd, 'Merci d\'accepter notre politique de confidentialité pour continuer.');
        return false;
      }
    }
    return true;
  }

  function renderSummary() {
    if (!summary) return;
    var data = new FormData(form);
    var services = data.getAll('service');
    var rows = [
      { k: 'Prestation(s)', v: services.map(function (s) { return SERVICE_LABELS[s] || s; }).join(', ') || '—' },
      { k: 'Lieu', v: (data.get('postal') || '—') + ' ' + (data.get('city') || '') },
      { k: 'Type', v: (data.get('proptype') || '—') + ' · ' + (data.get('surface') || '—') + ' m²' },
      { k: 'Urgence', v: data.get('urgency') || '—' },
      { k: 'Budget', v: data.get('budget') || '—' },
      { k: 'Détails', v: (data.get('details') || '').slice(0, 200) + ((data.get('details') || '').length > 200 ? '…' : '') },
      { k: 'Contact', v: ((data.get('firstname') || '') + ' ' + (data.get('lastname') || '')).trim() + '\n' + (data.get('email') || '') + '\n' + (data.get('phone') || '') },
      { k: 'Préférence', v: data.get('prefcontact') || '—' }
    ];
    /* Build via DOM (no innerHTML with user data) */
    summary.replaceChildren();
    rows.forEach(function (r) {
      var row = document.createElement('div');
      row.className = 'row';
      var k = document.createElement('span'); k.className = 'k'; k.textContent = r.k;
      var v = document.createElement('span'); v.className = 'v';
      v.style.whiteSpace = 'pre-line';
      v.textContent = r.v;
      row.appendChild(k); row.appendChild(v);
      summary.appendChild(row);
    });
  }

  async function submitForm() {
    var data = new FormData(form);
    /* Formsubmit special fields */
    data.append('_subject', 'Nouvelle demande de devis — Globibat');
    data.append('_template', 'table');
    data.append('_captcha', 'true');
    /* Honeypot — Formsubmit drops submission if "_honey" has a value */
    if (!data.has('_honey')) data.append('_honey', '');
    try {
      var res = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: data
      });
      var json = await res.json().catch(function () { return null; });
      if (!res.ok || !json || json.success === 'false') {
        return { ok: false, error: (json && json.message) || ('http_' + res.status) };
      }
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e && e.message };
    }
  }

  function showSuccess() {
    var ref = 'GLB-' + new Date().getFullYear() + '-' + Math.random().toString(36).slice(2, 8).toUpperCase();
    var refEl = document.getElementById('refNumber');
    if (refEl) refEl.textContent = ref;
    form.style.display = 'none';
    if (success) {
      success.classList.add('is-active');
      success.setAttribute('tabindex', '-1');
      try { success.focus({ preventScroll: true }); } catch (_) {}
    }
    var card = document.querySelector('.form-card');
    if (card) window.scrollTo({ top: card.offsetTop - 100, behavior: 'smooth' });
  }

  function showSubmitError(message) {
    var pane = form.querySelector('.step-pane[data-step="' + step + '"]') || form;
    showStepError(pane, message);
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', function () {
      if (step > 1) { step--; render(); }
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', async function () {
      if (!validateStep()) return;
      if (step === total) {
        /* Submit step */
        var originalLabel = nextBtn.textContent;
        nextBtn.disabled = true;
        nextBtn.textContent = 'Envoi en cours…';
        var result = await submitForm();
        nextBtn.disabled = false;
        nextBtn.textContent = originalLabel;
        if (result.ok) {
          showSuccess();
        } else {
          showSubmitError('Erreur d\'envoi (' + (result.error || 'inconnue') + '). Merci de réessayer ou d\'appeler le 021 505 00 62.');
        }
      } else {
        step++;
        render();
      }
    });
  }

  /* Opt-card visual toggle */
  form.querySelectorAll('.opt input[type=checkbox], .opt input[type=radio]').forEach(function (input) {
    input.addEventListener('change', function () {
      var parent = input.closest('.opt');
      if (!parent) return;
      if (input.type === 'checkbox') {
        parent.classList.toggle('is-checked', input.checked);
      } else {
        var name = input.name;
        form.querySelectorAll('input[name="' + name + '"]').forEach(function (other) {
          var op = other.closest('.opt');
          if (op) op.classList.toggle('is-checked', other.checked);
        });
      }
    });
  });

  /* Inject Formsubmit honeypot if not already present (_honey field) */
  if (!form.querySelector('input[name="_honey"]')) {
    var hp = document.createElement('input');
    hp.type = 'text';
    hp.name = '_honey';
    hp.tabIndex = -1;
    hp.autocomplete = 'off';
    hp.setAttribute('aria-hidden', 'true');
    hp.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden;';
    form.appendChild(hp);
  }

  render();
})();
