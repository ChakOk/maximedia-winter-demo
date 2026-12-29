const $ = id => document.getElementById(id);
const form = document.querySelector('form');
const date = timestamp => new Date(timestamp).toLocaleString('ru-RU', {timeZone:'Asia/Yekaterinburg'});

async function submit(action) {
  $('check').disabled = $('code').disabled = $('key').disabled = true;
  $('redeem').hidden = true;
  $('status').textContent = 'Проверяем…';
  try {
    const response = await fetch('/api/office', {
      method: 'POST',
      headers: {'Content-Type':'application/json', Authorization:'Bearer ' + $('key').value.trim()},
      body: JSON.stringify({action, code:$('code').value}),
      signal: AbortSignal.timeout(10000)
    });
    if (response.status === 403) return $('status').textContent = 'Проверьте ключ менеджера.';
    if (response.status === 404) return $('status').textContent = 'Код не найден. Проверьте символы.';
    if (!response.ok) throw Error();
    const result = await response.json();
    if (result.redeemedAt) {
      $('status').textContent = (result.issued ? 'Выдача подтверждена ' : 'Сертификат уже выдан ') + date(result.redeemedAt) + '.';
    } else {
      $('status').textContent = 'Код действителен. Дата выигрыша — ' + date(result.at) + '.';
      $('redeem').hidden = false;
    }
  } catch {
    $('status').textContent = 'Не удалось получить ответ. Проверьте код ещё раз перед выдачей.';
  } finally {
    $('check').disabled = $('code').disabled = $('key').disabled = false;
  }
}
form.oninput = () => {
  $('redeem').hidden = true;
  $('status').textContent = '';
};
form.onsubmit = event => {
  event.preventDefault();
  submit('check');
};
$('redeem').onclick = () => submit('redeem');
