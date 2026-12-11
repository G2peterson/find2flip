{
  const track = document.getElementById('track');
  const panels = [...track.querySelectorAll('.panel')];
  const names = panels.map(p => p.id);
  const goBtns = document.querySelectorAll('[data-go]');
  let current = 1;

  function go(i, smooth) {
    i = Math.max(0, Math.min(panels.length - 1, i));
    track.scrollTo({ left: i * track.clientWidth, behavior: smooth ? 'smooth' : 'auto' });
  }
  function mark(i) {
    current = i;
    goBtns.forEach(b => b.setAttribute('aria-current', String(+b.dataset.go === i)));
    if (location.hash !== '#' + names[i]) history.replaceState(null, '', '#' + names[i]);
  }

  goBtns.forEach(b => b.addEventListener('click', () => go(+b.dataset.go, true)));

  let t;
  track.addEventListener('scroll', () => {
    clearTimeout(t);
    t = setTimeout(() => mark(Math.round(track.scrollLeft / track.clientWidth)), 60);
  });

  document.querySelectorAll('[data-tbd]').forEach(a => a.addEventListener('click', e => e.preventDefault()));

  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') go(current + 1, true);
    if (e.key === 'ArrowLeft') go(current - 1, true);
  });

  window.addEventListener('resize', () => go(current, false));
  window.addEventListener('hashchange', () => { const i = names.indexOf(location.hash.slice(1)); if (i > -1) go(i, true); });

  const start = names.indexOf(location.hash.slice(1));
  const first = start > -1 ? start : 1;
  requestAnimationFrame(() => { go(first, false); mark(first); });
}
