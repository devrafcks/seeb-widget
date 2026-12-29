const FIELDS = new Set(['INPUT', 'TEXTAREA', 'SELECT']);
const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'SEEB-WIDGET']);

function* withText(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT, (node) => (SKIP.has(node.tagName) || node instanceof SVGElement ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT));
  for (let node = root; node; node = walker.nextNode()) {
    if (SKIP.has(node.tagName) || node instanceof SVGElement) continue;
    if (FIELDS.has(node.tagName) || [...node.childNodes].some((child) => child.nodeType === Node.TEXT_NODE && child.data.trim())) yield node;
  }
}

/**
 * Aumenta só o texto, também em sites que usam px. Mede tudo antes de escrever:
 * medir e escrever alternado faria cada nível herdar o aumento do anterior.
 */
export class TextScale {
  #factor;
  #grown = new Map();

  constructor(factor) {
    this.#factor = factor;
  }

  grow(roots) {
    for (const element of this.#grown.keys()) if (!element.isConnected) this.#grown.delete(element);
    const fresh = new Set();
    for (const root of roots) if (root.isConnected) for (const element of withText(root)) if (!this.#grown.has(element)) fresh.add(element);
    if (fresh.size === 0) return;

    // Os pais já aumentados voltam ao normal enquanto os filhos novos são medidos.
    const parents = new Set();
    for (const element of fresh) for (let up = element.parentElement; up; up = up.parentElement) if (this.#grown.has(up)) parents.add(up);
    for (const parent of parents) this.#restore(parent);

    const sizes = [...fresh].map((element) => {
      const { fontSize, lineHeight } = getComputedStyle(element);
      const size = parseFloat(fontSize);
      const line = parseFloat(lineHeight);
      return { element, size: `${+(size * this.#factor).toFixed(2)}px`, line: line && size ? (line / size).toFixed(3) : null };
    });
    for (const { element, size, line } of sizes) {
      const { style } = element;
      this.#grown.set(element, { size, line, before: ['font-size', 'line-height'].map((name) => [name, style.getPropertyValue(name), style.getPropertyPriority(name)]) });
      this.#write(element);
    }
    for (const parent of parents) this.#write(parent);
  }

  clear() {
    for (const element of this.#grown.keys()) {
      this.#restore(element);
      if (element.getAttribute('style') === '') element.removeAttribute('style');
    }
    this.#grown.clear();
  }

  #write(element) {
    const { size, line } = this.#grown.get(element);
    element.style.setProperty('font-size', size, 'important');
    if (line) element.style.setProperty('line-height', line, 'important');
  }

  #restore(element) {
    for (const [name, value, priority] of this.#grown.get(element).before) {
      if (value) element.style.setProperty(name, value, priority);
      else element.style.removeProperty(name);
    }
  }
}
