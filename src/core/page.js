import { adopt, luminance } from './dom.js';
import css from './page.css';
import { SEEN, matrixValues } from './color-vision.js';
import { TextScale } from './text-scale.js';

const SVG = 'http://www.w3.org/2000/svg';
const FLAGS = {
  hideImages: 'hide-images',
  hideBgImages: 'hide-backgrounds',
  bigCursor: 'cursor',
  highlightLinks: 'links',
  underlineLinks: 'underline',
  pauseAnimations: 'still',
  boldText: 'bold',
  readableFont: 'font',
  highlightFocus: 'focus',
  reduceTransparency: 'solid',
};
const LINES = 'p,h1,h2,h3,h4,h5,h6,li,a,td,th,dt,dd,label,blockquote,figcaption,button,pre';

/** Foto usada como fundo CSS, no elemento ou no ::before/::after. Ícones e texturas repetidas ficam de fora. */
function isPhoto(element) {
  const { offsetWidth: width, offsetHeight: height } = element;
  if (width < 80 || height < 60 || height > innerHeight * 1.5 || element === document.body) return false;
  return [null, '::before', '::after'].some((pseudo) => {
    const { backgroundImage, backgroundRepeat, backgroundSize } = getComputedStyle(element, pseudo);
    return /url\("(?!data:image\/svg|[^"]*\.svg)/i.test(backgroundImage) && (/no-repeat/.test(backgroundRepeat) || /cover|contain/.test(backgroundSize));
  });
}

/** O que as preferências fazem na página. Nenhum elemento do site é movido, removido ou envolvido. */
export class Page {
  #root = document.documentElement;
  #scale = null;
  #solid = false;
  #photos = false;
  #filters = null;
  #line = null;
  #lineOn = false;
  #added = new Set();
  #touched = new Set();
  #observer = new MutationObserver((records) => this.#changed(records));
  #timer = 0;

  constructor() {
    adopt(document, css);
    const follow = (event) => this.#lineOn && this.#mark(event.target);
    document.addEventListener('pointerover', follow, { passive: true });
    document.addEventListener('focusin', follow);
  }

  /** A página já é escura? Inverter um site escuro o deixaria claro. */
  get isDark() {
    const colors = [document.body, this.#root].map((element) => luminance(getComputedStyle(element).backgroundColor));
    return (colors.find((value) => value !== null) ?? luminance(this.#canvas())) < 0.18;
  }

  apply(settings) {
    const flags = Object.entries(FLAGS).flatMap(([key, flag]) => (settings[key] ? [flag] : []));
    if (settings.textSpacing !== 'normal') flags.push(`spacing-${settings.textSpacing}`);

    const dark = settings.darkMode && !this.isDark;
    const filter = this.#filter(settings, dark);
    if (filter) {
      flags.push('filter');
      if (dark || settings.invertColors) {
        flags.push('reinvert');
        this.#root.style.setProperty('--seeb-undo', dark ? 'invert(1) hue-rotate(180deg)' : 'invert(1)');
      }
      if ([document.body, this.#root].every((element) => luminance(getComputedStyle(element).backgroundColor) === null || this.#has('canvas'))) flags.push('canvas');
      this.#root.style.setProperty('--seeb-filter', filter);
    } else {
      this.#root.style.removeProperty('--seeb-filter');
    }
    if (flags.length > 0) this.#root.setAttribute('data-seeb', flags.join(' '));
    else this.#root.removeAttribute('data-seeb');

    this.#lineOn = settings.focusLine;
    if (this.#lineOn) {
      this.#root.style.setProperty('--seeb-line', settings.focusLineColor);
      this.#root.style.setProperty('--seeb-line-ink', luminance(settings.focusLineColor) > 0.18 ? '#111' : '#fff');
    } else {
      this.#mark(null);
      this.#root.style.removeProperty('--seeb-line');
      this.#root.style.removeProperty('--seeb-line-ink');
    }

    this.#grow(settings.fontSizeIncreased);
    this.#opaque(settings.reduceTransparency);
    this.#keepPhotos(flags.includes('reinvert'));
    if (!this.#photos) this.#root.style.removeProperty('--seeb-undo');
    if (this.#root.getAttribute('style') === '') this.#root.removeAttribute('style');

    this.#observer.disconnect();
    if (this.#scale || this.#solid || this.#photos) this.#observer.observe(document.body, { childList: true, characterData: true, subtree: true, ...(this.#photos && { attributeFilter: ['class', 'style'] }) });
  }

  #has(flag) {
    return this.#root.getAttribute('data-seeb')?.split(' ').includes(flag) ?? false;
  }

  #canvas() {
    const probe = document.createElement('i');
    probe.style.setProperty('background-color', 'Canvas', 'important');
    document.body.append(probe);
    const { backgroundColor } = getComputedStyle(probe);
    probe.remove();
    return backgroundColor;
  }

  #filter(settings, dark) {
    const parts = [];
    if (settings.colorBlindness === 'monochromatic') parts.push('grayscale(1)');
    else if (settings.colorBlindness !== 'normal') {
      this.#drawFilters();
      parts.push(`url("#seeb-${settings.colorBlindness}")`);
    }
    if (dark) parts.push('invert(.9) hue-rotate(180deg)');
    else if (settings.invertColors) parts.push('invert(1)');
    if (settings.contrast === 'high') parts.push('contrast(1.5) saturate(1.5)');
    if (settings.brightness !== 100) parts.push(`brightness(${settings.brightness / 100})`);
    if (settings.saturation !== 100) parts.push(`saturate(${settings.saturation / 100})`);
    return parts.join(' ');
  }

  #drawFilters() {
    if (this.#filters?.isConnected) return;
    this.#filters = document.createElementNS(SVG, 'svg');
    this.#filters.setAttribute('aria-hidden', 'true');
    this.#filters.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    for (const name of Object.keys(SEEN)) {
      const filter = document.createElementNS(SVG, 'filter');
      filter.id = `seeb-${name}`;
      filter.setAttribute('color-interpolation-filters', 'linearRGB');
      const matrix = document.createElementNS(SVG, 'feColorMatrix');
      matrix.setAttribute('type', 'matrix');
      matrix.setAttribute('values', matrixValues(name));
      filter.append(matrix);
      this.#filters.append(filter);
    }
    document.body.append(this.#filters);
  }

  #grow(on) {
    if (on && !this.#scale) {
      this.#scale = new TextScale(1.25);
      this.#scale.grow([document.body]);
    } else if (!on && this.#scale) {
      this.#scale.clear();
      this.#scale = null;
    }
  }

  /** Só o que é meio transparente fica sólido. Forçar tudo mostraria menus e janelas escondidos com opacity 0. */
  #opaque(on) {
    if (on === this.#solid) return;
    this.#solid = on;
    if (on) this.#markSolid([document.body]);
    else document.querySelectorAll('[data-seeb-solid]').forEach((element) => element.removeAttribute('data-seeb-solid'));
  }

  #markSolid(roots) {
    const found = roots.flatMap((root) => [root, ...root.querySelectorAll('*')]).filter((element) => {
      const opacity = Number(getComputedStyle(element).opacity);
      return opacity > 0.05 && opacity < 1;
    });
    for (const element of found) element.setAttribute('data-seeb-solid', '');
  }

  /** Fotos de fundo voltam à cor certa quando a página está invertida. */
  #keepPhotos(on) {
    if (on === this.#photos) return;
    this.#photos = on;
    if (on) this.#markPhotos([document.body, ...document.body.querySelectorAll('*')]);
    else document.querySelectorAll('[data-seeb-photo]').forEach((element) => element.removeAttribute('data-seeb-photo'));
  }

  #markPhotos(elements) {
    const found = elements.filter((element) => element instanceof HTMLElement && isPhoto(element));
    // Só o de fora: inverter um dentro do outro traria o negativo de volta.
    for (const element of found) if (!element.parentElement.closest('[data-seeb-photo]')) element.setAttribute('data-seeb-photo', '');
  }

  #changed(records) {
    for (const { type, target, addedNodes } of records) {
      if (type === 'attributes') this.#touched.add(target);
      if (type === 'characterData') this.#added.add(target.parentElement);
      for (const node of addedNodes) this.#added.add(node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement);
    }
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => {
      const roots = [...this.#added].filter((element) => element?.isConnected && document.body.contains(element));
      this.#added.clear();
      this.#scale?.grow(roots);
      if (this.#solid) this.#markSolid(roots);
      if (this.#photos) this.#markPhotos([...roots.flatMap((root) => [root, ...root.querySelectorAll('*')]), ...[...this.#touched].filter((element) => document.body.contains(element))]);
      this.#touched.clear();
    }, 120);
  }

  #mark(target) {
    const line = target instanceof Element && document.body.contains(target) ? target.closest(LINES) : null;
    if (line === this.#line) return;
    this.#line?.removeAttribute('data-seeb-line');
    line?.setAttribute('data-seeb-line', '');
    this.#line = line;
  }
}
