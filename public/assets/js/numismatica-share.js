// Ficha de año: botón "Compartir resumen" (Web Share API o copiar al portapapeles).
(function () {
  var buttons = document.querySelectorAll('[data-share-text]');
  Array.prototype.forEach.call(buttons, function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-share-text') || '';
      var feedback = btn.parentElement
        ? btn.parentElement.querySelector('[data-share-feedback]')
        : null;
      function say(msg) {
        if (!feedback) return;
        feedback.textContent = msg;
        window.setTimeout(function () {
          feedback.textContent = '';
        }, 3000);
      }
      if (navigator.share) {
        navigator.share({ title: document.title, text: text }).then(
          function () { say('Compartido.'); },
          function () {}
        );
        return;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          function () { say('Resumen copiado: pégalo en WhatsApp o Facebook.'); },
          function () { copyFallback(text, say); }
        );
        return;
      }
      copyFallback(text, say);
    });
  });

  function copyFallback(text, say) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      say('Resumen copiado: pégalo en WhatsApp o Facebook.');
    } catch (e) {
      say('No se pudo copiar automáticamente.');
    }
    document.body.removeChild(ta);
  }
})();
