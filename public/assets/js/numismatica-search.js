// Hub numismática: buscador denominación + año con veredicto inmediato o tarjetas de resultados.
(function () {
  var form = document.getElementById('coin-finder');
  if (!form) return;
  var denomSel = document.getElementById('finder-denom');
  var yearSel = document.getElementById('finder-year');
  var count = document.querySelector('[data-search-count]');
  var result = document.getElementById('finder-result');
  var cards = document.getElementById('finder-cards');
  var dataNodes = Array.prototype.slice.call(document.querySelectorAll('#finder-data [data-denom]'));
  var entries = dataNodes.map(function (n) { return n.dataset; });

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function renderVerdict(e) {
    result.textContent = '';
    if (e.photo) {
      var img = el('img');
      img.src = e.photo;
      img.alt = 'Moneda de ' + e.label + ' de ' + e.year;
      img.width = 150;
      img.height = 110;
      img.loading = 'lazy';
      result.appendChild(img);
    }
    var body = el('div', 'finder-result__body');
    body.appendChild(el('h3', '', 'Moneda de ' + e.label + ' de ' + e.year));
    body.appendChild(el('p', 'finder-result__tier', e.tier || ''));
    if (e.detail) body.appendChild(el('p', '', e.detail));
    body.appendChild(el('p', '', 'Acuñación: ' + (e.mintage || 'sin dato') + ' · Referencia UNC: ' + (e.ref || 'sin dato')));
    var cta = el('a', 'btn btn-primary btn-sm', 'Ver ficha completa de ' + e.label + ' de ' + e.year);
    cta.href = e.href;
    body.appendChild(cta);
    result.appendChild(body);
    result.hidden = false;
  }

  function renderCards(list) {
    cards.textContent = '';
    list.forEach(function (e) {
      var a = el('a', 'fcard');
      a.href = e.href;
      if (e.photo) {
        var img = el('img');
        img.src = e.photo;
        img.alt = '';
        img.width = 210;
        img.height = 118;
        img.loading = 'lazy';
        a.appendChild(img);
      }
      a.appendChild(el('span', 'fcard__title', e.label + ' · ' + e.year));
      a.appendChild(el('span', 'fcard__tier', e.tier || ''));
      a.appendChild(el('span', 'fcard__meta', 'Acuñación: ' + (e.mintage || 'sin dato') + ' · Ref. UNC: ' + (e.ref || 'sin dato')));
      cards.appendChild(a);
    });
    cards.hidden = list.length === 0;
  }

  function apply() {
    var denom = denomSel.value;
    var year = yearSel.value;
    var matched = entries.filter(function (e) {
      return (!denom || e.denom === denom) && (!year || e.year === year);
    });
    result.hidden = true;
    if (!denom && !year) {
      cards.hidden = true;
      count.textContent = 'Elige denominación y año para ver el veredicto al instante.';
      return;
    }
    if (denom && year) {
      if (matched.length > 0) {
        cards.hidden = true;
        count.textContent = '';
        renderVerdict(matched[0]);
        return;
      }
      cards.hidden = true;
      count.textContent = 'No hay ficha para esa combinación en el catálogo; prueba con otra denominación o año.';
      return;
    }
    count.textContent =
      matched.length + (matched.length === 1 ? ' ficha coincide' : ' fichas coinciden') + ' con el filtro actual.';
    renderCards(matched);
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    apply();
    var target = !result.hidden ? result : cards;
    if (!target.hidden && target.scrollIntoView) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  denomSel.addEventListener('change', apply);
  yearSel.addEventListener('change', apply);
  apply();
})();
