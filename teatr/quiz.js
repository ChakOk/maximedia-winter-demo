// Только для репетиции в редакторе и статического демо. В публикацию на сервере этот блок не попадает.
function rehearsal(data,action,params){
  const key='maximedia-newyear-demo-v1';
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
const data={"demo":true,"standalone":true,"pass":4,"values":{"heading":"Секрет под ёлкой","theatre":"Городской драматический театр Нижневартовска","chance":"17","pickup":"Покажите организатору секретный код. Сохраните его до получения сертификата."},"bank":[[["Ёлка","На нижней ветке висят три шара. Золотой правее синего, а красный левее синего.","Какой шар посередине?",["Синий","Золотой","Красный"],"Слева направо висят красный, синий и золотой шары."],["Ёлка","На каждой из четырёх веток по две шишки и одному стеклянному домику. Одну шишку сняли.","Сколько украшений осталось на этих ветках?",["11","7","9"],"Четыре ветки по три игрушки дают двенадцать. Одну сняли."],["Ёлка","Гирлянда повторяет узор из трёх огней. Сначала белый, затем два красных.","Какого цвета десятый огонёк?",["Белого","Красного","Огонёк погас"],"Девять огней составляют три полных узора. Десятый начинает новый."],["Ёлка","На ёлке поровну звёзд и шаров. С неё сняли две звезды и повесили один шар.","На сколько шаров теперь больше, чем звёзд?",["На три","На один","На два"],"Две снятые звезды и один новый шар увеличили разницу на три."]],[["Зимняя почта","Снегурочка спрятала слово в первых буквах каждого слова на открытке. «Северное небо еле горит».","Что зашифровано?",["СНЕГ","СЛЕД","СВЕТ"],"Северное, небо, еле, горит. Первые буквы образуют слово «СНЕГ»."],["Зимняя почта","Дед Мороз получил письма из трёх городов. Письмо из Тюмени пришло раньше сургутского, а из Нижневартовска — раньше тюменского.","Откуда пришло второе письмо?",["Из Тюмени","Из Сургута","Из Нижневартовска"],"Первым пришло письмо из Нижневартовска, вторым из Тюмени, последним из Сургута."],["Зимняя почта","У почтальона шесть открыток. Каждую вторую он украсил снежинкой, каждую третью — звездой. Счёт начинается с единицы.","На скольких открытках есть оба рисунка?",["На одной","На двух","На трёх"],"Снежинки на второй, четвёртой и шестой. Звёзды на третьей и шестой. Совпадение одно."],["Зимняя почта","У окошка три конверта. Белый лежит над зелёным, а синий под зелёным. Дед Мороз берёт два верхних.","Какой конверт останется?",["Синий","Белый","Зелёный"],"Сверху белый, под ним зелёный, внизу синий."]],[["На катке","Саша, Маша и Коля пришли на каток в разное время. Саша пришёл после Маши, но первым вышел на лёд. Коля пришёл последним.","Кто первым пришёл на каток?",["Маша","Саша","Коля"],"Саша первым вышел на лёд, а раньше всех пришла Маша."],["На катке","Каждый круг занимает три минуты. После двух кругов вы отдыхали четыре минуты и проехали ещё один круг.","Сколько минут прошло с начала катания?",["13 минут","10 минут","16 минут"],"Три круга заняли девять минут, отдых ещё четыре."],["На катке","На льду восемь человек. Две пары ушли за какао, а на лёд вышли трое друзей.","Сколько человек теперь на льду?",["Семь","Девять","Пять"],"Ушли четыре человека, пришли трое. Получается семь."],["На катке","Номера шкафчиков идут слева направо по нечётным числам. У вас шкафчик № 7. Шкафчик друга на две позиции правее.","Какой у него номер?",["11","9","13"],"Сразу за седьмым идёт девятый, затем одиннадцатый."]],[["Подарки","В красной, синей и белой коробках лежат по одной игрушке — мишка, поезд и мяч. Поезд в синей. Мишка не в красной.","Где мяч?",["В красной","В белой","В синей"],"Поезд в синей, мишке остаётся белая. Мяч в красной."],["Подарки","У трёх коробок неверные подписи «Шарф», «Шапка», «Варежки». В коробке «Шапка» лежат варежки. Все три подарка разные.","Что в коробке «Шарф»?",["Шапка","Варежки","Шарф"],"Шарф не может лежать под верной подписью, а варежки уже нашлись. Остаётся шапка."],["Подарки","На упаковку двух одинаковых подарков ушло три метра ленты. Осталось ещё шесть метров.","Сколько таких же подарков можно упаковать оставшейся лентой?",["Четыре","Три","Шесть"],"Ленты осталось вдвое больше, чем ушло на два подарка. Значит, хватит на четыре."],["Подарки","В мешке три золотые и две красные звёздочки. Вы достаёте их по одной, не глядя и не возвращая.","Сколько нужно достать, чтобы точно получить хотя бы одну золотую?",["Три","Две","Четыре"],"Первыми могут попасться обе красные. Третья тогда точно золотая."]],[["До полуночи","За 17 минут до Нового года зажгли гирлянду. Через девять минут за окном начался снегопад.","Сколько минут оставалось до полуночи?",["8 минут","9 минут","6 минут"],"Из семнадцати минут прошло девять, осталось восемь."],["До полуночи","Праздничные часы спешат на семь минут. На циферблате уже 00:04 первого января.","Который час на самом деле?",["23:57","00:11","23:53"],"Вычитаем семь минут. До настоящей полуночи ещё три минуты."],["До полуночи","Три удара праздничного колокола занимают четыре секунды от первого удара до последнего. Промежутки одинаковые.","Сколько времени пройдёт от первого до шестого удара?",["10 секунд","12 секунд","8 секунд"],"Между тремя ударами два промежутка по две секунды. Между шестью — пять."],["До полуночи","Снежная сказка началась в 23:38. Первая часть длится 12 минут, вторая — 15. Между ними нет перерыва.","Во сколько закончится сказка?",["00:05","00:15","23:55"],"Первая часть закончится в 23:50, вторая через пятнадцать минут после этого."]]],"orders":[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]};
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
  $('next').scrollIntoView({block:'nearest'});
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
