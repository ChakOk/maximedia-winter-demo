// Только для репетиции в редакторе и статического демо. В публикацию на сервере этот блок не попадает.
function rehearsal(data,action,params){
  const key='maximedia-newyear-demo-ugra-v2';
  const now=Date.now(),day=Math.floor((now+18000000)/86400000);
  const reset=(day+1)*86400000-18000000;
  let e=data.stored;
  if(data.standalone){
    try{e=JSON.parse(localStorage.getItem(key))||e;}catch{}
  }
  if(e?.day!==day)e=null;
  const rand=n=>Math.floor(Math.random()*n);
  if(!e&&action==='start'){
    e={day,index:0,score:0,pack:data.bank.map(g=>[rand(g.length),rand(data.orders.length)])};
  }
  const state={now,reset,awards:[],phase:'home'};
  if(!e)return state;
  function current(){
    const [n,k]=e.pack[e.index];
    const [scene,story,text,options,why]=data.bank[e.index][n],order=data.orders[k];
    return {scene,story,text,options:order.map(i=>options[i]),correct:order.indexOf(0),why};
  }
  if(action==='answer'&&params.index===e.index&&e.index<5&&params.roundId===day){
    const {correct,why}=current();
    state.feedback={correct,why,choice:params.choice,index:e.index};
    if(correct===params.choice)e.score++;
    e.index++;
  }
  if(action==='open'&&e.index===5&&e.score>=data.pass&&!e.opened&&params.roundId===day){
    e.opened=true;
    e.win=rand(100)<Number(data.values.chance);
  }
  data.stored=e;
  if(data.standalone){
    try{localStorage.setItem(key,JSON.stringify(e));}catch{}
  }
  Object.assign(state,{index:e.index,score:e.score,roundId:day});
  if(e.index<5)return {...state,phase:'play',question:current()};
  if(e.score<data.pass)return {...state,phase:'fail'};
  return {...state,phase:e.opened?(e.win?'win':'miss'):'gift'};
};
(()=>{
'use strict';
const data={"demo":true,"standalone":true,"pass":4,"values":{"heading":"Секрет под ёлкой","theatre":"Городской драматический театр Нижневартовска","chance":"17","pickup":"Покажите организатору секретный код. Сохраните его до получения сертификата."},"bank":[[["Нижневартовск","Представьте прогулку по городской набережной.","Какая река перед вами?",["Обь","Иртыш","Тобол"],"Нижневартовск стоит на правом берегу Оби, ниже того места, где в неё впадает Вах."],["Нижневартовск","Вспомним летние концерты и гулянья в пору белых ночей.","Как называется этот городской фестиваль?",["«Самотлорские ночи»","«Огни Иртыша»","«Северное сияние»"],"Полное название «Самотлорских ночей» объединяет искусство, труд и спорт."],["Нижневартовск","На въезде в город стоит монумент «Покорителям Самотлора».","Как горожане ласково называют фигуру рабочего?",["Алёша","Степан","Ваня"],"У Алёши в одной руке факел, в другой — молот геологоразведчика."],["Нижневартовск","Вспомните матчи нижневартовской команды.","В каком виде спорта выступает «Югра-Самотлор»?",["В волейболе","В хоккее","В баскетболе"],"«Югра-Самотлор» — мужская волейбольная команда из Нижневартовска."],["Нижневартовск","В центре города от улицы Мира можно пройти по бульвару к воде.","К какому озеру ведёт эта прогулка?",["К Комсомольскому","К Голубому","К Кедровому"],"Комсомольский бульвар ведёт от улицы Мира к одноимённому озеру."],["Нижневартовск","Знаменитое нефтяное месторождение рядом с городом назвали в честь озера.","Как называется это озеро?",["Самотлор","Эмтор","Кедровое"],"В мае 1965 года у озера Самотлор забил первый нефтяной фонтан."]],[["Ханты-Мансийск","На открытках из Югры часто можно увидеть красный арочный мост.","Как его прозвали за изогнутый силуэт?",["«Красный дракон»","«Красный парус»","«Красный лебедь»"],"Арки напоминают спину дракона, а цвет названию дали металлические конструкции."],["Ханты-Мансийск","У подножия холма в Археопарке застыло в бронзе целое семейство древних животных.","Чьи длинные бивни видны издалека?",["Мамонтов","Моржей","Саблезубых тигров"],"Композиция «Мамонты» выглядит так, будто стадо только что вышло из леса."],["Ханты-Мансийск","Вспомните зимние телетрансляции из Ханты-Мансийска. Спортсмены выходят на огневой рубеж.","По какому виду спорта проходят эти соревнования?",["В биатлоне","В слаломе","В лыжном двоеборье"],"В центре имени Филипенко проходили этапы Кубка мира по биатлону."],["Ханты-Мансийск","В музее под открытым небом «Торум Маа» можно увидеть традиционные жилища северян.","О жизни каких народов рассказывает музей?",["Ханты и манси","Бурят и тувинцев","Карелов и вепсов"],"Ханты и манси также известны под общим названием «обские угры»."],["Ханты-Мансийск","На улице Лопарева есть спортивная академия. Для турнира в её зале расставляют столы с досками и часами.","В какую игру они играют?",["В шахматы","В домино","В нарды"],"Югорская шахматная академия открылась в Ханты-Мансийске в 2010 году."],["Ханты-Мансийск","Город стоит у одной из двух больших рек Югры. Чуть дальше по течению эта река впадает в Обь.","Какая река протекает у Ханты-Мансийска?",["Иртыш","Вах","Томь"],"Город расположен на правом берегу Иртыша, недалеко от его слияния с Обью."]],[["Нижневартовск","В начале прошлого века у здешней пристани останавливались пароходы.","Каким топливом здесь пополняли запасы?",["Дровами","Каменным углём","Торфом"],"В начале XX века на берегу Оби здесь заготавливали дрова для проходящих пароходов."],["Нижневартовск","Когда город только строился, на этой улице выросли деревянные двухэтажки.","Как называлась первая улица Нижневартовска?",["Пионерская","Мира","Дружбы Народов"],"Первой улицей Нижневартовска стала Пионерская."],["Нижневартовск","В 1972 году рабочий посёлок Нижневартовский стал городом.","В каком месяце у Нижневартовска день рождения?",["В марте","В июне","В сентябре"],"Указ о присвоении статуса города вышел 9 марта 1972 года."],["Нижневартовск","Он окончил школу № 12 в Нижневартовске. В честь его полёта в городе появился сквер Космонавтов.","Как зовут нашего земляка?",["Сергей Рыжиков","Алексей Леонов","Герман Титов"],"Сергей Рыжиков стал 121-м космонавтом России."],["Нижневартовск","У городского драмтеатра всё началось с небольшой студии Натальи Наумовой.","Как называлась эта студия?",["«Скворешник»","«Современник»","«Мастерская»"],"В 1985 году Наталья Наумова создала «Скворешник». Из студии вырос городской драмтеатр."],["Нижневартовск","Весной 1965 года из разведочной скважины у Самотлора ударил фонтан.","Что тогда нашли геологи?",["Нефть","Природный газ","Минеральную воду"],"29 мая 1965 года из экспедиции передали радиограмму о первом нефтяном фонтане Самотлора."]],[["Ханты-Мансийск","Когда-то здесь было село. Со временем оно вошло в состав Ханты-Мансийска.","Как называется этот старый район города?",["Самарово","Луговое","Берёзово"],"В 1950 году Ханты-Мансийск стал городом, а село Самарово вошло в его состав."],["Ханты-Мансийск","На картах 1930-х годов у будущей столицы Югры было другое название.","Как тогда назывался посёлок?",["Остяко-Вогульск","Усть-Иртышск","Югорск"],"Посёлок Остяко-Вогульск получил название Ханты-Мансийск в 1940 году."],["Ханты-Мансийск","Перед центром «Югра-Классик» установили памятник актёру, который помог создать фестиваль «Дух огня».","Кому посвящён памятник?",["Александру Абдулову","Андрею Миронову","Юрию Никулину"],"Александр Абдулов был одним из основателей и художественным руководителем фестиваля."],["Ханты-Мансийск","Тропинки этого природного парка проходят прямо по городской тайге.","Как называется парк?",["«Самаровский чугас»","«Сибирские Увалы»","«Лосиный остров»"],"«Самаровский чугас» охраняет леса в районе слияния Оби и Иртыша."],["Ханты-Мансийск","У музея геологии, нефти и газа стоит памятник из гранита и стекла.","Как называется этот памятник первопроходцам Югры?",["«Кристалл»","«Капля нефти»","«Полярная звезда»"],"Внутри «Кристалла» находится оптическая жидкость."],["Ханты-Мансийск","В Ханты-Мансийск приезжают режиссёры, чтобы показать зрителям свои первые фильмы.","Как называется этот кинофестиваль?",["«Дух огня»","«Кинотавр»","«Золотой орёл»"],"Международный фестиваль «Дух огня» знакомит зрителей с дебютами в кино."]],[["Новогоднее кино","В «Иронии судьбы» Женя Лукашин собирался отмечать праздник в Москве.","В какой город он по ошибке улетел?",["В Ленинград","В Минск","В Киев"],"В Ленинграде Женя попал в квартиру Нади. Новогоднюю комедию снял Эльдар Рязанов."],["Новогоднее кино","Вспомните Леночку Крылову и песню «Пять минут» из «Карнавальной ночи».","Какая актриса исполнила эту роль?",["Людмила Гурченко","Надежда Румянцева","Алиса Фрейндлих"],"Людмила Гурченко сыграла Леночку и сама спела «Пять минут»."],["Новогодние традиции","Когда-то в России новый год начинался в сентябре.","Кто перенёс начало года на 1 января?",["Пётр I","Иван Грозный","Александр II"],"По указу Петра I 1700 год встретили 1 января. Дома велели украсить хвойными ветками."],["Новогодние традиции","Дети со всей страны пишут Деду Морозу письма в Вологодскую область.","Какой город они указывают на конверте?",["Великий Устюг","Великий Новгород","Ростов Великий"],"Под Великим Устюгом находится вотчина Деда Мороза."],["Новогодние традиции","Дед Мороз принимает гостей под Великим Устюгом. У его внучки своя резиденция на Волге.","Где находится резиденция Снегурочки?",["В Костроме","В Самаре","В Казани"],"Кострому со Снегурочкой связывает и пьеса Александра Островского. Он написал её в усадьбе Щелыково."],["Новогоднее кино","В «Карнавальной ночи» на праздничную сцену выходит лектор. Он рассуждает о жизни на другой планете.","О какой планете шла речь?",["О Марсе","О Венере","О Юпитере"],"О жизни на Марсе рассуждал герой Сергея Филиппова."]]],"orders":[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]};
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
$('demo').hidden=!data.demo;
function values(fields){
  data.values={...data.values,...fields};
  for(const name of ['heading','theatre','pickup'])$(name).textContent=data.values[name];
  document.title=data.values.heading||'Новогодняя викторина';
}
values(data.values);
$('condition').textContent=data.demo?'Это демоверсия. Результат показывается для примера, настоящих сертификатов здесь нет.':'Если выиграете, сохраните код и покажите организатору. Не передавайте код другим людям. Чтобы вернуться к результату, сохраните cookie этого сайта.';
$('ruleBtn').onclick=()=>$('rulesDialog').showModal();
$('rulesDialog').querySelector('button').onclick=()=>$('rulesDialog').close();
$('rulesDialog').onclick=e=>{if(e.target===$('rulesDialog')&&e.clientX!==0){
  const b=e.target.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)e.target.close();
}};
function drawAwards(list){
  $('awards').hidden=!list.length;
  $('prizes').replaceChildren();
  for(const prize of [...list].reverse()){
    const article=document.createElement('article');
    article.textContent=date(prize.at)+(prize.redeemed?' · Сертификат выдан':' · Секретный код');
    if(prize.code){
      const code=document.createElement('code');
      code.textContent=prize.code.toUpperCase().match(/.{4}/g).join('-');
      article.append(code);
    }
    $('prizes').append(article);
  }
  $('pickup').hidden=!list.some(w=>w.code);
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
function render(){
  const {phase,score,end,reset}=state;
  window.scrollTo(0,0);
  $('start').disabled=false;
  $('presentation').hidden=phase==='play';
  $('play').hidden=phase!=='play';
  $('intro').hidden=phase!=='home';
  $('result').hidden=phase==='home'||phase==='play';
  $('openGift').hidden=phase!=='gift';
  $('reset').hidden=!['win','miss','fail'].includes(phase)||reset>=end;
  if(phase==='win'||phase==='miss')decorate(phase==='win');
  else $('art').classList.remove('unwrapped');
  $('schedule').textContent=end?'Игра по '+date(end-1)+' включительно':'Новогодняя игра · Нижневартовск';
  drawAwards(phase==='play'?[]:state.awards);
  if(phase==='play')return showQuestion();
  if(phase==='home')return;
  $('resultLabel').textContent=phase==='closed'?'Новогодняя викторина':'Верных ответов — '+score+' из 5';
  const copy={
    fail:['Попробуйте ещё раз завтра','Для подарка нужно хотя бы четыре верных ответа.'],
    gift:['Вы справились!','Снимите крышку и узнайте, что внутри. Золотая звезда приносит сертификат, снежинка — пожелание.'],
    win:[data.demo?'Золотая звезда!':'Вы выиграли сертификат!',data.demo?'Так выглядит победа. В демоверсии призы не выдаются.':'Сохраните секретный код ниже. Он понадобится для получения сертификата в драмтеатр.'],
    miss:['Сегодня без приза','Внутри снежинка с пожеланием. Пусть в новом году будет больше вечеров с близкими!'],
    closed:['Игра завершена','Спасибо, что встретили Новый год с нами!']
  };
  if(reset>=end&&phase==='fail')copy.fail[0]='Сегодня без подарка';
  $('outcome').textContent=copy[phase][0];
  $('description').textContent=copy[phase][1];
  tick();
}
async function request(action,params){
  return rehearsal(data,action,params);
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
    if(action==='answer'&&result.feedback){explain(result.feedback);return;}
    if(action==='open'&&['win','miss'].includes(result.phase)&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      $('art').classList.add('opening');
      await pause(435);
      $('art').classList.remove('opening');
      decorate(result.phase==='win');
      await pause(755);
    }
    render();
  }catch(error){
    syncError=true;
    $('message').querySelector('span').textContent=error.message;
    $('message').hidden=false;
    $('message').scrollIntoView({block:'nearest'});
  }finally{busy=false;$('openGift').disabled=false;}
}
function tick(){
  if(!state||state.phase==='closed'||syncError)return;
  const seconds=Math.max(0,Math.ceil((state.reset-state.now-(performance.now()-anchor))/1000));
  if(!seconds&&!busy){run('status');return;}
  if(!$('reset').hidden)$('clock').textContent=[Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
}
$('start').onclick=()=>run('start');
$('next').onclick=()=>{if(!busy)render();};
$('retry').onclick=()=>run('status');
$('openGift').onclick=()=>run('open',{roundId:state.roundId});
setInterval(tick,500);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!busy)run('status');});
window.addEventListener('pageshow',event=>{if(event.persisted)run('status');});
run('status');
})();
