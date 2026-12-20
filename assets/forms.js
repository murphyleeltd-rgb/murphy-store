// Murphy Store web — working forms: reviews, complaints, developer submissions
// and the developer money steps. Talks to the Murphy Store API. If the API
// cannot be reached, every form falls back to the store's email address —
// nobody is ever left with a dead button.
(function () {
  var API = window.MURPHY_STORE_API || 'https://murphy-store-backend-production.up.railway.app';
  var CONTACT = 'murphyleeltd@gmail.com';

  function stars(rating) {
    var full = Math.round(rating);
    var out = '';
    for (var i = 0; i < 5; i++) out += i < full ? '★' : '☆';
    return out;
  }

  function post(path, data) {
    return fetch(API + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(function (r) {
      return r.json().catch(function () { return { ok: false, message: '' }; })
        .then(function (j) { return { status: r.status, body: j }; });
    });
  }

  function failMessage(statusEl, what) {
    statusEl.innerHTML = 'The store could not take that just now. Please email the store at ' +
      '<a href="mailto:' + CONTACT + '">' + CONTACT + '</a> and we will sort it with you.';
    statusEl.className = 'ms-status ms-error';
  }

  // ---------- App pages: load approved reviews ----------
  document.querySelectorAll('[data-ms-app]').forEach(function (section) {
    var slug = section.getAttribute('data-ms-app');
    var summary = section.querySelector('.ms-summary');
    var list = section.querySelector('.ms-review-list');
    fetch(API + '/api/reviews/' + slug).then(function (r) { return r.json(); }).then(function (data) {
      if (!data || !data.ok) return;
      if (data.count > 0) {
        summary.innerHTML = '<p><span class="stars">' + stars(data.average) + '</span> ' +
          data.average + ' out of 5 &middot; ' + data.count + (data.count === 1 ? ' rating' : ' ratings') + '</p>';
        list.innerHTML = data.reviews.map(function (rev) {
          var div = document.createElement('div');
          div.className = 'ms-review-card';
          var head = document.createElement('p');
          head.innerHTML = '<span class="stars"></span> <strong></strong> <span class="ms-date"></span>';
          head.querySelector('.stars').textContent = stars(rev.rating);
          head.querySelector('strong').textContent = rev.name;
          head.querySelector('.ms-date').textContent = rev.date;
          var body = document.createElement('p');
          body.textContent = rev.text;
          div.appendChild(head); div.appendChild(body);
          return div.outerHTML;
        }).join('');
        var tile = document.querySelector('[data-ms-tile]');
        if (tile) {
          tile.querySelector('.v').textContent = data.average + ' ★';
          var st = tile.querySelector('.stars');
          if (st) st.textContent = stars(data.average);
          var none = tile.querySelector('.k:last-child');
          if (none) none.textContent = data.count + (data.count === 1 ? ' rating' : ' ratings');
        }
      }
    }).catch(function () { /* keep the honest static text */ });

    // ---------- Review form ----------
    var reviewForm = section.querySelector('[data-ms-review-form]');
    if (reviewForm) {
      reviewForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var status = reviewForm.querySelector('.ms-status');
        status.textContent = 'Sending…';
        status.className = 'ms-status';
        post('/api/reviews', {
          app_slug: slug,
          name: reviewForm.elements.name.value.trim(),
          rating: parseInt(reviewForm.elements.rating.value, 10),
          text: reviewForm.elements.text.value.trim()
        }).then(function (res) {
          if (res.body && res.body.ok) {
            status.textContent = res.body.message;
            status.className = 'ms-status ms-ok';
            reviewForm.reset();
          } else if (res.body && res.body.message) {
            status.textContent = res.body.message;
            status.className = 'ms-status ms-error';
          } else {
            failMessage(status);
          }
        }).catch(function () { failMessage(status); });
      });
    }

    // ---------- Complaint form ----------
    var complaintForm = section.querySelector('[data-ms-complaint-form]');
    if (complaintForm) {
      complaintForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var status = complaintForm.querySelector('.ms-status');
        status.textContent = 'Sending…';
        status.className = 'ms-status';
        post('/api/complaints', {
          app_slug: slug,
          name: complaintForm.elements.name.value.trim(),
          contact: complaintForm.elements.contact.value.trim(),
          text: complaintForm.elements.text.value.trim()
        }).then(function (res) {
          if (res.body && res.body.ok) {
            status.textContent = res.body.message;
            status.className = 'ms-status ms-ok';
            complaintForm.reset();
          } else if (res.body && res.body.message) {
            status.textContent = res.body.message;
            status.className = 'ms-status ms-error';
          } else {
            failMessage(status);
          }
        }).catch(function () { failMessage(status); });
      });
    }
  });

  // ---------- Developers page: submission, then the money steps ----------
  var subForm = document.querySelector('[data-ms-submission-form]');
  if (subForm) {
    var step2 = document.getElementById('ms-step2');
    var refOut = document.getElementById('ms-reference');
    var priceRow = document.getElementById('ms-price-row');
    subForm.querySelectorAll('input[name="price_type"]').forEach(function (radio) {
      radio.addEventListener('change', function () {
        priceRow.style.display = subForm.querySelector('input[name="price_type"]:checked').value === 'paid' ? '' : 'none';
      });
    });
    subForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var status = subForm.querySelector('.ms-status');
      status.textContent = 'Sending your app to the checking queue…';
      status.className = 'ms-status';
      var priceType = subForm.querySelector('input[name="price_type"]:checked').value;
      var data = {
        app_name: subForm.elements.app_name.value.trim(),
        developer_name: subForm.elements.developer_name.value.trim(),
        contact_email: subForm.elements.contact_email.value.trim(),
        category: subForm.elements.category.value,
        description: subForm.elements.description.value.trim(),
        download_url: subForm.elements.download_url.value.trim(),
        price_type: priceType,
        price_gbp: priceType === 'paid' ? parseFloat(subForm.elements.price_gbp.value) : null
      };
      post('/api/submissions', data).then(function (res) {
        if (res.body && res.body.ok) {
          status.textContent = res.body.message;
          status.className = 'ms-status ms-ok';
          if (refOut) refOut.textContent = res.body.reference;
          var refField = document.getElementById('ms-pay-reference');
          var emailField = document.getElementById('ms-pay-email');
          if (refField) refField.value = res.body.reference;
          if (emailField) emailField.value = data.contact_email;
          if (step2) { step2.style.display = ''; step2.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
          subForm.reset();
        } else if (res.body && res.body.message) {
          status.textContent = res.body.message;
          status.className = 'ms-status ms-error';
        } else {
          failMessage(status);
        }
      }).catch(function () { failMessage(status); });
    });
  }

  function moneyButton(id, path) {
    var btn = document.getElementById(id);
    if (!btn) return;
    btn.addEventListener('click', function () {
      var status = document.getElementById(id + '-status');
      var ref = document.getElementById('ms-pay-reference').value.trim();
      var email = document.getElementById('ms-pay-email').value.trim();
      status.textContent = 'Talking to the payment side…';
      status.className = 'ms-status';
      post(path, { reference: ref, email: email }).then(function (res) {
        var url = res.body && (res.body.checkout_url || res.body.connect_url);
        if (res.body && res.body.ok && url) {
          status.textContent = 'Taking you to the secure payment page…';
          status.className = 'ms-status ms-ok';
          window.location.href = url;
        } else if (res.body && res.body.message) {
          status.textContent = res.body.message;
          status.className = 'ms-status ms-error';
        } else {
          failMessage(status);
        }
      }).catch(function () { failMessage(status); });
    });
  }
  moneyButton('ms-pay-btn', '/api/developer-account/checkout');
  moneyButton('ms-connect-btn', '/api/developer-account/connect');
})();
