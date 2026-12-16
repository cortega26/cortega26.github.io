// Hub numismática: filtra las fichas por año según el texto buscado.
(function () {
  var input = document.getElementById('coin-search');
  if (!input) return;
  var chips = Array.prototype.slice.call(document.querySelectorAll('[data-search]'));
  var count = document.querySelector('[data-search-count]');
  input.addEventListener('input', function () {
    var q = input.value.trim().toLowerCase();
    var visible = 0;
    chips.forEach(function (chip) {
      var ok = !q || (chip.dataset.search || '').toLowerCase().indexOf(q) !== -1;
      chip.style.display = ok ? '' : 'none';
      if (ok) visible++;
    });
    if (count) {
      count.textContent = q
        ? visible + (visible === 1 ? ' ficha coincide' : ' fichas coinciden')
        : '';
    }
  });
})();
