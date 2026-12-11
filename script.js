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

  const zip = document.getElementById('zip');
  const where = document.getElementById('where');
  let near = '';
  function setNear(v, label) {
    near = v;
    where.textContent = v ? 'Searching near ' + label + '. Tap a spot type.' : 'Enter a zip code or use your location, then tap a spot type.';
    document.querySelectorAll('.chip').forEach(c => {
      if (v) { c.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(c.dataset.q + ' near ' + v); c.target = '_blank'; c.rel = 'noopener'; c.removeAttribute('aria-disabled'); }
      else { c.removeAttribute('href'); c.setAttribute('aria-disabled', 'true'); }
    });
  }
  if (zip) {
    setNear('', '');
    zip.addEventListener('input', () => {
      zip.value = zip.value.replace(/\D/g, '').slice(0, 5);
      if (zip.value.length === 5) setNear(zip.value, zip.value); else if (!near.includes(',')) setNear('', '');
    });
    document.getElementById('useLoc').addEventListener('click', () => {
      if (!navigator.geolocation) { where.textContent = 'Location is not available. Enter a zip code.'; return; }
      where.textContent = 'Finding you...';
      navigator.geolocation.getCurrentPosition(
        p => setNear(p.coords.latitude.toFixed(3) + ',' + p.coords.longitude.toFixed(3), 'your location'),
        () => { where.textContent = 'Location was blocked. Enter a zip code instead.'; }
      );
    });
    document.querySelectorAll('.chip').forEach(c => c.addEventListener('click', e => { if (!near) { e.preventDefault(); zip.focus(); } }));
  }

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
