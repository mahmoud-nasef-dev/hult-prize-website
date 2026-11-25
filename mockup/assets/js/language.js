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
      const pattern = new RegExp(phrases.map(key => key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
      const translate = text => text.replace(pattern, phrase => englishCopy[phrase])
        .replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
        .replaceAll('←', '→').replaceAll('«', '“').replaceAll('»', '”');
      const attributes = ['alt', 'title', 'aria-label'];
      function translateText(node) {
        if (node.parentElement?.closest('script,style,[data-language-picker]')) return;
        const value = translate(node.data);
        if (node.data !== value) node.data = value;
      }
      function translateElement(el) {
        if (el.closest('[data-language-picker]')) return;
        for (const key of attributes) {
          if (!el.hasAttribute(key)) continue;
          const value = el.getAttribute(key);
          const translated = translate(value);
          if (value !== translated) el.setAttribute(key, translated);
        }
        if (el.dir === 'rtl') el.dir = 'ltr';
      }
      function translateTree(node) {
        if (node.nodeType === Node.TEXT_NODE) return translateText(node);
        if (node.nodeType !== Node.ELEMENT_NODE) return;
        translateElement(node);
        const walker = document.createTreeWalker(node, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
          const child = walker.currentNode;
          if (child.nodeType === Node.TEXT_NODE) translateText(child);
          else translateElement(child);
        }
      }
      translateTree(document.body);
      document.title = translate(document.title);
      new MutationObserver(records => {
        for (const record of records) {
          if (record.type === 'attributes') translateElement(record.target);
          else if (record.type === 'characterData') translateText(record.target);
          else record.addedNodes.forEach(translateTree);
        }
      }).observe(document.body, {subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:attributes});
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
