const R = document.documentElement;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const save = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

// Dark / light
$('#theme').onclick = () => {
  R.dataset.theme = R.dataset.theme === 'dark' ? 'light' : 'dark';
  save('theme', R.dataset.theme);
};

// Feature tabs, and Windows / Mac
const T = [
  ['Sorted', 'all', "Loose bookmarks go into topic folders on their own. Anything it isn't sure about waits in Needs review, so nothing gets filed by guesswork."],
  ['Duplicates', 'dupes', 'Same name and same link? One copy stays in its folder and the extras go to Dupes, grouped by website.'],
  ['Your Story', 'story', 'Your most visited websites, busiest days and top searches, and where your bookmarks begin.'],
  ['Quick find', 'find', 'Press Ctrl+Shift+B from any app, type a word, and open it. Bookmarks, notes and history together.'],
  ['Health', 'health', 'One score for your whole library, with a fix button for every problem.'],
];
let cur = 0;
const paint = () => {
  const mac = R.dataset.os === 'mac', shot = $('#shot');
  shot.src = `img/${mac ? 'mac' : 'win'}-${T[cur][1]}.png`;
  shot.alt = `Backmarks for ${mac ? 'Mac' : 'Windows'}: ${T[cur][0]}`;
  $('#cap').textContent = mac ? T[cur][2].replace('Ctrl', 'Cmd') : T[cur][2];
  $$('#tabs button').forEach((b, i) => { b.setAttribute('aria-selected', i === cur); b.tabIndex = i === cur ? 0 : -1; });
  $$('.seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.os === R.dataset.os));
};
T.forEach((t, i) => {
  const b = document.createElement('button');
  b.textContent = t[0];
  b.setAttribute('role', 'tab');
  b.onclick = () => { cur = i; paint(); };
  b.onkeydown = e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) { cur = (cur + d + T.length) % T.length; paint(); $$('#tabs button')[cur].focus(); }
  };
  $('#tabs').append(b);
});
$$('.seg button').forEach(b => b.onclick = () => { R.dataset.os = b.dataset.os; save('os', b.dataset.os); paint(); });
paint();

// The video loads from YouTube only when it's clicked
$$('.vid button').forEach(b => b.onclick = () => {
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0`;
  f.allow = 'autoplay; encrypted-media; fullscreen';
  f.title = 'Backmarks video';
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  b.replaceWith(f);
});

$('#openall').onclick = e => {
  const open = e.target.textContent === 'Open all';
  $$('.all details').forEach(d => d.open = open);
  e.target.textContent = open ? 'Close all' : 'Open all';
};

// The messy pile (made-up bookmarks)
const names = ['Banana bread', 'Untitled', 'New folder (2)', 'Cheap flights', 'Login', 'How to fix a leaky faucet', 'Home', 'Garden planner', 'Document1', 'Best hiking boots', 'Banana bread', 'Guitar chords', 'Tax forms', 'New tab', 'Paint colors', 'Login (1)', 'Dog training', 'Weather', 'Soup recipes', 'Home', 'Wood stain guide', 'Crossword help', 'Spanish for beginners', 'Untitled', 'Used trucks', 'Birthday ideas', 'Map of somewhere', 'Read later', 'Read later (2)', 'Knitting patterns'];
const colors = ['#0a84ff', '#ffc928', '#ff7a45', '#34c77b', '#b07cff', '#ff5d73'];
const pile = $('#pile'), stage = $('#stage'), org = $('#org');
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const chips = names.map((n, i) => {
  const c = document.createElement('div'), k = document.createElement('i');
  c.className = 'chip';
  k.style.background = colors[i % 6];
  c.append(k, n);
  pile.append(c);
  return { c, x: (i % 6 + .1 + rnd() * .75) / 6, y: (i * 7 % 30 + rnd()) / 31, r: (rnd() - .5) * 44 };
});
let tidy = false;
const lay = () => {
  const w = pile.clientWidth, h = pile.clientHeight;
  chips.forEach((o, i) => {
    const cw = o.c.offsetWidth;
    o.c.style.transitionDelay = (tidy ? i * 24 : i * 9) + 'ms';
    o.c.style.transform = tidy
      ? `translate(${w * .04}px,${h * (.2 + i % 9 * .075)}px) scale(.16)`
      : `translate(${Math.max(0, Math.min(o.x * w, w - cw))}px,${o.y * (h - 34)}px) rotate(${o.r}deg)`;
    o.c.style.opacity = tidy ? 0 : 1;
  });
  stage.classList.toggle('tidy', tidy);
  org.textContent = tidy ? 'Mess it up again' : 'Organize this mess';
};
org.onclick = () => { tidy = !tidy; lay(); };
addEventListener('resize', lay);
lay();
