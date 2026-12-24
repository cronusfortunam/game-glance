// Secondary BrowserViews aren't descendants of the BPM document.
// Inspect only the sibling portal of a known menu surface. No React writes.
(() => {
  const anchors = '.mV0XPo884B8-, .vAH3wKorak0-';
  const selector = 'link[rel="stylesheet"][href*="/game-glance-minimal/"][href*="bigpicture.custom.css"]';
  const cssLoaderTheme = 'style.css-loader-style';
  const owned = new Map();
  let timer, attempts = 0;
  let footerMarks = new Map();

  // Port the upstream native footer discovery, not its Deck-specific input host.
  // Mark only a recognized hint row; Steam retains every glyph, handler and label.
  function syncFooter(source) {
    const next = new Map();
    const footer = source && document.getElementById('Footer');
    if (footer?.children.length === 1) {
      const row = footer.firstElementChild;
      const children = [...row.children];
      const spacers = children.filter(e => !e.children.length && !e.textContent?.trim() &&
        Number(window.getComputedStyle(e).flexGrow) > 0);
      const groups = children.filter(e => e !== spacers[0]);
      if (spacers.length === 1 && groups.length && groups.every(e =>
        e.children.length === 2 && e.children[0].querySelector('img,svg,[role="img"]') &&
        e.children[1].textContent?.trim())) {
        next.set(footer, 'data-ggw-footer');
        next.set(row, 'data-ggw-footer-row');
        next.set(spacers[0], 'data-ggw-footer-spacer');
        for (const group of groups) next.set(group, 'data-ggw-footer-group');
      }
    }
    for (const [node, mark] of footerMarks) {
      if (next.get(node) === mark.name) continue;
      if (node.getAttribute(mark.name) === 'true') {
        if (mark.before === null) node.removeAttribute(mark.name);
        else node.setAttribute(mark.name, mark.before);
      }
      footerMarks.delete(node);
    }
    for (const [node, name] of next) {
      if (!footerMarks.has(node)) footerMarks.set(node, {name, before:node.getAttribute(name)});
      if (node.getAttribute(name) !== 'true') node.setAttribute(name, 'true');
    }
  }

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
    const source = document.querySelector(cssLoaderTheme) ? null : document.querySelector(selector);
    syncFooter(source);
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
    for (const record of records) {
      if (record.target.nodeType === 1 && record.target.closest('#Footer') ||
          record.target.parentElement?.closest('#Footer')) {
        if (timer === undefined) timer = setTimeout(sync, 0);
        return;
      }
    }
    for (const record of records) for (const list of [record.addedNodes, record.removedNodes]) {
      for (const node of list) {
        if (node.nodeType !== 1) continue;
        const target = anchors + ', ' + selector + ', #Footer, ' + cssLoaderTheme;
        if (!node.matches(target) && (!node.childElementCount || !node.querySelector(target))) continue;
        attempts = 0;
        if (timer === undefined) timer = setTimeout(sync, 0);
        return;
      }
    }
  });
  function start() {
    if (!document.title.startsWith('SP BPM') && !document.querySelector('.BasicUI.GamepadMode')) return;
    observer.observe(document.documentElement, {subtree:true, childList:true, characterData:true});
    sync();
  }
  window.addEventListener('pagehide', () => {
    observer.disconnect();
    clearTimeout(timer);
    syncFooter(null);
    for (const link of owned.values()) link.remove();
    owned.clear();
  }, {once:true});
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true});
  else start();
})();
