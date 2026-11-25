(() => {
  const section = document.getElementById('student-voices');
  const heading = section?.querySelector('h2');
  const rows = section?.querySelector('.voices-rows');
  if (!heading || !rows) return;
  const en = document.documentElement.lang === 'en';
  // Sample copy for the two mockup pages.
  const cards = document.body.dataset.page === 'about' ? [
    ['media/participant-0.jpg', 'محمد محسن', 'Mohamed Mohsen', 'أول ما دخلت كنت تايه ومش عارف أروح فين، وفريق الاستقبال وصلني للقاعة وعرّفني على باقي فريقي. شكرًا على ذوقكم.', 'When I arrived I was unsure where to go. The welcome team showed me to the room and helped me find my teammates. Thank you for being so kind.'],
    ['media/participant-1.jpg', 'بسمة', 'Basma', 'كانت أول مرة أطلع أعرض فكرتي وكنت متوترة جدًا. حد من التنظيم طمّني وخلّاني أجرّب الميكروفون قبل دوري، وده فرق معايا بجد.', 'I was nervous before my first pitch. An organiser reassured me and let me try the microphone before my turn. It made a real difference.'],
    ['media/participant-2.jpg', 'عمر سامح', 'Omar Sameh', 'العرض عندنا فتح والخطوط اتغيّرت، وفريق الدعم ساعدنا نشغّل نسخة الـPDF قبل دورنا. شكرًا إنكم لحقتونا!', 'Our slides opened with the wrong fonts. The support team helped us get the PDF ready before our turn. Thank you for helping us out!'],
    ['media/participant-3.jpg', 'مريم أشرف', 'Mariam Ashraf', 'التنظيم كان مريح، وكل ما كنا نسأل على دورنا حد يرد علينا ويوضّح لنا. قدرنا نراجع العرض وإحنا مطمّنين.', 'The event was well organised. Whenever we asked about our turn, someone gave us an update, so we could practise without worrying.'],
    ['media/participant-0.jpg', 'يوسف عادل', 'Youssef Adel', 'بعد عرضنا كان عندي سؤال عن ملاحظة المحكّم. فريق التنظيم ساعدني أتواصل معاه بعد الجلسة، ورجعت بفكرة واضحة نطوّر بيها المشروع.', 'I had a question about a judge’s feedback. An organiser helped me speak with them after the session, and I left with a clear next step.'],
    ['media/participant-1.jpg', 'ندى خالد', 'Nada Khaled', 'حضرت أتفرّج وكنت محتارة أبدأ إزاي. شكرًا لكل حد رد على أسئلتي وشجّعني أكلم زمايلي ونشتغل على فكرتنا.', 'I came to watch and wasn’t sure how to get started. Thank you to everyone who answered my questions and encouraged me to bring my classmates together.']
  ] : [
    ['media/participant-0.jpg', 'محمد محسن', 'Mohamed Mohsen', 'سألت زمايلي إيه أكتر حاجة بتعطلكم في الجامعة؟ تلاتة حكوا لي نفس الموقف ومن هنا لقينا فكرة نشتغل عليها', 'I asked my classmates what slowed them down on campus. Three described the same experience and that gave us an idea to work on.'],
    ['media/participant-1.jpg', 'بسمة', 'Basma', 'أنا بحب أتكلم مع الناس وزميلتي بتحب التصميم. حوّلنا اللي سمعناه من الطلبة لنموذج بسيط وجرّبناه معاهم', 'I like interviewing people and my teammate loves design. We turned what students told us into a simple prototype and tested it with them.'],
    ['media/participant-2.jpg', 'عمر سامح', 'Omar Sameh', 'أول نسخة من فكرتنا كانت رسمة على ورقة. اديناها لزميل يجرّبها وأول سؤال سأله خلّانا نغيّر نص التصميم', 'Our first prototype was a sketch on paper. We handed it to a classmate and his first question made us rethink half the design.'],
    ['media/participant-3.jpg', 'مريم أشرف', 'Mariam Ashraf', 'أسئلة الطلبة كانت أول حاجة فتحتها. بعتّ صفحة المسابقة لزمايلي واتفقنا نراجع تفاصيل المشاركة سوا', 'I started with the student questions and sent the competition page to my classmates so we could check the details together.'],
    ['media/participant-0.jpg', 'يوسف عادل', 'Youssef Adel', 'قبل ما نجهّز السلايدات حاولنا نشرح فكرتنا في دقيقة. التمرين ده خلّانا نبدأ العرض بالمشكلة اللي بنحلها', 'Before making slides we tried explaining our idea in a minute. That helped us open our pitch with the problem we wanted to solve.'],
    ['media/participant-1.jpg', 'ندى خالد', 'Nada Khaled', 'دخلت أعرف إزاي أشارك بفكرة واكتشفت إني أقدر أساعد في التنظيم كمان. قسم الميديا شدني عشان بحب التصوير', 'I came to find out how to enter an idea and discovered I could help organise events too. The media department caught my eye because I love photography.']
  ];
  heading.textContent = en ? 'Through participants’ eyes' : 'بعيون المشاركين';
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
      const avatar = document.createElement('span');
      avatar.className = 'participant-avatar';
      avatar.setAttribute('aria-hidden', 'true');
      avatar.textContent = (en ? enTitle : arTitle).split(' ').map(part => part[0]).join('');
      avatar.append(img);
      card.append(avatar);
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
