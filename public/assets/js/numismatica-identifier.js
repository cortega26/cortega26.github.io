// NumismaticaIdentifier: filtra los tipos candidatos por color, tamaño y motivo.
(function () {
  var roots = document.querySelectorAll('[data-id-list]');
  roots.forEach(function (list) {
    var root = list.closest('.identifier');
    if (!root || root.dataset.bound === '1') return;
    root.dataset.bound = '1';
    var color = root.querySelector('[data-id-color]');
    var size = root.querySelector('[data-id-size]');
    var motif = root.querySelector('[data-id-motif]');
    var count = root.querySelector('[data-id-count]');
    var items = Array.prototype.slice.call(list.querySelectorAll('li'));
    function apply() {
      var visible = 0;
      items.forEach(function (li) {
        var ok =
          (!color.value || li.dataset.color === color.value) &&
          (!size.value || li.dataset.size === size.value) &&
          (!motif.value || li.dataset.motif === motif.value);
        li.style.display = ok ? '' : 'none';
        if (ok) visible++;
      });
      if (count) {
        count.textContent =
          visible === items.length
            ? items.length + ' tipos posibles. Elige lo que se ve en tu moneda para acotar.'
            : visible + (visible === 1 ? ' tipo posible' : ' tipos posibles') + ' con esos rasgos.';
      }
    }
    [color, size, motif].forEach(function (el) {
      if (el) el.addEventListener('change', apply);
    });
    apply();
  });
})();
