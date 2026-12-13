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

  // Finders: zip/location and spot picks work in either order.
  // One pulse always points at the next step.
  document.querySelectorAll('.finder-card').forEach(card => {
    const zip = card.querySelector('.zip');
    const where = card.querySelector('.where');
    const pick = card.querySelector('.pick');
    const show = card.querySelector('.show');
    const results = card.querySelector('.results');
    const chips = [...card.querySelectorAll('.chip')];
    const idle = where.textContent;
    let near = '', label = '', shown = false;

    const picked = () => chips.filter(c => c.getAttribute('aria-pressed') === 'true');

    function update() {
      const ready = !!near, any = picked().length > 0;
      zip.classList.toggle('pulse', !ready);
      pick.classList.toggle('pulse', ready && !any);
      show.classList.toggle('pulse', ready && any && !shown);
      show.disabled = !(ready && any);
      if (!ready) where.textContent = any ? 'Now add a zip code or tap Use my location.' : idle;
      else if (!any) where.textContent = 'Searching near ' + label + '. Now pick one or more below.';
      else where.textContent = shown ? 'Here you go. Tap a link to open Google Maps.' : 'Searching near ' + label + '. Tap ' + show.textContent + '.';
      if (shown) render();
    }

    function render() {
      results.textContent = '';
      if (!near) return;
      picked().forEach(c => {
        const a = document.createElement('a');
        a.className = 'btn';
        a.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(c.dataset.q + ' near ' + near);
        a.target = '_blank'; a.rel = 'noopener';
        a.textContent = c.textContent + ' near ' + label + ' \u2197';
        results.append(a);
      });
    }

    chips.forEach(c => c.addEventListener('click', () => {
      c.setAttribute('aria-pressed', String(c.getAttribute('aria-pressed') !== 'true'));
      update();
    }));

    zip.addEventListener('input', () => {
      zip.value = zip.value.replace(/\D/g, '').slice(0, 5);
      if (zip.value.length === 5) { near = zip.value; label = zip.value; }
      else if (!near.includes(',')) { near = ''; label = ''; shown = false; results.textContent = ''; }
      update();
    });

    card.querySelector('.use-loc').addEventListener('click', () => {
      if (!navigator.geolocation) { where.textContent = 'Location is not available. Enter a zip code.'; return; }
      where.textContent = 'Finding you...';
      navigator.geolocation.getCurrentPosition(
        pos => { near = pos.coords.latitude.toFixed(3) + ',' + pos.coords.longitude.toFixed(3); label = 'you'; zip.value = ''; update(); },
        () => { where.textContent = 'Location was blocked. Enter a zip code instead.'; }
      );
    });

    show.addEventListener('click', () => { shown = true; render(); update(); });

    update();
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
