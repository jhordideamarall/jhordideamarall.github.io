/* Cincin gelombang di belakang foto. Puncaknya menunjuk ke link yang sedang aktif. */
window.createWave = (canvas, frame) => {
  const context = canvas?.getContext('2d');
  if (!context || !frame) return null;

  const TICKS = 132;
  const TAU = Math.PI * 2;
  const styles = getComputedStyle(document.documentElement);
  const REST = styles.getPropertyValue('--green-mid').trim();
  const PEAK = styles.getPropertyValue('--green-deep').trim();

  let size = { width: 0, height: 0, x: 0, y: 0, radius: 0 };
  let target = null;
  let peak = -Math.PI / 2;
  let speed = 0;
  let surge = 0;
  let playing = false;
  let clock = 0;
  let last = 0;
  let request = 0;

  const shortest = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));

  const aim = () => {
    if (!target) return peak;
    const { link, index, count } = target;
    const circle = frame.getBoundingClientRect();
    const row = link.getBoundingClientRect();
    const x = circle.left + circle.width / 2;
    /* Daftar di samping foto: tunjuk barisnya. Daftar di bawah foto: berputar seperti jarum jam di sisi atas. */
    if (row.left > x) return Math.atan2(row.top + row.height / 2 - (circle.top + circle.height / 2), row.left - x);
    return -Math.PI + (index / Math.max(1, count - 1)) * Math.PI;
  };

  const draw = () => {
    const { width, height, x, y, radius } = size;
    context.clearRect(0, 0, width, height);
    context.lineCap = 'round';
    context.lineWidth = Math.max(1.5, radius * .017);
    for (let i = 0; i < TICKS; i += 1) {
      const angle = (i / TICKS) * TAU;
      const ripple = (Math.sin(angle * 5 + clock * 1.1) + Math.sin(angle * 8 - clock * .8) + Math.sin(angle * 3 + clock * .55)) / 3;
      const near = Math.exp(-((shortest(angle - peak) / .42) ** 2));
      const length = radius * (.035 + .045 * (ripple + 1) + near * (.12 + surge * .06 + ripple * .03));
      const start = radius * 1.075;
      context.beginPath();
      context.moveTo(x + Math.cos(angle) * start, y + Math.sin(angle) * start);
      context.lineTo(x + Math.cos(angle) * (start + length), y + Math.sin(angle) * (start + length));
      context.globalAlpha = 1;
      context.strokeStyle = REST;
      context.stroke();
      context.globalAlpha = near;
      context.strokeStyle = PEAK;
      context.stroke();
    }
    context.globalAlpha = 1;
  };

  const step = (now) => {
    const delta = Math.min(.05, (now - last) / 1000);
    last = now;
    clock += delta;
    speed = (speed + shortest(aim() - peak) * 38 * delta) * Math.exp(-8.5 * delta);
    peak += speed * delta;
    surge *= Math.exp(-2.4 * delta);
    draw();
    request = requestAnimationFrame(step);
  };

  const measure = () => {
    const area = canvas.getBoundingClientRect();
    const circle = frame.getBoundingClientRect();
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(area.width * ratio);
    canvas.height = Math.round(area.height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    size = {
      width: area.width,
      height: area.height,
      x: circle.left - area.left + circle.width / 2,
      y: circle.top - area.top + circle.height / 2,
      radius: circle.width / 2,
    };
    if (!playing) peak = aim();
    draw();
  };

  new ResizeObserver(measure).observe(canvas);

  return {
    point(link, index, count) {
      target = { link, index, count };
      surge = 1;
      if (playing) return;
      peak = aim();
      surge = 0;
      draw();
    },
    setPlaying(next) {
      if (next === playing) return;
      playing = next;
      cancelAnimationFrame(request);
      if (!playing) return;
      last = performance.now();
      request = requestAnimationFrame(step);
    },
  };
};
