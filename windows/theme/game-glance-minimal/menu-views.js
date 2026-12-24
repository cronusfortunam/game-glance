// Secondary BrowserViews aren't descendants of the BPM document.
// Inspect only the sibling portal of a known menu surface. No React writes.
(() => {
  const anchors = '.mV0XPo884B8-, .vAH3wKorak0-';
  const selector = 'link[rel="stylesheet"][href*="/game-glance-minimal/"][href*="bigpicture.custom.css"]';
  const owned = new Map();
  let timer, attempts = 0;

  function view(anchor) {
    const key = Object.keys(anchor).find(k => k.startsWith('__reactFiber$'));
    if (!key) return;
    const host = anchor[key]?.return;
    const popup = (host?.sibling ?? host?.alternate?.sibling)?.memoizedProps?.ownerWindow;
    const doc = popup?.document;
    if (!doc || doc === document || popup.closed) return;
    const root = anchor.matches('.mV0XPo884B8-') ? '.BasicUI.vmUN9Pgmwks-' : '.nYSRqsISvko-';
    if (doc.querySelector(root)) return doc;
  }

  function sync() {
    timer = undefined;
    const source = document.querySelector(selector);
    const active = new Set();
    let pending = false;
    if (source) for (const anchor of document.querySelectorAll(anchors)) {
      try {
        const doc = view(anchor);
        if (!doc?.head) { pending = true; continue; }
        active.add(doc);
        if (owned.get(doc)?.isConnected || doc.querySelector(selector)) continue;
        const link = source.cloneNode(false);
        doc.head.appendChild(link);
        owned.set(doc, link);
      } catch { /* Leave unknown Steam views unchanged. */ }
    }
    for (const [doc, link] of owned) if (!active.has(doc)) {
      link.remove();
      owned.delete(doc);
    }
    if (pending && ++attempts < 12) timer = setTimeout(sync, 100);
  }

  const observer = new MutationObserver(records => {
    for (const record of records) for (const list of [record.addedNodes, record.removedNodes]) {
      for (const node of list) {
        if (node.nodeType !== 1) continue;
        const target = anchors + ', ' + selector;
        if (!node.matches(target) && (!node.childElementCount || !node.querySelector(target))) continue;
        attempts = 0;
        if (timer === undefined) timer = setTimeout(sync, 0);
        return;
      }
    }
  });
  function start() {
    if (!document.title.startsWith('SP BPM') && !document.querySelector('.BasicUI.GamepadMode')) return;
    observer.observe(document.documentElement, {subtree:true, childList:true});
    sync();
  }
  window.addEventListener('pagehide', () => {
    observer.disconnect();
    clearTimeout(timer);
    for (const link of owned.values()) link.remove();
    owned.clear();
  }, {once:true});
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true});
  else start();
})();
