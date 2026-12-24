/* Hand-drawn inline icons inherit the foreground colour of each control. */
const Icons = (() => {
  const paths = {
    home: 'M3 10 12 3l9 7v10q0 1-1 1h-5v-7H9v7H4q-1 0-1-1Z',
    compare: 'M3 21V11h4v10zM10 21V3h4v18zM17 21V7h4v14z',
    market:
      'M3 7V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM15.5 7H8.5h1.8a3 3 0 0 1 0 6H9l4.3 4.3M8.5 10h7',
    weather:
      'M6 13a4 4 0 1 1 7-5M2 9H1m8-7v1m-5 1L3 3m11 1 1-1m-8 17a3.5 3.5 0 1 1 1.7-6.6 5.6 5.6 0 0 1 11 .4A3.2 3.2 0 0 1 20 20Z',
    plan: 'M7 5H5q-2 0-2 2v13q0 2 2 2h14q2 0 2-2V7q0-2-2-2h-2M8 3h8v4H8zM8 14l3 3 5-6',
    settings:
      'M9 3l.5-1h5L15 5l2 1 2.7-.8 2.3 4-2.2 2v2L22 15l-2.3 4-2.7-1-2 1-.5 3h-5L9 19l-2-1-2.7 1L2 15l2.2-2v-2L2 9l2.3-4L7 6l2-1Zm6.5 9a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
    search: 'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM16 16l5 5',
    close: 'm6 6 12 12M6 18 18 6',
    menu: 'M3 6h18M3 12h18M3 18h18',
    bell: 'M5 9a7 7 0 0 1 14 0v4l2 4q0 1-1 1H4q-1 0-1-1l2-4ZM10 21q2 2 4 0',
    globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2c6 5 6 15 0 20-6-5-6-15 0-20Z',
    down: 'm6 9 6 6 6-6',
    right: 'm9 6 6 6-6 6',
    arrow: 'M4 12h16m-7-7 7 7-7 7',
    pin: 'M20 10q0 5-8 12-8-7-8-12a8 8 0 0 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
    date: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M8 3v4m8-4v4',
    drop: 'M12 2q-7 9-7 13a7 7 0 0 0 14 0q0-4-7-13ZM8.5 15q0 2 2 3',
    rain: 'M6 15a4 4 0 1 1 .6-7.9 6 6 0 0 1 11.7.8A3.6 3.6 0 1 1 19 15M9 14l-1 3m7-3-1 3m-3 2-1 3m8-3-1 2',
    wind: 'M3 8h10a3 3 0 1 0-3-3M2 12h17a2.5 2.5 0 1 0-2-4M4 16h10a3 3 0 1 1-3 3',
    sprout: 'M12 22v-6C12 7 5 9 2 8c0 7 4 9 10 8Zm0-3v-7C12 4 17 4 22 3c0 8-3 10-10 11',
    leaf: 'M20 3c-8 4-17 1-17 10a8 8 0 0 0 8 8c10 0 11-11 9-18ZM2 22l13-13',
    sound: 'm3 9 4 0 5-5v16l-5-5H3Zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
    stop: 'M6 6h12v12H6Z',
    bulb: 'M9 17c0-3-4-4-4-9a7 7 0 0 1 14 0c0 5-4 6-4 9ZM10 20h4m-3 2h2M9 9a3 3 0 0 1 3-3',
    trend: 'm2 17 7-7 5 5 8-9m-6 0h6v6',
    chart: 'M3 3v17h18M7 15l4-5 4 3 6-8',
    rise: 'M5 19 19 5M6 5h13v13',
    fall: 'm5 5 14 14M6 19h13V6',
    sparkle: 'M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9Zm9-2v6m-3-3h6M4 4v3M2.5 5.5h3',
    warn: 'M10 4a2.2 2.2 0 0 1 4 0l8 14a2 2 0 0 1-2 3H4a2 2 0 0 1-2-3Zm2 5v5m0 3v.1',
    check: 'm4 12 5 5L20 6',
    plus: 'M4 12h16M12 4v16',
    edit: 'M15 5l4 4M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1ZM13 21h8',
    trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
    info: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 7v.2M11 11h1v6m-1 0h2',
    store: 'M3 10l2-7h14l2 7q-1 4-6 2-3 2-6 0-5 2-6-2ZM5 13v8h14v-8M10 21v-5h4v5',
  };
  const icon = (name) =>
    `<svg aria-hidden="true" class="icon icon-${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;

  // Each drawing has its own gradient IDs, including when rendered in the forecast.
  let serial = 0;
  function sky(kind) {
    const id = 'sky' + ++serial;
    const sun =
      kind === 'rainy'
        ? ''
        : `<g transform="translate(${kind === 'sunny' ? '80 59' : '62 49'})">
      <g stroke="#ffb322" stroke-linecap="round" stroke-width="5">
        ${Array.from({ length: 10 }, (_, i) => `<path transform="rotate(${i * 36})" d="M0-40v-7"/>`).join('')}
      </g><circle r="33" fill="url(#${id}sun)"/></g>`;
    const cloud =
      kind === 'sunny'
        ? ''
        : `<g transform="translate(${kind === 'rainy' ? '-14 -20' : '0 0'})" filter="url(#${id}shadow)">
      <path d="M60 105a21 21 0 1 1 4-42 32 32 0 0 1 62 1 21 21 0 1 1 3 41Z" fill="url(#${id}cloud)"/>
      <circle cx="95" cy="70" r="32" fill="url(#${id}puff)"/><circle cx="126" cy="84" r="21" fill="url(#${id}puff)"/>
      <circle cx="61" cy="84" r="21" fill="url(#${id}puff)"/></g>`;
    return `<svg class="weather-art" viewBox="0 0 164 124" aria-hidden="true">
      <defs>
        <radialGradient id="${id}sun" cx=".39" cy=".28" r=".71"><stop stop-color="#fff485"/><stop offset=".6" stop-color="#ffd130"/><stop offset="1" stop-color="#ffa009"/></radialGradient>
        <linearGradient id="${id}cloud" x2=".05" y2="1"><stop stop-color="#fff"/><stop offset=".61" stop-color="#f6fcff"/><stop offset="1" stop-color="#c5e2ff"/></linearGradient>
        <radialGradient id="${id}puff" cx=".35" cy=".19" r=".82"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
        <filter id="${id}shadow" x="-40%" y="-50%" width="185%" height="210%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#4389c5" flood-opacity=".23"/></filter>
      </defs>${sun}${cloud}${kind === 'rainy' ? '<path d="M50 96l-5 11m22-7-5 11m22-15-5 11m22-7-5 11m22-15-5 11" stroke="#499ce5" stroke-width="6" stroke-linecap="round"/>' : ''}</svg>`;
  }
  return { icon, sky };
})();
