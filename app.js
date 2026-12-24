(() => {
  const items = Array.isArray(window.LINKS) ? window.LINKS.filter((item) => item && item.nama) : [];
  if (!items.length) return;

  const root = document.documentElement;
  const list = document.getElementById('links');

  const part = (className, text) => {
    const span = document.createElement('span');
    span.className = className;
    span.textContent = text || '';
    return span;
  };

  const buildLink = ({ nama, url, kalimat, catatan }) => {
    const link = document.createElement('a');
    link.className = 'link';
    link.append(part('label', nama), ' ', part('info', kalimat));
    if (/^(https?:|mailto:|tel:)/i.test((url || '').trim())) {
      link.href = url.trim();
    } else {
      link.setAttribute('role', 'link');
      link.setAttribute('aria-disabled', 'true');
      link.tabIndex = 0;
      link.dataset.note = catatan || '';
    }
    return link;
  };

  const links = items.map(buildLink);

  const show = (index) => {
    root.style.setProperty('--i', index);
    links.forEach((link, i) => link.classList.toggle('is-active', i === index));
  };

  links.forEach((link, i) => {
    ['pointerenter', 'pointerdown', 'focus'].forEach((type) => link.addEventListener(type, () => show(i)));
  });

  list.replaceChildren(...links.map((link) => {
    const row = document.createElement('li');
    row.append(link);
    return row;
  }));
  root.style.setProperty('--n', items.length);
  show(0);
})();
