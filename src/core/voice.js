const FEMALE = /\b(female|woman|girl|maria|francisca|luciana|fernanda|leila|joana|victoria|karen|moira|samantha|zira|susan|google português)/i;
const MALE = /\b(male|man|boy|antonio|antônio|daniel|david|george|mark|reed|oskar|felipe|ricardo)\b/i;

/** Quebra o texto em frases curtas: o Chrome corta falas longas no meio. */
export function sentences(text, max = 220) {
  const parts = [];
  for (const phrase of text.replace(/[ \t]+/g, ' ').match(/[^.!?\n]+[.!?]*\n*/g) ?? []) {
    let rest = phrase.trim();
    while (rest.length > max) {
      const cut = rest.lastIndexOf(' ', max);
      parts.push(rest.slice(0, cut > 0 ? cut : max).trim());
      rest = rest.slice(cut > 0 ? cut : max).trim();
    }
    if (rest) parts.push(rest);
  }
  return parts;
}

export function pickVoice(voices, lang, gender) {
  const base = lang.slice(0, 2).toLowerCase();
  const same = voices.filter((voice) => voice.lang.toLowerCase().startsWith(base));
  const pool = same.length > 0 ? same : voices;
  const [wanted, other] = gender === 'male' ? [MALE, FEMALE] : [FEMALE, MALE];
  return pool.find((voice) => wanted.test(voice.name)) ?? pool.find((voice) => !other.test(voice.name)) ?? pool[0] ?? null;
}

/** Leitura em voz alta com as vozes do próprio sistema. */
export class Voice {
  #queue = [];
  #at = 0;
  #turn = 0;
  #options;
  #onChange;

  constructor(options, onChange) {
    this.#options = options;
    this.#onChange = onChange;
    if (this.supported) {
      speechSynthesis.getVoices();
      addEventListener('pagehide', () => this.stop());
    }
  }

  get supported() {
    return 'speechSynthesis' in globalThis && 'SpeechSynthesisUtterance' in globalThis;
  }

  get speaking() {
    return this.#queue.length > 0;
  }

  /** Lê a seleção; sem seleção, o conteúdo principal. Devolve false se não houver o que ler. */
  start() {
    const text = String(getSelection() ?? '').trim() || (document.querySelector('main, [role="main"], article') ?? document.body).innerText;
    this.#queue = sentences(text);
    this.#at = 0;
    this.#speak();
    return this.speaking;
  }

  stop() {
    if (!this.speaking) return;
    this.#queue = [];
    this.#turn++;
    speechSynthesis.cancel();
    this.#onChange();
  }

  /** Velocidade ou voz mudou: recomeça da frase em que estava. */
  refresh() {
    if (this.speaking) this.#speak();
  }

  #speak() {
    const turn = ++this.#turn;
    speechSynthesis.cancel();
    this.#onChange();
    const next = () => {
      if (turn !== this.#turn) return;
      if (this.#at >= this.#queue.length) return this.stop();
      const { voiceRate, voiceGender } = this.#options();
      const lang = document.documentElement.lang || 'pt-BR';
      const speech = new SpeechSynthesisUtterance(this.#queue[this.#at]);
      speech.lang = lang;
      speech.rate = voiceRate;
      speech.voice = pickVoice(speechSynthesis.getVoices(), lang, voiceGender);
      speech.onend = () => {
        if (turn !== this.#turn) return;
        this.#at++;
        next();
      };
      speech.onerror = () => turn === this.#turn && this.stop();
      speechSynthesis.speak(speech);
    };
    next();
  }
}
