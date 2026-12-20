// Murphy Store web — search, category filter and share. No data leaves the phone.
(function () {
  var input = document.getElementById('store-search');
  var rows = Array.prototype.slice.call(document.querySelectorAll('[data-app]'));
  var cats = Array.prototype.slice.call(document.querySelectorAll('.cat'));
  var empty = document.getElementById('no-results');
  var activeCat = 'All';

  function apply() {
    var q = input ? input.value.trim().toLowerCase() : '';
    var visible = 0;
    rows.forEach(function (row) {
      var text = (row.getAttribute('data-name') + ' ' + row.getAttribute('data-cat') + ' ' + row.getAttribute('data-text')).toLowerCase();
      var catOk = activeCat === 'All' || row.getAttribute('data-cat') === activeCat;
      var show = catOk && (!q || text.indexOf(q) !== -1);
      row.style.display = show ? '' : 'none';
      if (show) visible++;
    });
    if (empty) empty.style.display = visible ? 'none' : 'block';
  }

  if (input) input.addEventListener('input', apply);
  cats.forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeCat = btn.getAttribute('data-cat');
      cats.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      apply();
    });
  });

  // Device-aware downloads: an .apk file can never open on iPhone or
  // iPad, so on iOS every APK download button is removed completely —
  // no tappable element on iOS may lead to an .apk file — the Android
  // install steps are hidden, and the "Put Murphy Store on your
  // iPhone" home-screen panel (shown by the is-ios class) becomes the
  // action instead. On Android nothing changes.
  var ua = navigator.userAgent || '';
  var isiOS =
    /iPhone|iPad|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (isiOS) {
    document.body.classList.add('is-ios');
    Array.prototype.forEach.call(
      document.querySelectorAll('a.apk-link, a[href$=".apk"]'),
      function (a) {
        if (a.parentNode) a.parentNode.removeChild(a);
      }
    );
  }

  var shareBtn = document.getElementById('share-btn');
  if (shareBtn) {
    shareBtn.addEventListener('click', function () {
      var data = { title: document.title, text: shareBtn.getAttribute('data-share') || document.title, url: window.location.href };
      if (navigator.share) {
        navigator.share(data).catch(function () {});
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(data.text + ' ' + data.url).then(function () {
          shareBtn.textContent = 'Link copied';
          setTimeout(function () { shareBtn.textContent = 'Share'; }, 2000);
        });
      }
    });
  }
})();
