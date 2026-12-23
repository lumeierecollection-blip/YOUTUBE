// Run in an article page: highlights the phrase where the page itself prints it and returns its box, or null.
phrase => {
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let text = '', map = [], n;
  while ((n = walk.nextNode())) {
    if (!n.parentElement || !n.parentElement.getClientRects().length) continue;
    for (let i = 0; i < n.data.length; i++) {
      const c = /\s/.test(n.data[i]) ? ' ' : n.data[i].toLowerCase();
      if (c === ' ' && text.endsWith(' ')) continue;
      text += c; map.push([n, i]);
    }
    if (!text.endsWith(' ')) { text += ' '; map.push([n, n.data.length]); }
  }
  const at = text.indexOf(phrase.toLowerCase());
  if (at < 0) return null;
  const parts = new Map();
  for (let i = at; i < at + phrase.length; i++) {
    const [node, o] = map[i];
    if (o >= node.data.length) continue;
    const p = parts.get(node) || [o, o];
    p[1] = o + 1; parts.set(node, p);
  }
  const marks = [];
  for (const [node, [a, b]] of parts) {
    const r = document.createRange(); r.setStart(node, a); r.setEnd(node, b);
    const m = document.createElement('mark'); m.style.background = '#f6d65a'; m.style.color = '#111'; m.dataset.q = '1';
    r.surroundContents(m); marks.push(m);
  }
  const boxes = marks.map(m => m.getBoundingClientRect());
  const block = marks[0].closest('h1, h2, p, li, td, blockquote, div').getBoundingClientRect();
  return {
    x0: Math.min(...boxes.map(b => b.left)) + scrollX, y0: Math.min(...boxes.map(b => b.top)) + scrollY,
    x1: Math.max(...boxes.map(b => b.right)) + scrollX, y1: Math.max(...boxes.map(b => b.bottom)) + scrollY,
    left: block.left + scrollX, width: block.width, pageHeight: document.documentElement.scrollHeight,
  };
}
