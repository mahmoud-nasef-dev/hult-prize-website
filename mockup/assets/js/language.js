(() => {
  const url = new URL(location.href);
  let requested = url.searchParams.get('lang');
  if (!['ar', 'en'].includes(requested)) {
    try { requested = localStorage.getItem('ef-language'); } catch { /* File previews can disable storage. */ }
  }
  const lang = requested === 'en' ? 'en' : 'ar';
  const english = lang === 'en';
  document.documentElement.lang = lang;
  document.documentElement.dir = english ? 'ltr' : 'rtl';

  function addPicker() {
    const host = document.querySelector('[data-language-picker]');
    if (!host) return;
    const picker = document.createElement('details');
    picker.className = 'language-picker';
    const summary = document.createElement('summary');
    summary.setAttribute('aria-label', english ? 'Choose language: English' : 'اختار اللغة: العربية');
    const options = document.createElement('div');
    const languages = { ar: ['العربية','eg'], en: ['English','us'] };
    for (const [code, [label, flag]] of Object.entries(languages)) {
      const link = document.createElement('a');
      const target = new URL(location.href);
      target.searchParams.set('lang', code);
      link.href = target.href;
      link.lang = code;
      const image = document.createElement('img');
      image.src = 'assets/media/flag-' + flag + '.svg';
      image.alt = '';
      link.append(image, label);
      if (code === lang) {
        summary.append(image.cloneNode(), label);
        link.setAttribute('aria-current', 'true');
      }
      link.addEventListener('click', () => {
        try { localStorage.setItem('ef-language', code); } catch { /* URL preserves the selection. */ }
      });
      options.append(link);
    }
    picker.append(summary, options);
    host.append(picker);
    document.addEventListener('click', e => { if (!picker.contains(e.target)) picker.open = false; });
    picker.addEventListener('keydown', e => {
      if (e.key === 'Escape') { picker.open = false; summary.focus(); }
    });
  }

  window.addEventListener('DOMContentLoaded', () => {
    if (english) {
      const phrases = Object.keys(englishCopy).sort((a,b) => b.length - a.length);
      const pattern = new RegExp(phrases.join('|'), 'g');
      const translate = text => text.replace(pattern, phrase => englishCopy[phrase])
        .replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
        .replaceAll('←', '→').replaceAll('«', '“').replaceAll('»', '”');
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        if (!node.parentElement.closest('script,style') && /[\u0600-\u06ff←«»]/.test(node.data)) node.data = translate(node.data);
      }
      document.title = translate(document.title);
      document.querySelectorAll('[aria-label],[title],[alt]').forEach(el => {
        for (const attr of ['aria-label','title','alt']) if(el.hasAttribute(attr)) el.setAttribute(attr, translate(el.getAttribute(attr)));
      });
      document.querySelectorAll('[dir="rtl"]').forEach(el => { el.dir = 'ltr'; });
    }
    for (const link of document.querySelectorAll('a[href]')) {
      const raw = link.getAttribute('href');
      if (!/^[\w-]+\.html(?:[?#]|$)/.test(raw)) continue;
      const target = new URL(raw, location.href);
      target.searchParams.set('lang', lang);
      link.href = target.href;
    }
    addPicker();
  });
})();
