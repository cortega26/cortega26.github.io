// Hub numismática: buscador por denominación + año.
// Si ambos coinciden con una ficha, navega a ella; si no, filtra la lista.
(function () {
  var form = document.getElementById('coin-finder');
  if (!form) return;
  var denomSel = document.getElementById('finder-denom');
  var yearSel = document.getElementById('finder-year');
  var chips = Array.prototype.slice.call(document.querySelectorAll('[data-denom]'));
  var count = document.querySelector('[data-search-count]');

  function apply(sendToFiche) {
    var denom = denomSel.value;
    var year = yearSel.value;
    var visible = 0;
    var exact = null;
    chips.forEach(function (chip) {
      var okDenom = !denom || chip.dataset.denom === denom;
      var okYear = !year || chip.dataset.year === year;
      var ok = okDenom && okYear;
      chip.style.display = ok ? '' : 'none';
      if (ok) {
        visible++;
        if (denom && year) exact = chip;
      }
    });
    if (count) {
      if (!denom && !year) {
        count.textContent = '';
      } else if (exact) {
        count.textContent = 'Encontrada: ' + exact.textContent.trim() + '. Abriendo su ficha…';
      } else {
        count.textContent = visible
          ? visible + (visible === 1 ? ' ficha coincide' : ' fichas coinciden') + ' con ese criterio.'
          : 'No hay ficha para esa combinación en el catálogo.';
      }
    }
    if (sendToFiche && exact) {
      window.location.href = exact.getAttribute('href');
    }
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    apply(true);
  });
  denomSel.addEventListener('change', function () { apply(false); });
  yearSel.addEventListener('change', function () { apply(false); });
})();
