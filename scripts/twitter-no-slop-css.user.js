// ==UserScript==
// @name         Twitter No Slop CSS
// @version      1.6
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
  function injectCSS(css) {
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
  }
  fetch('https://ruukulada.github.io/UserStyles/src/twitternoslop.css')
    .then(r => r.text()).then(injectCSS);
  function cleanUrl(url) {
    try {
      const parsed = new URL(url, location.href);
      if (!/^(?:(?:www|mobile|m)\.)?(?:x|twitter)\.com$/.test(parsed.hostname)) return url;
      parsed.hostname = 'vxtwitter.com';
      parsed.search = '';
      return parsed.toString();
    } catch { return url; }
  }
  function cleanText(text) {
    return text.replace(/https?:\/\/(?:(?:www|mobile|m)\.)?(?:x|twitter)\.com\/[^\s"')]+/g, cleanUrl);
  }
  document.addEventListener('copy', e => {
    const text = e.clipboardData?.getData('text/plain');
    if (text) {
      const cleaned = cleanText(text);
      if (cleaned !== text) e.clipboardData.setData('text/plain', cleaned);
    }
  });
  let tweetUrl = null;
  document.addEventListener('click', e => {
    const el = e.target;
    if (!el?.closest) return;
    const label = el.closest('button,[role="menuitem"]');
    if (label && /copy link/i.test([
      label.getAttribute('aria-label'),
      label.textContent,
      label.className,
      label.getAttribute('data-testid')
    ].join(' '))) {
      if (tweetUrl) setTimeout(() => GM_setClipboard(cleanUrl(tweetUrl), 'text'), 50);
      return;
    }
    const button = el.closest('button');
    if (!button || button.closest('[role="menu"]')) return;
    const article = button.closest('article');
    const link = article?.querySelector('a[href*="/status/"]');
    if (link) tweetUrl = link.href;
  }, true);
})();
