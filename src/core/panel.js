import { CHOICES, SHORTCUTS, TOGGLES, toggle } from './features.js';
import { adopt, h, luminance } from './dom.js';
import css from './panel.css';
import regular from '../../assets/atkinson-hyperlegible-latin-400-normal.woff2';
import bold from '../../assets/atkinson-hyperlegible-latin-700-normal.woff2';
import logo from '../../assets/logo.webp';

const PLACES = {
  'top-left': ['↖', 'Em cima, à esquerda'],
  'top-center': ['↑', 'Em cima, no centro'],
  'top-right': ['↗', 'Em cima, à direita'],
  'left-center': ['←', 'À esquerda'],
  'right-center': ['→', 'À direita'],
  'bottom-left': ['↙', 'Embaixo, à esquerda'],
  'bottom-center': ['↓', 'Embaixo, no centro'],
  'bottom-right': ['↘', 'Embaixo, à direita'],
};
const SIZE = 58;
const EDGE = 20;

let fonts = false;
/** A fonte vem dentro do próprio arquivo: nenhum pedido a servidor de fontes. */
export function loadFonts() {
  if (fonts) return;
  fonts = true;
  for (const [bytes, weight] of [[regular, '400'], [bold, '700']]) document.fonts.add(new FontFace('SeeB Atkinson', bytes, { weight }));
}

function drawLogo() {
  const canvas = h('canvas', { width: 144, height: 144 });
  createImageBitmap(new Blob([logo], { type: 'image/webp' })).then((image) => canvas.getContext('2d').drawImage(image, 0, 0), () => undefined);
  return canvas;
}

/** O botão flutuante e o painel. Só mostra e pergunta; quem muda a página é o app. */
export class Panel {
  #app;
  #root;
  #launcher;
  #panel;
  #guide = h('div', { class: 'guide', hidden: true });
  #sync = [];
  #settings;

  constructor(shadow, app) {
    this.#app = app;
    this.#settings = app.settings;
    adopt(shadow, css);
    this.#launcher = h('button', { class: 'launcher', type: 'button', 'aria-label': 'Abrir o painel de acessibilidade SeeB', 'aria-haspopup': 'dialog', 'aria-expanded': 'false', title: 'Acessibilidade SeeB (Alt+A)' }, drawLogo());
    this.#panel = this.#build();
    this.#root = h('div', { class: 'root', lang: 'pt-BR' }, this.#guide, this.#launcher, this.#panel);
    shadow.append(this.#root);
    this.#drag();

    addEventListener('pointermove', (event) => this.#guideTo(event.clientY), { passive: true });
    addEventListener('focusin', (event) => {
      const box = event.target instanceof Element && event.target !== shadow.host ? event.target.getBoundingClientRect() : null;
      if (box) this.#guideTo(box.top + box.height / 2);
    });
    addEventListener('resize', () => this.#place(this.#settings), { passive: true });
  }

  get isOpen() {
    return this.#root.classList.contains('open');
  }

  open() {
    loadFonts();
    this.#root.classList.add('open');
    this.#launcher.setAttribute('aria-expanded', 'true');
    this.#panel.querySelector('.close').focus({ preventScroll: true });
  }

  close() {
    if (!this.isOpen) return;
    const held = this.#panel.contains(this.#root.getRootNode().activeElement);
    this.#root.classList.remove('open');
    this.#launcher.setAttribute('aria-expanded', 'false');
    if (held) this.#launcher.focus({ preventScroll: true });
  }

  update(settings, speaking) {
    this.#settings = settings;
    const { style } = this.#root;
    const ink = (color) => (luminance(color) > 0.3 ? '#10243a' : '#fff');
    style.setProperty('--main', settings.widgetIconColor);
    style.setProperty('--on-main', ink(settings.widgetIconColor));
    style.setProperty('--panel', settings.widgetPanelColor);
    style.setProperty('--panel-ink', luminance(settings.widgetPanelColor) > 0.3 ? '#1a4975' : '#fff');
    if (settings.readableFont) loadFonts();
    this.#guide.hidden = !settings.readingGuide;
    this.#guide.style.height = `${settings.rulerHeight}px`;
    this.#place(settings);
    for (const sync of this.#sync) sync(settings, speaking);
  }

  #guideTo(y) {
    if (this.#guide.hidden) return;
    const { rulerHeight } = this.#settings;
    this.#guide.style.top = `${Math.max(0, Math.min(innerHeight - rulerHeight, y - rulerHeight / 2))}px`;
  }

  #place({ widgetPositionPreset: preset, widgetPositionX: x, widgetPositionY: y }) {
    const [maxX, maxY] = [document.documentElement.clientWidth - SIZE, innerHeight - SIZE];
    const near = (start, end, max) => (preset.includes(start) ? EDGE : preset.includes(end) ? max - EDGE : max / 2);
    const [left, top] = preset === 'custom' ? [x, y] : [near('left', 'right', maxX), near('top', 'bottom', maxY)];
    this.#launcher.style.left = `${Math.max(0, Math.min(maxX, left))}px`;
    this.#launcher.style.top = `${Math.max(0, Math.min(maxY, top))}px`;
  }

  #drag() {
    const button = this.#launcher;
    let start = null;
    let moved = false;
    button.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      const box = button.getBoundingClientRect();
      start = { x: event.clientX, y: event.clientY, left: box.left, top: box.top };
      moved = false;
      button.setPointerCapture(event.pointerId);
    });
    button.addEventListener('pointermove', (event) => {
      if (!start) return;
      const [dx, dy] = [event.clientX - start.x, event.clientY - start.y];
      if (!moved && Math.hypot(dx, dy) < 6) return;
      moved = true;
      button.classList.add('dragging');
      this.#place({ widgetPositionPreset: 'custom', widgetPositionX: start.left + dx, widgetPositionY: start.top + dy });
    });
    const drop = () => {
      start = null;
      button.classList.remove('dragging');
      if (moved) this.#app.change({ widgetPositionPreset: 'custom', widgetPositionX: parseFloat(button.style.left), widgetPositionY: parseFloat(button.style.top) });
    };
    button.addEventListener('pointerup', drop);
    button.addEventListener('pointercancel', drop);
    // O clique também vem do Enter e do Espaço; só o arraste não abre.
    button.addEventListener('click', () => {
      if (moved) moved = false;
      else this.open();
    });
  }

  #build() {
    const { change } = this.#app;
    const pressed = (button, test) => {
      this.#sync.push((settings, speaking) => button.setAttribute('aria-pressed', String(test(settings, speaking))));
      return button;
    };
    const option = (label, onclick, props = {}) => h('button', { class: 'option', type: 'button', onclick, ...props }, label);
    const flags = (...keys) => keys.map((key) => pressed(option(TOGGLES[key][0], () => change(toggle(this.#settings, key))), (s) => s[key]));
    const group = (kind, label, ...children) => h('div', { class: `group ${kind}`, role: 'group', 'aria-label': label }, ...children);
    const pick = (key, label, kind = '') => group(kind, label, ...Object.entries(CHOICES[key]).map(([value, text]) => pressed(option(text, () => change({ [key]: value })), (s) => s[key] === value)));
    const slider = (key, label, min, max, step, text) => {
      const input = h('input', { type: 'range', min, max, step, oninput: () => change({ [key]: input.valueAsNumber }) });
      const shown = h('span');
      this.#sync.push((settings) => {
        input.value = settings[key];
        shown.textContent = text(settings[key]);
        input.setAttribute('aria-valuetext', text(settings[key]));
      });
      return h('label', { class: 'field' }, `${label}: `, shown, input);
    };
    const color = (key, label) => {
      const input = h('input', { type: 'color', oninput: () => change({ [key]: input.value }) });
      this.#sync.push((settings) => (input.value = settings[key]));
      return h('label', { class: 'field' }, label, input);
    };
    const section = (title, ...children) => h('section', {}, h('h3', {}, title), ...children);
    const name = (text) => h('p', { class: 'name', 'aria-hidden': 'true' }, text);

    const voice = option('Ler em voz alta', () => this.#app.voice(), { class: 'option strong', onmousedown: (event) => event.preventDefault() });
    const silent = h('p', { class: 'note', role: 'status' });
    this.#sync.push((settings, speaking) => (voice.textContent = speaking ? 'Parar leitura' : 'Ler em voz alta'));
    this.say = (text) => (silent.textContent = text);
    const already = h('p', { class: 'note', role: 'status', hidden: true }, 'Esta página já é escura, então as cores ficam como estão.');
    this.#sync.push((settings) => (already.hidden = !settings.darkMode || !this.#app.pageIsDark));

    const places = Object.entries(PLACES).map(([value, [arrow, label]]) => pressed(option(arrow, () => change({ widgetPositionPreset: value, widgetPositionX: null, widgetPositionY: null }), { 'aria-label': label, title: label }), (s) => s.widgetPositionPreset === value));
    places.splice(4, 0, h('i'));

    const features = h(
      'div',
      { class: 'page', id: 'recursos', role: 'tabpanel', 'aria-labelledby': 'tab-recursos' },
      section('Daltonismo', pick('colorBlindness', 'Daltonismo')),
      section('Contraste', pick('contrast', 'Contraste')),
      section(
        'Ampliação e leitura',
        group('', 'Texto', ...flags('fontSizeIncreased', 'boldText', 'underlineLinks', 'readableFont')),
        name('Espaçamento'),
        pick('textSpacing', 'Espaçamento', 'three'),
        group('one', 'Leitura em voz alta', voice),
        silent,
        name('Tipo de voz'),
        pick('voiceGender', 'Tipo de voz'),
        slider('voiceRate', 'Velocidade', 0.5, 2, 0.1, (value) => `${value.toFixed(1).replace('.', ',')}x`),
        group('one', 'Guia de leitura', ...flags('readingGuide')),
        slider('rulerHeight', 'Altura da régua', 10, 200, 1, (value) => `${value}px`),
        group('one', 'Linha de foco', ...flags('focusLine')),
        color('focusLineColor', 'Cor da linha de foco'),
      ),
      section(
        'Visibilidade',
        group('', 'Visibilidade', ...flags('invertColors', 'darkMode', 'hideImages', 'hideBgImages', 'pauseAnimations', 'highlightFocus')),
        already,
        group('one', 'Transparência', ...flags('reduceTransparency')),
        slider('brightness', 'Brilho', 50, 150, 1, (value) => `${value}%`),
        slider('saturation', 'Saturação', 0, 200, 1, (value) => `${value}%`),
      ),
      section('Interação', group('', 'Interação', ...flags('bigCursor', 'highlightLinks'))),
      section('Aparência', color('widgetIconColor', 'Cor do ícone e do cabeçalho'), color('widgetPanelColor', 'Cor do fundo do painel')),
      section('Posição do botão', h('p', { class: 'note' }, 'Arraste o botão ou escolha um lugar:'), h('div', { class: 'places', role: 'group', 'aria-label': 'Posição do botão' }, ...places)),
      option('Redefinir tudo', () => this.#app.reset(), { class: 'option strong', style: false }),
    );
    const help = h(
      'div',
      { class: 'page', id: 'atalhos', role: 'tabpanel', 'aria-labelledby': 'tab-atalhos', tabindex: '0', hidden: true },
      section('Atalhos de teclado', h('ul', {}, ...SHORTCUTS.map(([key, label]) => h('li', {}, label, h('kbd', {}, `Alt + ${key}`))))),
    );

    const pages = [features, help];
    const tabs = ['Recursos', 'Atalhos'].map((label, i) => h('button', { type: 'button', role: 'tab', id: `tab-${pages[i].id}`, 'aria-controls': pages[i].id, onclick: () => show(i) }, label));
    const show = (active) =>
      tabs.forEach((tab, i) => {
        tab.setAttribute('aria-selected', String(i === active));
        tab.tabIndex = i === active ? 0 : -1;
        pages[i].hidden = i !== active;
      });
    show(0);
    const bar = h('div', { class: 'tabs', role: 'tablist', 'aria-label': 'Seções do painel' }, ...tabs);
    bar.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      const other = tabs.findIndex((tab) => tab.tabIndex === -1);
      show(other);
      tabs[other].focus();
    });

    const cross = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    for (const [key, value] of Object.entries({ width: 20, height: 20, viewBox: '0 0 20 20', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'aria-hidden': 'true' })) cross.setAttribute(key, value);
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M4 4l12 12M16 4L4 16');
    cross.append(path);

    const panel = h(
      'div',
      { class: 'panel', role: 'dialog', 'aria-label': 'Acessibilidade SeeB' },
      h('header', {}, h('div', { class: 'title' }, h('h2', {}, 'SeeB'), h('button', { class: 'close', type: 'button', 'aria-label': 'Fechar o painel', onclick: () => this.close() }, cross)), bar),
      features,
      help,
    );
    panel.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      this.close();
    });
    return panel;
  }
}
