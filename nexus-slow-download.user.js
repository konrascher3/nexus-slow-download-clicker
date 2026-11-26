// ==UserScript==
// @name         Nexus Mods Slow Download Auto-Click (unofficial)
// @namespace    https://github.com/konrascher3
// @version      1.0.0
// @description  Automatically clicks "Slow download" on Nexus Mods file pages and closes the tab afterwards. Runs inside the page: no screen capture, no mouse control.
// @author       konrascher3
// @license      MIT
// @homepageURL  https://github.com/konrascher3/nexus-slow-download-clicker
// @downloadURL  https://raw.githubusercontent.com/konrascher3/nexus-slow-download-clicker/main/nexus-slow-download.user.js
// @updateURL    https://raw.githubusercontent.com/konrascher3/nexus-slow-download-clicker/main/nexus-slow-download.user.js
// @match        https://www.nexusmods.com/*/mods/*
// @run-at       document-idle
// @noframes
// @grant        window.close
// ==/UserScript==

(function () {
  'use strict';

  // ---- Settings ------------------------------------------------------------
  const CONFIG = {
    buttonText: 'slow download', // Button label (lower case)
    closeTab: true,              // Close the tab after clicking
    closeDelayMs: 8000,          // Wait before closing (the download must have started)
    pollMs: 500,                 // How often to look for the button
    maxWaitMs: 60000,            // Give up after this long
    diagnoseEveryMs: 5000,       // Progress messages in the console
  };
  // --------------------------------------------------------------------------

  const log = (...args) => console.log('[NexusAutoClick]', ...args);

  // Only active on file pages (URL contains file_id=...)
  if (!/[?&]file_id=\d+/.test(location.search)) {
    return;
  }

  const normalize = (s) => (s || '').replace(/\s+/g, ' ').trim().toLowerCase();
  const hasText = (el) => normalize(el.textContent) === CONFIG.buttonText;

  // Walks all elements, including open shadow roots
  function* allElements(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
    let node;
    while ((node = walker.nextNode())) {
      yield node;
      if (node.shadowRoot) {
        yield* allElements(node.shadowRoot);
      }
    }
  }

  // Deepest element whose text exactly matches the label (e.g. the <span>)
  function findLabels() {
    const labels = [];
    for (const el of allElements(document)) {
      if (hasText(el) && !Array.from(el.children).some(hasText)) {
        labels.push(el);
      }
    }
    return labels;
  }

  // Climb from the text element to the clickable parent
  function toClickable(label) {
    return label.closest('button, a, [role="button"]') || label;
  }

  function usabilityProblem(el) {
    const rect = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    if (rect.width === 0 || rect.height === 0) return 'zero size (not visible)';
    if (style.visibility === 'hidden' || style.display === 'none') return 'hidden';
    if (el.disabled || el.getAttribute('aria-disabled') === 'true') return 'disabled';
    return null;
  }

  function realisticClick(el) {
    try {
      const opts = { bubbles: true, cancelable: true, composed: true };
      el.dispatchEvent(new MouseEvent('mousedown', opts));
      el.dispatchEvent(new MouseEvent('mouseup', opts));
      el.dispatchEvent(new MouseEvent('click', opts));
    } catch (err) {
      log('Event click failed, falling back to el.click():', err);
      el.click();
    }
  }

  const startedAt = Date.now();
  let lastDiagnosis = 0;
  log('Looking for "' + CONFIG.buttonText + '" ...');

  const timer = setInterval(() => {
    if (Date.now() - startedAt > CONFIG.maxWaitMs) {
      clearInterval(timer);
      log('Gave up: no clickable button found.');
      return;
    }

    const labels = findLabels();
    let target = null;
    let problem = null;

    for (const label of labels) {
      const candidate = toClickable(label);
      problem = usabilityProblem(candidate);
      if (!problem) {
        target = candidate;
        break;
      }
    }

    if (!target) {
      if (Date.now() - lastDiagnosis > CONFIG.diagnoseEveryMs) {
        lastDiagnosis = Date.now();
        log(
          labels.length === 0
            ? 'No element with exactly this text found yet.'
            : 'Text found (' + labels.length + 'x) but not clickable: ' + problem,
          labels
        );
      }
      return;
    }

    clearInterval(timer);
    log('Clicking:', target);
    realisticClick(target);

    if (CONFIG.closeTab) {
      setTimeout(() => {
        log('Closing tab.');
        window.close();
      }, CONFIG.closeDelayMs);
    }
  }, CONFIG.pollMs);
})();
