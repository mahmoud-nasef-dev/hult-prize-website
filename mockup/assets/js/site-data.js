/* ============================================================
   site-data.js — مصدر الحقيقة الوحيد لكل بيانات الموقع
   ✏️ كل تحديث للمحتوى بيتعمل من هنا فقط (FR-15)
   القواعد:
   - null معناها «المعلومة لسه مش معلنة» → الموقع بيعرض «هتتعلن قريب»
   - الأزرار اللي محتاجة رابط رسمي بتظهر تلقائيًا أول ما الرابط يتحط
   - demoMode: true → يعرض أمثلة مكتوب عليها «بيانات تجريبية» للمراجعة.
     قبل النشر الحقيقي: خليه false والبيانات التجريبية هتختفي كلها.
   ============================================================ */

const SITE = {

  /* ⚠️ وضع البيانات التجريبية — خليه false لما بيانات اللجنة تعتمد */
  demoMode: true,

  /* ===== حالة الموسم (FR-01/FR-05) =====
     status: 'open' | 'unannounced' | 'closed'
     deadline: ISO بتوقيت القاهرة (+02:00) أو null لو مش معلن
     registerUrl: رابط التسجيل المعتمد — الزر بيبان أول ما يتحط */
  season: {
    status: 'unannounced',  /* نسخة العرض: الموعد لم يُعتمد بعد */
    deadline: null,
    registerUrl: null,      /* TODO من اللجنة: رابط النموذج الرسمي */
    rulesUrl: null          /* TODO من اللجنة: رابط شروط الموسم الرسمية */
  },

  /* ===== تفاصيل المشاركة بفريق (FR-04) — null = هتتعلن قريب ===== */
  competition: {
    eligibility: null,      /* «مين المؤهل للمشاركة» */
    teamSize: '٢–٤ طلاب',
    deliverable: null,      /* «إيه المطلوب تسليمه» */
    intro: 'جولة Hult Prize الجامعية بجامعة المنوفية الأهلية — مرحلة التأهل المحلية من مسار المسابقة العالمية.'
  },

  /* ===== التطوع — مستقل تمامًا عن تسجيل الفرق (FR-07) =====
     join: 'open' | 'closed' | 'soon' */
  volunteer: {
    join: 'open',
    url: null               /* TODO من اللجنة: رابط نموذج التطوع الموحد */
  },

  /* ===== خطوات الجولة الجامعية (تجريبية — تعتمدها اللجنة) ===== */
  steps: [
    {title:'كوّن فريقك',        desc:'٢–٤ طلاب من تخصصات مختلفة',                action:'اعرف الشروط',  href:'competition.html#comp-details', whenRegOpen:false},
    {title:'جهّز فكرتك',        desc:'حل مشكلة حقيقية بأثر واضح على الناس',         action:null,          href:null,           whenRegOpen:false},
    {title:'قدّم في موعد التسجيل', desc:'لما التسجيل يفتح، سجّل بيانات فريقكم وارفع عرضكم من النموذج', action:'سجّل فريقك', href:null, whenRegOpen:true},
    {title:'يوم التحكيم',       desc:'اعرض مشروعك قدام المحكّمين في الجولة المحلية', action:'شوف الفعاليات', href:'events.html',   whenRegOpen:false}
  ],

  /* ===== المرجع العالمي ===== */
  globalUrl: 'https://www.hultprize.org/how-it-works',

  /* ===== قصة فريق معتمدة (FR-14) — null = القسم مختفي ===== */
  story: null,
  /* مثال للشكل: {name:'EcoPack', img:'assets/news/news-1.jpg',
     problem:'تغليف قابل للتحلل من مخلفات قصب السكر', stage:'تأهل للمرحلة التالية'} */

  /* ===== الفعاليات (FR-08/FR-09) =====
     status: 'upcoming' (مؤكدة قادمة) | 'postponed' | 'cancelled' | 'past' | 'full'
     actionUrl: رابط الحجز/الحضور — null = طريقة الحضور هتتعلن قريب
     changed: نص تنبيه عند تغيير/تأجيل/إلغاء */
  events: {
    demo: [
      {
        slug:'orientation-session',
        title:'جلسة تعريفية بالمسابقة',
        status:'upcoming',
        dateISO:'2026-11-28T12:00:00+02:00',
        day:'٢٨', month:'نوفمبر', time:'١٢:٠٠ ظهرًا',
        place:'قاعة المؤتمرات — المبنى الرئيسي',
        desc:'تعرف على مراحل المسابقة، شروط التسجيل، وتقابل أعضاء اللجنة وتسألهم على طول.',
        actionLabel:'طريقة الحضور', actionUrl:null,
        changed:null
      },
      {
        slug:'pitch-writing-workshop',
        title:'ورشة كتابة العروض',
        status:'postponed',
        dateISO:null, day:'—', month:'—', time:null,
        place:null,
        desc:'ورشة عملية لتجهيز عرض الفريق قبل يوم التحكيم.',
        actionLabel:null, actionUrl:null,
        changed:'تم تأجيل الورشة — الموعد الجديد هيتعلن قريب'
      },
      {
        slug:'demo-day',
        title:'عرض المشاريع المؤهلة',
        status:'cancelled',
        dateISO:null, day:'—', month:'—', time:null,
        place:null,
        desc:'عرض المشاريع المتأهلة قدام لجنة تحكيم محلية.',
        actionLabel:null, actionUrl:null,
        changed:'اتلغت الفعالية — تابعوا الإعلان عن البديل'
      }
    ],
    real: [{
      "slug": "ideation-bootcamp",
      "title": "معسكر تطوير الأفكار",
      "status": "upcoming",
      "dateISO": "2026-12-06T10:00:00+02:00",
      "endISO": "2026-12-10T17:00:00+02:00",
      "day": "٦–١٠",
      "month": "ديسمبر",
      "dateLabel": "٦–١٠ ديسمبر ٢٠٢٦",
      "time": "١٠ صباحًا إلى ٥ مساءً يوميًا",
      "place": "مركز إبداع مصر الرقمية كرييتيفا المنوفية",
      "desc": "كل مشروع ناجح بدأ بفكرة. بالتعاون بين مراكز إبداع مصر الرقمية كرييتيفا المنوفية وجامعة المنوفية الأهلية، بنقدملكم تجربة عملية مكثفة تنقلكم من مجرد فكرة إلى مشروع تقدروا تطوروه وتعرضوه بشكل احترافي",
      "participation": "كل طالب يستطيع التسجيل سواء عنده فكرة أو لأ. عدد الفريق للمشاركة في هالت برايز بجامعة المنوفية الأهلية من ٢ لـ ٤ طلاب، ولو مش عندك فريق سجّل برضو — وكل طالب يملأ الاستمارة بنفسه",
      "actionLabel": "سجّل في البوت كامب",
      "actionUrl": "https://forms.gle/jkU92X6962y9ke4i6",
      "outcomes": [
            "فهم المشكلات واحتياجات المستخدمين واكتشاف فرص الابتكار",
            "استخدام منهجية Design Thinking لتطوير الأفكار",
            "توليد حلول إبداعية وتوظيف التكنولوجيا في تطويرها",
            "تحويل الأفكار إلى Prototypes واختبارها وتطويرها",
            "بناء Business Model Canvas لمشروعكم",
            "اكتساب مهارات Pitching وعرض الأفكار بشكل احترافي"
      ],
      "cover": "assets/media/creativa-bootcamp-stage.png",
      "poster": "assets/media/ideation-bootcamp.png"
}]
  },

  /* ===== اللجان (FR-07) =====
     join: 'open' | 'closed' | 'soon'
     joinUrl: رابط التقديم — null = «رابط التقديم هيتعلن قريب»
     membersPending: true → «أسماء الأعضاء هتتعلن قريب» */
  committees: {
    demo: [
      {
        slug:'content-media',
        name:'Media Team', photo:'media', caption:'بنوثّق لحظات المسابقة',
        desc:'بتكتب وتنشر كل حاجة بتوصل للطلبة: الإعلانات، المنشورات، ورسائل الموسم.',
        duties:['خطة المحتوى قبل كل فعالية','كتابة المنشورات والتحديثات','متابعة الردود والاستفسارات'],
        skills:['كتابة بالعربي','تنظيم وتخطيط','سوشيال ميديا'],
        join:'open', joinUrl:null, membersPending:false
      },
      {
        slug:'public-relations', name:'PR Team', photo:'pr', caption:'بنتواصل مع الشركاء والضيوف',
        desc:'بنسيّق التواصل مع الشركاء والضيوف قبل الفعالية ويومها.',
        duties:['تنسيق الدعوات','استقبال الضيوف'], skills:['تواصل','تنظيم'],
        join:null, joinUrl:null, membersPending:true
      },
      {
        slug:'events-logistics',
        name:'OC Team', photo:'oc', caption:'بننظّم يوم الفعالية',
        desc:'بتدير اليوم نفسه: القاعة، التوقيت، الحضور، وكل تفصيلة تشغيلية.',
        duties:['تنظيم القاعات والتجهيزات','إدارة التسجيل في الفعاليات','متابعة الجدول اليومي'],
        skills:['تنظيم','تعامل مع الضغط','عمل جماعي'],
        join:'open', joinUrl:null, membersPending:false
      },
      {
        slug:'photography', directory:false,
        name:'لجنة التصوير والتغطية',
        desc:'بتوثّق كل لحظة بالصورة والفيديو، وتغذي المحتوى بمواد حقيقية.',
        duties:['تغطية تصويرية للفعاليات','مونتاج فيديوهات قصيرة','أرشفة المواد'],
        skills:['تصوير','مونتاج','حس بصري'],
        join:'closed', joinUrl:null, membersPending:false
      },
      {
        slug:'team-relations',
        name:'Team Support', photo:'support', caption:'بنساعد المشاركين',
        desc:'نقطة التواصل بين الفرق المشاركة واللجنة المنظمة.',
        duties:['متابعة الفرق المسجلة','تجميع أسئلة الفرق','تنسيق الدعم'],
        skills:['تواصل','حل مشكلات','مرونة'],
        join:'soon', joinUrl:null, membersPending:true
      }
    ],
    real: []
  },

  /* ===== الأعضاء =====
     published:false أو مش موجود = «الملف غير متاح» لو حد فتح رابطه
     photo:null = أفاتار بالحروف الأولى
     links:null أو حقول null = الصف مختفي (موافقة العضو) */
  members: {
    demo: [
      {
        slug:'ahmed-mahmoud', published:true,
        name:'أحمد محمود', photo:null,
        bio:'بجهّز خطة المحتوى قبل الفعاليات، وبنسّق تغطية يوم التحكيم مع فريق التصوير.',
        committees:[{slug:'content-media', role:'منسق اللجنة'}],
        links:{facebook:'https://www.facebook.com/', linkedin:null}
      },
      {
        slug:'sara-abdelrahman', published:true,
        name:'سارة عبد الرحمن', photo:null,
        bio:'بكتب مع المحتوى وبصوّر مع التغطية — عضوية في أكتر من لجنة بنفس الملف.',
        committees:[
          {slug:'content-media', role:'عضوة'},
          {slug:'photography',   role:'مصوّرة'}
        ],
        links:null
      }
    ],
    real: []
  },

  /* ===== التواصل (FR-11) ===== */
  contact: {
    email:'hult@efuniv.edu.eg',
    emailUrl:null,          /* TODO من اللجنة: رابط/إيميل رسمي مفعّل */
    socials:[
      {name:'فيسبوك',  icon:'f',  url:null},
      {name:'انستجرام', icon:'◎', url:null},
      {name:'لينكدإن',  icon:'in', url:null}
    ]
  },

  /* ===== نصوص «من نحن» — أعدّلها من هنا ===== */
  about: {
    intro:'EF Hult Prize هو فرع الجولة الجامعية لمسابقة Hult Prize العالمية بجامعة المنوفية الأهلية — لجنة طلابية بتشتغل كل موسم على تشغيل التسجيل، الفعاليات، والتحكيم المحلي، وترشيح الفريق الفائز لمسار المسابقة العالمية.',
    values:null  /* «قيمنا» — null = هتتعلن قريب */
  }
};

/* ===== روابط الصفحات — لا تغيّرها إلا لو غيّرت أسماء الملفات ===== */
const PAGES = {
  home:'index.html',
  competition:'competition.html',
  events:'events.html',
  event:'event.html?e=',
  committees:'committees.html',
  committee:'committee.html?c=',
  member:'member.html?m=',
  about:'about.html'
};

function eventIsUpcoming(event, now = Date.now()) {
  const end = event.endISO || event.dateISO;
  return event.status === 'upcoming' && (!end || Date.parse(end) >= now);
}

function nextConfirmedEvent(now = Date.now()) {
  return SITE.events.real.filter(event => eventIsUpcoming(event, now))
    .sort((a, b) => (Date.parse(a.dateISO) || Infinity) - (Date.parse(b.dateISO) || Infinity))[0] || null;
}

// External destinations in editable site data must be web URLs.
function webUrl(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch { return ''; }
}

function contactUrl() {
  const email = SITE.contact.email;
  return /^[^\s@?&#%]+@[^\s@?&#%]+\.[^\s@?&#%]+$/.test(email) ? 'mailto:' + encodeURI(email) : '#follow-us';
}

function localMediaPath(path) {
  return typeof path === 'string' && /^assets\/(?:[\w-]+\/)*[\w.-]+\.(?:png|webp|jpe?g)$/i.test(path);
}
