/* Native, resizable charts. Their containers are redrawn only when their width changes. */
const Charts = (() => {
  const format = (n) => n.toLocaleString('en-IN');
  const colors = ['#128453', '#efa43c', '#7061bb', '#299995', '#3c85b3'];
  const svg = (w, h, body) =>
    `<svg class="chart-svg" viewBox="0 0 ${w} ${h}" aria-hidden="true">${body}</svg>`;

  function path(points) {
    return points
      .map(([x, y], i) => {
        if (!i) return `M${x} ${y}`;
        const [px, py] = points[i - 1],
          m = (x + px) / 2;
        return `C${m} ${py} ${m} ${y} ${x} ${y}`;
      })
      .join(' ');
  }

  function spark(values) {
    const min = Math.min(...values),
      span = Math.max(...values) - min || 1;
    const pts = values.map((n, i) => [(i * 78) / (values.length - 1) + 1, 24 - ((n - min) * 21) / span]);
    const color = values.at(-1) >= values.at(-2) ? '#17a05d' : '#ef704f';
    return `<svg class="spark" viewBox="0 0 80 28" aria-hidden="true"><path fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" d="${path(pts)}"/></svg>`;
  }

  function scale(max, min = 0) {
    const raw = (max - min || 100) / 4;
    const step = 10 ** Math.floor(Math.log10(raw));
    const increment = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 7.5, 8, 10].find((k) => k * step >= raw) * step;
    const base = Math.floor(min / increment) * increment;
    const count = Math.ceil((max - base) / increment) || 1;
    return Array.from({ length: count + 1 }, (_, i) => base + i * increment);
  }
  function axes(w, levels) {
    const y = (n) => 164 - (150 * (n - levels[0])) / (levels.at(-1) - levels[0]);
    const grid = levels
      .map(
        (n) =>
          `<path stroke="#dce6df" stroke-dasharray="4 4" d="M49 ${y(n)}H${w - 14}"/><text x="39" y="${y(n) + 4}" text-anchor="end">${format(n)}</text>`
      )
      .join('');
    return { y, grid };
  }

  let unique = 0;
  function history(el, values, labels) {
    const id = 'fill' + ++unique;
    el.classList.add('plot-line');
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', values.map((v, i) => labels[i] + ' ₹' + format(v)).join(', '));
    let width = 0,
      points = [];
    el.draw = (w) => {
      width = w;
      const { grid, y } = axes(w, scale(Math.max(...values) + 5, Math.min(...values) - 5));
      points = values.map((v, i) => [54 + ((w - 77) * i) / (values.length - 1), y(v)]);
      const d = path(points);
      const ticks = Math.min(values.length, Math.max(3, Math.floor((w - 40) / 57)));
      const xLabels = Array.from({ length: ticks }, (_, i) => {
        const j = Math.round((i * (values.length - 1)) / (ticks - 1));
        return `<text text-anchor="middle" x="${points[j][0]}" y="190">${labels[j]}</text>`;
      }).join('');
      const dots = points
        .map(([x, py], i) =>
          values.length < 9 || i === values.length - 1
            ? `<circle cx="${x}" cy="${py}" r="4" fill="#fff" stroke="#138455" stroke-width="2.7"/>`
            : ''
        )
        .join('');
      el.innerHTML =
        svg(
          w,
          198,
          `<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="#25b96a" stop-opacity=".25"/><stop offset="1" stop-color="#25b96a" stop-opacity=".015"/></linearGradient></defs>
        ${grid}<path fill="url(#${id})" d="${d}V164H54Z"/><path d="${d}" fill="none" stroke="#138455" stroke-linecap="round" stroke-width="3"/>${dots}${xLabels}`
        ) + '<span class="chart-tip" hidden></span>';
    };
    el.onpointermove = el.onpointerdown = (e) => {
      const x = e.clientX - el.getBoundingClientRect().left;
      const i = Math.min(
        values.length - 1,
        Math.max(0, Math.round(((x - 54) * (values.length - 1)) / (width - 77)))
      );
      const tip = el.lastElementChild;
      if (!points[i]) return;
      tip.hidden = false;
      tip.textContent = labels[i] + ' · ₹' + format(values[i]);
      tip.style.left = Math.min(width - 62, Math.max(62, points[i][0])) + 'px';
      tip.style.top = points[i][1] - 7 + 'px';
    };
    el.onpointerleave = () => {
      if (el.lastElementChild) el.lastElementChild.hidden = true;
    };
    observe(el);
  }

  function prices(el, items) {
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', items.map((c) => c.name + ' ₹' + format(c.price)).join(', '));
    el.draw = (w) => {
      const { grid, y } = axes(w, scale(Math.max(...items.map((c) => c.price))));
      const span = (w - 56) / items.length,
        bar = Math.min(62, span * 0.6);
      const lean = span < 57;
      const bars = items
        .map((c, i) => {
          const x = 49 + span * (i + 0.5);
          return `<g><title>${c.name} · ₹${format(c.price)}</title>
          <rect x="${x - bar / 2}" y="${y(c.price)}" width="${bar}" height="${164 - y(c.price)}" rx="4" fill="${colors[i % colors.length]}"/>
          <text transform="translate(${x} 184) ${lean ? 'rotate(-43)' : ''}" text-anchor="${lean ? 'end' : 'middle'}">${c.name}</text></g>`;
        })
        .join('');
      el.innerHTML = svg(w, lean ? 228 : 201, grid + bars);
    };
    observe(el);
  }

  function demand(items) {
    const { t } = I18n;
    const bar = (value, kind) =>
      `<div class="bar-value" aria-label="${t(kind)} ${value}"><span class="track ${kind}"><i style="width:${value}%"></i></span>${value}</div>`;
    return `<div class="between wrap"><div class="legend"><span><i></i>${t('demand')}</span><span><i></i>${t('supply')}</span></div><small>${t('index')}</small></div>
      <div class="bars">${items.map((c) => `<div class="bar-row"><span>${t(c.id)}</span><div>${bar(c.demand, 'demand')}${bar(c.supply, 'supply')}</div></div>`).join('')}</div>`;
  }

  const observer = new ResizeObserver((entries) => {
    for (const { target, contentRect } of entries) {
      const w = Math.floor(contentRect.width);
      if (w > 0 && w !== target.drawnWidth) {
        target.drawnWidth = w;
        target.draw(w);
      }
    }
  });
  function observe(el) {
    if (el.clientWidth) el.draw((el.drawnWidth = el.clientWidth));
    observer.observe(el);
  }
  return { spark, history, prices, demand, clear: () => observer.disconnect() };
})();
