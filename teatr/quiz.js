const $=id=>document.getElementById(id);
let state, busy=false, anchor=0, syncError=false;
const pause=t=>new Promise(resolve=>setTimeout(resolve,t));
const date=t=>new Intl.DateTimeFormat('ru-RU',{timeZone:'Asia/Yekaterinburg',day:'numeric',month:'long',year:'numeric'}).format(t);
for(let i=1;i<=82;i++){
  const dot=document.createElementNS('http://www.w3.org/2000/svg','circle');
  dot.setAttribute('cx',12+i*89%470);
  dot.setAttribute('cy',10+(i*61+i*i*7)%280);
  dot.setAttribute('r',.72+i%4*.44);
  dot.setAttribute('opacity',.26+i%6*.12);
  $('snow').append(dot);
}
$('ruleBtn').onclick=()=>$('rulesDialog').showModal();
$('rulesDialog').querySelector('button').onclick=()=>$('rulesDialog').close();
$('rulesDialog').onclick=e=>{if(e.target===$('rulesDialog')&&e.clientX!==0){
  const b=e.target.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)e.target.close();
}};

function switchTab() {
  const gifts = location.hash === '#gifts';
  $('gamePanel').hidden = gifts;
  $('awards').hidden = !gifts;
  $(gifts ? 'giftsTab' : 'gameTab').setAttribute('aria-current', 'page');
  $(gifts ? 'gameTab' : 'giftsTab').removeAttribute('aria-current');
  window.scrollTo(0, 0);
}

function giftCard(gift, inHistory) {
  const card = document.createElement('article');
  card.className = 'paper giftCard' + (gift.wish ? '' : ' ticket');
  function add(tag, text) {
    const child = document.createElement(tag);
    child.textContent = text;
    card.append(child);
    return child;
  }
  if (inHistory) {
    const time = add('time', date(gift.at));
    time.dateTime = new Date(gift.at).toISOString();
    add('h3', gift.wish ? 'Новогоднее пожелание' : 'Сертификат в драмтеатр');
  }
  if (gift.wish) {
    add('p', gift.wish);
  } else if (gift.redeemed) {
    add('p', 'Сертификат выдан.');
  } else {
    add('p', 'Секретный код').className = 'keyLabel';
    const code = add('code', gift.code.match(/.{4}/g).join('-'));
    const copy = add('button', 'Скопировать код');
    copy.setAttribute('aria-live', 'polite');
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(code.textContent);
        copy.textContent = 'Код скопирован';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(code);
        const selection = getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        copy.textContent = 'Код выделен. Выберите «Копировать»';
      }
      setTimeout(() => { copy.textContent = 'Скопировать код'; }, 3000);
    };
    add('p', 'Покажите код менеджеру в офисе «Максимедиа».');
    const address = add('a', 'Нижневартовск, ул. Пионерская, 12, офис 205');
    address.href = 'https://yandex.ru/maps/?text=Нижневартовск%20Пионерская%2012';
    address.target = '_blank';
    address.rel = 'noopener noreferrer';
  }
  return card;
}

function drawAwards(list) {
  $('empty').hidden = list.length > 0;
  $('historyNote').hidden = !list.length;
  const sorted = [...list].sort((a, b) => Number(!!b.code) - Number(!!a.code) || b.at - a.at);
  $('prizes').replaceChildren(...sorted.map(gift => giftCard(gift, true)));
}

function showQuestion(){
  const q=state.question;
  $('counter').textContent='Вопрос '+(state.index+1)+' из 5';
  $('score').textContent='Верно '+state.score+' из 5';
  [...$('bars').children].forEach((bar,i)=>bar.className=i<state.index?'past':i===state.index?'current':'');
  $('scene').textContent=q.scene;
  $('story').textContent=q.story;
  $('question').textContent=q.text;
  $('feedback').hidden=true;
  $('answers').replaceChildren();
  q.options.forEach((text,choice)=>{
    const button=document.createElement('button'),letter=document.createElement('span');
    letter.textContent='АБВ'[choice];
    button.append(letter,document.createTextNode(text));
    button.onclick=()=>run('answer',{choice,index:state.index,roundId:state.roundId});
    $('answers').append(button);
  });
  $('question').focus({preventScroll:true});
}
function explain({choice,correct,why}){
  const buttons=$('answers').children;
  for(const button of buttons)button.disabled=true;
  const ok=choice===correct;
  buttons[choice].className='wrong';
  buttons[correct].className='right';
  $('score').textContent='Верно '+state.score+' из 5';
  $('verdict').textContent=ok?'Верно!':'Правильный ответ — '+buttons[correct].lastChild.textContent;
  $('verdict').className=ok?'':'mistake';
  $('why').textContent=why;
  $('next').textContent=state.index===5?(state.phase==='gift'?'К подарку':'Узнать результат'):'Следующий вопрос';
  $('feedback').hidden=false;
  $('next').focus({preventScroll:true});
  $('feedback').scrollIntoView({block:'nearest'});
}
function decorate(win){
  $('winStar').style.display=win?'':'none';
  $('snowCrystal').style.display=win?'none':'';
  $('art').classList.add('unwrapped');
}
function render() {
  const {phase, score, today} = state;
  if (!$('gamePanel').hidden) window.scrollTo(0, 0);
  $('start').disabled = false;
  $('presentation').hidden = phase === 'play';
  $('play').hidden = phase !== 'play';
  $('feedback').hidden = true;
  $('intro').hidden = phase !== 'home';
  $('result').hidden = phase === 'home' || phase === 'play';
  $('openGift').hidden = phase !== 'gift';
  $('reset').hidden = !today;
  $('today').replaceChildren();
  if (today) decorate(phase === 'win');
  else $('art').classList.remove('unwrapped');
  if (phase === 'play') return showQuestion();
  if (phase === 'home') return;
  $('resultLabel').textContent = 'Верных ответов — ' + score + ' из 5';
  if (phase === 'gift') {
    $('outcome').textContent = 'Вы справились!';
    $('description').textContent = 'Пора заглянуть под ёлку.';
  } else if (phase === 'win') {
    $('outcome').textContent = 'Вы выиграли сертификат!';
    $('description').textContent = 'Городской драматический театр Нижневартовска';
    $('today').append(giftCard(today, false));
  } else {
    $('outcome').textContent = 'Новогоднее пожелание';
    $('description').textContent = today.wish;
  }
  tick();
}

async function request(action, params) {
  const body = {action, ...params};
  const api = document.documentElement.dataset.api;
  if (!api) {
    const {playLocal} = await import('./local.js');
    return playLocal(body);
  }
  const response = await fetch(api, {
    method: 'POST', headers: {'Content-Type':'application/json'},
    body: JSON.stringify(body), signal: AbortSignal.timeout(12000)
  });
  if (response.status === 409) throw new Error('Разрешите сохранение данных сайта и обновите страницу.');
  if (!response.ok) throw new Error('Не удалось получить результат. Проверьте соединение и обновите страницу.');
  return response.json();
}
async function run(action,params={}){
  if(busy)return;
  busy=true;
  $('message').hidden=true;
  $('openGift').disabled=true;
  try{
    const result=await request(action,params);
    state=result;
    anchor=performance.now();
    syncError=false;
    drawAwards(result.awards);
    if(action==='answer'&&result.feedback){explain(result.feedback);return;}
    if(action==='open'&&result.today&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      $('art').classList.add('opening');
      await pause(435);
      $('art').classList.remove('opening');
      decorate(result.phase==='win');
      await pause(755);
    }
    render();
  }catch(error){
    syncError=true;
    $('message').querySelector('span').textContent=error.name==='Error' ? error.message : 'Не удалось связаться с игрой. Попробуйте ещё раз.';
    $('message').hidden=false;
    $('message').scrollIntoView({block:'nearest'});
  }finally{busy=false;$('openGift').disabled=false;}
}
function tick(){
  if(!state||syncError)return;
  const seconds=Math.max(0,Math.ceil((state.reset-state.now-(performance.now()-anchor))/1000));
  if(!seconds&&!busy){run('status');return;}
  if(!$('reset').hidden)$('clock').textContent=[Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
}
$('start').onclick=()=>run('start');
$('next').onclick=()=>{if(!busy)render();};
$('retry').onclick=()=>run('status');
$('openGift').onclick=()=>run('open',{roundId:state.roundId});
switchTab();
window.addEventListener('hashchange', () => {
  switchTab();
  if (!$('awards').hidden && state?.awards.some(gift => gift.code) && $('feedback').hidden) run('status');
});
setInterval(tick,500);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!busy&&(!state||state.phase!=='play'||$('gamePanel').hidden||syncError))run('status');});
window.addEventListener('pageshow',event=>{if(event.persisted)run('status');});
run('status');
