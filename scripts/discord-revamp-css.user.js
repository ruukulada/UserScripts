// ==UserScript==
// @name         Discord Revamp
// @version      1.0
// @description  Loads custom CSS for Discord Revamp theme
// @author       https://github.com/ruukulada
// @namespace    https://github.com/ruukulada
// @match        https://discord.com/*
// @icon         https://www.google.com/s2/favicons?domain=discord.com
// @license      MIT
// @grant        none
// @inject-into  content
// ==/UserScript==

(function () {
  'use strict';
  function injectCSS(css) {
    const style = document.createElement('style');
    style.type = 'text/css'; style.innerHTML = css;
    document.head.appendChild(style);
  }
  function loadExternalCSS(url) {
    fetch(url)
      .then((response) => response.text())
      .then((css) => { injectCSS(css); })
  }
  const cssUrl = 'https://ruukulada.github.io/DiscordRevamp/layout.css';
  loadExternalCSS(cssUrl);
})();
