(() => {
  const section = document.getElementById('student-voices');
  const en = document.documentElement.lang === 'en';
  const about = document.body.dataset.page === 'about';
  const cards = [
    ['media/participant-0.jpg', 'محمد محسن', 'Mohamed Mohsen', 'أول ما دخلت كنت تايه ومش عارف أروح فين، وفريق الاستقبال وصلني للقاعة وعرّفني على باقي فريقي. شكرًا على ذوقكم.', 'When I arrived I was unsure where to go. The welcome team showed me to the room and helped me find my teammates. Thank you for being so kind.'],
    ['media/participant-1.jpg', 'بسمة', 'Basma', 'كانت أول مرة أطلع أعرض فكرتي وكنت متوترة جدًا. حد من التنظيم طمّني وخلّاني أجرّب الميكروفون قبل دوري، وده فرق معايا بجد.', 'I was nervous before my first pitch. An organiser reassured me and let me try the microphone before my turn. It made a real difference.'],
    ['media/participant-2.jpg', 'عمر سامح', 'Omar Sameh', 'العرض عندنا فتح والخطوط اتغيّرت، وفريق الدعم ساعدنا نشغّل نسخة الـPDF قبل دورنا. شكرًا إنكم لحقتونا!', 'Our slides opened with the wrong fonts. The support team helped us get the PDF ready before our turn. Thank you for helping us out!'],
    ['media/participant-3.jpg', 'مريم أشرف', 'Mariam Ashraf', 'التنظيم كان مريح، وكل ما كنا نسأل على دورنا حد يرد علينا ويوضّح لنا. قدرنا نراجع العرض وإحنا مطمّنين.', 'The event was well organised. Whenever we asked about our turn, someone gave us an update, so we could practise without worrying.'],
    ['media/participant-0.jpg', 'يوسف عادل', 'Youssef Adel', 'بعد عرضنا كان عندي سؤال عن ملاحظة المحكّم. فريق التنظيم ساعدني أتواصل معاه بعد الجلسة، ورجعت بفكرة واضحة نطوّر بيها المشروع.', 'I had a question about a judge’s feedback. An organiser helped me speak with them after the session, and I left with a clear next step.'],
    ['media/participant-1.jpg', 'ندى خالد', 'Nada Khaled', 'حضرت أتفرّج وكنت محتارة أبدأ إزاي. شكرًا لكل حد رد على أسئلتي وشجّعني أكلم زمايلي ونشتغل على فكرتنا.', 'I came to watch and wasn’t sure how to get started. Thank you to everyone who answered my questions and encouraged me to bring my classmates together.']
  ];
  section.querySelector('h2').textContent = en ? 'Through participants’ eyes' : 'بعيون المشاركين';
  section.querySelector('.voices-heading p').textContent = en ? 'Sample comments and illustrative portraits for the preview.' : 'تعليقات وأسماء توضيحية للمعاينة، والصور مولّدة.';  const rows = section.querySelector('.voices-rows');
  rows.addEventListener('error', event => {
    if (event.target.closest?.('.participant-avatar')) event.target.remove();
  }, true);
  for (const batch of [cards.slice(0, 3), cards.slice(3)]) {
    const row = document.createElement('div');
    row.className = 'voices-row';
    const track = document.createElement('div');
    track.className = 'voices-track';
    const group = document.createElement('div');
    group.className = 'voices-group';
    for (const [photo, arTitle, enTitle, arQuote, enQuote] of batch) {
      const card = document.createElement('article');
      card.dir = en ? 'ltr' : 'rtl';
      const img = document.createElement('img');
      img.src = 'assets/' + photo;
      img.alt = '';
      img.loading = 'lazy';
      const title = document.createElement('h3');
      title.textContent = en ? enTitle : arTitle;
      const quote = document.createElement('p');
      quote.textContent = en ? enQuote : arQuote;
      if (true) {
        const avatar = document.createElement('span');
        avatar.className = 'participant-avatar';
        avatar.setAttribute('aria-hidden', 'true');
        avatar.textContent = (en ? enTitle : arTitle).split(' ').map(part => part[0]).join('');
        avatar.append(img);
        card.append(avatar);
      } else {
        card.append(img);
      }
      card.append(title, quote);
      group.append(card);
    }
    const copy = group.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    track.append(group, copy);
    row.append(track);
    rows.append(row);
  }
  section.hidden = false;
})();
