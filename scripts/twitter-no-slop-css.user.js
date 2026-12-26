
// ==UserScript==
// @name         Twitter No Slop CSS
// @version      1.5
// @description  Loads custom CSS for Twitter to remove slop and converts copied links to vxtwitter.
// @author       https://github.com/ruukulada
// @namespace    https://github.com/ruukulada
// @match        https://*.x.com/*
// @icon         https://abs.twimg.com/favicons/twitter.2.ico
// @license      MIT
// @grant        none
// @inject-into  content
// @run-at       document-idle
// ==/UserScript==

(function () {
  // css
  'use strict';
  function injectCSS(css) {
    const style = document.createElement('style');
    style.type = 'text/css'; style.innerHTML = css;
    document.head.appendChild(style);
  }
  function loadExternalCSS(url) {
    fetch(url)
      .then((response) => response.text())
      .then(injectCSS);
  }
  const cssUrl = 'https://ruukulada.github.io/UserStyles/src/twitternoslop.css';
  loadExternalCSS(cssUrl);

  // vxtwitter
  function cleanText(text) {
    return text.replace(
      /https?:\/\/(?:(?:www|mobile|m)\.)?(?:x|twitter)\.com\/[^\s"')]+/g,
      (match) => {
        const url = new URL(match);
        url.hostname = 'vxtwitter.com'; url.search = '';
        return url.toString();
      }
    );
  }
  document.addEventListener('copy', (e) => {
    const text = e.clipboardData?.getData('text/plain');
    if (!text) return;
    const cleaned = cleanText(text);
    if (cleaned !== text) {
      e.clipboardData.setData('text/plain', cleaned);
    }
  });
})();
