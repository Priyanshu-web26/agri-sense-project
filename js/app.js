/* AgriSense UI. All data access goes through FarmData in data.js. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const { t, local } = I18n;
  const { icon, sky } = Icons;
  const api = FarmData;
  const locations = api.locations();
  const pages = ['home', 'compare', 'market', 'weather', 'plan', 'settings'];
  const root = $('main'),
    popup = $('popover'),
    modal = $('dialog');
  const esc = (value) =>
    String(value).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
    );
  const date = (iso, options = { day: 'numeric', month: 'short' }) =>
    new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', options).format(new Date(iso + 'T12:00:00'));
  const fullDate = (iso) => date(iso, { day: 'numeric', month: 'long', year: 'numeric' });
  const money = (num) => '₹' + num.toLocaleString('en-IN');
  const dayLabel = (offset) =>
    offset === 0 ? t('today') : offset === 1 ? t('tomorrow') : date(api.day(offset), { weekday: 'long' });
  let toastTimer,
    storageBlocked = false;
  function message(text) {
    $('toast').hidden = true;
    const box = modal.open ? $('dialog-message') : $('toast');
    box.hidden = false;
    box.textContent = text;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (box.hidden = true), 4600);
  }
  function read(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem('agrisense.' + key)) ?? fallback;
    } catch {
      storageBlocked = true;
      return fallback;
    }
  }
  function save(key, value) {
    try {
      localStorage.setItem('agrisense.' + key, JSON.stringify(value));
      return true;
    } catch {
      storageBlocked = true;
      message(t('storageError'));
      return false;
    }
  }
  const route = () => (pages.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home');
  let lang = read('language', 'hi') === 'en' ? 'en' : 'hi';
  I18n.setLanguage(lang);
  const profile = read('profile', { name: '', mandi: locations[0].id });
  if (!locations.some((m) => m.id === profile.mandi)) profile.mandi = locations[0].id;
  let plans = read('plans', api.initialPlans());
  let page = route(),
    expanded = false,
    popupKind = '',
    popupAnchor = null,
    forecastDay = 0;
  let weatherLocation = profile.mandi,
    comparisonLocation = profile.mandi;
  let chosen = ['wheat', 'tomato'],
    chartCrop = 'wheat',
    period = 7;
  let filters = { mandi: profile.mandi, query: '', min: '', max: '' };
  let lastRead = read('read', '');
  const at = (id) => locations.find((m) => m.id === id);
  const farmerName = () => esc(profile.name || t('farmer'));
  const avatar = '<span class="avatar"><span class="photo"></span></span>';
  const cropPhoto = (id) => {
    const i = api.photoIndex(id);
    return `<span class="photo" style="--x:${(i % 3) * 50}%;--y:${Math.floor(i / 3) * 50}%"></span>`;
  };
  const thumb = (id) => `<span class="thumb">${cropPhoto(id)}</span>`;
  const btn = (action, label, svg, css = 'btn', value = '') =>
    `<button type="button" class="${css}" data-action="${action}" data-value="${esc(value)}">${svg ? icon(svg) : ''}${label}</button>`;
  const iconBtn = (action, svg, title, css = '', value = '') =>
    `<button type="button" class="icon-btn ${css}" data-action="${action}" data-value="${esc(value)}" aria-label="${esc(title)}" title="${esc(title)}">${icon(svg)}</button>`;
  const link = (target, label, css = 'link') =>
    `<a href="#${target}" class="${css}">${label}${icon('arrow')}</a>`;
  const heading = (title, svg, extra = '', type = 'h3') =>
    `<div class="section-head"><${type} class="heading">${svg ? icon(svg) : ''}${title}</${type}>${extra}</div>`;
  const intro = (title, sub = '', action = '') =>
    `<div class="page-intro between wrap"><div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div>${action}</div>`;
  const select = (id, label, entries, value, compact = false) =>
    `<select id="${id}" name="${id}" aria-label="${label}" class="${compact ? 'compact' : ''}">${entries.map(([v, text]) => `<option value="${v}" ${String(v) === String(value) ? 'selected' : ''}>${text}</option>`).join('')}</select>`;
  const mandiSelect = (id, value, compact = false) =>
    select(
      id,
      t('mandi'),
      locations.map((m) => [m.id, local(m.name)]),
      value,
      compact
    );
  const searchInput = (id, hint, query = '') =>
    `<div class="search">${icon('search')}<input type="search" id="${id}" aria-label="${hint}" placeholder="${hint}" autocomplete="off" value="${esc(query)}">${id === 'global-search' ? '<kbd>/</kbd>' : ''}</div>`;
  const delta = (c) =>
    `<span class="change ${c.change < 0 ? 'down' : ''}">${icon(c.change < 0 ? 'fall' : 'rise')}${c.change > 0 ? '+' : ''}${c.change.toFixed(1)}%</span>`;
  const level = (n) => (n >= 70 ? 'high' : n >= 44 ? 'medium' : 'low');
  const risk = (c) =>
    `<span class="tag ${{ low: 'good', medium: 'caution', high: 'high-risk' }[c.risk]}">${t(c.risk + 'Risk')}</span>`;
  const signal = (n) =>
    `<span class="signal ${{ high: '', medium: 'mid', low: 'low' }[level(n)]}"><i aria-hidden="true"><em></em><em></em><em></em></i>${t(level(n))}</span>`;
  const price = (c) =>
    `<span class="price" title="${t('expected')}"><span class="sr">${t('expected')} </span>${money(c.price)}<small>/ ${t('unit')}</small></span>`;
  const cropButton = (c) => btn('detail', thumb(c.id) + t(c.id), '', 'row table-btn', c.id);
  const advice = (svg, color, title, body) =>
    `<div class="advice"><span class="symbol ${color}">${icon(svg)}</span><div><h4>${title}</h4><p>${body}</p></div></div>`;
  const names = (crops) => crops.map((c) => t(c.id)).join(', ');
  const detailsMandi = () =>
    page === 'market' ? filters.mandi : page === 'compare' ? comparisonLocation : profile.mandi;
  const todayKey = () =>
    api.day(0) +
    '-' +
    profile.mandi +
    '-' +
    plans.map((p) => p.irrigation + p.fertilizer + p.priceWatch).join(',');
  const hasUnread = () => lastRead !== todayKey();

  function renderShell() {
    document.documentElement.lang = lang;
    document.title = t(page) + ' · AgriSense';
    $('skip').textContent = t('skip');
    $('navigation').setAttribute('aria-label', t('nav'));
    $('navigation').innerHTML = pages
      .map(
        (p) =>
          `<a class="nav-link ${p === page ? 'active' : ''}" href="#${p}" ${p === page ? 'aria-current="page"' : ''}>${icon(p)}${t(p)}</a>`
      )
      .join('');
    $('side-profile').innerHTML =
      `<a href="#settings" class="person">${avatar}<span><strong class="ellipsis">${farmerName()}</strong><small class="ellipsis">${local(at(profile.mandi).district)}, ${local(at(profile.mandi).state)}</small></span>${icon('right')}</a>`;
    $('topbar').innerHTML = `${iconBtn('menu', 'menu', t('menu'), 'menu-toggle')}<h1>${t(page)}</h1>
      ${btn('demo', t('demo'), '', 'demo')}${searchInput('global-search', t('search'))}
      <div class="top-actions">
        ${iconBtn('search', 'search', t('searchButton'), 'mobile')}
        <button data-action="language" class="row language" aria-label="${t('language')}" aria-haspopup="true">${icon('globe')}${lang === 'hi' ? 'हिन्दी' : 'English'}${icon('down')}</button>
        ${iconBtn('notifications', 'bell', t('notifications'), 'bell ' + (hasUnread() ? 'unread' : ''))}
        <button class="avatar-btn" data-action="profile" aria-label="${t('profile')}" aria-haspopup="true">${avatar}${icon('down')}</button>
      </div>`;
    $('topbar').querySelector('.menu-toggle').setAttribute('aria-expanded', 'false');
  }

  function render() {
    closeOverlays();
    if (modal.open) modal.close();
    stopSpeech();
    Charts.clear();
    renderShell();
    const views = { home, market, compare, weather, plan, settings };
    root.innerHTML = views[page]();
    if (page === 'home') {
      root.querySelector('[data-action="expand"]').setAttribute('aria-expanded', String(expanded));
      drawHistory(api.market(profile.mandi));
    }
    if (page === 'market') renderMarket();
    if (page === 'compare') renderComparison();
  }
  function navigate(target) {
    if (page === target) {
      render();
      window.scrollTo(0, 0);
    } else location.hash = target;
  }
  window.addEventListener('hashchange', () => {
    page = route();
    render();
    window.scrollTo(0, 0);
    root.focus({ preventScroll: true });
  });
  function language(value) {
    const crop = api.cropIds().find((id) => t(id) === filters.query);
    lang = value;
    I18n.setLanguage(lang);
    if (crop) filters.query = t(crop);
    save('language', lang);
    render();
  }

  // Home
  function cropVisual(c) {
    return `<div class="crop-img">${cropPhoto(c.id)}${risk(c)}${iconBtn('speak', 'sound', t('listen', { crop: t(c.id) }), 'speak', c.id)}</div>`;
  }
  function cropMetrics(c) {
    return `<div class="metrics">${['demand', 'supply', 'profit'].map((k) => `<div><small>${t(k === 'profit' ? 'profitShort' : k)}</small>${signal(c[k])}</div>`).join('')}</div>
      <p class="tip ${c.supply > c.demand ? 'caution' : ''}">${icon('bulb')}${local(c.tip)}</p>`;
  }
  function cropCard(c) {
    return `<article class="crop">${cropVisual(c)}<div class="crop-body">
      <div class="between"><h3>${btn('detail', t(c.id), '', 'crop-name', c.id)}</h3>${price(c)}</div>
      ${cropMetrics(c)}</div></article>`;
  }
  function historyPanel(crops) {
    if (!crops.some((c) => c.id === chartCrop)) chartCrop = crops[0].id;
    const controls = `<div class="actions">${select(
      'chart-crop',
      t('chartCrop'),
      crops.map((c) => [c.id, t(c.id)]),
      chartCrop,
      true
    )}
      ${select(
        'period',
        t('period'),
        [7, 14, 30].map((n) => [n, t('days', { num: n })]),
        period,
        true
      )}</div>`;
    return `<article class="panel">${heading(t('priceTrend'), 'chart', controls)}<div class="row wrap" id="history-price"></div><figure id="history" class="plot"></figure>${page === 'home' ? '<div class="between history-range" id="range"></div>' : ''}</article>`;
  }
  function drawHistory(crops) {
    const c = crops.find((c) => c.id === chartCrop);
    $('history-price').innerHTML =
      `<strong class="value">${money(c.price)}</strong>${delta(c)}<small>${t('yesterday')} · ${t('units')}</small>`;
    const values = c.history.slice(-period);
    if ($('range'))
      $('range').innerHTML =
        `<span><small>${t('rangeMin', { num: period })}</small><b>${money(Math.min(...values))}</b></span>
      <span><small>${t('rangeMax', { num: period })}</small><b>${money(Math.max(...values))}</b></span>`;
    Charts.history(
      $('history'),
      values,
      values.map((v, i) => date(api.day(i - period + 1)))
    );
  }
  function demandPanel(crops) {
    return `<article class="panel">${heading(t('supplyDemand'), 'compare')}${Charts.demand(crops)}</article>`;
  }
  function pricePanel() {
    return `<article class="panel">${heading(t('cropPrices'), 'compare', `<small>${t('units')}</small>`)}<figure id="price-bars" class="plot"></figure></article>`;
  }
  function ticker(crops) {
    const lowest = crops.reduce((a, b) => (a.min < b.min ? a : b));
    const highest = crops.reduce((a, b) => (a.max > b.max ? a : b));
    return `<article class="panel">${heading(t('todayMandi'), 'store', link('market', t('seeAll')))}
      <div class="ticker">${crops
        .slice(0, 5)
        .map((c) =>
          btn(
            'detail',
            `<span class="row">${thumb(c.id)}<b>${t(c.id)}</b></span>${Charts.spark(c.history.slice(-14))}<strong>${money(c.price)}</strong>${delta(c)}`,
            '',
            '',
            c.id
          )
        )
        .join('')}</div>
      <div class="between wrap limits"><small>${t('min')} · ${t(lowest.id)} ${money(lowest.min)}</small><small>${t('max')} · ${t(highest.id)} ${money(highest.max)}</small></div></article>`;
  }
  function insights(crops) {
    const popular = crops.filter((c) => c.demand > c.supply && c.demand >= 75).slice(0, 2);
    const excess = crops.filter((c) => c.demand < c.supply);
    const risky = crops.filter((c) => c.risk === 'high');
    return `<article class="panel">${heading(t('smart'), 'sparkle')}
      ${popular.length ? advice('trend', 'green', t('strong'), t('strongTip', { crops: names(popular) })) : ''}
      ${excess.length ? advice('warn', 'caution', t('excess'), t('excessTip', { crops: names(excess) })) : ''}
      ${risky.length ? advice('chart', 'purple', t('highRisk'), t('riskTip', { crops: names(risky) })) : ''}
      ${advice('bell', 'blue', t('monitor'), t('monitorTip'))}</article>`;
  }
  function home() {
    const m = at(profile.mandi),
      crops = api.market(m.id),
      firstName = farmerName().split(' ')[0];
    const toggle = btn(
      'expand',
      t(expanded ? 'less' : 'seeAll') + icon(expanded ? 'down' : 'arrow'),
      '',
      'link'
    );
    return `<section class="grid overview">
       <div class="welcome">
        <div class="row meta"><span>${icon('date')}${fullDate(api.day(0))}</span><span>${icon('pin')}${local(m.district)}, ${local(m.state)}</span></div>
        <h2>${t('greetings', { name: firstName })}</h2>
        <p>${t('welcomeTip')}</p>
        ${link('plan', t('openPlan'), 'btn')}
       </div>${weatherCard(api.weather(m.id)[0])}
      </section>
      <section class="recommendations">${heading(t('recommendations'), 'sprout', toggle, 'h2')}
        <div class="grid three">${crops
          .slice(0, expanded ? crops.length : 3)
          .map(cropCard)
          .join('')}</div>
      </section>
      <section class="grid split">${historyPanel(crops)}${ticker(crops)}</section>
      <section class="grid two">${demandPanel(crops.slice(0, 5))}${insights(crops)}</section>`;
  }

  // Comparison and mandi prices
  function table(keys, rows) {
    return `<table><thead><tr>${keys.map((k) => `<th scope="col">${t(k)}</th>`).join('')}</tr></thead>
      <tbody>${rows.map((row) => `<tr>${row.map((cell, i) => `<td data-label="${t(keys[i])}" class="${Array.isArray(cell) && cell[1] ? 'highlight' : ''}">${Array.isArray(cell) ? cell[0] : cell}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }
  function compare() {
    return `${intro(t('compareTitle'), t('compareText'), mandiSelect('compare-mandi', comparisonLocation, true))}
      <section class="panel"><div class="between"><h3>${t('crop')}</h3><strong id="chosen-count" class="green"></strong></div>
      <div id="choice" class="choice"></div></section><section id="comparison" class="stack"></section>`;
  }
  function renderComparison() {
    const all = api.market(comparisonLocation),
      crops = all.filter((c) => chosen.includes(c.id));
    const highest = crops.reduce((a, b) => (a.price > b.price ? a : b));
    $('choice').innerHTML = all
      .map((c) => {
        const picked = chosen.includes(c.id);
        return `<button aria-pressed="${picked}" data-action="choose" data-value="${c.id}">${thumb(c.id)}${t(c.id)}<span class="check">${picked ? icon('check') : ''}</span></button>`;
      })
      .join('');
    $('chosen-count').textContent = crops.length + ' / 3';
    const best = (k) => Math.max(...crops.map((c) => c[k]));
    const rows = crops.map((c) => [
      cropButton(c),
      [money(c.price), c === highest],
      [signal(c.demand), c.demand === best('demand')],
      signal(c.supply),
      [signal(c.profit), c.profit === best('profit')],
      risk(c),
    ]);
    $('comparison').innerHTML = `<article class="panel">
      ${heading(t('compared'), 'compare', `<small>${t('units')}</small>`)}
      ${table(['crop', 'price', 'demand', 'supply', 'profit', 'risk'], rows)}
      <p class="tip">${icon('bulb')}${t('compareSummary', { crop: t(highest.id) })}</p></article>
      <div class="grid two">${pricePanel()}${demandPanel(crops)}</div>`;
    Charts.clear();
    Charts.prices(
      $('price-bars'),
      crops.map((c) => ({ ...c, name: t(c.id) }))
    );
  }

  function market() {
    const m = at(filters.mandi);
    const options = (values, key) => [...new Map(values.map((v) => [v[key][1], local(v[key])])).entries()];
    return `${intro(t('marketTitle'), '', btn('reset', t('reset'), '', 'link'))}
      <section class="panel filters">
        <label>${t('state')}${select('state', t('state'), options(locations, 'state'), m.state[1])}</label>
        <label>${t('district')}${select(
          'district',
          t('district'),
          options(
            locations.filter((l) => l.state[1] === m.state[1]),
            'district'
          ),
          m.district[1]
        )}</label>
        <label>${t('mandi')}${select(
          'market-mandi',
          t('mandi'),
          locations.filter((l) => l.district[1] === m.district[1]).map((v) => [v.id, local(v.name)]),
          m.id
        )}</label>
        <label>${t('crop')}${searchInput('crop-query', t('findCrop'), filters.query)}</label>
        ${['min', 'max'].map((k) => `<label>${t('filter' + (k === 'min' ? 'Min' : 'Max'))}<input type="number" inputmode="numeric" min="0" id="filter-${k}" value="${esc(filters[k])}" placeholder="${k === 'min' ? '0' : '10,000'}"></label>`).join('')}
      </section>
      <section id="market-output" class="stack"></section>`;
  }

  const normalize = (s) => s.toLowerCase().normalize('NFD').replace(/[़ँं]/g, '').trim();
  function filteredCrops() {
    return api
      .market(filters.mandi)
      .filter(
        (c) =>
          api.cropMatches(c.id, normalize(filters.query), normalize) &&
          c.price >= Number(filters.min) &&
          (filters.max === '' || c.price <= Number(filters.max))
      );
  }
  function renderMarket() {
    const el = $('market-output'),
      crops = filteredCrops();
    Charts.clear();
    let error = '';
    if (filters.min < 0 || filters.max < 0) error = t('positive');
    else if (filters.max !== '' && Number(filters.min) > Number(filters.max)) error = t('badRange');
    else if (!crops.length) error = t('noResults');
    if (error) {
      el.innerHTML = `<div class="panel" role="status">${error}</div>`;
      return;
    }
    const rows = crops.map((c) => [
      cropButton(c),
      `<b>${money(c.price)}</b>`,
      money(c.min),
      money(c.max),
      delta(c),
      risk(c),
    ]);
    const excess = crops.filter((c) => c.supply > c.demand),
      up = crops.filter((c) => c.change > 0).length;
    el.innerHTML = `${excess.length ? `<div class="row alert">${icon('warn')}<p><b>${t('excess')}</b> ${t('excessTip', { crops: names(excess) })}</p></div>` : ''}
      <article class="panel">${heading(t('priceTable'), 'store', `<small>${local(at(filters.mandi).name)} · ${t('units')}</small>`)}
        ${table(['crop', 'price', 'min', 'max', 'change', 'risk'], rows)}
        <p class="tip">${icon('trend')}${t('trendText', { up, down: crops.length - up })}</p></article>
      <div class="grid two">${pricePanel()}${historyPanel(crops)}</div>
      <div class="grid two">${demandPanel(crops)}${insights(crops)}</div>`;
    Charts.prices(
      $('price-bars'),
      crops.map((c) => ({ ...c, name: t(c.id) }))
    );
    drawHistory(crops);
  }

  // Daily and weekly weather
  function weatherCard(w, day = null) {
    const weatherStat = (svg, key, value) =>
      `<div class="weather-stat">${icon(svg)}<div><small>${t(key)}</small><b>${value}</b></div></div>`;
    return `<article class="weather-card">
      <div class="between"><h3>${day === null ? t('todayWeather') : dayLabel(day) + ' · ' + date(api.day(day))}</h3>
        ${day === null ? link('weather', t('week')) : `<b>${local(at(weatherLocation).district)}</b>`}</div>
      <div class="weather-body"><div><strong>${w.temp}°C</strong><p>${t(w.kind)}</p></div>${sky(w.kind)}</div>
      <div class="weather-stats">${weatherStat('drop', 'humidity', w.humidity + '%')}${weatherStat('rain', 'rain', w.rain + '%')}${weatherStat('wind', 'wind', w.wind + ' <span>' + t('kmh') + '</span>')}</div></article>`;
  }
  function weather() {
    const week = api.weather(weatherLocation),
      w = week[forecastDay],
      wet = w.rain >= 50;
    const days = week
      .map(
        (
          item,
          i
        ) => `<button class="day ${i === forecastDay ? 'selected' : ''}" data-action="day" data-value="${i}" aria-pressed="${i === forecastDay}">
      <b>${dayLabel(i)}</b><small>${date(api.day(i))}</small>${sky(item.kind)}<strong>${item.temp}° <small>${item.low}°</small></strong>
      <span class="blue">${icon('rain')} ${item.rain}%</span></button>`
      )
      .join('');
    return `${intro(t('forecast'), '', mandiSelect('weather-location', weatherLocation, true))}
      <section class="grid conditions">${weatherCard(w, forecastDay)}
      <article class="panel">${heading(t('weatherAdvice'), 'weather')}
        ${advice('drop', 'blue', t('irrigation'), t(wet ? 'waterWet' : 'waterDry'))}
        ${advice('sprout', 'green', t('harvesting'), t(wet ? 'harvestWet' : 'harvestDry'))}
        ${advice('rain', 'caution', t('precautions'), t(wet ? 'rainWet' : 'rainDry'))}
      </article></section>
      <section class="panel"><div class="forecast">${days}</div></section>`;
  }
  function rainAlert() {
    const week = api.weather(profile.mandi),
      i = week.findIndex((w) => w.rain >= 50);
    return i < 0 ? t('rainDry') : t('rainAlert', { day: date(api.day(i)), percent: week[i].rain });
  }

  // Plans and preferences
  const reminderKeys = ['irrigation', 'fertilizer', 'priceWatch'];
  const reminderIcon = { irrigation: 'drop', fertilizer: 'leaf', priceWatch: 'trend' };
  function planCard(p) {
    const today = api.day(0);
    const status = today < p.sow ? 'upcoming' : today >= p.harvest ? 'ready' : 'growing';
    const total = new Date(p.harvest) - new Date(p.sow);
    const progress = Math.min(
      100,
      Math.max(0, Math.round((100 * (new Date(today) - new Date(p.sow))) / total))
    );
    const timeline = [
      ['sow', fullDate(p.sow), today >= p.sow],
      [status, progress + '%', today >= p.sow],
      ['harvest', fullDate(p.harvest), today >= p.harvest],
    ];
    return `<article class="panel">
      <div class="section-head"><div class="row">${thumb(p.crop)}<h3>${t(p.crop)}</h3></div><div class="row">
        ${iconBtn('edit', 'edit', t('edit') + ' · ' + t(p.crop), 'green', p.id)}
        ${iconBtn('delete', 'trash', t('delete') + ' · ' + t(p.crop), 'muted', p.id)}</div></div>
      <div class="timeline" aria-label="${t('timeline')}">${timeline.map(([label, value, done]) => `<div class="${done ? 'done' : ''}"><small>${t(label)}</small><b>${value}</b></div>`).join('')}</div>
      ${reminderKeys.map((k) => `<div class="between plan-item"><span class="row">${icon(reminderIcon[k])}${t(k)}</span><small>${today === p[k] ? t('today') : fullDate(p[k])}</small></div>`).join('')}
    </article>`;
  }
  function plan() {
    return `${intro(t('timeline'), '', btn('add', t('add'), 'plus'))}
      <section class="grid two">${plans.length ? plans.map(planCard).join('') : `<p class="panel">${t('noPlans')}</p>`}</section>
      <section class="panel">${heading(t('notifications'), 'bell')}
        ${advice('rain', 'blue', t('weatherAlert'), rainAlert())}
        ${advice('trend', 'green', t('monitor'), t('monitorTip'))}
      </section>`;
  }
  function planEditor(id, crop = 'wheat') {
    const current = plans.find((p) => p.id === id);
    const p = current || api.newPlan(crop);
    const input = (key) =>
      `<label>${t(key)}<input type="date" name="${key}" value="${p[key]}" required></label>`;
    showDialog(
      current ? t('editPlan') : t('newPlan'),
      `<form id="plan-form" class="fieldset" data-id="${current?.id || ''}" novalidate>
      <label>${t('crop')}${select(
        'plan-crop',
        t('crop'),
        api.cropIds().map((k) => [k, t(k)]),
        p.crop
      )}</label>
      <div class="grid two fieldset">${input('sow')}${input('harvest')}</div>
      <h3>${t('reminders')}</h3>
      ${reminderKeys.map(input).join('')}
      <p class="small">${t('sampleDates')}</p>
      <div class="actions">${btn('close', t('cancel'), '', 'btn ghost')}<button class="btn" type="submit">${icon('check')}${t('save')}</button></div></form>`
    );
  }
  function updatePlans(text) {
    modal.close();
    const persisted = save('plans', plans);
    navigate('plan');
    message(persisted ? text : t('storageError'));
  }
  function savePlan(form) {
    const values = Object.fromEntries(new FormData(form));
    if (!form.checkValidity()) return message(t('dateRequired'));
    if (values.harvest <= values.sow) return message(t('invalidDates'));
    if (reminderKeys.some((k) => values[k] < values.sow || values[k] > values.harvest))
      return message(t('reminderRange'));
    const p = { ...values, crop: values['plan-crop'], id: form.dataset.id || String(Date.now()) };
    delete p['plan-crop'];
    if (form.dataset.id) plans = plans.map((old) => (old.id === p.id ? p : old));
    else plans = [...plans, p];
    updatePlans(t('saved'));
  }
  function confirmDelete(id) {
    const p = plans.find((item) => item.id === id);
    showDialog(
      t('deletePlan'),
      `<div class="stack"><p>${t('deleteAsk', { crop: t(p.crop) })}</p>
      <div class="actions">${btn('close', t('cancel'), '', 'btn ghost')}${btn('confirm-delete', t('delete'), 'trash', 'btn danger', id)}</div></div>`
    );
  }
  function settings() {
    return `<div id="settings" class="stack">
      <form class="panel fieldset" id="preferences" novalidate>
        <div class="row">${avatar}<div><h2>${t('preferences')}</h2><small>${t('local')}</small></div></div>
        <div class="grid two"><label>${t('name')}<input name="farmer" maxlength="45" autocomplete="name" value="${farmerName()}" required></label>
        <label>${t('defaultMandi')}${mandiSelect('default-mandi', profile.mandi)}</label></div>
        <label>${t('language')}${select(
          'pref-language',
          t('language'),
          [
            ['hi', 'हिन्दी'],
            ['en', 'English'],
          ],
          lang
        )}</label>
        <div class="actions"><button class="btn" type="submit">${icon('check')}${t('saveSettings')}</button></div>
      </form>
      <section class="panel">${advice('info', 'blue', t('demoTitle'), t('demoInfo'))}</section></div>`;
  }
  function savePreferences(form) {
    const data = new FormData(form),
      name = data.get('farmer').trim();
    if (!name) return message(t('needed'));
    profile.name = name === t('farmer') ? '' : name;
    profile.mandi = data.get('default-mandi');
    const persisted = save('profile', profile);
    weatherLocation = comparisonLocation = profile.mandi;
    forecastDay = 0;
    filters = { mandi: profile.mandi, query: '', min: '', max: '' };
    language(data.get('pref-language'));
    message(persisted ? t('settingsSaved') : t('storageError'));
  }

  // Native dialogs and browser speech
  function showDialog(title, body) {
    closeOverlays();
    stopSpeech();
    modal.innerHTML = `<div class="section-head"><h2 id="modal-heading">${title}</h2>${iconBtn('close', 'close', t('close'))}</div>
      ${body}<p role="status" class="inline-note" id="dialog-message" hidden></p>`;
    if (!modal.open) modal.showModal();
    else modal.querySelector('button').focus();
    modal.scrollTop = 0;
  }
  function detail(id) {
    const c = api.market(detailsMandi()).find((item) => item.id === id);
    showDialog(
      t(id),
      `<div class="crop-detail">${cropVisual(c)}
      <div class="between"><div class="price">${price(c)}</div>${delta(c)}</div>
      <small>${local(at(detailsMandi()).name)} · ${t('min')} ${money(c.min)} · ${t('max')} ${money(c.max)}</small>
      ${cropMetrics(c)}
      <div class="actions">${btn('compare-detail', t('compare'), 'compare', 'btn ghost', id)}${btn('add', t('addPlan'), 'plus', 'btn', id)}</div></div>`
    );
  }
  let speaking = null;
  function stopSpeech() {
    if (!speaking) return;
    const { button, id, timer } = speaking;
    speaking = null;
    clearTimeout(timer);
    button.innerHTML = icon('sound');
    button.setAttribute('aria-pressed', 'false');
    button.title = t('listen', { crop: t(id) });
    button.setAttribute('aria-label', button.title);
    window.speechSynthesis.cancel();
  }
  function speak(button, id) {
    const active = button === speaking?.button;
    stopSpeech();
    if (active) return;
    const synth = window.speechSynthesis;
    if (!synth || !window.SpeechSynthesisUtterance) return message(t('noSpeech'));
    const c = api.market(detailsMandi()).find((item) => item.id === id);
    const job = { button, id };
    speaking = job;
    button.title = t('stop');
    button.setAttribute('aria-label', t('stop'));
    button.setAttribute('aria-pressed', 'true');
    button.innerHTML = icon('stop');
    function play() {
      if (speaking !== job) return;
      const voices = synth.getVoices();
      const matching = voices.filter((v) => v.lang.toLowerCase().split(/[-_]/)[0] === lang);
      const voice = matching.find((v) => v.lang.toLowerCase() === lang + '-in') || matching[0];
      if (!voice) {
        stopSpeech();
        message(t('noVoice'));
        return;
      }
      const utterance = new SpeechSynthesisUtterance(t(id) + '. ' + local(c.tip) + ' ' + t(c.risk + 'Risk'));
      job.utterance = utterance;
      utterance.lang = voice.lang;
      utterance.voice = voice;
      utterance.rate = 0.94;
      utterance.onend = () => {
        if (speaking === job) stopSpeech();
      };
      utterance.onerror = () => {
        if (speaking === job) {
          stopSpeech();
          message(t('voiceError'));
        }
      };
      try {
        synth.speak(utterance);
      } catch {
        stopSpeech();
        message(t('voiceError'));
      }
    }
    if (synth.getVoices().length) play();
    else job.timer = setTimeout(play, 650);
  }
  modal.addEventListener('close', stopSpeech);
  modal.addEventListener('click', (e) => {
    if (
      e.target === modal &&
      (e.offsetX < 0 || e.offsetY < 0 || e.offsetX > modal.clientWidth || e.offsetY > modal.clientHeight)
    )
      modal.close();
  });

  // Menus, search and notifications
  function closeOverlays() {
    document.body.classList.remove('nav-open');
    $('shade').hidden = true;
    $('topbar').querySelector('.menu-toggle')?.setAttribute('aria-expanded', 'false');
    document.querySelector('.shell').inert = false;
    popup.hidden = true;
    popupKind = '';
    popupAnchor?.setAttribute('aria-expanded', 'false');
    popupAnchor = null;
  }
  function openMenu() {
    closeOverlays();
    $('shade').hidden = false;
    document.body.classList.add('nav-open');
    $('topbar').querySelector('.menu-toggle').setAttribute('aria-expanded', 'true');
    document.querySelector('.shell').inert = true;
    $('navigation').querySelector('.active').focus();
  }
  function showPopup(kind, anchor, content, width) {
    if (popupKind === kind) {
      closeOverlays();
      return;
    }
    closeOverlays();
    popupKind = kind;
    popupAnchor = anchor;
    anchor.setAttribute('aria-expanded', 'true');
    popup.innerHTML = content;
    popup.style.width = width + 'px';
    popup.hidden = false;
    const rect = anchor.getBoundingClientRect();
    popup.style.left =
      Math.max(12, Math.min(innerWidth - popup.offsetWidth - 12, rect.right - popup.offsetWidth)) + 'px';
    if (kind !== 'search') popup.querySelector('button')?.focus({ preventScroll: true });
  }
  function notifications(anchor) {
    const notes = [
      ['weather', 'rain', t('weatherAlert'), rainAlert()],
      ['market', 'trend', t('monitor'), t('monitorTip')],
    ];
    for (const p of plans) {
      for (const key of reminderKeys) {
        if (p[key] >= api.day(0) && p[key] <= api.day(7))
          notes.push(['plan', reminderIcon[key], t(p.crop) + ' · ' + t(key), fullDate(p[key])]);
      }
    }
    const body = notes
      .map(([target, svg, title, desc]) =>
        btn('goto', `<span>${title}<small>${desc}</small></span>`, svg, 'note', target)
      )
      .join('');
    showPopup(
      'notifications',
      anchor,
      `<h3>${t('notifications')}</h3>${body}
      ${hasUnread() ? btn('read', t('markRead'), 'check', 'green') : `<p class="small empty">${t('read')}</p>`}`,
      357
    );
  }
  function startSearch(mobile = false) {
    if (popupKind === 'search') return;
    const anchor = mobile ? document.querySelector('[data-action="search"]') : $('global-search');
    showPopup(
      'search',
      anchor,
      (mobile ? searchInput('phone-query', t('search')) : '') + '<div id="matches"></div>',
      mobile ? 385 : Math.max(anchor.offsetWidth, 315)
    );
    const input = mobile ? $('phone-query') : anchor;
    input.focus();
    searchResults(input.value);
  }
  function searchResults(text) {
    const q = normalize(text);
    const match = (values) => values.some((str) => normalize(str).includes(q));
    const crops = api.market(profile.mandi).filter((c) => api.cropMatches(c.id, q, normalize));
    const places = locations.filter((m) => match([...m.name, ...m.district, ...m.state]));
    const links = pages.filter((p) => match([t(p), p, ...I18n.pair(p)]));
    const items = [
      ...crops
        .slice(0, q ? 8 : 3)
        .map((c) =>
          btn(
            'search-crop',
            thumb(c.id) + t(c.id) + `<strong>${money(c.price)}</strong>`,
            '',
            'search-row',
            c.id
          )
        ),
      ...places
        .slice(0, q ? places.length : 2)
        .map((m) => btn('search-mandi', local(m.name) + icon('right'), 'pin', 'search-row', m.id)),
      ...links.map((p) => btn('goto', t(p) + icon('right'), p, 'search-row', p)),
    ];
    $('matches').innerHTML = items.join('') || `<p class="empty">${t('noResults')}</p>`;
  }

  // Delegation keeps controls functional when a section is redrawn.
  const handlers = {
    close: () => (modal.open ? modal.close() : closeOverlays()),
    demo: () => showDialog(t('demoTitle'), `<p>${t('demoInfo')}</p>`),
    menu: openMenu,
    search: () => (popupKind === 'search' ? closeOverlays() : startSearch(true)),
    language: (button) =>
      showPopup(
        'language',
        button,
        ['hi', 'en']
          .map((code, i) =>
            btn(
              'set-lang',
              ['हिन्दी', 'English'][i],
              code === lang ? 'check' : 'globe',
              code === lang ? 'selected' : '',
              code
            )
          )
          .join(''),
        190
      ),
    'set-lang': (_, value) => language(value),
    profile: (button) =>
      showPopup(
        'profile',
        button,
        `<h3 class="ellipsis">${farmerName()}</h3>${btn('goto', t('plan'), 'plan', '', 'plan')}${btn('goto', t('settings'), 'settings', '', 'settings')}`,
        230
      ),
    notifications,
    read: () => {
      lastRead = todayKey();
      save('read', lastRead);
      document.querySelector('.bell').classList.remove('unread');
      closeOverlays();
      message(t('read'));
    },
    goto: (_, value) => {
      closeOverlays();
      navigate(value);
    },
    'search-crop': (_, value) => {
      chartCrop = value;
      filters = { mandi: profile.mandi, query: t(value), min: '', max: '' };
      navigate('market');
    },
    'search-mandi': (_, value) => {
      filters = { mandi: value, query: '', min: '', max: '' };
      navigate('market');
    },
    expand: () => {
      expanded = !expanded;
      render();
      root.querySelector('[data-action="expand"]').focus({ preventScroll: true });
    },
    speak,
    detail: (_, id) => detail(id),
    'compare-detail': (_, id) => {
      comparisonLocation = detailsMandi();
      chosen = [id, id === 'wheat' ? 'tomato' : 'wheat'];
      modal.close();
      navigate('compare');
    },
    choose: (_, id) => {
      const next = chosen.includes(id) ? chosen.filter((k) => k !== id) : [...chosen, id];
      if (next.length < 2) return message(t('pickLimit'));
      if (next.length > 3) return message(t('pickMax'));
      chosen = next;
      renderComparison();
      $('choice').querySelector(`[data-value="${id}"]`).focus({ preventScroll: true });
    },
    reset: () => {
      filters = { mandi: profile.mandi, query: '', min: '', max: '' };
      render();
    },
    day: (_, value) => {
      forecastDay = Number(value);
      root.innerHTML = weather();
      root.querySelector('.selected').focus({ preventScroll: true });
    },
    add: (_, value) => planEditor(null, value || 'wheat'),
    edit: (_, value) => planEditor(value),
    delete: (_, value) => confirmDelete(value),
    'confirm-delete': (_, value) => {
      plans = plans.filter((p) => p.id !== value);
      updatePlans(t('removed'));
    },
  };
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action],a');
    if (e.target.id === 'global-search') {
      startSearch();
      return;
    }
    if (!popup.contains(e.target) && !popup.hidden && popupAnchor !== el) closeOverlays();
    if (!el) return;
    if (el.tagName === 'A') {
      closeOverlays();
      if (el.id === 'skip') {
        e.preventDefault();
        root.focus();
        return;
      }
      if (el.hash === '#' + page) {
        e.preventDefault();
        window.scrollTo(0, 0);
        root.focus({ preventScroll: true });
      }
      return;
    }
    const { action, value } = el.dataset;
    handlers[action]?.(el, value);
  });
  document.addEventListener('keydown', (e) => {
    if (modal.open) return;
    if (e.key === 'Escape' && (!popup.hidden || document.body.classList.contains('nav-open'))) {
      const returnTo = popupAnchor || document.querySelector('.menu-toggle');
      closeOverlays();
      returnTo.focus({ preventScroll: true });
    }
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.target.matches('input,select')) {
      e.preventDefault();
      startSearch(!$('global-search').offsetWidth);
    }
    if (e.target.matches('#global-search,#phone-query')) {
      if (e.key === 'Enter' && !popup.hidden) $('matches')?.querySelector('button')?.click();
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        $('matches')?.querySelector('button')?.focus();
      }
    }
  });
  document.addEventListener('focusin', (e) => {
    if (!popup.hidden && e.target !== popupAnchor && !popup.contains(e.target)) closeOverlays();
  });
  document.addEventListener('input', (e) => {
    const { id, value } = e.target;
    if (id === 'global-search' || id === 'phone-query') {
      if (popupKind !== 'search') startSearch();
      searchResults(value);
    }
    const filter = { 'crop-query': 'query', 'filter-min': 'min', 'filter-max': 'max' }[id];
    if (filter) {
      filters[filter] = value;
      renderMarket();
    }
  });
  document.addEventListener('change', (e) => {
    const { id, value } = e.target;
    if (id === 'compare-mandi') {
      comparisonLocation = value;
      renderComparison();
    }
    if (id === 'weather-location') {
      weatherLocation = value;
      render();
      $('weather-location').focus({ preventScroll: true });
    }
    if (id === 'state' || id === 'district' || id === 'market-mandi') {
      filters.mandi = id === 'market-mandi' ? value : locations.find((l) => l[id][1] === value).id;
      render();
      $(id).focus({ preventScroll: true });
    }
    if (id === 'chart-crop' || id === 'period') {
      chartCrop = $('chart-crop').value;
      period = Number($('period').value);
      drawHistory(page === 'market' ? filteredCrops() : api.market(profile.mandi));
    }
    // Only shift suggested dates on a new plan. Keep manually set dates intact.
    const form = $('plan-form');
    if (form && form.contains(e.target) && !form.dataset.id) {
      const fields = form.elements;
      if (id === 'plan-crop' || e.target.name === 'sow') {
        if (!fields.sow.value) return;
        const p = api.newPlan(fields['plan-crop'].value, fields.sow.value);
        for (const k of ['harvest', ...reminderKeys]) if (!fields[k].dataset.edited) fields[k].value = p[k];
      } else e.target.dataset.edited = 'true';
    }
  });
  document.addEventListener('submit', (e) => {
    e.preventDefault();
    if (e.target.id === 'plan-form') savePlan(e.target);
    if (e.target.id === 'preferences') savePreferences(e.target);
  });
  window.addEventListener('resize', () => {
    if (
      (innerWidth > 1080 && document.body.classList.contains('nav-open')) ||
      (!popup.hidden && popupAnchor && !popupAnchor.offsetWidth)
    )
      closeOverlays();
  });
  render();
  if (storageBlocked) message(t('storageError'));
})();
