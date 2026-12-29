import { SHORTCUTS } from './features.js';
import { h } from './dom.js';
import { Page } from './page.js';
import { Panel } from './panel.js';
import { normalize } from './settings.js';
import { Voice } from './voice.js';

export { normalize } from './settings.js';
export const TAG = 'seeb-widget';

/** Já há um SeeB nesta página, do site ou da extensão? */
export const running = () => [...document.getElementsByTagName(TAG)].some((element) => element.shadowRoot);

/**
 * Monta o SeeB na página.
 * storage: { load(): Promise<object|null>, save(settings), clear(), watch(callback) }
 */
export async function mount(storage) {
  if (running()) return null;
  const host = document.querySelector(TAG) ?? h(TAG);
  const shadow = host.attachShadow({ mode: 'open' });
  const page = new Page();
  let settings = normalize(null);
  let saving = 0;

  const voice = new Voice(() => settings, () => panel.update(settings, voice.speaking));
  const render = () => {
    page.apply(settings);
    panel.update(settings, voice.speaking);
  };
  const app = {
    get settings() {
      return settings;
    },
    get pageIsDark() {
      return page.isDark;
    },
    change(patch) {
      settings = { ...settings, ...patch };
      render();
      if ('voiceRate' in patch || 'voiceGender' in patch) voice.refresh();
      clearTimeout(saving);
      saving = setTimeout(() => storage.save(settings), 150);
    },
    voice() {
      if (voice.speaking) return voice.stop();
      if (!voice.supported) panel.say('Este navegador não tem leitura em voz alta.');
      else panel.say(voice.start() ? '' : 'Não há texto para ler nesta página.');
    },
    reset() {
      clearTimeout(saving);
      voice.stop();
      settings = normalize(null);
      storage.clear();
      render();
    },
  };
  const panel = new Panel(shadow, app);
  const togglePanel = () => (panel.isOpen ? panel.close() : panel.open());

  addEventListener(
    'keydown',
    (event) => {
      // AltGr chega como Ctrl+Alt e serve para digitar.
      if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.getModifierState?.('AltGraph')) return;
      const [origin] = event.composedPath();
      const typing = origin instanceof Element && origin.closest('input, textarea, select, [contenteditable]');
      if (typing && /mac|iphone|ipad/i.test(navigator.platform)) return;
      const letter = event.code?.replace(/^(Key|Digit)/, '') || event.key?.toUpperCase();
      const action = SHORTCUTS.find(([key]) => key === letter)?.[2];
      if (!action) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (action === 'panel') togglePanel();
      else if (typeof action === 'string') app[action]();
      else app.change(action(settings));
    },
    true,
  );
  // As teclas usadas no painel não acionam atalhos do site.
  for (const type of ['keydown', 'keyup', 'keypress']) shadow.addEventListener(type, (event) => event.stopPropagation());

  settings = normalize(await storage.load().catch(() => null));
  show(host);
  render();
  storage.watch((saved) => {
    settings = normalize(saved);
    render();
  });
  // Alguns frameworks refazem o documento inteiro e levam o SeeB junto.
  new MutationObserver(() => host.isConnected || show(host)).observe(document, { childList: true, subtree: true });
  return { togglePanel };
}

/**
 * No fim do <body>: é o único lugar em que o React 18 e o 19 aceitam um elemento a mais ao hidratar.
 * Na camada superior, para nada cobrir o painel e o filtro do <html> não chegar nele.
 */
function show(host) {
  if (host.parentNode !== document.body) document.body.append(host);
  if (typeof host.showPopover !== 'function') return;
  host.popover = 'manual';
  try {
    host.showPopover();
  } catch {
    // Já aberto.
  }
}
