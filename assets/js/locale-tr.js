/* Veridostu: yerel sözlükle dinamik arayüz çevirisi. Kullanıcı verisini değiştirmez. */
(function () {
  'use strict';
  const dictionary = window.VeridostuTranslations || {};
  const pattern = /[\u3400-\u9fff]+(?:[，。！？、：；（）《》【】“”‘’· \t]*[\u3400-\u9fff]+)*/g;
  const excluded = 'script,style,textarea,input,pre,code,[contenteditable],[data-no-translate]';
  const attributes = ['title', 'aria-label', 'placeholder', 'alt'];
  const translate = (value) => value.replace(pattern, (phrase) => dictionary[phrase] || phrase);
  const owned = new WeakMap();

  function text(node) {
    const parent = node.parentElement;
    if (!parent || parent.closest(excluded)) return;
    const before = node.nodeValue;
    if (owned.get(node) === before) return;
    const after = translate(before);
    if (after !== before) {
      owned.set(node, after);
      node.nodeValue = after;
    }
  }

  function element(node) {
    if (node.matches(excluded) || node.closest('[contenteditable],[data-no-translate]')) return;
    for (const attr of attributes) {
      const before = node.getAttribute(attr);
      if (before) {
        const after = translate(before);
        if (before !== after) node.setAttribute(attr, after);
      }
    }
  }

  function walk(node) {
    if (node.nodeType === Node.TEXT_NODE) return text(node);
    if (node.nodeType !== Node.ELEMENT_NODE && node.nodeType !== Node.DOCUMENT_NODE) return;
    if (node.nodeType === Node.ELEMENT_NODE) {
      if (node.matches(excluded)) return;
      element(node);
    }
    for (const child of node.childNodes) walk(child);
  }

  function start() {
    document.documentElement.lang = 'tr';
    document.title = translate(document.title);
    walk(document.body);
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        if (record.type === 'characterData') text(record.target);
        else if (record.type === 'attributes') element(record.target);
        else for (const node of record.addedNodes) walk(node);
      }
    });
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: attributes
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
