// Hub numismática: buscador denominación + año con veredicto inmediato.
(function () {
  var form = document.getElementById('coin-finder');
  if (!form) return;
  var denomSel = document.getElementById('finder-denom');
  var yearSel = document.getElementById('finder-year');
  var chips = Array.prototype.slice.call(document.querySelectorAll('[data-denom]'));
  var count = document.querySelector('[data-search-count]');
  var result = document.getElementById('finder-result');

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function renderVerdict(chip) {
    if (!result) return;
    result.textContent = '';
    if (chip.dataset.photo) {
      var img = el('img');
      img.src = chip.dataset.photo;
      img.alt = 'Moneda de ' + chip.dataset.label + ' de ' + chip.dataset.year;
      img.width = 150;
      img.height = 110;
      img.loading = 'lazy';
      result.appendChild(img);
    }
    var body = el('div', 'finder-result__body');
    body.appendChild(el('h3', '', 'Moneda de ' + chip.dataset.label + ' de ' + chip.dataset.year));
    body.appendChild(el('p', 'finder-result__tier', chip.dataset.tier || ''));
    if (chip.dataset.detail) body.appendChild(el('p', '', chip.dataset.detail));
    body.appendChild(el('p', '', 'Acuñación: ' + (chip.dataset.mintage || 'sin dato') + ' · Referencia UNC: ' + (chip.dataset.ref || 'sin dato')));
    var cta = el('a', 'btn btn-primary btn-sm', 'Ver ficha completa de ' + chip.dataset.label + ' de ' + chip.dataset.year);
    cta.href = chip.getAttribute('href');
    body.appendChild(cta);
    result.appendChild(body);
    result.hidden = false;
  }

  function apply() {
    var denom = denomSel.value;
    var year = yearSel.value;
    var visible = 0;
    var exact = null;
    chips.forEach(function (chip) {
      var ok = (!denom || chip.dataset.denom === denom) && (!year || chip.dataset.year === year);
      chip.style.display = ok ? '' : 'none';
      if (ok) {
        visible++;
        if (denom && year) exact = chip;
      }
    });
    if (result) result.hidden = true;
    if (count) {
      if (!denom && !year) count.textContent = 'Elige denominación y año para ver el veredicto al instante.';
      else if (exact) count.textContent = '';
      else if (denom && year) count.textContent = 'No hay ficha para esa combinación en el catálogo; prueba con otra denominación o año.';
      else count.textContent = visible + (visible === 1 ? ' ficha coincide' : ' fichas coinciden') + ' con el filtro actual.';
    }
    if (exact) renderVerdict(exact);
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    apply();
    if (!result.hidden && result.scrollIntoView) result.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  denomSel.addEventListener('change', apply);
  yearSel.addEventListener('change', apply);
  apply();
})();
