const dateInCairo = new Intl.DateTimeFormat(document.documentElement.lang === 'en' ? 'en-GB' : 'ar-EG', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Cairo'
});

function updateSeason() {
  const {status, deadline, registerUrl} = SITE.season;
  const end = deadline ? Date.parse(deadline) : NaN;
  const closed = status === 'closed' || (status === 'open' && end <= Date.now());
  const open = status === 'open' && !closed;
  const link = document.querySelector('[data-apply]');
  link.href = open && registerUrl ? registerUrl : 'competition.html';
  link.firstChild.textContent = open && registerUrl ? 'سجّل فريقك ↗ ' : 'اكتشف المسابقة ';
  const message = closed ? 'التسجيل مغلق' : open ? 'التسجيل مفتوح' : 'موعد التسجيل لسه هيتعلن';
  document.querySelector('[data-status]').textContent = open && Number.isFinite(end) ?
    message + ' حتى ' + dateInCairo.format(end) : message;
  if (open && Number.isFinite(end)) setTimeout(updateSeason, Math.min(2147483647, Math.max(1, end - Date.now())));
}
updateSeason();

const nextEvent = SITE.events.real.filter(event => event.status === 'upcoming' &&
  Date.parse(event.dateISO) >= Date.now()).sort((a,b) => Date.parse(a.dateISO) - Date.parse(b.dateISO))[0];
if (nextEvent) {
  document.querySelector('[data-event]').textContent = nextEvent.title + ' · ' + dateInCairo.format(Date.parse(nextEvent.dateISO));
  const eventLink = document.querySelector('[data-event-link]');
  eventLink.href = 'event.html?e=' + encodeURIComponent(nextEvent.slug);
  eventLink.textContent = 'تفاصيل الفعالية';
}
