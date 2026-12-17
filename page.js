const R = document.documentElement;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const save = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

$('#theme').onclick = () => {
  R.dataset.theme = R.dataset.theme === 'dark' ? 'light' : 'dark';
  save('theme', R.dataset.theme);
};

// Windows / Mac
const paint = () => $$('.seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.os === R.dataset.os));
const pick = os => { R.dataset.os = os; save('os', os); paint(); };
$$('.seg button').forEach(b => b.onclick = () => pick(b.dataset.os));
paint();

// A link to one question or chapter opens it
const go = () => {
  const el = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (!el) return;
  if (el.tagName === 'DETAILS') el.open = true;
  const os = el.closest('[data-for]');
  if (os && os.dataset.for !== R.dataset.os) pick(os.dataset.for);
  el.scrollIntoView();
};
addEventListener('hashchange', go);
go();

// Search the questions
const q = $('#q');
if (q) q.oninput = () => {
  const words = q.value.toLowerCase().split(/\s+/).filter(Boolean);
  let hits = 0;
  $$('.group').forEach(g => {
    let any = false;
    g.querySelectorAll('details').forEach(d => {
      const text = d.textContent.toLowerCase(), ok = words.every(w => text.includes(w));
      d.hidden = !ok;
      if (ok) { any = true; hits++; }
    });
    g.hidden = !any;
  });
  $('#none').hidden = hits > 0;
};

// On a phone the contents list starts closed, and closes again after a choice
const toc = $('#toc');
if (toc) {
  const small = matchMedia('(max-width:900px)');
  toc.open = !small.matches;
  toc.onclick = e => { if (e.target.closest('a') && small.matches) toc.open = false; };
}
