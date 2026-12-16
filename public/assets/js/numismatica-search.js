// Hub numismática: buscador denominación + año con veredicto inmediato o tarjetas de resultados.
(function () {
  var form = document.getElementById('coin-finder');
  if (!form) return;
  var denomSel = document.getElementById('finder-denom');
  var yearSel = document.getElementById('finder-year');
  var count = document.querySelector('[data-search-count]');
  var live = document.querySelector('[data-finder-live]');
  var intro = document.querySelector('[data-finder-intro]');
  var result = document.getElementById('finder-result');
  var cards = document.getElementById('finder-cards');
  var dataNodes = Array.prototype.slice.call(document.querySelectorAll('#finder-data [data-denom]'));
  var entries = dataNodes.map(function (n) { return n.dataset; });
  var MAX_CARDS = 6;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function addStat(dl, label, value) {
    var item = el('div');
    item.appendChild(el('dt', '', label));
    item.appendChild(el('dd', '', value));
    dl.appendChild(item);
  }

  function renderVerdict(e) {
    result.textContent = '';
    if (e.photo) {
      var img = el('img');
      img.src = e.photo;
      img.alt = 'Moneda de ' + e.label + ' de ' + e.year;
      img.width = 146;
      img.height = 100;
      img.loading = 'lazy';
      result.appendChild(img);
    }
    var body = el('div', 'finder-result__body');
    body.appendChild(el('span', 'finder-result__kicker', 'Veredicto de catálogo'));
    body.appendChild(el('h3', '', 'Moneda de ' + e.label + ' de ' + e.year));
    body.appendChild(el('p', 'finder-result__tier', e.tier || ''));
    if (e.detail) body.appendChild(el('p', 'finder-result__detail', e.detail));
    var stats = el('dl', 'finder-result__stats');
    addStat(stats, 'Acuñación', e.mintage || 'sin dato');
    addStat(stats, 'Referencia UNC', e.ref || 'sin dato');
    body.appendChild(stats);
    var cta = el('a', 'btn btn-primary btn-sm', 'Ver ficha de ' + e.label + ' de ' + e.year);
    cta.href = e.href;
    body.appendChild(cta);
    result.appendChild(body);
    result.hidden = false;
    if (live) {
      live.textContent =
        'Veredicto para ' + e.label + ' de ' + e.year + ': ' + (e.tier || '') +
        '. Acuñación: ' + (e.mintage || 'sin dato') + '.';
    }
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
      var refText = (e.ref || 'sin dato').replace(/≈\s/, '≈\u00A0');
      a.appendChild(el('span', 'fcard__title', e.label + ' · ' + e.year));
      a.appendChild(el('span', 'fcard__tier', e.tier || ''));
      a.appendChild(el('span', 'fcard__meta', 'Acuñación: ' + (e.mintage || 'sin dato') + ' · Ref. UNC: ' + refText));
      cards.appendChild(a);
    });
    cards.hidden = list.length === 0;
  }

  function showIntro(show) {
    if (intro) intro.hidden = !show;
  }

  function apply() {
    var denom = denomSel.value;
    var year = yearSel.value;
    var matched = entries.filter(function (e) {
      return (!denom || e.denom === denom) && (!year || e.year === year);
    });
    result.hidden = true;
    cards.hidden = true;
    if (!denom && !year) {
      showIntro(true);
      count.textContent = 'Elige denominación y año para ver el veredicto al instante.';
      if (live) live.textContent = '';
      return;
    }
    showIntro(false);
    if (denom && year) {
      if (matched.length > 0) {
        count.textContent = '';
        renderVerdict(matched[0]);
        return;
      }
      count.textContent = 'No hay ficha para esa combinación en el catálogo; prueba con otra denominación o año.';
      if (live) live.textContent = count.textContent;
      return;
    }
    var shown = matched.slice(0, MAX_CARDS);
    var summary = matched.length + (matched.length === 1 ? ' ficha coincide' : ' fichas coinciden') + ' con el filtro actual.';
    if (matched.length > shown.length) {
      summary += ' Mostrando ' + shown.length + '; elige un año para acotar.';
    }
    count.textContent = summary;
    if (live) live.textContent = summary;
    renderCards(shown);
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    apply();
    var target = !result.hidden ? result : (!cards.hidden ? cards : null);
    if (target && target.scrollIntoView) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  denomSel.addEventListener('change', apply);
  yearSel.addEventListener('change', apply);
  apply();
})();
