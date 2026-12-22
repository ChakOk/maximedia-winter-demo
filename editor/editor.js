'use strict';
const form = document.getElementById('offerForm');
const statusLine = document.getElementById('status');
const draftKey = 'maximedia-winter-demo.offer.v1';
const fields = [...form.querySelectorAll('input,textarea')];
const links = [document.getElementById('download'), document.getElementById('open')];
let defaultPage, activeLink, timer;

function readOffer() {
  const values = {};
  for (const field of fields) {
    const value = field.value.trim();
    const length = document.querySelector('[data-count="' + field.name + '"]');
    if (length) length.textContent = field.value.length + ' / ' + field.maxLength;
    let message = value ? '' : 'Заполните поле.';
    values[field.name] = value;
    if (field.type === 'url') {
      try {
        const url = new URL(value);
        if (!/^https:\/\//i.test(value) || url.protocol !== 'https:' || url.username || url.password) throw Error();
        values.url = url.href;
      } catch {
        values.url = '';
        message = 'Укажите ссылку https:// без логина и пароля.';
      }
      document.getElementById('urlError').textContent = message;
    }
    field.setCustomValidity(message);
    field.setAttribute('aria-invalid', String(!field.validity.valid));
  }
  return values;
}

function applyOffer(card, data) {
  card.querySelector('.soon').textContent = data.badge;
  card.querySelector('h3').textContent = data.heading;
  card.querySelector('p').textContent = data.details;
  const action = card.querySelector('a');
  action.textContent = data.action;
  if (data.url) action.href = data.url;
  else action.removeAttribute('href');
  card.classList.toggle('extended', data.heading.length > 35 || data.details.length > 52 ||
    data.details.includes('\n') || data.heading.split('\n').length > 2);
}

function refresh() {
  clearTimeout(timer);
  const data = readOffer();
  applyOffer(document.querySelector('.promo'), data);
  for (const link of links) {
    link.removeAttribute('href');
    link.setAttribute('aria-disabled', 'true');
    link.tabIndex = 0;
  }
  if (!defaultPage || !form.checkValidity()) return;
  timer = setTimeout(() => {
    applyOffer(defaultPage.querySelector('.promo'), data);
    const file = new Blob(['<!doctype html>\n', defaultPage.documentElement.outerHTML], {type:'text/html;charset=utf-8'});
    const previousLink = activeLink;
    activeLink = URL.createObjectURL(file);
    links[0].href = activeLink;
    links[1].href = activeLink + '#offers';
    for (const link of links) link.removeAttribute('aria-disabled');
    if (previousLink) URL.revokeObjectURL(previousLink);
  }, 80);
}

for (const link of links) {
  link.addEventListener('click', event => {
    if (!link.hasAttribute('href')) {
      event.preventDefault();
      form.reportValidity();
    }
  });
}

function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem(draftKey));
    if (!saved) return;
    for (const field of fields) {
      if (typeof saved[field.name] === 'string') field.value = saved[field.name].slice(0,field.maxLength);
    }
    statusLine.textContent = 'Открыт ваш черновик';
  } catch { statusLine.textContent = 'Хранилище браузера недоступно'; }
}

form.addEventListener('input', () => {
  undo = null;
  resetLabel.textContent = 'Сбросить';
  statusLine.textContent = 'Есть изменения';
  refresh();
});
form.addEventListener('submit', event => {
  event.preventDefault();
  const data = readOffer();
  if (!form.reportValidity()) return;
  try {
    localStorage.setItem(draftKey, JSON.stringify(data));
    statusLine.textContent = 'Черновик сохранён';
  } catch { statusLine.textContent = 'Хранилище недоступно. Скачайте HTML.'; }
});

let undo;
const reset = document.getElementById('resetDraft');
const resetLabel = reset.lastChild;
reset.onclick = () => {
  if (undo) {
    fields.forEach((field, i) => { field.value = undo[i]; });
    undo = null;
    resetLabel.textContent = 'Сбросить';
    statusLine.textContent = 'Текст восстановлен';
  } else {
    undo = fields.map(field => field.value);
    form.reset();
    resetLabel.textContent = 'Отменить сброс';
    statusLine.textContent = 'Исходный макет. Сохраните, чтобы заменить черновик.';
  }
  refresh();
};
const sizes = document.querySelectorAll('[data-size]');
for (const button of sizes) {
  button.onclick = () => {
    for (const item of sizes) item.setAttribute('aria-pressed',String(item === button));
    document.getElementById('canvas').classList.toggle('phone',button.dataset.size === 'phone');
  };
}

// Read the static site files once. Draft fields never go into network requests.
async function localResource(path) {
  const response = await fetch('../' + path, {credentials:'omit', mode:'same-origin'});
  if (!response.ok) throw Error('Missing local asset');
  if (!path.startsWith('assets/') || path === 'assets/LICENSE') return response.text();
  const blob = await response.blob();
  return new Promise((resolve,reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

async function preparePage() {
  const images = ['city.webp','winter.webp','theater.webp','icon.png','logo.jpg',
    'manrope-cyrillic-wght-normal.woff2','manrope-latin-wght-normal.woff2'];
  const paths = ['index.html','style.css','app.js','weather.js','assets/LICENSE', ...images.map(name => 'assets/' + name)];
  const [html, rawCSS, app, weather, license, ...media] = await Promise.all(paths.map(localResource));
  const page = new DOMParser().parseFromString(html, 'text/html');
  page.querySelectorAll('link[rel=preload],meta[property^="og:"],script[src],.demo-link').forEach(el => el.remove());
  let css = rawCSS;
  images.forEach((name, i) => {
    const path = 'assets/' + name;
    css = css.replaceAll('url(' + path + ')','url(' + media[i] + ')');
    page.querySelectorAll('img[src="' + path + '"]').forEach(img => img.src = media[i]);
    page.querySelectorAll('link[href="' + path + '"]').forEach(link => link.href = media[i]);
  });
  const style = page.createElement('style');
  style.textContent = '/*\n' + license + '\n*/\n' + css;
  page.querySelector('link[rel=stylesheet]').replaceWith(style);
  for (const source of [app, weather]) {
    const script = page.createElement('script');
    script.textContent = source;
    page.body.appendChild(script);
  }
  defaultPage = page;
  refresh();
}

restore();
refresh();
preparePage().catch(() => {
  document.getElementById('buildStatus').textContent = 'Не удалось подготовить HTML. Сохраните черновик и обновите страницу.';
});
