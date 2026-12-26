// ==UserScript==
// @name         Twitter No Slop CSS
// @version      1.8
// @description  Custom CSS and vxtwitter link conversion
// @author       https://github.com/ruukulada
// @namespace    https://github.com/ruukulada
// @match        https://*.x.com/*
// @icon         https://abs.twimg.com/favicons/twitter.2.ico
// @license      MIT
// @grant        GM_setClipboard
// @inject-into  content
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';
  fetch('https://ruukulada.github.io/UserStyles/src/twitternoslop.css')
    .then(r => r.text())
    .then(css => {
      const style = document.createElement('style');
      style.textContent = css;
      document.head.appendChild(style);
    });
  const cleanUrl = url => {
    try {
      const u = new URL(url, location.href);
      if (!/^(x|twitter)\.com$/.test(u.hostname.replace(/^(www|mobile|m)\./, ''))) return url;
      u.hostname = 'vxtwitter.com';
      u.search = '';
      return u.href;
    } catch { return url; }
  };
  const cleanText = text => text.replace(
    /https?:\/\/(?:(?:www|mobile|m)\.)?(?:x|twitter)\.com\/[^\s"')]+/g,
    cleanUrl
  );
  function copy(text) {
    try {
      if (typeof GM_setClipboard === 'function') {
        GM_setClipboard(text, 'text');
        return;
      }
    } catch {}
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }
  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:-1000px;left:-1000px;opacity:0;';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch {}
    ta.remove();
  }
  document.addEventListener('copy', e => {
    const text = e.clipboardData?.getData('text/plain');
    if (!text) return;
    const cleaned = cleanText(text);
    if (cleaned !== text) e.clipboardData.setData('text/plain', cleaned);
  });
  let tweetUrl = null;
  document.addEventListener('click', e => {
    const el = e.target;
    if (!el?.closest) return;
    const label = [
      el.getAttribute('aria-label'),
      el.textContent,
      el.className,
      el.getAttribute('data-testid')
    ].join(' ').toLowerCase();
    if (label.includes('copy link')) {
      if (tweetUrl) setTimeout(() => copy(cleanUrl(tweetUrl)), 50);
      return;
    }
    const button = el.closest('button');
    if (!button || button.closest('[role="menu"]')) return;
    const article = button.closest('article');
    const link = article?.querySelector('a[href*="/status/"]');
    if (link) tweetUrl = link.getAttribute('href');
  }, true);
})();
