// ==UserScript==
// @name         Twitter No Slop CSS
// @version      1.7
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
      const parsed = new URL(url, location.href);
      if (!/^(x|twitter)\.com$/.test(parsed.hostname.replace(/^(www|mobile|m)\./, ''))) return url;
      parsed.hostname = 'vxtwitter.com';
      parsed.search = '';
      return parsed.href;
    } catch { return url; }
  };
  const cleanText = text => text.replace(
    /https?:\/\/(?:(?:www|mobile|m)\.)?(?:x|twitter)\.com\/[^\s"')]+/g,
    cleanUrl
  );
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
    const aria = (el.getAttribute?.('aria-label') || '').toLowerCase();
    const text = (el.textContent || '').trim().toLowerCase();
    const cls = String(el.className || '').toLowerCase();
    const testid = (el.getAttribute?.('data-testid') || '').toLowerCase();
    if (aria.includes('copy link') || text.includes('copy link') ||
        cls.includes('copy-link') || cls.includes('copylink') ||
        testid.includes('copy-link') || testid.includes('copylink')) {
      if (tweetUrl) setTimeout(() => GM_setClipboard(cleanUrl(tweetUrl), 'text'), 50);
      return;
    }
    const button = el.closest('button');
    if (!button || button.closest('[role="menu"]')) return;
    const article = button.closest('article');
    const link = article?.querySelector('a[href*="/status/"]');
    if (link) tweetUrl = link.getAttribute('href');
  }, true);
})();
