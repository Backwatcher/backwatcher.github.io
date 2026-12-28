// Visitor stats for the Admin page (Umami). Counts button clicks and the sections people look at.
// Nothing here runs when Umami isn't loaded (for example on this computer's preview).
(function () {
  var page = (location.pathname.split('/').pop() || 'index.html').replace('.html', '') || 'index';
  function send(name, data, tries) {
    tries = tries || 0;
    if (window.umami && umami.track) { try { umami.track(name.slice(0, 50), data); } catch (e) {} }
    else if (tries < 20) setTimeout(function () { send(name, data, tries + 1); }, 500);
  }
  function placeOf(el) {
    var s = el.closest('section[id], .hero, header, footer');
    if (!s) return page;
    if (s.matches('.hero')) return page + ' top';
    if (s.matches('header')) return page + ' menu';
    if (s.matches('footer')) return page + ' footer';
    return page + ' ' + s.id;
  }
  function nameOf(href, text) {
    if (/backmarks-windows\/releases/.test(href)) return 'Download: Backmarks Windows';
    if (/backmarks-releases/.test(href)) return 'Download: Backmarks Mac';
    if (/backwatch-releases/.test(href)) return 'Download: Backwatch Mac';
    if (/backmarks\.gumroad\.com\/l\/backmarks-windows/.test(href)) return 'Buy: Backmarks Windows';
    if (/backmarks\.gumroad\.com\/l\/backmarks/.test(href)) return /both/i.test(text) ? 'Buy: Backmarks Windows and Mac' : 'Buy: Backmarks Mac';
    if (/backwatcher\.gumroad\.com/.test(href)) return 'Buy: Backwatch';
    return '';
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href], button[data-yt]');
    if (!a) return;
    if (a.dataset.yt) { send('Video played: ' + (a.closest('[data-for="mac"]') ? 'Mac' : 'Windows'), { place: placeOf(a) }); return; }
    var n = nameOf(a.href, a.textContent);
    if (n) send(n, { place: placeOf(a) });
  }, true);

  // Sections: each one counts once per visit to the page, when it is in the main part of the screen.
  var parts = [].slice.call(document.querySelectorAll('main section[id], .faq section.group[id], article.book h2[id]'));
  if (!parts.length) return;
  var seen = {};
  function label(el) {
    var h = el.matches('h2') ? el : el.querySelector('h2');
    var t = (h ? h.textContent : el.id).replace(/\s+/g, ' ').trim();
    return (page === 'index' ? '' : page.split('-')[0].toUpperCase() + ' ') + t;
  }
  function look() {
    var h = window.innerHeight;
    parts.forEach(function (el) {
      if (seen[el.id] || !el.offsetParent) return;
      var r = el.getBoundingClientRect();
      if (r.top < h * 0.7 && r.bottom > h * 0.15) { seen[el.id] = 1; send('Seen: ' + label(el), { page: page }); }
    });
  }
  var wait = 0;
  window.addEventListener('scroll', function () { if (!wait) wait = setTimeout(function () { wait = 0; look(); }, 300); }, { passive: true });
  window.addEventListener('load', look);
})();
