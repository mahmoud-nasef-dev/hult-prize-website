window.addEventListener('DOMContentLoaded', () => {
  const hero = document.querySelector('.stage .hero');
  if (!hero) return;
  const slides = [...hero.querySelectorAll('.hero-gallery img')];
  if (slides.length < 2) return;
  const english = document.documentElement.lang === 'en';
  const controls = document.createElement('div');
  controls.className = 'hero-controls';
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', english ? 'Choose a featured image' : 'اختيار صورة الواجهة');
  const title = hero.querySelector('h1');
  const lead = hero.querySelector('.lead');
  const actions = hero.querySelector('.actions');
  const status = hero.querySelector('.status');
  const original = { title: title.innerHTML, lead: lead.textContent, actions: actions.innerHTML };
  const messages = english ? [
    null,
    { heading:'Together, we make it happen.', description:'Meet the students who bring the campus round to life, from welcoming teams to running the event.', action:'Explore the teams', url:'committees.html' },
    { heading:'Your idea starts here.', description:'Build a team and develop a solution for a challenge that matters to your community.', action:'Explore the competition', url:'competition.html' },
    { heading:'From Menoufia to the world.', description:'Our campus brings students together to turn ideas into meaningful projects.', action:'Meet the team', url:'about.html' },
    { heading:'A global stage for ideas.', description:'Discover Hult Prize and the journey from a campus round to a global community.', action:'Explore the competition', url:'competition.html' }
  ] : [
    null,
    { heading:'مع بعض، بنصنع التجربة.', description:'اتعرّف على الطلبة اللي بينظّموا الجولة الجامعية، من استقبال الفرق لحد يوم الفعالية.', action:'اكتشف الأقسام', url:'committees.html' },
    { heading:'فكرتك ليها مكان هنا.', description:'كوّن فريقك وابدأ طوّر حل لمشكلة تهمّ مجتمعك.', action:'اكتشف المسابقة', url:'competition.html' },
    { heading:'من المنوفية للعالم.', description:'من جامعتنا بنجمع طلبة عندهم أفكار وطموح يشتغلوا مع بعض على أثر حقيقي.', action:'إحنا مين؟', url:'about.html' },
    { heading:'فكرة تبدأ رحلة عالمية.', description:'اكتشف هالت برايز ورحلة الفرق من الجولة الجامعية لمجتمع عالمي.', action:'اعرف المسابقة', url:'competition.html' }
  ];
  let index = 0;
  let timer;
  const delay = 3000;
  const buttons = [];
  function show(next) {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle('is-active', i === index));
    const message = messages[index];
    if (!message) {
      title.innerHTML = original.title;
      lead.textContent = original.lead;
      actions.innerHTML = original.actions;
      status.hidden = false;
    } else {
      title.textContent = message.heading;
      lead.textContent = message.description;
      const link = document.createElement('a');
      link.className = 'primary';
      link.href = message.url + '?lang=' + (english ? 'en' : 'ar');
      link.textContent = message.action + (english ? ' →' : ' ←');
      actions.replaceChildren(link);
      status.hidden = true;
    }
    buttons.forEach((button, i) => button.setAttribute('aria-current', String(i === index)));
  }
  function select(next) {
    show(next);
    schedule();
  }
  function arrow(label, symbol, delta) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'hero-arrow';
    button.setAttribute('aria-label', label);
    button.textContent = symbol;
    button.addEventListener('click', () => select(index + delta));
    return button;
  }
  controls.append(arrow(english ? 'Previous image' : 'الصورة السابقة', '‹', -1));
  slides.forEach((slide, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'hero-dot';
    button.setAttribute('aria-label', english ? 'Image ' + (i + 1) : 'الصورة ' + (i + 1));
    button.addEventListener('click', () => select(i));
    buttons.push(button);
    controls.append(button);
  });
  controls.append(arrow(english ? 'Next image' : 'الصورة التالية', '›', 1));
  hero.append(controls);
  show(0);
  function schedule() {
    clearInterval(timer);
    timer = setInterval(() => { if (!document.hidden) show(index + 1); }, delay);
  }
  schedule();
});