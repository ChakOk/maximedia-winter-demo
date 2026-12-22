const $ = selector => document.querySelector(selector);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const menu = $('#menu');
function setMenu(open) {
  $('#nav').classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
  menu.querySelector('use').setAttribute('href', open ? '#close' : '#bars');
}
document.addEventListener('click', event => setMenu(menu.contains(event.target) && !$('#nav').classList.contains('open')));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && $('#nav').classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
for (const modal of document.querySelectorAll('dialog')) {
  modal.querySelector('.close').onclick = () => modal.close();
  modal.onclick = event => {
    const rect = modal.getBoundingClientRect();
    if (event.target === modal && (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom)) modal.close();
  };
}
for (const button of document.querySelectorAll('[data-contact]')) {
  button.onclick = () => {
    $('#contact').showModal();
  };
}
$('#source').onclick = () => $('#about').showModal();

const snow = $('.snow');
for (let i=0; i<52; i++) {
  const particle = document.createElement('i');
  const radius = 2 + Math.random()*5;
  Object.assign(particle.style, {
    left: Math.random()*100+'%', width: radius+'px', height: radius+'px',
    animationDelay: -Math.random()*18+'s', animationDuration: 9+Math.random()*14+'s',
    opacity: .34+Math.random()*.55, filter: 'blur('+radius*.16+'px)'
  });
  snow.append(particle);
}

let motionOn = !reducedMotion.matches;
try {
  const saved = localStorage.getItem('nv-motion');
  if (saved !== null) motionOn = saved === 'true';
} catch {}
function setMotion(value) {
  motionOn = value;
  document.documentElement.classList.toggle('moving',value);
  document.documentElement.classList.toggle('still',!value);
  $('#motion').setAttribute('aria-checked',value);
}
setMotion(motionOn);
reducedMotion.addEventListener('change', e => setMotion(!e.matches));
$('#motion').onclick = () => {
  setMotion(!motionOn);
  try { localStorage.setItem('nv-motion',String(motionOn)); } catch {}
};
