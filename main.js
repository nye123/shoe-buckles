// Lightweight, dependency-free behaviour for the NYE shoe-buckle catalogue.
(function () {
  'use strict';

  // ---------- Catalogue filters & search ----------
  var grid = document.getElementById('productGrid');
  if (grid) {
    var cards = Array.prototype.slice.call(grid.querySelectorAll('[data-product]'));
    var filters = Array.prototype.slice.call(document.querySelectorAll('.filter[data-filter]'));
    var search = document.getElementById('catalogueSearch');
    var count = document.getElementById('catalogueCount');
    var label = document.getElementById('catalogueLabel');
    var empty = document.getElementById('catalogueEmpty');
    var clear = document.getElementById('clearFilters');
    var jumpLinks = Array.prototype.slice.call(document.querySelectorAll('[data-jump-filter]'));

    var LABELS = {
      all: 'All styles',
      sculpted: 'Sculpted metal',
      crystal: 'Crystal & rhinestone',
      pin: 'Pin buckles',
      chain: 'Chains & charms',
      men: "Men's styles",
      women: "Women's styles"
    };
    var allowed = filters.map(function (button) {
      return button.getAttribute('data-filter');
    });
    var params = new URLSearchParams(window.location.search);
    var active = allowed.indexOf(params.get('filter')) !== -1 ? params.get('filter') : 'all';
    var query = params.get('q') || '';
    if (search && query) search.value = query;

    function syncUrl() {
      try {
        var url = new URL(window.location.href);
        if (active === 'all') url.searchParams.delete('filter');
        else url.searchParams.set('filter', active);
        if (query.trim()) url.searchParams.set('q', query.trim());
        else url.searchParams.delete('q');
        window.history.replaceState(null, '', url.pathname + url.search + url.hash);
      } catch (error) {
        // file:// previews can disallow history updates; ignoring is fine.
      }
    }

    function apply() {
      var q = query.trim().toLowerCase();
      var shown = 0;

      cards.forEach(function (card) {
        var tags = (card.getAttribute('data-tags') || '').split(/\s+/);
        var matchesFilter = active === 'all' || tags.indexOf(active) !== -1;
        var matchesQuery = !q || (card.getAttribute('data-search') || '').toLowerCase().indexOf(q) !== -1;
        var visible = matchesFilter && matchesQuery;
        card.hidden = !visible;
        if (visible) shown += 1;
      });

      filters.forEach(function (button) {
        var on = button.getAttribute('data-filter') === active;
        button.classList.toggle('is-active', on);
        button.setAttribute('aria-pressed', String(on));
      });

      if (count) count.textContent = 'Showing ' + shown + ' of ' + cards.length + ' styles';
      if (label) {
        label.textContent = LABELS[active] || 'All styles';
        if (q) label.textContent += ' \u00b7 matching \u201c' + query.trim() + '\u201d';
      }
      if (empty) empty.hidden = shown !== 0;
    }

    filters.forEach(function (button) {
      button.addEventListener('click', function () {
        active = button.getAttribute('data-filter');
        apply();
        syncUrl();
      });
    });

    jumpLinks.forEach(function (link) {
      link.addEventListener('click', function (event) {
        var key = link.getAttribute('data-jump-filter');
        if (!key || allowed.indexOf(key) === -1) return;
        event.preventDefault();
        active = key;
        query = '';
        if (search) search.value = '';
        apply();
        var url = new URL(window.location.href);
        url.searchParams.set('filter', active);
        url.searchParams.delete('q');
        url.hash = 'catalogue';
        try {
          window.history.replaceState(null, '', url.pathname + url.search + url.hash);
        } catch (error) {
          /* ignore */
        }
        var section = document.getElementById('catalogue');
        if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    if (search) {
      search.addEventListener('input', function () {
        query = search.value;
        apply();
        syncUrl();
      });
    }

    if (clear) {
      clear.addEventListener('click', function () {
        active = 'all';
        query = '';
        if (search) {
          search.value = '';
          search.focus();
        }
        apply();
        syncUrl();
      });
    }

    apply();
  }

  // ---------- Product gallery ----------
  var mainImage = document.getElementById('galleryMain');
  if (mainImage) {
    var thumbs = Array.prototype.slice.call(document.querySelectorAll('.gallery-thumb'));
    thumbs.forEach(function (thumb) {
      thumb.addEventListener('click', function () {
        var src = thumb.getAttribute('data-gallery-src');
        if (!src) return;
        mainImage.src = src;
        mainImage.alt = thumb.getAttribute('data-gallery-alt') || mainImage.alt;
        thumbs.forEach(function (other) {
          var on = other === thumb;
          other.classList.toggle('is-active', on);
          other.setAttribute('aria-pressed', String(on));
        });
      });
    });
  }

  // ---------- Static "quick enquiry" composer ----------
  // No data is stored or submitted by the website: it simply opens WhatsApp
  // or the visitor's email app with the message already written.
  var form = document.getElementById('enquiryForm');
  if (form) {
    var status = document.getElementById('enquiryStatus');
    var message = document.getElementById('enquiryMessage');
    var nameField = document.getElementById('enquiryName');

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var channel = event.submitter && event.submitter.value ? event.submitter.value : 'whatsapp';
      var text = message ? message.value.trim() : '';
      var name = nameField ? nameField.value.trim() : '';

      if (!text) {
        if (status) status.textContent = 'Please add a short message first.';
        if (message) message.focus();
        return;
      }
      if (status) status.textContent = '';

      var full = text + '\n\n' + (name ? 'From: ' + name + '\n' : '') + 'Sent from shoe-buckles.com';
      if (channel === 'whatsapp') {
        var waUrl = 'https://wa.me/8613928856601?text=' + encodeURIComponent(full);
        var opened = window.open(waUrl, '_blank', 'noopener');
        if (!opened) window.location.href = waUrl;
      } else {
        window.location.href =
          'mailto:nye-trading@hotmail.com?subject=' +
          encodeURIComponent('Enquiry from shoe-buckles.com') +
          '&body=' +
          encodeURIComponent(full);
      }
    });
  }
})();
