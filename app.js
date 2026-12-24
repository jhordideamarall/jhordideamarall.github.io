(() => {
  const DWELL_MS = 4200;
  const RESUME_MS = 3500;
  const EASE = 'cubic-bezier(.16, 1, .3, 1)';

  const items = Array.isArray(window.LINKS) ? window.LINKS.filter((item) => item && item.nama) : [];
  if (!items.length) return;

  const root = document.documentElement;
  const list = document.getElementById('links');
  const caption = document.getElementById('caption');
  const toggle = document.getElementById('toggle');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const wave = window.createWave?.(document.getElementById('wave'), document.querySelector('.frame'));

  let active = -1;
  let paused = calm.matches;
  let held = false;
  let timer = 0;

  const buildRow = ({ nama, url, kalimat, catatan }, i) => {
    const link = document.createElement('a');
    link.className = 'link';
    link.textContent = nama;
    if (/^(https?:|mailto:|tel:)/i.test((url || '').trim())) {
      link.href = url.trim();
    } else {
      link.setAttribute('role', 'link');
      link.setAttribute('aria-disabled', 'true');
      link.tabIndex = 0;
      link.dataset.note = catatan || '';
    }
    const info = document.createElement('span');
    info.id = `info-${i}`;
    info.hidden = true;
    info.textContent = [kalimat, link.dataset.note].filter(Boolean).join(' ');
    link.setAttribute('aria-describedby', info.id);
    const row = document.createElement('li');
    row.append(link, info);
    return { row, link };
  };

  const rows = items.map(buildRow);
  list.replaceChildren(...rows.map(({ row }) => row));
  root.style.setProperty('--n', items.length);

  const say = (line) => {
    const words = (line || '').split(' ').filter(Boolean).map((word) => {
      const span = document.createElement('span');
      span.textContent = word;
      return span;
    });
    const text = document.createElement('span');
    text.className = 'text';
    text.append(...words.flatMap((span) => [span, ' ']));
    caption.replaceChildren(...(words.length ? [text] : []));
    if (calm.matches) return;
    words.forEach((span, i) => span.animate(
      [{ opacity: 0, transform: 'translateY(.35em)', filter: 'blur(5px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }],
      { duration: 420, delay: 60 + i * 50, easing: EASE, fill: 'backwards' },
    ));
  };

  const show = (index) => {
    if (index === active) return;
    active = index;
    root.style.setProperty('--i', index);
    rows.forEach(({ link }, i) => link.classList.toggle('is-active', i === index));
    say(items[index].kalimat);
    wave?.point(rows[index].link, index, items.length);
  };

  const schedule = (delay) => {
    clearTimeout(timer);
    if (paused || held) return;
    timer = setTimeout(() => {
      show((active + 1) % items.length);
      schedule(DWELL_MS);
    }, delay);
  };

  const hold = (index) => {
    held = true;
    clearTimeout(timer);
    show(index);
  };

  const release = () => {
    held = false;
    schedule(RESUME_MS);
  };

  rows.forEach(({ link }, i) => {
    link.addEventListener('pointerenter', () => hold(i));
    link.addEventListener('pointerdown', () => hold(i));
    link.addEventListener('focus', () => hold(i));
    link.addEventListener('blur', release);
  });
  list.addEventListener('pointerleave', release);
  list.addEventListener('pointercancel', release);

  const syncToggle = () => {
    toggle.classList.toggle('is-paused', paused);
    toggle.setAttribute('aria-label', paused ? 'Putar gerakan' : 'Jeda gerakan');
    wave?.setPlaying(!paused);
  };
  toggle.addEventListener('click', () => {
    paused = !paused;
    syncToggle();
    schedule(DWELL_MS);
  });

  syncToggle();
  show(0);
  schedule(DWELL_MS);
})();
