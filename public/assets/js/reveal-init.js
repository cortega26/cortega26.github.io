// Progressive enhancement: only hide .reveal elements when JavaScript is available.
// Without this class (JS disabled or this file blocked), all content renders visible.
(function () {
  var root = document.documentElement;
  root.classList.add('has-js');

  // Safety net: if site-layout.js never signals readiness, reveal everything on load.
  window.addEventListener('load', function () {
    if (root.dataset.revealReady === '1') return;
    var nodes = document.querySelectorAll('.reveal');
    for (var i = 0; i < nodes.length; i++) nodes[i].classList.add('visible');
  });
})();
