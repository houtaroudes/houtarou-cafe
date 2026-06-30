
document.addEventListener('DOMContentLoaded', function () {
  var navToggle = document.querySelector('.nav-toggle');
  var siteNav = document.querySelector('.site-nav');

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', function () {
      var isOpen = siteNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  }

  var yearEl = document.querySelector('[data-year]');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ------------------------------------------------------------------ */
  var menuItemEls = document.querySelectorAll('.menu-item[data-id]');
  var cartListEl = document.querySelector('[data-cart-list]');
  var cartEmptyEl = document.querySelector('[data-cart-empty]');
  var cartTotalEl = document.querySelector('[data-cart-total]');
  var cartSubmitEl = document.querySelector('[data-cart-submit]');
  var cartCountEl = document.querySelector('[data-cart-count]');

  if (menuItemEls.length && cartListEl) {
    // cart state lives only in memory for this page view — refreshing
    // the page clears it, since there is no backend/session to persist it.
    var cart = {}; // { id: { name, price, qty } }

    function formatPrice(amount) {
      return '\u20b1' + amount.toFixed(2);
      // NOTE: currency symbol is a placeholder — change to match your locale.
    }

    function renderCart() {
      var ids = Object.keys(cart);
      cartListEl.innerHTML = '';

      if (ids.length === 0) {
        cartEmptyEl.style.display = 'block';
        cartListEl.style.display = 'none';
        cartTotalEl.textContent = formatPrice(0);
        if (cartSubmitEl) cartSubmitEl.setAttribute('disabled', 'true');
        if (cartCountEl) cartCountEl.textContent = '0';
        return;
      }

      cartEmptyEl.style.display = 'none';
      cartListEl.style.display = 'block';
      if (cartSubmitEl) cartSubmitEl.removeAttribute('disabled');

      var total = 0;
      var itemCount = 0;

      ids.forEach(function (id) {
        var item = cart[id];
        var lineTotal = item.price * item.qty;
        total += lineTotal;
        itemCount += item.qty;

        var row = document.createElement('li');
        row.className = 'cart__row';
        row.innerHTML =
          '<span>' + item.qty + '\u00d7 ' + item.name + '</span>' +
          '<span>' + formatPrice(lineTotal) +
          ' <button type="button" data-remove="' + id + '">remove</button></span>';
        cartListEl.appendChild(row);
      });

      cartTotalEl.textContent = formatPrice(total);
      if (cartCountEl) cartCountEl.textContent = String(itemCount);
    }

    function setQty(id, name, price, qty) {
      if (qty <= 0) {
        delete cart[id];
      } else {
        cart[id] = { name: name, price: price, qty: qty };
      }
      renderCart();
    }

    menuItemEls.forEach(function (itemEl) {
      var id = itemEl.getAttribute('data-id');
      var name = itemEl.getAttribute('data-name');
      var price = parseFloat(itemEl.getAttribute('data-price'));
      var qtyDisplay = itemEl.querySelector('.qty__value');
      var minusBtn = itemEl.querySelector('[data-qty-minus]');
      var plusBtn = itemEl.querySelector('[data-qty-plus]');
      var qty = 0;

      if (!qtyDisplay || !minusBtn || !plusBtn) return;

      plusBtn.addEventListener('click', function () {
        qty += 1;
        qtyDisplay.textContent = String(qty);
        setQty(id, name, price, qty);
      });

      minusBtn.addEventListener('click', function () {
        qty = Math.max(0, qty - 1);
        qtyDisplay.textContent = String(qty);
        setQty(id, name, price, qty);
      });
    });

    // remove-item links inside the cart panel (event delegation)
    cartListEl.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-remove]');
      if (!btn) return;
      var id = btn.getAttribute('data-remove');
      delete cart[id];

      // reset the matching quantity stepper on the menu list, if present
      var sourceEl = document.querySelector('.menu-item[data-id="' + id + '"]');
      if (sourceEl) {
        var qtyDisplay = sourceEl.querySelector('.qty__value');
        if (qtyDisplay) qtyDisplay.textContent = '0';
      }
      renderCart();
    });

    // build the "submit order via email" mailto link — placeholder only
    if (cartSubmitEl) {
      cartSubmitEl.addEventListener('click', function (e) {
        e.preventDefault();
        var ids = Object.keys(cart);
        if (ids.length === 0) return;

        var lines = ['Order request from the Houtarou Cafe website:', ''];
        var total = 0;
        ids.forEach(function (id) {
          var item = cart[id];
          var lineTotal = item.price * item.qty;
          total += lineTotal;
          lines.push(item.qty + 'x ' + item.name + ' - ' + formatPrice(lineTotal));
        });
        lines.push('', 'Total: ' + formatPrice(total));
        lines.push('', '(This order was submitted via the website cart placeholder.',
          'It has not been charged or confirmed — please reply to confirm.)');

        var subject = encodeURIComponent('New order — Houtarou Cafe website');
        var body = encodeURIComponent(lines.join('\n'));

        // TODO: replace mailto with a real ordering/payment integration.
        window.location.href = 'mailto:hello@houtaroucafe.example?subject=' + subject + '&body=' + body;
      });
    }

    renderCart();
  }

  /* ------------------------------------------------------------------ */
  var reservationForm = document.querySelector('[data-reservation-form]');

  if (reservationForm) {
    reservationForm.addEventListener('submit', function (e) {
      e.preventDefault();

      // TODO: connect to real reservation backend.
      // Right now this only reads the form fields and renders a
      // client-side confirmation message — nothing is sent anywhere
      // and no table is actually held.

      var name = reservationForm.querySelector('#res-name').value.trim();
      var date = reservationForm.querySelector('#res-date').value;
      var time = reservationForm.querySelector('#res-time').value;
      var partySize = reservationForm.querySelector('#res-party').value;

      var confirmBox = document.querySelector('[data-reservation-confirm]');
      if (!confirmBox) return;

      var formattedDate = date
        ? new Date(date + 'T00:00:00').toLocaleDateString(undefined, {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
          })
        : '';

      confirmBox.innerHTML =
        '<p class="confirm-box__title">Reservation request received</p>' +
        '<p>Thanks, ' + escapeHtml(name) + '. We\u2019ve noted a table for ' +
        escapeHtml(partySize) + ' on ' + escapeHtml(formattedDate) +
        ' at ' + escapeHtml(time) + '.</p>' +
        '<p class="form-note">This is a placeholder confirmation only — no request has actually ' +
        'been sent yet. Once a real reservation system is connected, this message ' +
        'will reflect an actual held table.</p>';

      confirmBox.classList.add('is-visible');
      confirmBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      reservationForm.reset();
    });
  }

  /* ------------------------------------------------------------------
    Contact form — mailto helper (placeholder — no backend)
     ------------------------------------------------------------------ */
  var contactForm = document.querySelector('[data-contact-form]');

  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = contactForm.querySelector('#contact-name').value.trim();
      var email = contactForm.querySelector('#contact-email').value.trim();
      var message = contactForm.querySelector('#contact-message').value.trim();

      var subject = encodeURIComponent('Message from ' + name + ' via Houtarou Cafe website');
      var body = encodeURIComponent(message + '\n\n— ' + name + ' (' + email + ')');

      // No backend: this simply opens the visitor's email client.
      window.location.href = 'mailto:houtaroudes@gmail.com?subject=' + subject + '&body=' + body;
    });
  }

  /* ------------------------------------------------------------------
     helpers
     ------------------------------------------------------------------ */
  function escapeHtml(str) {
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

});
