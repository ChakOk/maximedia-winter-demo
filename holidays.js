// Объявление о каникулах. Границы показа по времени Нижневартовска.
(() => {
  const starts = Date.parse('2026-12-24T00:00:00+05:00');
  const ends = Date.parse('2027-01-11T00:00:00+05:00');
  if (Date.now() < starts || Date.now() >= ends) return;
  // Возврат из игры ведёт сразу к карточке, без повторного объявления.
  if (location.hash === '#offers' && document.referrer.startsWith(new URL('teatr/', document.baseURI).href)) return;
  if (!window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;

  const host = document.createElement('div');
  host.id = 'holiday-notice';
  const root = host.attachShadow({mode: 'open'});
  root.innerHTML = `<style>
    :host{all:initial}
    *{box-sizing:border-box}
    dialog{margin:0;padding:0;position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;overflow-x:hidden;overscroll-behavior:contain;border:0;background:transparent;color:#fff3d4;font:600 16px/1.45 Manrope,system-ui,sans-serif}
    dialog::backdrop{background:rgba(22,12,24,.38);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}
    .stage{display:grid;place-items:center;min-height:100vh;padding:62px 0 11vh;overflow:hidden}
    .hanger{position:relative;width:min(87vw,438px);animation:drop 1.65s both;transform-origin:50% -23vh}
    @keyframes drop{
      0%{transform:translateY(calc(-65vh - 100%)) rotate(-4deg);animation-timing-function:cubic-bezier(.49,0,.8,.42)}
      32%{transform:translateY(16px) rotate(2.6deg);animation-timing-function:ease-out}
      44%{transform:translateY(-13px) rotate(3.2deg);animation-timing-function:ease-in-out}
      62%{transform:translateY(4px) rotate(-1.65deg);animation-timing-function:ease-in-out}
      80%{transform:translateY(-2px) rotate(.6deg);animation-timing-function:ease-in-out}
      100%{transform:none}
    }
    .leaving .hanger{animation:lift .32s ease-in both}
    @keyframes lift{20%{transform:translateY(10px) rotate(-1deg)}100%{transform:translateY(calc(-60vh - 100%)) rotate(3deg)}}
    .board{
      position:relative;text-align:center;padding:56px 9% 34px;border-radius:26px;
      background:radial-gradient(ellipse at 50% 20%,#e241293d,transparent 71%),
        repeating-linear-gradient(178deg,#48000a12 0px,transparent 1px 5px,#ffe0b509 6px,transparent 7px 10px),
        linear-gradient(123deg,#81111e,#b12328 36%,#9c1420 72%,#730f1d);
      border:1px solid #61141a;
      box-shadow:inset 0 2px 3px #f9b580b0,inset 0 -3px 4px #4e020e99,inset 0 0 38px #3a050950,0 6px 0 #65121b,0 9px 0 #481017,0 30px 42px -10px #1f07177a,0 8px 14px #20000855;
    }
    .board::before,.board::after{content:'';position:absolute;inset:10px;border:1.5px solid #f6c880a6;border-radius:17px;pointer-events:none}
    .board::after{inset:14px;border:1px solid #f7c28c57;border-radius:13px}
    .eye{position:absolute;width:25px;height:25px;top:15px;left:calc(21% - 12px);border-radius:50%;
      background:linear-gradient(140deg,#9d5a26 4%,#ffe4a0 33%,#c88a43 50%,#8c491b 75%,#f8c369);
      box-shadow:0 2px 3px #330512bb,inset 0 1px 1px #fff3cf}
    .eye.right{left:calc(79% - 12px)}
    .eye::before,.eye::after{content:'';position:absolute}
    .eye::before{inset:5px;border-radius:50%;background:#3d1c17;box-shadow:0 1px 1px #ffd486}
    .eye::after{bottom:8px;left:7px;width:11px;height:120vh;border-radius:0 0 5px 5px;
      background:linear-gradient(90deg,#2c110679,#ffecca44 33%,transparent 55%,#3818038c),
        repeating-linear-gradient(31deg,#5b391c 0,#bea06f 1px,#e6ca94 2px,#bc8f59 4px,#916131 6px);
      box-shadow:2px 3px 3px #2610004f}
    .ice{position:absolute;top:-16px;left:-.7%;width:101.4%;filter:drop-shadow(0 3px 2px #31000d45);pointer-events:none}
    .pine{position:absolute;width:54%;height:auto;left:23%;top:0;transform:translateY(-61%);pointer-events:none;filter:drop-shadow(0 4px 3px #1d100869)}
    button{cursor:pointer;touch-action:manipulation;transition:transform .18s,background .18s}
    button:active{transform:scale(.96)}
    button:focus-visible{outline:3px solid white;outline-offset:3px}
    #close{width:44px;height:44px;position:absolute;top:15px;right:13px;display:grid;place-items:center;border:0;border-radius:50%;background:transparent;color:#ffe9ce}
    #close:hover{background:#ffefd327}
    .ornament{height:30px;display:flex;align-items:center;justify-content:center;gap:14px;color:#ffe4a4;margin:0 auto 6px}
    .ornament:before,.ornament:after{content:'';height:1px;width:21%;background:linear-gradient(90deg,transparent,#ffda94)}
    .ornament:after{transform:rotate(180deg)}
    .ornament svg{animation:frost 3.8s 1.25s ease-in-out infinite}
    @keyframes frost{50%{filter:drop-shadow(0 0 4px #ffd864);transform:scale(1.09)}}
    h1{font:670 clamp(32px,10.6vw,54px)/1.14 'Literata Variable',Georgia,serif;letter-spacing:-.043em;margin:0 0 16px;text-shadow:0 3px 1px #630e1d;overflow-wrap:anywhere;text-wrap:balance}
    h1.long{font-size:clamp(23px,6.6vw,33px)}
    strong{display:block;color:#ffdfa0;font-weight:800;font-size:clamp(20px,6.2vw,29px);letter-spacing:-.025em;font-variant-numeric:tabular-nums}
    p{font-size:clamp(15px,4.2vw,18px);font-weight:550;margin:6px auto 24px;color:#fff4e5;overflow-wrap:anywhere;text-wrap:balance;white-space:pre-line}
    #ok{font:800 16px Manrope,system-ui,sans-serif;padding:13px 39px;border:none;border-radius:40px;color:#7e1721;
      background:linear-gradient(#fff5d8,#ffdfa5);box-shadow:inset 0 1px 1px #fff,0 3px 0 #c79252,0 6px 12px #4003174f}
    #ok:hover{background:#fff5da}
    @media (max-height:520px){.stage{padding:42px 0 24px}.board{padding:40px 9% 22px}.ornament{display:none}h1{font-size:34px;margin-bottom:6px}strong{font-size:22px}p{margin:4px auto 14px}}
    @media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}

    .board:focus{outline:none}
  </style>
  <dialog aria-labelledby="title">
    <div class="stage">
      <div class="hanger">
        <article tabindex="-1" autofocus class="board" aria-labelledby="title">
          <svg class="ice" viewBox="0 0 420 55" aria-hidden="true">
            <path fill="#d2e8ee" d="M3 42 Q1 24 11 17 Q18 6 40 9 C70 12 70 0 114 8 Q142 12 183 8 L277 9 Q309 1 345 8 C380 14 399 4 412 21 Q422 35 416 43 Q411 48 406 37 C401 26 399 25 387 26 C372 27 375 37 364 34 S364 22 336 22 Q302 22 271 25 L158 23 Q115 20 85 23 C45 23 72 44 55 42 C46 41 54 28 34 29 Q13 29 12 42 Q7 53 3 42"/>
            <path fill="#fffdf5" d="M4 35 Q0 25 12 14 Q21 6 39 8 C70 10 70 -1 114 6 Q142 10 183 6 L277 7 Q309 -1 345 6 C380 12 401 1 412 18 Q421 29 416 37 Q411 43 406 32 C399 21 399 22 387 22 C372 23 375 33 364 30 S364 18 336 18 Q302 18 271 21 L158 19 Q115 16 85 19 C45 19 72 39 55 38 C46 37 54 24 34 25 Q13 25 12 37 Q6 45 4 35"/>
          </svg>
          <i class="eye"></i><i class="eye right"></i>
          <canvas class="pine" aria-hidden="true" width="720" height="250"></canvas>
          <button id="close" aria-label="Закрыть объявление"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4L16 16M16 4L4 16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>
          <div class="ornament" aria-hidden="true">
            <svg viewBox="-16 -16 32 32" width="31" height="31" stroke="currentColor" fill="none" stroke-width="1.45" stroke-linecap="round">
              <path id="ray" d="M0 0V-14M-4 -10L0 -6L4 -10M-2.5 -13L0 -10.5L2.5 -13"/>
              <use href="#ray" transform="rotate(60)"/><use href="#ray" transform="rotate(120)"/><use href="#ray" transform="rotate(180)"/><use href="#ray" transform="rotate(240)"/><use href="#ray" transform="rotate(300)"/>
            </svg>
          </div>
          <h1 id="title">Каникулы</h1>
          <strong>С 31.12 по 10.01</strong>
          <p>В эти дни офис не работает.</p>
          <button id="ok" type="button">Понятно</button>
        </article>
      </div>
    </div>
  </dialog>`;
  const dialog = root.querySelector('dialog');
  let timer;
  function dismiss() {
    clearTimeout(timer);
    window.removeEventListener('pageshow', checkTime);
    document.removeEventListener('visibilitychange', checkTime);
    dialog.close();
    host.remove();
  }
  function checkTime() {
    clearTimeout(timer);
    const remaining = ends - Date.now();
    if (remaining <= 0) return dismiss();
    timer = setTimeout(checkTime, Math.min(remaining, 3600000));
  }
  function lift() {
    if (dialog.classList.contains('leaving')) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return dismiss();
    dialog.classList.add('leaving');
    setTimeout(dismiss, 330);
  }
  dialog.oncancel = event => {
    event.preventDefault();
    lift();
  };
  dialog.onclick = event => {
    if (!event.target.closest('.board') || event.target.closest('button')) lift();
  };
  window.addEventListener('pageshow', checkTime);
  document.addEventListener('visibilitychange', checkTime);
  document.body.append(host);
  dialog.showModal();
  checkTime();

  // Шрифт нужен только для заголовка во время показа.
  if (window.FontFace) {
    const font = new FontFace('Literata Variable', 'url(assets/literata-cyrillic-wght-normal.woff2)', {weight:'200 900', display:'swap'});
    document.fonts.add(font);
  }

  // Веточки, хвоя и ягоды на верхней кромке таблички.
  const ctx=root.querySelector('canvas').getContext('2d');
  ctx.scale(3,3);ctx.translate(120,49);
  let seed=17;
  function random(){seed=(seed*16807)%2147483647;return seed/2147483647}
  function sprig(x,y,a,len){
    ctx.save();ctx.translate(x,y);ctx.rotate(a);
    ctx.strokeStyle='#5e441e';ctx.lineWidth=1.6;
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(len,0);ctx.stroke();
    const colors=['#092d28','#0c4237','#125849','#1b674f','#387f5d','#679775','#aacaa1'];
    for(let i=0;i<92;i++){
      const t=random(),v=(random()<.5?-1:1),l=(9+random()*11)*(1-.3*t);
      const h=(.13+random()*.72)*v;
      ctx.beginPath();ctx.moveTo(t*len,0);
      ctx.quadraticCurveTo(t*len+l*.38,h*l*.75,t*len+l,h*l);
      ctx.strokeStyle=colors[Math.floor((i/92+random())*3.5)];ctx.lineWidth=.6+random()*.8;ctx.stroke();
    }
    ctx.restore();
  }
  for(const side of [1,-1]){
    ctx.save();ctx.scale(side,1);
    sprig(12,-2,-.12,76);sprig(9,0,-.48,56);sprig(49,-4,.25,40);
    sprig(10,-2,.34,46);sprig(0,-2,-.84,33);sprig(7,4,.02,36);ctx.restore();
  }
  function berry(x,y,r){
    const g=ctx.createRadialGradient(x-r*.35,y-r*.47,0,x,y,r);
    g.addColorStop(0,'#ffb294');g.addColorStop(.28,'#ff482c');g.addColorStop(.8,'#be0d19');g.addColorStop(1,'#750f17');
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();
  }
  for(const args of [[-21,-9,6],[20,-10,5],[-10,3,8],[9,4,8],[0,-9,9],[-1,10,7]])berry(...args);
})();
