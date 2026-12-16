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
    var empty = root.querySelector('[data-id-empty]');
    var reset = root.querySelector('[data-id-reset]');
    var collapse = root.dataset.collapseUntilFiltered === 'true';
    var items = Array.prototype.slice.call(list.querySelectorAll('li'));

    function apply() {
      var active = !!(color.value || size.value || motif.value);
      var visible = 0;
      items.forEach(function (li) {
        var ok =
          (!color.value || li.dataset.color === color.value) &&
          (!size.value || li.dataset.size === size.value) &&
          (!motif.value || li.dataset.motif === motif.value);
        li.hidden = !ok;
        li.style.display = ok ? '' : 'none';
        if (ok) visible++;
      });
      var hideList = visible === 0 || (collapse && !active);
      list.hidden = hideList;
      if (reset) reset.hidden = !active;
      if (empty) {
        if (!active && collapse) {
          empty.hidden = false;
          empty.textContent =
            'Elige color, tamaño o motivo para ver los tipos candidatos entre los ' + items.length + ' del catálogo.';
        } else if (active && visible === 0) {
          empty.hidden = false;
          empty.textContent =
            'Ningún tipo del catálogo coincide con esos tres rasgos. Prueba aflojando un filtro o compara el tamaño con una moneda de $100.';
        } else {
          empty.hidden = true;
        }
      }
      if (count) {
        if (!active) {
          count.textContent = collapse
            ? items.length + ' tipos en el catálogo. Filtra por los rasgos que ves en tu moneda.'
            : items.length + ' tipos posibles. Elige lo que se ve en tu moneda para acotar.';
        } else {
          count.textContent =
            visible + (visible === 1 ? ' tipo posible' : ' tipos posibles') + ' con esos rasgos.';
        }
      }
    }

    [color, size, motif].forEach(function (el) {
      if (el) el.addEventListener('change', apply);
    });
    if (reset) {
      reset.addEventListener('click', function () {
        color.value = '';
        size.value = '';
        motif.value = '';
        apply();
        if (color.focus) color.focus();
      });
    }
    apply();
  });
})();
