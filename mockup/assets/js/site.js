/* ============================================================
   site.js — محرك العرض المشترك
   بيرسم الهيدر/التذييل، وبيقرأ البيانات من site-data.js فقط.
   المنطق: الحالة الفعلية للتسجيل بتتحسب كل مرة (مقارنة مطلقة Date.now()
   بدون أي تحويل بمنطقة زمن الجهاز — توقيت القاهرة للعرض فقط).
   ============================================================ */

/* ---------- أدوات ---------- */
const AR_D = '٠١٢٣٤٥٦٧٨٩';
const arNum = n => String(n).replace(/\d/g, d => AR_D[d]);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function fmtDateCairo(iso){
  return new Date(iso).toLocaleDateString(document.documentElement.lang === 'en' ? 'en-GB' : 'ar-EG', {timeZone:'Africa/Cairo', weekday:'long', day:'numeric', month:'long'});
}
function daysLeft(iso){
  return Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000);
}
/* الحالة الفعلية: لو open والموعد المطلق عدى → closed (FR-05) */
function effectiveStatus(season){
  if (season.status === 'open' && season.deadline && Date.now() >= new Date(season.deadline).getTime()) return 'closed';
  return season.status;
}

/* زر مشروط: مبيظهرش غير لما الرابط الرسمي موجود */
function gatedBtn(label, url, cls){
  url = webUrl(url);
  if (!url) return '';
  const external = /^https?:\/\//.test(url);
  return `<a class="${cls}" href="${esc(url)}"${external ? ' target="_blank" rel="noopener"' : ''}>${esc(label)} <span class="arrow">←</span></a>`;
}
/* بند معلومة مع حالة «هتتعلن قريب» */
function infoRow(icon, label, value){
  const v = value ? esc(value)
    : `<span class="pending">التفاصيل هتتعلن قريب</span>`;
  return `<div class="meta-row"><span class="ico">${icon}</span><div><b style="font-weight:600">${esc(label)}:</b> ${v}</div></div>`;
}
function demoBadge(){
  return SITE.demoMode ? '<span class="chip demo">بيانات تجريبية</span>' : '';
}

/* ---------- الهيدر والتذييل ---------- */
function renderChrome(){
  const page = document.body.dataset.page;
  const items = [
    ['home','الرئيسية'], ['about','إحنا مين؟'], ['competition','المسابقة'],
    ['committees','الأقسام'], ['events','الفعاليات']
  ];
  document.getElementById('site-header').innerHTML = `
    <a href="${PAGES.home}" style="display:flex;align-items:center;gap:10px;text-decoration:none">
      <img class="logo" src="assets/logo.jpg" alt=""><img class="university-mark" src="assets/media/mnu.webp" alt="" width="42" height="42" referrerpolicy="no-referrer" onerror="this.hidden=true">
      <span class="brand"><b>EF Hult Prize</b><span>جامعة المنوفية الأهلية</span></span>
    </a>
    <span class="spacer"></span>
    <div data-language-picker></div>
    <button class="iconbtn" id="menu-btn" aria-label="القائمة" aria-expanded="false">☰</button>
    <nav class="menu-panel" id="menu-panel" aria-label="التنقل الرئيسي">
      ${items.map(([k, l]) =>
        `<a href="${PAGES[k]}" ${page===k ? 'aria-current="page"' : ''}>${l}<span class="arrow">←</span></a>`).join('')}
      <a href="#site-footer">تواصل<span class="arrow">←</span></a>
    </nav>`;

  const footerContact = document.getElementById('footer-contact');
  if (footerContact) footerContact.href = contactUrl();
  /* القائمة */
  const menuBtn = document.getElementById('menu-btn');
  const panel = document.getElementById('menu-panel');
  menuBtn.addEventListener('click', () => {
    const open = panel.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? '✕' : '☰';
  });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && panel.classList.contains('open')){
      panel.classList.remove('open');
      menuBtn.setAttribute('aria-expanded','false');
      menuBtn.textContent = '☰'; menuBtn.focus();
    }
  });
  panel.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    panel.classList.remove('open'); menuBtn.setAttribute('aria-expanded','false'); menuBtn.textContent = '☰';
  }));

}

/* ---------- مكوّنات الحالة ---------- */
function statusChip(st){
  if (st === 'open')   return '<span class="chip"><span class="dot"></span>التسجيل مفتوح</span>';
  if (st === 'closed') return '<span class="chip closed"><span class="dot"></span>التسجيل مغلق</span>';
  return '<span class="chip warn"><span class="dot"></span>موعد التسجيل لسه هيتعلن</span>';
}
function deadlineLine(st){
  const s = SITE.season;
  if (st !== 'open'){
    if (st === 'closed' && s.deadline) return `<div class="deadline unannounced">انتهى موعد التسجيل يوم ${esc(fmtDateCairo(s.deadline))}</div>`;
    if (st === 'closed') return '<div class="deadline unannounced">تابعنا لتحديثات المرحلة الجاية</div>';
    return '';
  }
  if (s.deadline){
    const d = daysLeft(s.deadline);
    const days = arNum(Math.max(d,0)) + ' ' + (d===1?'يوم':'أيام');
    return `<div class="deadline">📅 آخر موعد للتسجيل: ${esc(fmtDateCairo(s.deadline))} — <b>باقي ${days}</b></div>`;
  }
  return '';
}
/* إجراء التقديم الأساسي حسب الحالة (FR-01) */
/* مسارا الافتتاحية: اكتشاف المسابقة أو الانضمام للتنظيم */
function heroActions(){
  return `<a class="btn btn-primary" href="${PAGES.competition}">اكتشف المسابقة <span class="arrow">←</span></a>
          <a class="hero-link" href="${PAGES.committees}">انضم للتنظيم <span class="arrow">←</span></a>`;
}
function primaryAction(st){
  if (st === 'open' && webUrl(SITE.season.registerUrl))
    return `<a class="btn btn-primary" href="${esc(webUrl(SITE.season.registerUrl))}">سجّل فريقك <span class="arrow">←</span></a>`;
  if (st === 'open')
    return `<a class="btn btn-primary" href="${PAGES.competition}">سجّل فريقك <span class="arrow">←</span></a>
            <div class="pending" style="margin-top:8px">رابط التقديم الرسمي هيتعلن قريب — تابعونا</div>`;
  return `<div class="pending" style="margin-top:2px">موعد التسجيل لسه هيتعلن — تابعونا للإعلان الرسمي</div>
          <a class="btn btn-outline" href="${esc(contactUrl())}" style="margin-top:10px">اسأل اللجنة</a>`;
}
function barContent(st){
  if (st === 'open'){
    const s = SITE.season;
    let meta = 'التقديم متاح — آخر موعد لم يُعلن';
    if (s.deadline){
      const d = daysLeft(s.deadline);
      meta = 'باقي ' + arNum(Math.max(d,0)) + ' ' + (d===1?'يوم':'أيام') + ' — ' + fmtDateCairo(s.deadline);
    }
    const cta = webUrl(s.registerUrl)
      ? `<a class="mini-btn" href="${esc(webUrl(s.registerUrl))}">سجّل فريقك</a>`
      : `<a class="mini-btn" href="${PAGES.competition}">سجّل فريقك</a>`;
    return {b:'التسجيل مفتوح', m:meta, cta};
  }
  if (st === 'closed') return {b:'التسجيل مغلق', m:'الخطوات اللاحقة هتُعلن هنا',
    cta:`<a class="mini-btn ghost" href="${PAGES.competition}">اعرف إزاي تشارك</a>`};
  return {b:'موعد التسجيل لسه هيتعلن', m:'الخطوات المتاحة والتواصل مفتوحين',
    cta:`<a class="mini-btn ghost" href="${PAGES.competition}">اكتشف المسابقة</a>`};
}
/* شريط سفلي: يظهر بعد ما زر الصفحة الأساسي يعدي فوق الحافة العلوية */
function mountStickyBar(st){
  const bar = document.getElementById('sticky-bar');
  if (!bar) return;
  const c = barContent(st);
  bar.innerHTML = `<div class="status"><b>${c.b}</b><span>${esc(c.m)}</span></div>${c.cta}`;
  let ticking = false;
  const update = () => {
    ticking = false;
    const anchor = document.querySelector('[data-bar-anchor]');
    if (!anchor) return;
    const show = anchor.getBoundingClientRect().bottom < 0;
    bar.classList.toggle('visible', show);
    bar.setAttribute('aria-hidden', String(!show));
  };
  const tick = () => { if (!ticking){ ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', tick, {passive:true});
  addEventListener('resize', tick);
  update();
}

/* ---------- الفعاليات ---------- */
function allEvents(){
  return [...SITE.events.real, ...SITE.events.demo];
}
function eventChip(st){
  const map = {
    upcoming:  ['info','مؤكدة'],
    postponed: ['warn','مؤجلة'],
    cancelled: ['closed','ملغاة'],
    past:      ['','انتهت'],
    full:      ['warn','اكتمل العدد']
  };
  const [cls, label] = map[st] || map.upcoming;
  const dot = cls ? `<span class="dot"></span>` : '';
  return `<span class="chip ${cls}">${dot}${label}</span>`;
}
function eventCard(ev){
  const upcoming = ev.status === 'upcoming';
  return `
  <a class="card card-link" href="${PAGES.event}${esc(ev.slug)}">
    <article class="event-card">
      ${ev.poster ? `<img class="event-poster-thumb" src="${esc(ev.poster)}" alt="${esc(ev.title)}">` : (ev.day && ev.day !== '—' ? `<div class="date-badge"><b>${esc(ev.day)}</b><span>${esc(ev.month)}</span></div>` : '')}
      <div class="event-info">
        ${eventChip(ev.status)} ${SITE.events.demo.includes(ev) ? demoBadge() : ''}
        <h3>${esc(ev.title)}</h3>
        ${ev.dateISO ? `<p class="meta">🕐 ${esc(ev.dateLabel || fmtDateCairo(ev.dateISO))}</p>` : ''}
        ${ev.time ? `<p class="meta">🕐 ${esc(ev.time)} — بتوقيت القاهرة</p>` : ''}
        ${ev.place ? `<p class="meta">📍 ${esc(ev.place)}</p>` : ''}
        ${ev.changed ? `<p class="meta" style="color:var(--s-warn-txt); font-weight:600">⚠ ${esc(ev.changed)}</p>` : ''}
      </div>
    </article>
  </a>`;
}
/* أقرب فعالية قادمة مؤكدة — المؤجلة بلا بديل بتخرج من الاختيار */


/* ---------- اللجان والأعضاء ---------- */
function allCommittees(){ return [...SITE.committees.demo, ...SITE.committees.real]; }
function memberInitials(name){
  const displayName = document.documentElement.lang === 'en' ? (englishCopy[name] || name) : name;
  return displayName.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('');
}
function allMembers(){ return [...SITE.members.demo, ...SITE.members.real]; }
function committeeBySlug(slug){ return allCommittees().find(c => c.slug === slug); }
function memberBySlug(slug){ return allMembers().find(m => m.slug === slug); }

function joinStateLine(join){
  if (join == null) return '<span class="chip">موعد التطوع لم يُعلن</span>';
  if (join === 'open')  return '<span class="chip"><span class="dot"></span>التطوع مفتوح</span>';
  if (join === 'closed')return '<span class="chip closed"><span class="dot"></span>التطوع مغلق حاليًا</span>';
  return '<span class="chip warn"><span class="dot"></span>التطوع هيتفتح قريب</span>';
}
function memberCard(m, showCommittees){
  const initials = memberInitials(m.name);
  const roles = showCommittees && m.committees
    ? m.committees.map(r => esc(roleIn(r))).join(' · ') : '';
  return `
  <a class="card card-link" href="${PAGES.member}${esc(m.slug)}">
    <article class="member-card">
      <div class="avatar">${m.photo ? `<img src="${esc(m.photo)}" alt="">` : esc(initials)}</div>
      <div class="member-info">
        ${demoBadge()}
        <h3 style="margin-top:4px">${esc(m.name)}</h3>
        ${roles ? `<div class="role">${roles}</div>` : ''}
      </div>
    </article>
  </a>`;
}
function roleIn(rel){
  const c = committeeBySlug(rel.slug);
  return (c ? c.name : rel.slug) + (rel.role ? ' — ' + rel.role : '');
}
function membersOfCommittee(slug){
  return allMembers().filter(m => m.published && (m.committees||[]).some(r => r.slug === slug));
}

/* ---------- الصفحات ---------- */
function pageHome(){
  const st = effectiveStatus(SITE.season);
  document.getElementById('hero-state').innerHTML = statusChip(st) + deadlineLine(st);
  document.getElementById('hero-actions').innerHTML = heroActions(st);
  /* أقرب موعد */
  const ev = nextConfirmedEvent();
  document.getElementById('event-slot').innerHTML = ev ? eventCard(ev) : `
    <div class="notice warn"><span class="ico">⏳</span>
      <div><b>لم يُعلن موعد فعالية قادمة</b>
      <p>أول ما تعتمد اللجنة فعالية هتلاقيها هنا بالتاريخ والمكان والحالة.</p>
      <a href="${PAGES.events}">شوف جدول الفعاليات <span class="arrow">←</span></a></div>
    </div>`;
  /* المسارات */
  const tState = document.getElementById('team-state');
  const tCta = document.getElementById('team-cta');
  if (st === 'open'){
    tState.textContent = 'التسجيل مفتوح';
    tCta.className = 'btn-card primary';
    tCta.innerHTML = `سجّل فريقك <span class="arrow">←</span>`;
    tCta.href = webUrl(SITE.season.registerUrl) || PAGES.competition;
  } else {
    tState.textContent = st === 'closed' ? 'التسجيل مغلق' : 'موعد التسجيل لسه هيتعلن';
    tCta.className = 'btn-card outline';
    tCta.innerHTML = `اعرف إزاي تشارك <span class="arrow">←</span>`;
    tCta.href = PAGES.competition;
  }
  document.getElementById('vol-state').textContent =
    SITE.volunteer.join === 'open' ? 'التطوع مفتوح' :
    SITE.volunteer.join === 'closed' ? 'التطوع مغلق حاليًا' : 'التطوع هيتفتح قريب';
  /* رحلة المسابقة */
  const regOpen = st === 'open';
  document.getElementById('timeline').innerHTML = SITE.steps.map((s, i) => {
    const act = (s.whenRegOpen && !regOpen) ? '' :
      (/^[\w-]+\.html(?:#[\w-]+)?$/.test(s.href) ? `<a class="step-link" href="${esc(s.href)}">${esc(s.action || 'اعرف أكتر')} <span class="arrow">←</span></a>` : '');
    return `<div class="step"><div class="step-num">${arNum(i+1)}</div>
      <div class="step-body"><h3>${esc(s.title)}</h3><p>${esc(s.desc)}</p>${act}</div></div>`;
  }).join('');
  /* الأسئلة السريعة */
  document.getElementById('faq-slot').innerHTML = faqBlock();
  /* قصة الفريق (FR-14) */
  const storySec = document.getElementById('story-sec');
  if (SITE.story){
    storySec.hidden = false;
    document.getElementById('story-slot').innerHTML = `
      <article class="card" style="padding:0; overflow:hidden">
        <img src="${esc(SITE.story.img)}" alt="فريق ${esc(SITE.story.name)}" style="width:100%; height:170px; object-fit:cover">
        <div style="padding:16px">
          ${demoBadge()}
          <span class="chip" style="margin-top:8px"><span class="dot"></span>${esc(SITE.story.stage)}</span>
          <h3 style="margin-top:8px">${esc(SITE.story.name)}</h3>
          <p>${esc(SITE.story.problem)}</p>
        </div>
      </article>`;
  }
  mountStickyBar(st);
}

function pageCompetition(){
  const st = effectiveStatus(SITE.season);
  const c = SITE.competition;
  const canRegister = st === 'open' && webUrl(SITE.season.registerUrl);
  const emailLink = contactUrl();
  document.getElementById('comp-status').innerHTML = statusChip(st) + deadlineLine(st);
  document.getElementById('comp-action').innerHTML = canRegister
    ? '<a href="' + esc(webUrl(SITE.season.registerUrl)) + '">سجّل فريقك ←</a>'
    : '<a href="#comp-details">اكتشف تفاصيل المشاركة ↓</a>';
  document.getElementById('ask-team').href = emailLink;

  document.getElementById('official-rules').href = webUrl(SITE.season.rulesUrl) || webUrl(SITE.globalUrl);
  document.getElementById('entry-facts').innerHTML = [
    ['حجم الفريق', c.teamSize],
    ['مين يقدر يشارك؟', c.eligibility || 'شروط الأهلية هتتعلن مع فتح التسجيل.'],
    ['هنسلّم إيه؟', c.deliverable || 'اللجنة هتنشر تفاصيل التسليم مع إعلان الموسم.']
  ].map(([label, value]) => '<div><dt>' + label + '</dt><dd>' + esc(value) + '</dd></div>').join('');
  const regOpen = st === 'open';
  document.getElementById('comp-steps').innerHTML = SITE.steps.map((s, i) => {
    const act = (s.whenRegOpen && !regOpen) ? '' :
      (/^[\w-]+\.html(?:#[\w-]+)?$/.test(s.href) ? `<a class="step-link" href="${esc(s.href)}">${esc(s.action || 'اعرف أكتر')} <span class="arrow">←</span></a>` : '');
    return `<div class="step"><div class="step-num">${arNum(i+1)}</div>
      <div class="step-body"><h3>${esc(s.title)}</h3><p>${esc(s.desc)}</p>${act}</div></div>`;
  }).join('');
  document.getElementById('comp-faq').innerHTML = faqBlock();
  mountStickyBar(st);
}

function pageEvents(){
  const events = allEvents();
  const now = Date.now();
  const isUpcoming = event => eventIsUpcoming(event, now);
  const featured = nextConfirmedEvent(now);
  const groups = [];
  if (featured) {
    const ev = featured;
    const detailUrl = PAGES.event + encodeURIComponent(ev.slug);
    groups.push(`<article class="schedule-feature">
      <div class="schedule-copy">
        ${eventChip(ev.status)}<p class="schedule-date">${esc(ev.dateLabel || fmtDateCairo(ev.dateISO))}</p>
        <h2>${esc(ev.title)}</h2>
        <p class="schedule-summary">${esc(ev.desc)}</p>
        <div class="schedule-meta">${[ev.place, ev.time].filter(Boolean).map(value => `<p>${esc(value)}</p>`).join('')}</div>
        <div class="schedule-actions">${gatedBtn(ev.actionLabel || 'احجز مكانك', ev.actionUrl, 'btn btn-primary')}
          <a href="${esc(detailUrl)}">تفاصيل الفعالية <span aria-hidden="true">←</span></a>
        </div>
      </div>
      ${ev.cover ? `<a class="schedule-poster" href="${esc(detailUrl)}" aria-label="${esc(ev.title)}"><img src="${esc(ev.cover)}" alt=""></a>` : ''}
    </article>`);
  }
  const upcoming = events.filter(ev => ev !== featured && isUpcoming(ev));
  const archive = events.filter(ev => !isUpcoming(ev))
    .map(ev => ev.status === 'upcoming' ? { ...ev, status: 'past' } : ev);
  for (const [title, entries] of [['الفعاليات القادمة المؤكدة', upcoming], ['تحديثات وفعاليات سابقة', archive]]) {
    if (entries.length) groups.push(`<section class="schedule-group"><h2>${title}</h2>
      <div class="schedule-grid">${entries.map(eventCard).join('')}</div></section>`);
  }
  if (!featured && !upcoming.length) groups.unshift('<p class="schedule-empty">لم يُعلن موعد فعالية قادمة</p>');
  document.getElementById('events-list').innerHTML = groups.join('');
}

function pageEvent(){
  const slug = new URLSearchParams(location.search).get('e');
  const ev = allEvents().find(x => x.slug === slug);
  if (!ev){
    document.getElementById('page-head').innerHTML = `
      <a class="back" href="${PAGES.events}">← الفعاليات</a>
      <h1>الفعالية غير متاحة</h1>`;
    document.getElementById('event-detail').innerHTML = `
      <div class="notice warn"><span class="ico">🔗</span>
      <div><b>الرابط اللي فتحته مش بيفعالية منشورة</b>
      <p>يمكن الحالة اتغيرت أو الرابط قديم. رجوع لجدول الفعاليات هيساعدك تلاقي المحدث.</p>
      <a href="${PAGES.events}">شوف جدول الفعاليات <span class="arrow">←</span></a></div></div>`;
    return;
  }
  const action = (ev.status !== 'cancelled' && ev.status !== 'postponed')
    ? (webUrl(ev.actionUrl)
        ? gatedBtn(ev.actionLabel || 'احجز مكانك', ev.actionUrl, 'btn btn-primary')
        : `<div class="pending">طريقة الحضور هتتعلن قريب</div>`)
    : '';
  const head = document.getElementById('page-head');
  head.classList.add('event-intro');
  head.innerHTML = `
    ${ev.cover ? `<img class="event-cover" src="${esc(ev.cover)}" alt="" fetchpriority="high">` : ''}
    <div class="event-intro-copy">
      <a class="back" href="${PAGES.events}">← الفعاليات</a>
      <h1>${esc(ev.title)}</h1>
      <p>${esc(ev.desc)}</p>
      ${action}
    </div>`;
  document.getElementById('event-detail').innerHTML = `
    ${ev.changed ? `<div class="notice warn">${esc(ev.changed)}</div>` : ''}
    <div class="event-facts">
      <div>${eventChip(ev.status)} ${SITE.events.demo.includes(ev) ? demoBadge() : ''}</div>
      ${ev.dateISO ? `<div><small>التاريخ</small><strong>${esc(ev.dateLabel || fmtDateCairo(ev.dateISO))}</strong></div>` : ''}
      ${ev.time ? `<div><small>بتوقيت القاهرة</small><strong>${esc(ev.time)}</strong></div>` : ''}
      <div><small>المكان</small><strong>${ev.place ? esc(ev.place) : 'المكان هيتعلن قريب'}</strong></div>
    </div>
    <div class="event-body">
      <div class="event-reading">
        ${ev.participation ? `<section><h2>مين يقدر يسجّل</h2><p>${esc(ev.participation)}</p></section>` : ''}
        ${ev.outcomes ? `<section><h2>هتشتغل على إيه</h2><ul>${ev.outcomes.map(item => `<li>${esc(item)}</li>`).join('')}</ul></section>` : ''}
      </div>
      ${localMediaPath(ev.poster) ? `<a class="event-art" href="${esc(ev.poster)}"><img src="${esc(ev.poster)}" alt="${esc(ev.title)}" loading="lazy"></a>` : ''}
    </div>`;
}

function pageCommittees(){
  const teams = allCommittees().filter(team => team.directory !== false);
  document.getElementById('committees-list').innerHTML = teams.map(team => `
    <a class="department" href="${PAGES.committee}${esc(team.slug)}">
      ${team.photo ? `<div class="department-photo"><img src="assets/media/department-${esc(team.photo)}.jpg" alt="" decoding="async"></div>` : ''}
      <div class="department-copy">
        <h2 dir="auto">${esc(team.name)}</h2>
        <p dir="rtl">${esc(team.caption || team.desc)}</p>
        <span dir="rtl">اعرف الفريق <b aria-hidden="true">←</b></span>
      </div>
    </a>`).join('');
}
function pageCommittee(){
  const slug = new URLSearchParams(location.search).get('c');
  const c = committeeBySlug(slug);
  if (!c){
    document.getElementById('page-head').innerHTML = `
      <a class="back" href="${PAGES.committees}">← الأقسام</a>
      <h1>اللجنة غير متاحة</h1>`;
    document.getElementById('committee-detail').innerHTML = `
      <div class="notice warn"><span class="ico">🔗</span>
      <div><b>الرابط مش بيفي لجنة منشورة</b><p>يمكن اسم اللجنة اتغير — رجوع لدليل اللجان.</p>
      <a href="${PAGES.committees}">شوف كل اللجان <span class="arrow">←</span></a></div></div>`;
    return;
  }
  document.getElementById('page-head').innerHTML = `
    <a class="back" href="${PAGES.committees}">← الأقسام</a>
    <h1>${esc(c.name)}</h1>
    <div style="margin-top:10px">${joinStateLine(c.join)} ${demoBadge()}</div>
    <p style="margin-top:12px; font-size:13.5px; line-height:1.95; color:var(--muted)">${esc(c.desc)}</p>`;
  const apply =
    c.join === 'open' ? (webUrl(c.joinUrl)
      ? gatedBtn('قدّم للانضمام', c.joinUrl, 'btn btn-primary')
      : `<a class="btn btn-primary" href="#site-footer">قدّم للانضمام — تواصل مع اللجنة</a>`)
    : c.join == null ? '<div class="pending">موعد التطوع لم يُعلن</div>' : c.join === 'soon'
      ? `<div class="pending">التقديم هيتفتح قريب — تابعونا أو اسأل اللجنة</div>`
      : `<div class="pending">التطوع مغلق حاليًا — قناة الاستفسار متاحة من التذييل</div>`;
  const members = membersOfCommittee(c.slug);
  document.getElementById('committee-detail').innerHTML = `
    <div class="card">
      <h2 style="font-size:15px">أمثلة على شغل اللجنة</h2>
      <ul style="margin:8px 16px 0; font-size:13px; line-height:2.1; color:var(--muted)">
        ${c.duties.map(d => `<li>${esc(d)}</li>`).join('')}
      </ul>
      <h2 style="font-size:15px; margin-top:16px">مهارات مفيدة</h2>
      <div class="skills" style="margin-top:8px">${c.skills.map(s => `<span>${esc(s)}</span>`).join('')}</div>
      <div style="margin-top:16px">${apply}</div>
    </div>
    <h2 style="font-size:17px; margin:24px 0 10px">أعضاء اللجنة</h2>
    ${c.membersPending
      ? `<div class="pending">أسماء الأعضاء هتتعلن قريب — أول ما تعتمد اللجنة التشكيل هيظهر هنا.</div>`
      : (members.length
          ? `<div class="members-grid">${members.map(m => memberCard(m)).join('')}</div>`
          : `<div class="pending">مفيش أعضاء منشورين للجنة دي حاليًا.</div>`)}`;
}

function pageMember(){
  const slug = new URLSearchParams(location.search).get('m');
  const m = memberBySlug(slug);
  if (!m || !m.published){
    document.getElementById('page-head').innerHTML = `
      <a class="back" href="${PAGES.committees}">← الأقسام</a>
      <h1>الملف غير متاح</h1>`;
    document.getElementById('member-detail').innerHTML = `
      <div class="notice warn"><span class="ico">🔗</span>
      <div><b>الملف ده مش منشور حاليًا</b>
      <p>يمكن صاحب الملف سحب الموافقة أو الرابط قديم.</p>
      <a href="${PAGES.committees}">رجوع للجان <span class="arrow">←</span></a></div></div>`;
    return;
  }
  const initials = memberInitials(m.name);
  const links = m.links
    ? `<div class="links-row">
        ${webUrl(m.links.facebook) ? `<a href="${esc(webUrl(m.links.facebook))}" aria-label="فيسبوك">f</a>` : ''}
        ${webUrl(m.links.linkedin) ? `<a href="${esc(webUrl(m.links.linkedin))}" aria-label="لينكدإن">in</a>` : ''}
       </div>` : '';
  document.getElementById('page-head').innerHTML = `
    <a class="back" href="${PAGES.committees}">← الأقسام</a>
    <h1>${esc(m.name)}</h1>`;
  document.getElementById('member-detail').innerHTML = `
    <div class="card" style="text-align:center; padding:24px 16px">
      <div class="avatar" style="width:88px; height:88px; margin:0 auto; font-size:26px">
        ${m.photo ? `<img src="${esc(m.photo)}" alt="">` : esc(initials)}
      </div>
      <div style="margin-top:12px">${demoBadge()}</div>
      <h3 style="font-size:18px; margin-top:8px">${esc(m.name)}</h3>
      ${m.committees.map(r => `<div class="role" style="margin-top:6px">${esc(roleIn(r))}</div>`).join('')}
      ${links}
    </div>
    <div class="card" style="margin-top:12px">
      <h2 style="font-size:15px">نبذة</h2>
      <p style="margin-top:6px">${esc(m.bio)}</p>
    </div>
    <h2 style="font-size:17px; margin:24px 0 10px">لجانه</h2>
    <div class="card-list">
      ${m.committees.map(r => {
        const c = committeeBySlug(r.slug);
        return c ? `<a class="card card-link" href="${PAGES.committee}${esc(c.slug)}">
          <h3>${esc(c.name)}</h3><div class="role">${esc(r.role)}</div></a>` : '';
      }).join('')}
    </div>`;
}

/* ---------- الأسئلة ---------- */
function faqBlock(){
  const season = SITE.season;
  const competition = SITE.competition;
  const status = effectiveStatus(season);
  const contact = `<a href="${esc(contactUrl())}">راسل اللجنة المنظمة</a>`;
  let registration = 'موعد التسجيل لسه ما اتعلنش. تابع <a href="#follow-us">حسابات الفريق</a>، وفي الوقت ده اتفق مع زمايلك على المشكلة والدور اللي هيمسكه كل واحد.';
  if (status === 'closed') {
    registration = `التسجيل للجولة دي اتقفل. لو كنت بعت طلبك وعندك استفسار عنه، ${contact} باسم الفريق وتاريخ الإرسال. ولو لسه ما قدمتش، تابع إعلان الجولة الجاية.`;
  } else if (status === 'open') {
    registration = webUrl(season.registerUrl)
      ? `التسجيل مفتوح. افتح <a href="${esc(webUrl(season.registerUrl))}">نموذج تسجيل الفريق</a>، وراجع المطلوب مع فريقك قبل الإرسال. احتفظ برسالة التأكيد لو ظهرت لك.`
      : `التسجيل مفتوح، ورابط النموذج لسه ما اتنشرش هنا. ${contact} واطلب رابط التقديم المعتمد.`;
    if (season.deadline) registration += ` آخر موعد بتوقيت القاهرة: ${esc(fmtDateCairo(season.deadline))}.`;
  }
  const questions = [
    ['هل كليتي وسنتي الدراسية يسمحوا لي بالمشاركة؟',
      competition.eligibility ? esc(competition.eligibility) : 'شروط أهلية الموسم لسه ما اتعلنتش.',
      `لو عندك حالة خاصة، ${contact} واكتب مثلًا: «أنا في سنة (…) بكلية (…) في جامعة (…). هل ينفع أشارك الموسم ده؟» ولو فريقك من أكتر من جامعة، اذكر ده في السؤال.`],
    ['لسه ناقصنا عضو. نختار مين؟',
      `حجم الفريق المذكور للمسابقة هو ${esc(competition.teamSize)}. اكتبوا إيه اللي خلصتوه وإيه اللي واقف: محتاجين حد يجرّب النموذج؟ يقابل المستخدمين؟ يعرض النتيجة؟`,
      'اطلبوا من زميل يشارككم في المهمة دي، واتفقوا على الوقت اللي يقدر يلتزم بيه. راجعوا شروط الأهلية قبل تثبيت الأسماء في النموذج.'],
    ['نحضّر إيه دلوقتي، وإيه المطلوب تسليمه رسميًا؟',
      competition.deliverable ? `المطلوب المعلن: ${esc(competition.deliverable)}.` : 'اللجنة لسه ما أعلنتش ملفات التسليم أو صيغتها.',
      'للتحضير، اكتبوا صفحة واحدة فيها المشكلة، وموقف حقيقي يوضّحها، والحل اللي عايزين تجرّبوه. لو جرّبتوه فعلًا، سجّلوا النتيجة حتى لو خالفت توقّعكم. دي ورقة شغل للفريق، ولما يفتح النموذج راجعوا الملفات المطلوبة فيه.'],
    ['التسجيل مفتوح؟ ولو فاتني الموعد أعمل إيه؟', registration],
    ['النموذج وقف أو مش عارف طلبي اتبعت. أعمل إيه؟',
      `راجع البريد اللي سجّلت بيه ومجلد الرسائل غير المرغوب فيها. لو مفيش تأكيد، ${contact} قبل ما تكرّر الطلب.`,
      'اكتب اسم الفريق، ووقت المحاولة، وآخر خطوة وصلت لها. لو ظهر خطأ، انقل نصّه أو ابعت صورة بعد إخفاء أي بيانات شخصية. ده بيساعد اللجنة تراجع الحالة.']
  ];
  return questions.map(([title, ...paragraphs]) => `
    <details class="faq"><summary>${title} <span class="chev" aria-hidden="true">▾</span></summary>
      <div class="answer">${paragraphs.map(text => `<p>${text}</p>`).join('')}</div>
    </details>`).join('');
}

/* ---------- التشغيل ---------- */
document.addEventListener('DOMContentLoaded', () => {
  renderChrome();
  ({
    home:pageHome, competition:pageCompetition, events:pageEvents, event:pageEvent,
    committees:pageCommittees, committee:pageCommittee, member:pageMember
  })[document.body.dataset.page]?.();
});

/* إغلاق تلقائي لحظة بلوغ الموعد ولو الصفحة مفتوحة */
let _autoCloseTimer = null;
function scheduleAutoClose(){
  clearTimeout(_autoCloseTimer);
  if (SITE.season.status !== 'open' || !SITE.season.deadline) return;
  const ms = new Date(SITE.season.deadline).getTime() - Date.now();
  if (ms > 0) _autoCloseTimer = setTimeout(() => location.reload(), ms + 1000);
}
scheduleAutoClose();
