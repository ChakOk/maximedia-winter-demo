(() => {
  const endpoint = 'https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=60.9397&lon=76.5696';
  const zone = 'Asia/Yekaterinburg';
  const hour = 3600000;
  const time = new Intl.DateTimeFormat('ru-RU', {timeZone: zone, hour:'2-digit', minute:'2-digit'});
  const date = new Intl.DateTimeFormat('ru-RU', {timeZone: zone, day:'numeric', month:'long'});
  const day = new Intl.DateTimeFormat('ru-RU', {timeZone: zone, weekday:'short', day:'numeric'});
  const icon = id => '<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
  const degrees = value => String(Math.round(value)).replace('-','−') + '°';
  const viewButtons = document.querySelectorAll('[data-view]');
  let view = 'hours';
  let local = null;
  let fetching = false;
  let nextRequest = 0;
  const key = 'nv-met-forecast-v1';

  document.querySelector('.sprite defs').insertAdjacentHTML('beforeend', `
    <radialGradient id="cloud-white" cx=".35" cy=".2" r=".8">
      <stop stop-color="#fff"/><stop offset=".58" stop-color="#f8fcff"/><stop offset="1" stop-color="#b3d2ee"/>
    </radialGradient>
    <linearGradient id="cloud-blue" x1="0" x2="0" y1="0" y2="1">
      <stop stop-color="#ecf7ff"/><stop offset=".7" stop-color="#aacbe7"/><stop offset="1" stop-color="#80a9d0"/>
    </linearGradient>
    <radialGradient id="sunlight" cx=".32" cy=".22" r=".8">
      <stop stop-color="#fff690"/><stop offset=".6" stop-color="#ffce3c"/><stop offset="1" stop-color="#ff9400"/>
    </radialGradient>
    <path id="cloudshape" d="M22 57C1 57 1 28 21 27C27 3 62 4 67 29C88 26 90 57 71 57Z"/>
  `);

  function describe(code) {
    const [base, period] = code.split('_');
    const snow = base.includes('snow'), sleet = base.includes('sleet'), rain = base.includes('rain');
    const thunder = base.includes('thunder'), clear = base === 'clearsky', fog = base === 'fog';
    const sun = clear || base === 'fair' || base === 'partlycloudy' || base.includes('showers');
    const dark = period === 'night' || period === 'polartwilight';
    const wet = rain || sleet || snow;
    const strength = base.startsWith('heavy') ? 'Сильный ' : base.includes('light') ? 'Небольшой ' : '';
    let title = {clearsky:'Ясно', fair:'Малооблачно', partlycloudy:'Переменная облачность', cloudy:'Пасмурно', fog:'Туман'}[base] || 'Облачно';
    if (wet) title = strength + (snow ? 'снег' : sleet ? 'мокрый снег' : 'дождь');
    if (thunder) title += ' с грозой';
    title = title[0].toUpperCase()+title.slice(1);
    let drawing = '';
    if (sun) {
      drawing += `<g transform="translate(${clear ? '26 12' : '50 0'})" class="sky-body"><g class="sun">`+
        (dark ? '<path fill="#fcb941" d="M29 2A21 21 0 1 0 42 32A22 22 0 0 1 29 2Z"/>' :
          '<circle fill="url(#sunlight)" cx="22" cy="22" r="21"/>')+'</g></g>';
    }
    if (!clear) {
      if (!sun) drawing += '<g class="back"><use href="#cloudshape" fill="url(#cloud-blue)" transform="translate(24 -5) scale(.84)"/></g>';
      drawing += `<g class="cloud"><use href="#cloudshape" fill="url(#cloud-white)" transform="translate(${sun ? 0 : 1} ${wet || fog ? -2 : 6}) scale(${wet || fog ? .9 : 1})"/></g>`;
    }
    if (wet) {
      for (let i=0;i<3;i++) {
        const flake = snow || (sleet && i%2);
        drawing += `<g transform="translate(${21+21*i} ${i===1 ? 64 : 60})">
          <path class="fall ${flake?'':'rain'}" style="animation-delay:-${i*.39}s" d="${flake?'M0-6V6M-5-3 5 3M5-3 -5 3':'M2-4 -2 5'}" stroke="#3b92de" stroke-width="${flake?3:4}" stroke-linecap="round"/></g>`;
      }
    }
    if (thunder) drawing += '<path class="bolt" d="M46 34 31 55h11l-5 17 21-24H46l10-14Z" fill="#ffb400"/>';
    if (fog) drawing += '<path class="fog" d="M10 46h60M22 56h55M15 66h42" stroke="#81a6c5" stroke-width="5"/>';
    return {title, graphic:`<svg class="weather-icon" viewBox="0 0 96 76" role="img" aria-label="${title}"><title>${title}</title>${drawing}</svg>`};
  }

  function parse(data) {
    const points = data.properties.timeseries.map(({time,data}) => {
      const details = data.instant.details;
      const symbol = (data.next_1_hours || data.next_6_hours)?.summary?.symbol_code;
      return {t:Date.parse(time), temp:details.air_temperature, wind:details.wind_speed, humidity:details.relative_humidity, symbol};
    }).filter(p => p.symbol && [p.t,p.temp,p.wind,p.humidity].every(Number.isFinite));
    return {points, updated:Date.parse(data.properties.meta.updated_at)};
  }

  function readPoints(record, now) {
    if (!record || !Number.isFinite(record.updated) || now-record.updated > 12*hour) return;
    const start = Math.floor(now/hour)*hour;
    const points = record.points.filter(p => p.t >= start);
    if (!points.length || points[0].t > now+hour || points.length < 7) return;
    const days = [];
    for (let n=1;n<=5;n++) {
      // Local noon in Nizhnevartovsk is 07:00 UTC, year-round.
      const noon = Math.floor((now+5*hour)/(24*hour))*24*hour + (n*24+7)*hour;
      const nearest = points.reduce((a,b) => Math.abs(a.t-noon) < Math.abs(b.t-noon) ? a : b);
      if (Math.abs(nearest.t-noon)>3*hour) return;
      days.push(nearest);
    }
    return {current:points[0], hours:points.slice(1,7), days};
  }

  function drawPeriods(periods) {
    $('#periods').classList.toggle('daily',view==='days');
    $('#periods').innerHTML = periods[view].map(p => {
      const label = view==='hours' ? time.format(p.t) : day.format(p.t).replace(',','');
      const {title,graphic} = describe(p.symbol);
      return `<li title="${date.format(p.t)}, ${time.format(p.t)} · ${title}"><span>${label}</span>${graphic}<b>${degrees(p.temp)}</b></li>`;
    }).join('');
  }

  function render(now) {
    const periods = readPoints(local,now);
    if (!periods) return false;
    const p = periods.current;
    const {title,graphic} = describe(p.symbol);
    $('#conditions').innerHTML = `
      <div class="current">${graphic}<strong>${degrees(p.temp)}</strong><span class="condition">${title}</span></div>
      <div class="metrics">
        <span aria-label="Ветер">${icon('wind')}${p.wind.toLocaleString('ru-RU')} м/с</span>
        <span aria-label="Влажность">${icon('drop')}${Math.round(p.humidity)}%</span>
      </div>`;
    $('#timeline').hidden = false;
    $('#fresh').textContent = 'Прогноз от ' + (date.format(local.updated) === date.format(now) ? '' : 'вчера, ') + time.format(local.updated);
    drawPeriods(periods);
    return true;
  }
  for (const button of viewButtons) {
    button.onclick = () => {
      view = button.dataset.view;
      viewButtons.forEach(b => b.setAttribute('aria-pressed', b === button));
      const periods = readPoints(local,Date.now());
      if (periods) drawPeriods(periods);
      else refresh();
    };
  }
  function unavailable() {
    $('#timeline').hidden = true;
    $('#fresh').textContent = '';
    $('#conditions').innerHTML = '<strong>Прогноз временно недоступен</strong><button id="retry">Повторить попытку</button><a style="text-decoration:underline" target="_blank" rel="noopener" href="https://meteoinfo.ru/forecasts/russia/hanty-mansijskij-ar/niznevartovsk">Прогноз Гидрометцентра</a>';
    $('#retry').onclick = () => {
      nextRequest=0;
      $('#conditions').textContent = 'Загружаем прогноз…';
      refresh();
    };
  }
  async function refresh() {
    const now = Date.now();
    $('#local-time').textContent = date.format(now) + ', ' + time.format(now);
    if (fetching || document.hidden) return;
    const valid = render(now);
    if (valid && now < local.expires) return;
    if (now < nextRequest) {
      if (!valid && !$('#retry')) unavailable();
      return;
    }
    fetching = true;
    try {
      const response = await fetch(endpoint,{signal:AbortSignal.timeout(10000),credentials:'omit'});
      if (!response.ok) throw new Error('HTTP '+response.status);
      const data = parse(await response.json());
      if (!readPoints(data,Date.now())) throw new Error('No current weather');
      const expires = Date.parse(response.headers.get('Expires'));
      data.expires = expires > now ? expires : now+hour;
      local = data;
      try { localStorage.setItem(key,JSON.stringify(local)); } catch {}
      render(Date.now());
    } catch {
      nextRequest = Date.now()+10*60000;
      if (!render(Date.now())) unavailable();
    } finally { fetching=false; }
  }
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (readPoints(data,Date.now())) local = data;
  } catch {}
  refresh();
  setInterval(refresh,60000);
  document.addEventListener('visibilitychange',refresh);
})();
