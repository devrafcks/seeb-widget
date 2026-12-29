import { mount } from './core/index.js';

const KEY = 'seeb.settings';

/** No site, as preferências ficam no localStorage do próprio site. */
const storage = {
  load: async () => JSON.parse(localStorage.getItem(KEY)),
  save: (settings) => attempt(() => localStorage.setItem(KEY, JSON.stringify(settings))),
  clear: () => attempt(() => localStorage.removeItem(KEY)),
  watch: (callback) => addEventListener('storage', (event) => event.key === KEY && callback(attempt(() => JSON.parse(event.newValue)))),
};
function attempt(action) {
  try {
    return action();
  } catch {
    return null; // Armazenamento bloqueado: o painel funciona, só não lembra.
  }
}

// Em SSR não há página; carregado duas vezes, vale a primeira.
if (typeof document !== 'undefined' && !window._seebLoaded) {
  window._seebLoaded = true;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => mount(storage));
  else void mount(storage);
}
