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

  // Side-by-side phone choice: BOTH buttons stay visible on every
  // phone — "Download for Android" and "Get it for iPhone".
  // Device-aware downloads: an .apk file can never open on iPhone or
  // iPad, so on iOS the Android button is re-pointed at the iPhone
  // panel on the same page (#iphone-panel) — tapping it can never
  // download an .apk — and the Android install steps are hidden.
  // On Android and desktop the Android button keeps its real .apk
  // download.
  var ua = navigator.userAgent || '';
  var isiOS =
    /iPhone|iPad|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (isiOS) {
    document.body.classList.add('is-ios');
    Array.prototype.forEach.call(
      document.querySelectorAll('a.apk-link, a[href$=".apk"]'),
      function (a) {
        a.setAttribute('data-android-href', a.getAttribute('href'));
        a.setAttribute('href', '#iphone-panel');
        a.setAttribute('data-android-only', 'true');
      }
    );
  }

  // "Get it for iPhone" (and the Android button on iOS) jumps straight
  // to the iPhone panel: scroll it into the middle of the screen,
  // highlight it and focus it, so the Share → Add to Home Screen
  // steps are the very next thing the person sees.
  function showIphonePanel() {
    var panel = document.getElementById('iphone-panel');
    if (!panel) return;
    panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
    panel.classList.add('panel-highlight');
    if (panel.focus) {
      try { panel.focus({ preventScroll: true }); } catch (e) {}
    }
    setTimeout(function () { panel.classList.remove('panel-highlight'); }, 2600);
  }
  Array.prototype.forEach.call(
    document.querySelectorAll('a.iphone-btn, a[data-android-only]'),
    function (a) {
      a.addEventListener('click', function () {
        // Let the #iphone-panel anchor do the jump, then highlight.
        setTimeout(showIphonePanel, 60);
      });
    }
  );
  // Re-query after the iOS re-pointing above has run, so the Android
  // button also gets the highlight behaviour on iOS.
  Array.prototype.forEach.call(
    document.querySelectorAll('a[href="#iphone-panel"]'),
    function (a) {
      a.addEventListener('click', function () {
        setTimeout(showIphonePanel, 60);
      });
    }
  );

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
