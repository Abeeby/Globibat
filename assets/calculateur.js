/* ============================================================
   GLOBIBAT — Calculateur de volume de déménagement
   Refactored from inline script for strict CSP.
   ============================================================ */
(function () {
  'use strict';

  var ROOMS = [
    { id: 'salon',    emo: '🛋️', name: 'Salon',            vol: 7,   defaultIn: ['studio','2p','3p','4p','villa'] },
    { id: 'cuisine',  emo: '🍳', name: 'Cuisine',          vol: 4,   defaultIn: ['2p','3p','4p','villa'] },
    { id: 'chambre',  emo: '🛏️', name: 'Chambre',          vol: 6,   defaultIn: ['studio','2p','3p','4p','villa'] },
    { id: 'sdb',      emo: '🛁', name: 'Salle de bains',   vol: 1.5, defaultIn: ['studio','2p','3p','4p','villa'] },
    { id: 'bureau',   emo: '💻', name: 'Bureau',           vol: 4,   defaultIn: ['3p','4p','villa'] },
    { id: 'enfant',   emo: '🧸', name: 'Chambre enfant',   vol: 5,   defaultIn: ['3p','4p','villa'] },
    { id: 'salam',    emo: '🍽️', name: 'Salle à manger',   vol: 4,   defaultIn: ['3p','4p','villa'] },
    { id: 'entree',   emo: '🚪', name: 'Entrée / couloir', vol: 1.5, defaultIn: ['2p','3p','4p','villa'] },
    { id: 'cave',     emo: '📦', name: 'Cave',             vol: 5,   defaultIn: ['villa'] },
    { id: 'grenier',  emo: '📦', name: 'Grenier',          vol: 4,   defaultIn: ['villa'] },
    { id: 'jardin',   emo: '🪴', name: 'Jardin / terrasse',vol: 3,   defaultIn: ['villa'] },
    { id: 'garage',   emo: '🚗', name: 'Garage',           vol: 4,   defaultIn: ['villa'] }
  ];

  var state = { type: '2p', rooms: {}, density: 1.0, extras: 0 };
  var roomsGrid = document.getElementById('roomsGrid');
  if (!roomsGrid) return;

  /* DOM-only construction — no innerHTML anywhere */
  function el(tag, opts) {
    var node = document.createElement(tag);
    if (opts) {
      if (opts.class) node.className = opts.class;
      if (opts.text != null) node.textContent = opts.text;
      if (opts.attrs) Object.keys(opts.attrs).forEach(function (k) { node.setAttribute(k, opts.attrs[k]); });
      if (opts.data) Object.keys(opts.data).forEach(function (k) { node.dataset[k] = opts.data[k]; });
    }
    return node;
  }

  function renderRooms() {
    roomsGrid.replaceChildren();
    ROOMS.forEach(function (r) {
      var count = state.rooms[r.id] || 0;
      var active = count > 0;

      var row = el('div', { class: 'room' + (active ? ' is-active' : ''), data: { id: r.id } });

      row.appendChild(el('span', { class: 'check' }));

      var name = el('span', { class: 'name' });
      name.appendChild(el('span', { class: 'emo', text: r.emo }));
      name.appendChild(document.createTextNode(' ' + r.name + (count > 1 ? ' ×' + count : '')));
      row.appendChild(name);

      var qty = el('span', { class: 'qty' });
      var minus = el('button', { text: '−', attrs: { type: 'button', 'aria-label': 'Diminuer ' + r.name } });
      minus.dataset.act = '-';
      var num = el('span', { class: 'n', text: String(count), attrs: { 'aria-live': 'polite' } });
      var plus = el('button', { text: '+', attrs: { type: 'button', 'aria-label': 'Augmenter ' + r.name } });
      plus.dataset.act = '+';
      qty.appendChild(minus); qty.appendChild(num); qty.appendChild(plus);
      row.appendChild(qty);

      row.appendChild(el('span', { class: 'vol', text: (count * r.vol).toFixed(1) + ' m³' }));

      roomsGrid.appendChild(row);
    });
  }

  function defaultRoomsForType(t) {
    var defaults = {};
    ROOMS.forEach(function (r) {
      if (r.defaultIn.indexOf(t) !== -1) {
        if (r.id === 'chambre') {
          defaults[r.id] = (t === '3p' ? 2 : t === '4p' ? 3 : t === 'villa' ? 4 : 1);
        } else if (r.id === 'sdb') {
          defaults[r.id] = (t === '4p' || t === 'villa' ? 2 : 1);
        } else {
          defaults[r.id] = 1;
        }
      }
    });
    return defaults;
  }
  state.rooms = defaultRoomsForType(state.type);

  /* Type selector */
  var typeGrid = document.getElementById('typeGrid');
  if (typeGrid) {
    typeGrid.addEventListener('click', function (e) {
      var t = e.target.closest('.type');
      if (!t) return;
      document.querySelectorAll('.type').forEach(function (x) { x.classList.remove('is-active'); });
      t.classList.add('is-active');
      state.type = t.dataset.type;
      state.rooms = defaultRoomsForType(state.type);
      renderRooms();
      compute();
    });
  }

  /* Rooms grid */
  roomsGrid.addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    var room = e.target.closest('.room');
    if (!room) return;
    var id = room.dataset.id;
    state.rooms[id] = state.rooms[id] || 0;
    if (btn) {
      if (btn.dataset.act === '+') state.rooms[id]++;
      else if (state.rooms[id] > 0) state.rooms[id]--;
    } else {
      state.rooms[id] = state.rooms[id] > 0 ? 0 : 1;
    }
    renderRooms();
    compute();
  });

  /* Density slider — also keeps ARIA values in sync */
  var dEl = document.getElementById('density');
  if (dEl) {
    function densityLabel(d) {
      if (d < 0.85) return 'Léger (peu de meubles)';
      if (d < 1.05) return 'Standard';
      if (d < 1.20) return 'Chargé';
      return 'Très chargé (objets lourds, beaucoup d\'affaires)';
    }
    dEl.addEventListener('input', function () {
      state.density = +dEl.value / 100;
      var dv = document.getElementById('densityValue');
      if (dv) dv.textContent = state.density.toFixed(1);
      dEl.setAttribute('aria-valuenow', dEl.value);
      dEl.setAttribute('aria-valuetext', densityLabel(state.density) + ' (densité ×' + state.density.toFixed(1) + ')');
      compute();
    });
  }

  /* Extras */
  var extrasGrid = document.getElementById('extrasGrid');
  if (extrasGrid) {
    extrasGrid.addEventListener('change', function (e) {
      var cb = e.target;
      cb.closest('.extra').classList.toggle('is-active', cb.checked);
      state.extras = 0;
      document.querySelectorAll('#extrasGrid input:checked').forEach(function (x) {
        state.extras += +x.dataset.vol;
      });
      compute();
    });
  }

  /* Compute */
  function setText(id, text) { var el = document.getElementById(id); if (el) el.textContent = text; }
  function setBigVal(id, big, small) {
    var el = document.getElementById(id);
    if (!el) return;
    el.replaceChildren();
    el.appendChild(document.createTextNode(big + ' '));
    var s = document.createElement('span'); s.className = 'small'; s.textContent = small;
    el.appendChild(s);
  }

  function compute() {
    var base = 0;
    ROOMS.forEach(function (r) { base += (state.rooms[r.id] || 0) * r.vol; });
    var total = Math.round((base * state.density + state.extras) * 10) / 10;
    setText('volume', String(total));

    var pct = Math.min(100, (total / 80) * 100);
    var mf = document.getElementById('meterFill');
    if (mf) mf.style.width = pct + '%';

    var truck, label;
    if (total < 8) { truck = '6 m³'; label = 'utilitaire'; }
    else if (total < 16) { truck = '12 m³'; label = 'utilitaire'; }
    else if (total < 26) { truck = '20 m³'; label = 'porteur'; }
    else if (total < 36) { truck = '30 m³'; label = 'porteur'; }
    else if (total < 56) { truck = '50 m³'; label = 'porteur 19t'; }
    else { truck = '+50 m³'; label = 'semi ou 2 camions'; }
    setBigVal('truck', truck, label);

    setText('campionLabel', total < 16 ? 'Utilitaire' : total < 36 ? 'Porteur 12 t' : 'Porteur 19 t');

    var movers = total < 12 ? 2 : total < 25 ? 3 : total < 40 ? 4 : 5;
    setBigVal('movers', String(movers), 'personnes');

    var duration;
    if (total < 10) duration = '1/2 j';
    else if (total < 25) duration = '1 jour';
    else if (total < 45) duration = '1,5 j';
    else duration = '2 jours';
    setBigVal('duration', duration, 'prév. chargement');

    var price = Math.round((400 + total * 120) / 10) * 10;
    setBigVal('price', 'CHF ' + price.toLocaleString('fr-CH'), 'transport seul, hors options');

    var cta = document.getElementById('ctaDevis');
    if (cta) cta.href = '/contact?service=demenagement&volume=' + encodeURIComponent(total);

    setText('updTime', 'mis à jour à ' + new Date().toLocaleTimeString('fr-CH', { hour: '2-digit', minute: '2-digit' }));
  }

  /* Defer initial render to yield to first paint */
  if ('requestIdleCallback' in window) {
    requestIdleCallback(function () { renderRooms(); compute(); });
  } else {
    setTimeout(function () { renderRooms(); compute(); }, 0);
  }
})();
