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
  // iPad, so on iOS the Add to Home Screen guidance becomes the main
  // action, Android-only steps are hidden, and every APK download button
  // is labelled "Android only". On Android nothing changes.
  var ua = navigator.userAgent || '';
  var isiOS =
    /iPhone|iPad|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (isiOS) {
    document.body.classList.add('is-ios');
    Array.prototype.forEach.call(document.querySelectorAll('a.apk-link'), function (a) {
      a.classList.add('android-only');
      if (!/Android only/.test(a.textContent)) {
        a.textContent = a.textContent.trim() + ' — Android only';
      }
    });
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
