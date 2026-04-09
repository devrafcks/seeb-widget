if (typeof window === 'undefined' || typeof document === 'undefined') {
    // SSR environment (Next.js, Angular Universal, Nuxt) — skip silently
} else if (window._seebLoaded) {
    console.warn('SeeB widget already loaded. Skipping.');
} else {
    window._seebLoaded = true;

    const ICON_URL_DEFAULT = 'https://raw.githubusercontent.com/devrafcks/seeb-extension/main/icons/logo.png';

    const SHORTCUTS = [
        { keys: 'Alt + A', label: 'Abrir/Fechar painel' },
        { keys: 'Alt + T', label: 'Ampliar texto' },
        { keys: 'Alt + E', label: 'Espaçamento de texto' },
        { keys: 'Alt + B', label: 'Negrito' },
        { keys: 'Alt + U', label: 'Sublinhar links' },
        { keys: 'Alt + V', label: 'Leitor de Voz' },
        { keys: 'Alt + J', label: 'Realçar Foco do Teclado' },
        { keys: 'Alt + G', label: 'Guia de leitura' },
        { keys: 'Alt + F', label: 'Linha de foco' },
        { keys: 'Alt + C', label: 'Alternar contraste alto' },
        { keys: 'Alt + I', label: 'Inverter cores' },
        { keys: 'Alt + D', label: 'Modo escuro' },
        { keys: 'Alt + H', label: 'Ocultar imagens' },
        { keys: 'Alt + M', label: 'Cursor grande' },
        { keys: 'Alt + K', label: 'Links destacados' },
        { keys: 'Alt + P', label: 'Parar animações' },
        { keys: 'Alt + R', label: 'Redefinir tudo' },
        { keys: 'Alt + 1', label: 'Daltonismo: Normal' },
        { keys: 'Alt + 2', label: 'Daltonismo: Protanopia' },
        { keys: 'Alt + 3', label: 'Daltonismo: Deuteranopia' },
        { keys: 'Alt + 4', label: 'Daltonismo: Tritanopia' },
        { keys: 'Alt + 5', label: 'Daltonismo: Monocromático' },
    ];

    const POSITION_PRESETS = {
        'top-left':      { top: '20px',    left: '20px',  right: 'auto', bottom: 'auto', transform: 'none' },
        'top-center':    { top: '20px',    left: '50%',   right: 'auto', bottom: 'auto', transform: 'translateX(-50%)' },
        'top-right':     { top: '20px',    right: '20px', left: 'auto',  bottom: 'auto', transform: 'none' },
        'left-center':   { top: '50%',     left: '20px',  right: 'auto', bottom: 'auto', transform: 'translateY(-50%)' },
        'right-center':  { top: '50%',     right: '20px', left: 'auto',  bottom: 'auto', transform: 'translateY(-50%)' },
        'bottom-left':   { bottom: '20px', left: '20px',  right: 'auto', top: 'auto',    transform: 'none' },
        'bottom-center': { bottom: '20px', left: '50%',   right: 'auto', top: 'auto',    transform: 'translateX(-50%)' },
        'bottom-right':  { bottom: '20px', right: '20px', left: 'auto',  top: 'auto',    transform: 'none' },
    };

    const ROOT  = document.documentElement;
    const BODY  = document.body;
    const CONTENT_WRAPPER_ID = 'seeb-content-wrapper';

    // ─── Global CSS (injected into <head>) ───────────────────────────────────────
    const GLOBAL_CSS = `
        @import url('https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&display=swap');

        :root {
            --cor-principal:     #003667;
            --cor-destaque:      #014C83;
            --cor-neutra-clara:  #E6EDF3;
            --cor-neutra-escura: #1A4975;
            --cor-fundo-panel:   var(--cor-neutra-clara);
            --cor-fundo-icone:   var(--cor-principal);
            --cor-texto-padrao:  var(--cor-neutra-escura);
            --cor-texto-claro:   #FFFFFF;
            --cor-borda-padrao:  #C3D2E0;
            --cor-borda-clara:   #D3E1EE;
            --cor-borda-foco:    #315A81;
            --cor-fundo-hover:   #D6E6F2;
            --cor-sombra-leve:   rgba(0, 0, 0, 0.08);
            --cor-sombra-media:  rgba(0, 0, 0, 0.2);
            --cor-sombra-destaque: rgba(1, 49, 100, 0.4);
            --a11y-highlight-color: #AED5F2;
            --cor-alerta: #315A81;
            --fonte-principal: 'Atkinson Hyperlegible', sans-serif;
        }

        #${CONTENT_WRAPPER_ID} {
            min-height: 100vh;
            width: 100%;
            position: relative;
            transition: filter 0.3s ease;
        }

        .seeb-reinvert-media #${CONTENT_WRAPPER_ID} img,
        .seeb-reinvert-media #${CONTENT_WRAPPER_ID} video,
        .seeb-reinvert-media #${CONTENT_WRAPPER_ID} picture,
        .seeb-reinvert-media #${CONTENT_WRAPPER_ID} iframe {
            filter: invert(1) hue-rotate(180deg) !important;
        }

        .seeb-hide-images #${CONTENT_WRAPPER_ID} img,
        .seeb-hide-images #${CONTENT_WRAPPER_ID} video,
        .seeb-hide-images #${CONTENT_WRAPPER_ID} picture { visibility: hidden !important; }

        .seeb-big-cursor, .seeb-big-cursor * {
            cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32'%3E%3Cpath d='M4 2 L4 26 L9 21 L13 30 L16 29 L12 20 L20 20 Z' fill='black' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3E%3C/svg%3E") 4 2, auto !important;
        }

        .seeb-highlight-links #${CONTENT_WRAPPER_ID} a {
            outline: 2px solid #0066cc !important;
            background-color: rgba(0, 102, 204, 0.12) !important;
            text-decoration: underline !important;
            border-radius: 2px !important;
            padding: 1px 2px !important;
        }

        .seeb-pause-animations #${CONTENT_WRAPPER_ID} *,
        .seeb-pause-animations #${CONTENT_WRAPPER_ID} *::before,
        .seeb-pause-animations #${CONTENT_WRAPPER_ID} *::after {
            animation-play-state: paused !important;
            transition-duration: 0ms !important;
        }

        .seeb-bold-text #${CONTENT_WRAPPER_ID} * { font-weight: 700 !important; }

        .seeb-underline-links #${CONTENT_WRAPPER_ID} a {
            text-decoration: underline !important;
            text-decoration-thickness: 2px !important;
        }

        .seeb-font-active, .seeb-font-active body {
            font-family: var(--fonte-principal), sans-serif !important;
        }

        .seeb-text-spacing-active,
        .seeb-text-spacing-active #${CONTENT_WRAPPER_ID} p,
        .seeb-text-spacing-active #${CONTENT_WRAPPER_ID} li,
        .seeb-text-spacing-active #${CONTENT_WRAPPER_ID} a,
        .seeb-text-spacing-active #${CONTENT_WRAPPER_ID} span {
            word-spacing: 2px !important;
            letter-spacing: 0.12em !important;
            line-height: 1.8 !important;
        }

        #${CONTENT_WRAPPER_ID}.seeb-text-spacing-active {
            word-spacing: initial !important;
            letter-spacing: initial !important;
            line-height: initial !important;
        }

        #a11y-reading-guide {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            background-color: var(--a11y-ruler-color, rgba(108, 97, 136, 0.3));
            z-index: 999998;
            display: none;
            pointer-events: none;
        }
        #a11y-reading-guide.active { display: block; }

        .seeb-highlight-focus #${CONTENT_WRAPPER_ID} *:focus,
        .seeb-highlight-focus #${CONTENT_WRAPPER_ID} *:focus-visible {
            outline: 3px solid #FF6B00 !important;
            outline-offset: 3px !important;
            box-shadow: 0 0 0 6px rgba(255, 107, 0, 0.25) !important;
        }

        .seeb-hide-bg-images #${CONTENT_WRAPPER_ID} * {
            background-image: none !important;
        }

        .seeb-reduce-transparency #${CONTENT_WRAPPER_ID} * {
            opacity: 1 !important;
            backdrop-filter: none !important;
            -webkit-backdrop-filter: none !important;
        }
    `;

    // ─── Shadow DOM CSS ───────────────────────────────────────────────────────────
    const WIDGET_CSS = `
        :host {
            all: initial;
            box-sizing: border-box;
            font-family: var(--fonte-principal);
            display: block;
            z-index: 2147483647;
        }
        *, *::before, *::after { box-sizing: inherit; }

        #a11y-container {
            position: fixed;
            top: 50%;
            right: 20px;
            transform: translateY(-50%);
            z-index: 1000001;
            font-family: var(--fonte-principal) !important;
            cursor: pointer;
            transition: opacity 0.3s ease, transform 0.3s ease;
        }
        #a11y-container.is-hidden {
            opacity: 0;
            pointer-events: none;
            transform: translateY(-50%) scale(0.8);
        }

        #a11y-icon {
            width: 55px;
            height: 55px;
            border-radius: 50%;
            background: var(--cor-fundo-icone) !important;
            color: var(--cor-texto-claro) !important;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 5px 15px var(--cor-sombra-media);
            border: 3px solid var(--cor-texto-claro) !important;
            font-size: 26px;
            transition: box-shadow 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
        }
        #a11y-icon:hover { box-shadow: 0 8px 20px var(--cor-sombra-media); }
        #a11y-icon img {
            user-select: none;
            width: 100%;
            height: 100%;
            object-fit: contain;
            display: block;
        }
        #a11y-icon { cursor: grab; }
        #a11y-icon:active { cursor: grabbing; }

        #a11y-panel {
            all: unset;
            box-sizing: border-box !important;
            position: fixed;
            width: 340px;
            height: 100vh;
            background: var(--cor-fundo-panel) !important;
            box-shadow: -4px 0 25px var(--cor-sombra-media);
            right: -340px;
            top: 0;
            transition: right 0.3s ease-out;
            overflow-y: auto;
            z-index: 1000000;
            display: flex;
            flex-direction: column;
            border-left: 1px solid var(--cor-borda-padrao) !important;
            font-family: var(--fonte-principal) !important;
            color: var(--cor-texto-padrao) !important;
        }
        #a11y-panel.open { right: 0; }

        @media (max-width: 600px) {
            #a11y-panel { width: 100vw; right: -100vw; border-left: none; }
            #a11y-panel.open { right: 0; }
        }

        /* Only enforce font-family globally — background/color/border overrides break themed elements */
        #a11y-panel *:not(img):not(video):not(iframe):not(svg):not(canvas):not(picture):not(source) {
            font-family: var(--fonte-principal) !important;
        }

        #a11y-panel .panel-header {
            padding: 20px 25px;
            background: var(--cor-principal) !important;
            color: var(--cor-texto-claro) !important;
            display: flex;
            justify-content: space-between;
            align-items: center;
            position: sticky;
            top: 0;
            z-index: 2;
            box-shadow: 0 2px 10px var(--cor-sombra-leve);
        }
        #a11y-panel .panel-title {
            font-weight: 700;
            font-size: 20px;
            margin: 0;
            color: var(--cor-texto-claro) !important;
            background: transparent !important;
        }
        #a11y-panel .close-btn {
            background: none !important;
            border: none !important;
            color: var(--cor-texto-claro) !important;
            font-size: 32px;
            cursor: pointer;
            padding: 0;
            line-height: 1;
            transition: transform 0.2s ease-out;
        }
        #a11y-panel .close-btn:hover { transform: scale(1.2); }

        #a11y-panel .panel-content { padding: 25px; flex: 1; overflow-y: auto; }
        #a11y-panel .section { margin-bottom: 30px; }
        #a11y-panel .section-title {
            font-weight: 700;
            margin-bottom: 18px;
            color: var(--cor-neutra-escura) !important;
            font-size: 17px;
            padding-bottom: 10px;
            border-bottom: 2px solid var(--cor-borda-padrao) !important;
            background: transparent !important;
        }

        #a11y-panel .btn-group {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
            gap: 10px;
            margin-bottom: 18px;
        }
        #a11y-panel .btn-group-2cols { grid-template-columns: 1fr 1fr; }
        #a11y-panel .btn-group-1col .btn { grid-column: 1 / -1; }

        #a11y-panel .btn {
            padding: 14px 10px;
            background: var(--cor-texto-claro) !important;
            border: 1.5px solid var(--cor-borda-clara) !important;
            border-radius: 12px;
            cursor: pointer;
            font-size: 14px;
            transition: all 0.2s ease-in-out;
            color: var(--cor-neutra-escura) !important;
            font-weight: 500;
            box-shadow: 0 2px 6px var(--cor-sombra-leve);
            min-height: 52px;
            line-height: 1.2;
            white-space: nowrap;
            text-align: center;
        }
        #a11y-panel .btn:hover {
            background: var(--cor-fundo-hover) !important;
            border-color: var(--cor-borda-foco) !important;
            transform: translateY(-2px) scale(1.01);
            box-shadow: 0 6px 10px rgba(0,0,0,0.1);
        }
        #a11y-panel .btn.active {
            background: var(--cor-principal) !important;
            color: var(--cor-texto-claro) !important;
            border-color: var(--cor-borda-foco) !important;
            box-shadow: 0 3px 10px var(--cor-sombra-destaque);
        }
        #a11y-panel .btn.active:hover { background: var(--cor-principal) !important; }

        #a11y-panel .slider-container,
        #a11y-panel .color-picker-container {
            margin-top: 15px;
            margin-bottom: 20px;
            padding: 0 5px;
        }
        #a11y-panel .slider-container label,
        #a11y-panel .color-picker-container label {
            display: block;
            margin-bottom: 10px;
            font-size: 15px;
            color: var(--cor-neutra-escura) !important;
            font-weight: 600;
            background: transparent !important;
        }
        #a11y-panel .slider {
            width: 100%;
            height: 6px;
            background: var(--cor-borda-padrao) !important;
            outline: none !important;
            opacity: 0.8;
            transition: opacity .2s;
            border-radius: 5px;
            -webkit-appearance: none;
            appearance: none;
        }
        #a11y-panel .slider::-webkit-slider-thumb {
            -webkit-appearance: none;
            appearance: none;
            width: 20px;
            height: 20px;
            border-radius: 50%;
            background: var(--cor-principal) !important;
            cursor: grab;
            box-shadow: 0 2px 6px var(--cor-sombra-media);
            transition: background 0.2s ease;
        }
        #a11y-panel .color-picker {
            width: 100%;
            height: 40px;
            border: 1px solid var(--cor-borda-clara) !important;
            border-radius: 8px;
            cursor: pointer;
            padding: 5px;
            background: var(--cor-texto-claro) !important;
        }

        .position-hint {
            font-size: 13px;
            color: var(--cor-neutra-escura) !important;
            margin: 0 0 14px 0;
            opacity: 0.75;
            background: transparent !important;
        }
        .position-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 6px;
            max-width: 170px;
            margin: 0 auto;
        }
        .pos-btn {
            padding: 8px !important;
            font-size: 20px !important;
            min-height: 44px !important;
            white-space: normal !important;
        }
        .pos-btn-placeholder {
            min-height: 44px;
            border-radius: 8px;
            background: var(--cor-neutra-clara) !important;
            border: 1px dashed var(--cor-borda-padrao) !important;
            opacity: 0.4;
        }

        .tab-bar {
            display: flex;
            background: var(--cor-principal) !important;
            border-bottom: 1px solid rgba(255,255,255,0.15) !important;
        }
        .tab-btn {
            flex: 1;
            padding: 11px 8px;
            background: transparent !important;
            border: none !important;
            border-bottom: 3px solid transparent !important;
            color: rgba(255,255,255,0.65) !important;
            font-size: 13px;
            font-weight: 700;
            cursor: pointer;
            transition: all 0.2s ease;
        }
        .tab-btn:hover {
            color: var(--cor-texto-claro) !important;
            background: rgba(255,255,255,0.1) !important;
        }
        .tab-btn.active {
            color: var(--cor-texto-claro) !important;
            border-bottom-color: var(--cor-texto-claro) !important;
            background: rgba(255,255,255,0.15) !important;
        }
        .tab-content {
            display: none;
            padding: 25px;
            flex: 1;
            overflow-y: auto;
            background: var(--cor-fundo-panel) !important;
            color: var(--cor-texto-padrao) !important;
        }
        .tab-content.active { display: block; }

        .shortcuts-list { list-style: none; padding: 0; margin: 0; }
        .shortcut-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 10px 0;
            border-bottom: 1px solid var(--cor-borda-clara) !important;
            gap: 10px;
            background: transparent !important;
        }
        .shortcut-item:last-child { border-bottom: none !important; }
        .shortcut-label {
            font-size: 14px;
            color: var(--cor-neutra-escura) !important;
            flex: 1;
            background: transparent !important;
        }
        .shortcut-keys { display: flex; gap: 4px; align-items: center; flex-shrink: 0; }
        .shortcut-keys kbd {
            display: inline-block;
            padding: 3px 7px;
            background: var(--cor-texto-claro) !important;
            border: 1px solid var(--cor-borda-padrao) !important;
            border-bottom-width: 2px !important;
            border-radius: 5px;
            font-size: 11px;
            font-family: monospace !important;
            color: var(--cor-neutra-escura) !important;
            font-weight: 700;
            line-height: 1.4;
            white-space: nowrap;
        }

        #a11y-panel::-webkit-scrollbar { width: 8px; }
        #a11y-panel::-webkit-scrollbar-track { background: var(--cor-neutra-clara) !important; border-radius: 4px; }
        #a11y-panel::-webkit-scrollbar-thumb { background: #C1C1C1 !important; border-radius: 4px; }
        #a11y-panel::-webkit-scrollbar-thumb:hover { background: #A0A0A0 !important; }

        /* Voice reader controls */
        .voice-type-group {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 8px;
            margin-bottom: 14px;
        }
        .voice-type-btn {
            padding: 12px 10px;
            background: var(--cor-texto-claro) !important;
            border: 1.5px solid var(--cor-borda-clara) !important;
            border-radius: 12px;
            cursor: pointer;
            font-size: 14px;
            transition: all 0.2s ease-in-out;
            color: var(--cor-neutra-escura) !important;
            font-weight: 500;
            box-shadow: 0 2px 6px var(--cor-sombra-leve);
            min-height: 48px;
            display: flex;
            flex-direction: row;
            align-items: center;
            justify-content: center;
            gap: 6px;
        }
        .voice-type-btn:hover {
            background: var(--cor-fundo-hover) !important;
            border-color: var(--cor-borda-foco) !important;
        }
        .voice-type-btn.active {
            background: var(--cor-principal) !important;
            color: var(--cor-texto-claro) !important;
            border-color: var(--cor-borda-foco) !important;
            box-shadow: 0 3px 10px var(--cor-sombra-destaque);
        }
        .voice-type-btn.active:hover { background: var(--cor-destaque) !important; }
        .voice-icon { font-size: 16px; line-height: 1; flex-shrink: 0; }
        .voice-label { font-size: 13px; font-weight: 600; white-space: nowrap; }
        .voice-speed-label {
            display: block;
            font-size: 13px;
            color: var(--cor-neutra-escura) !important;
            margin-bottom: 8px;
            font-weight: 600;
            background: transparent !important;
        }
        #voice-reader-controls {
            display: none;
            padding: 14px;
            background: rgba(0,54,103,0.05) !important;
            border-radius: 10px;
            margin-bottom: 14px;
            border: 1px solid var(--cor-borda-clara) !important;
        }
    `;

    // ─── Panel HTML ───────────────────────────────────────────────────────────────
    const SHORTCUTS_TAB_HTML = SHORTCUTS.map(s => {
        const parts = s.keys.split(' + ');
        const kbds  = parts.map(p => `<kbd>${p}</kbd>`).join('<span style="font-size:11px"> + </span>');
        return `<li class="shortcut-item"><span class="shortcut-label">${s.label}</span><span class="shortcut-keys">${kbds}</span></li>`;
    }).join('');

    const PANEL_HTML = `
        <div class="panel-header">
            <div class="panel-title">SeeB</div>
            <button id="a11y-close-btn" class="close-btn" title="Fechar Painel">×</button>
        </div>

        <div class="tab-bar">
            <button class="tab-btn active" data-tab="recursos">Recursos</button>
            <button class="tab-btn" data-tab="atalhos">Atalhos</button>
        </div>

        <div class="tab-content active" id="tab-recursos">

            <div class="section">
                <h3 class="section-title">Daltonismo</h3>
                <div class="btn-group btn-group-2cols">
                    <button class="btn active" data-action="color-blindness" data-value="normal">Normal</button>
                    <button class="btn" data-action="color-blindness" data-value="protanopia">Protanopia</button>
                    <button class="btn" data-action="color-blindness" data-value="deuteranopia">Deuteranopia</button>
                    <button class="btn" data-action="color-blindness" data-value="tritanopia">Tritanopia</button>
                    <button class="btn" data-action="color-blindness" data-value="monochromatic">Monocromático</button>
                </div>
            </div>

            <div class="section">
                <h3 class="section-title">Contraste</h3>
                <div class="btn-group btn-group-2cols">
                    <button class="btn active" data-action="contrast" data-value="normal">Normal</button>
                    <button class="btn" data-action="contrast" data-value="high">Alto</button>
                </div>
            </div>

            <div class="section">
                <h3 class="section-title">Ampliação e Leitura</h3>

                <div class="btn-group btn-group-2cols" style="margin-bottom:10px;">
                    <button id="font-size-btn" class="btn" data-action="font-size" data-value="toggle">Ampliar Texto</button>
                    <button class="btn" data-action="text-spacing" data-value="toggle">Espaçamento</button>
                </div>
                <div class="btn-group btn-group-2cols" style="margin-bottom:20px;">
                    <button class="btn" data-action="bold-text" data-value="toggle">Negrito</button>
                    <button class="btn" data-action="underline-links" data-value="toggle">Sublinhar Links</button>
                </div>

                <div class="btn-group btn-group-1col" style="margin-bottom:10px;">
                    <button class="btn" id="voice-reader-btn" data-action="voice-reader" data-value="toggle" style="font-weight:700;">🔊 Iniciar Leitura de Voz</button>
                </div>
                <div id="voice-reader-controls">
                    <span class="voice-speed-label">Tipo de Voz:</span>
                    <div class="voice-type-group" style="margin-bottom:12px;">
                        <button class="voice-type-btn active" data-gender="female">
                            <span class="voice-icon">♀</span>
                            <span class="voice-label">Feminina</span>
                        </button>
                        <button class="voice-type-btn" data-gender="male">
                            <span class="voice-icon">♂</span>
                            <span class="voice-label">Masculina</span>
                        </button>
                    </div>
                    <span class="voice-speed-label">Velocidade: <span id="voice-speed-display" style="font-weight:700;color:#003667;">1.0x</span></span>
                    <input type="range" min="0.5" max="2" step="0.1" value="1" class="slider" id="voice-speed-slider">
                </div>

                <div class="btn-group btn-group-1col" style="margin-bottom:0;">
                    <button class="btn" data-action="reading-guide" data-value="toggle">Guia de Leitura</button>
                </div>
                <div class="slider-container">
                    <label>Altura da Régua: <span id="ruler-height-display">50px</span></label>
                    <input type="range" min="10" max="200" value="50" class="slider" id="ruler-height-slider">
                </div>

                <div class="btn-group btn-group-1col" style="margin-bottom:0;">
                    <button class="btn" data-action="focus-line" data-value="toggle">Linha de Foco</button>
                </div>
                <div class="color-picker-container">
                    <label>Cor da Linha de Foco:</label>
                    <input type="color" value="#AED5F2" class="color-picker" id="focus-line-color-picker">
                </div>
            </div>

            <div class="section">
                <h3 class="section-title">Visibilidade</h3>
                <div class="btn-group btn-group-2cols" style="margin-bottom:10px;">
                    <button class="btn" data-action="invert-colors" data-value="toggle">Inverter Cores</button>
                    <button class="btn" data-action="dark-mode" data-value="toggle">Modo Escuro</button>
                </div>
                <div class="btn-group btn-group-2cols" style="margin-bottom:10px;">
                    <button class="btn" data-action="hide-images" data-value="toggle">Ocultar Imagens</button>
                    <button class="btn" data-action="hide-bg-images" data-value="toggle">Ocultar Fundos</button>
                </div>
                <div class="btn-group btn-group-2cols" style="margin-bottom:10px;">
                    <button class="btn" data-action="pause-animations" data-value="toggle">Parar Animações</button>
                    <button class="btn" data-action="highlight-focus" data-value="toggle">Realçar Foco</button>
                </div>
                <div class="btn-group btn-group-1col" style="margin-bottom:10px;">
                    <button class="btn" data-action="reduce-transparency" data-value="toggle">Reduzir Transparência</button>
                </div>
                <div class="slider-container">
                    <label>Brilho: <span id="brightness-display">100%</span></label>
                    <input type="range" min="50" max="150" value="100" class="slider" id="brightness-slider">
                </div>
                <div class="slider-container">
                    <label>Saturação: <span id="saturation-display">100%</span></label>
                    <input type="range" min="0" max="200" value="100" class="slider" id="saturation-slider">
                </div>
            </div>

            <div class="section">
                <h3 class="section-title">Interação</h3>
                <div class="btn-group btn-group-2cols">
                    <button class="btn" data-action="big-cursor" data-value="toggle">Cursor Grande</button>
                    <button class="btn" data-action="highlight-links" data-value="toggle">Links Destacados</button>
                </div>
            </div>

            <div class="section">
                <h3 class="section-title">Aparência</h3>
                <div class="color-picker-container">
                    <label>Cor do Ícone e Cabeçalho:</label>
                    <input type="color" value="#003667" class="color-picker" id="widget-icon-color-picker">
                </div>
                <div class="color-picker-container">
                    <label>Cor do Fundo do Painel:</label>
                    <input type="color" value="#E6EDF3" class="color-picker" id="widget-panel-color-picker">
                </div>
            </div>

            <div class="section">
                <h3 class="section-title">Posição do Widget</h3>
                <p class="position-hint">Arraste o ícone ou escolha um local:</p>
                <div class="position-grid">
                    <button class="btn pos-btn" data-action="widget-position" data-value="top-left"      title="Superior Esquerdo">↖</button>
                    <button class="btn pos-btn" data-action="widget-position" data-value="top-center"    title="Superior Centro">↑</button>
                    <button class="btn pos-btn" data-action="widget-position" data-value="top-right"     title="Superior Direito">↗</button>
                    <button class="btn pos-btn" data-action="widget-position" data-value="left-center"   title="Esquerdo Centro">←</button>
                    <div class="pos-btn-placeholder"></div>
                    <button class="btn pos-btn" data-action="widget-position" data-value="right-center"  title="Direito Centro">→</button>
                    <button class="btn pos-btn" data-action="widget-position" data-value="bottom-left"   title="Inferior Esquerdo">↙</button>
                    <button class="btn pos-btn" data-action="widget-position" data-value="bottom-center" title="Inferior Centro">↓</button>
                    <button class="btn pos-btn" data-action="widget-position" data-value="bottom-right"  title="Inferior Direito">↘</button>
                </div>
            </div>

            <hr style="border:none;border-top:1px solid var(--cor-borda-padrao);margin:10px 0 20px;" />

            <div class="btn-group" style="grid-template-columns:1fr;">
                <button class="btn active" data-action="reset" data-value="all">Redefinir Tudo</button>
            </div>
        </div>

        <div class="tab-content" id="tab-atalhos">
            <div class="section">
                <h3 class="section-title">Atalhos de Teclado</h3>
                <ul class="shortcuts-list">${SHORTCUTS_TAB_HTML}</ul>
            </div>
        </div>
    `;

    // ─── SVG color-blindness filters ─────────────────────────────────────────────
    const SVG_FILTERS = `
        <svg id="seeb-svg-filters" style="height:0;width:0;position:absolute;overflow:hidden;">
            <defs>
                <filter id="protanopia-filter">
                    <feColorMatrix type="matrix" values="0.567,0.433,0,0,0 0.558,0.442,0,0,0 0,0.242,0.758,0,0 0,0,0,1,0"/>
                </filter>
                <filter id="deuteranopia-filter">
                    <feColorMatrix type="matrix" values="0.625,0.375,0,0,0 0.7,0.3,0,0,0 0,0.3,0.7,0,0 0,0,0,1,0"/>
                </filter>
                <filter id="tritanopia-filter">
                    <feColorMatrix type="matrix" values="0.95,0.05,0,0,0 0,0.433,0.567,0,0 0,0.475,0.525,0,0 0,0,0,1,0"/>
                </filter>
                <filter id="monochromatic-filter">
                    <feColorMatrix type="matrix" values="0.2126,0.7152,0.0722,0,0 0.2126,0.7152,0.0722,0,0 0.2126,0.7152,0.0722,0,0 0,0,0,1,0"/>
                </filter>
            </defs>
        </svg>
    `;

    // ─── Web Component ────────────────────────────────────────────────────────────
    class SeeBWidget extends HTMLElement {

        LS_KEY = 'seeb.settings';
        DEFAULT_SETTINGS = {
            fontSize: 100,
            rulerHeight: 50,
            readingGuide: false,
            focusLine: false,
            focusLineColor: '#AED5F2',
            fontSizeIncreased: false,
            textSpacing: false,
            colorBlindness: 'normal',
            contrast: 'normal',
            widgetIconColor: '#003667',
            widgetPanelColor: '#E6EDF3',
            widgetPositionPreset: 'right-center',
            widgetPositionX: null,
            widgetPositionY: null,
            invertColors: false,
            darkMode: false,
            hideImages: false,
            hideBgImages: false,
            bigCursor: false,
            highlightLinks: false,
            pauseAnimations: false,
            boldText: false,
            underlineLinks: false,
            highlightFocus: false,
            reduceTransparency: false,
            brightness: 100,
            saturation: 100,
            voiceRate: 1,
            voiceGender: 'female',
        };
        currentSettings   = { ...this.DEFAULT_SETTINGS };
        _isSpeaking       = false;
        _isRestarting     = false;
        _availableVoices  = [];
        _voiceChangeTimeout = null;

        constructor() {
            super();
            this.attachShadow({ mode: 'open' });
            this.shadowRootRef = this.shadowRoot;

            this.injectGlobalStyles();
            this.injectSVGFilters();
            this.wrapContent();

            this.shadowRootRef.innerHTML = `
                <style>${WIDGET_CSS}</style>
                <div id="a11y-container">
                    <div id="a11y-icon" title="Abrir Opções de Acessibilidade SeeB">
                        <img src="${ICON_URL_DEFAULT}" alt="Ícone de Acessibilidade" />
                    </div>
                </div>
                <div id="a11y-panel">${PANEL_HTML}</div>
            `;

            this.injectReadingGuide();
            this.loadSettings();
            this.setupEventListeners();
            this.setupReadingGuideFollow();
            this.setupKeyboardShortcuts();
        }

        // ── DOM setup ──────────────────────────────────────────────────────────────

        wrapContent() {
            if (document.getElementById(CONTENT_WRAPPER_ID)) return;

            const wrapper = document.createElement('div');
            wrapper.id = CONTENT_WRAPPER_ID;

            // Framework root detection — wraps only the framework root to avoid
            // breaking React/Next.js/Angular/Nuxt DOM reconciliation
            const frameworkRoot =
                document.getElementById('__next')  ||   // Next.js (Pages & App Router)
                document.getElementById('__nuxt')  ||   // Nuxt.js
                document.getElementById('app')     ||   // Vue CLI / generic SPA
                document.querySelector('[ng-version]') || // Angular
                (typeof window.getAllAngularRootElements === 'function'
                    ? window.getAllAngularRootElements()[0] : null);

            if (frameworkRoot) {
                frameworkRoot.parentNode.insertBefore(wrapper, frameworkRoot);
                wrapper.appendChild(frameworkRoot);
            } else {
                const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'LINK']);
                const SKIP_IDS  = new Set(['seeb-svg-filters', 'a11y-reading-guide']);
                Array.from(document.body.childNodes).forEach(child => {
                    if (child.nodeType === Node.TEXT_NODE) {
                        if (child.textContent.trim()) wrapper.appendChild(child);
                        return;
                    }
                    if (child.nodeType !== Node.ELEMENT_NODE) return;
                    if (child.tagName.toLowerCase() === 'seeb-widget') return;
                    if (SKIP_TAGS.has(child.tagName) || SKIP_IDS.has(child.id)) return;
                    wrapper.appendChild(child);
                });
                document.body.appendChild(wrapper);
            }
        }

        injectGlobalStyles() {
            if (document.getElementById('seeb-global-styles')) return;
            const style = document.createElement('style');
            style.id = 'seeb-global-styles';
            style.textContent = GLOBAL_CSS;
            document.head.appendChild(style);
        }

        injectSVGFilters() {
            if (document.getElementById('seeb-svg-filters')) return;
            BODY.insertAdjacentHTML('beforeend', SVG_FILTERS);
        }

        injectReadingGuide() {
            if (document.getElementById('a11y-reading-guide')) return;
            const ruler = document.createElement('div');
            ruler.id = 'a11y-reading-guide';
            BODY.appendChild(ruler);
        }

        // ── Settings ───────────────────────────────────────────────────────────────

        loadSettings() {
            try {
                const saved = localStorage.getItem(this.LS_KEY);
                if (saved) this.currentSettings = { ...this.DEFAULT_SETTINGS, ...JSON.parse(saved) };
            } catch (e) {
                this.currentSettings = { ...this.DEFAULT_SETTINGS };
            }
            this.applySettings(this.currentSettings);
            this.loadVoices();
        }

        saveSettings() {
            try {
                const toSave = { ...this.currentSettings };
                delete toSave.voiceReading; // transient — not persisted
                localStorage.setItem(this.LS_KEY, JSON.stringify(toSave));
            } catch (e) { }
        }

        resetSettings() {
            this.stopSpeech();
            this._isSpeaking = false;
            this.clearAllA11yStyles();
            this.currentSettings = { ...this.DEFAULT_SETTINGS };
            localStorage.removeItem(this.LS_KEY);
            this.applySettings(this.currentSettings);
            this.updatePanelUI();
            this.updateVoiceReaderUI();
            this.togglePanel(false);
        }

        clearAllA11yStyles() {
            const wrapper = document.getElementById(CONTENT_WRAPPER_ID);
            if (!wrapper) return;

            const ruler = document.getElementById('a11y-reading-guide');
            if (ruler) ruler.classList.remove('active');

            this.toggleFocusLine(false);
            ROOT.style.removeProperty('font-size');
            ROOT.classList.remove(
                'seeb-font-active', 'seeb-text-spacing-active',
                'seeb-reinvert-media', 'seeb-hide-images', 'seeb-hide-bg-images',
                'seeb-big-cursor', 'seeb-highlight-links', 'seeb-pause-animations',
                'seeb-bold-text', 'seeb-underline-links',
                'seeb-highlight-focus', 'seeb-reduce-transparency'
            );
            wrapper.style.filter = '';
            ROOT.style.removeProperty('--cor-principal');
            ROOT.style.removeProperty('--cor-fundo-icone');
            ROOT.style.removeProperty('--cor-fundo-panel');
        }

        applySettings(settings) {
            ROOT.classList.add('seeb-font-active');
            ROOT.style.setProperty('font-size', `${settings.fontSize}%`, 'important');

            const ruler = document.getElementById('a11y-reading-guide');
            if (ruler) {
                ruler.classList.toggle('active', settings.readingGuide);
                if (settings.readingGuide) ruler.style.height = `${settings.rulerHeight}px`;
            }

            this.toggleFocusLine(settings.focusLine, settings.focusLineColor);

            ROOT.classList.toggle('seeb-text-spacing-active',  settings.textSpacing);
            ROOT.classList.toggle('seeb-hide-images',          settings.hideImages);
            ROOT.classList.toggle('seeb-hide-bg-images',       settings.hideBgImages);
            ROOT.classList.toggle('seeb-big-cursor',           settings.bigCursor);
            ROOT.classList.toggle('seeb-highlight-links',      settings.highlightLinks);
            ROOT.classList.toggle('seeb-pause-animations',     settings.pauseAnimations);
            ROOT.classList.toggle('seeb-bold-text',            settings.boldText);
            ROOT.classList.toggle('seeb-underline-links',      settings.underlineLinks);
            ROOT.classList.toggle('seeb-highlight-focus',      settings.highlightFocus);
            ROOT.classList.toggle('seeb-reduce-transparency',  settings.reduceTransparency);

            this.applyFilters(settings);
            this.applyWidgetColors(settings);
            this.applyWidgetPosition(settings);
        }

        applyWidgetColors(settings) {
            ROOT.style.setProperty('--cor-principal',   settings.widgetIconColor);
            ROOT.style.setProperty('--cor-fundo-icone', settings.widgetIconColor);
            ROOT.style.setProperty('--cor-fundo-panel', settings.widgetPanelColor);
        }

        applyWidgetPosition(settings) {
            const container = this.shadowRootRef.getElementById('a11y-container');
            if (!container) return;

            let posStyle = this.shadowRootRef.getElementById('seeb-position-style');
            if (!posStyle) {
                posStyle = document.createElement('style');
                posStyle.id = 'seeb-position-style';
                this.shadowRootRef.appendChild(posStyle);
            }

            if (settings.widgetPositionPreset === 'custom' && settings.widgetPositionX !== null) {
                posStyle.textContent = `
                    #a11y-container { top:${settings.widgetPositionY}px !important; left:${settings.widgetPositionX}px !important; right:auto !important; bottom:auto !important; transform:none !important; }
                    #a11y-container.is-hidden { transform:scale(0.8) !important; }
                `;
            } else {
                const pos = POSITION_PRESETS[settings.widgetPositionPreset] || POSITION_PRESETS['right-center'];
                const hiddenT = pos.transform !== 'none' ? `${pos.transform} scale(0.8)` : 'scale(0.8)';
                posStyle.textContent = `
                    #a11y-container { top:${pos.top} !important; left:${pos.left} !important; right:${pos.right} !important; bottom:${pos.bottom} !important; transform:${pos.transform} !important; }
                    #a11y-container.is-hidden { transform:${hiddenT} !important; }
                `;
            }
        }

        applyFilters(settings) {
            const wrapper = document.getElementById(CONTENT_WRAPPER_ID);
            if (!wrapper) return;
            const parts = [];
            if (settings.colorBlindness !== 'normal') parts.push(`url("#${settings.colorBlindness}-filter")`);
            if (settings.darkMode)          parts.push('invert(0.9) hue-rotate(180deg)');
            else if (settings.invertColors) parts.push('invert(1)');
            if (settings.contrast === 'high') parts.push('contrast(1.5) saturate(1.5)');
            if ((settings.brightness ?? 100) !== 100) parts.push(`brightness(${settings.brightness / 100})`);
            if ((settings.saturation ?? 100) !== 100) parts.push(`saturate(${settings.saturation / 100})`);
            wrapper.style.filter = parts.join(' ');
            ROOT.classList.toggle('seeb-reinvert-media', settings.darkMode || settings.invertColors);
        }

        // ── Voice reader ───────────────────────────────────────────────────────────

        isSpeechSupported() {
            return typeof window !== 'undefined'
                && 'speechSynthesis' in window
                && typeof SpeechSynthesisUtterance !== 'undefined';
        }

        loadVoices() {
            if (!this.isSpeechSupported()) return;
            const load = () => { this._availableVoices = window.speechSynthesis.getVoices(); };
            load();
            if (window.speechSynthesis.onvoiceschanged !== undefined) {
                window.speechSynthesis.onvoiceschanged = load;
            }
        }

        isVoiceFemale(voice) {
            const n = voice.name.toLowerCase();
            return ['victoria','karen','moira','samantha','female','woman','girl','luciana','francisca'].some(k => n.includes(k));
        }

        isMaleVoice(voice) {
            const n = voice.name.toLowerCase();
            return ['david','daniel','george','male','man','boy','reed','oskar'].some(k => n.includes(k));
        }

        getVoiceByGender() {
            const gender = this.currentSettings.voiceGender;
            const ptVoices = this._availableVoices.filter(v => v.lang.startsWith('pt'));
            let pool = ptVoices.length > 0 ? ptVoices : this._availableVoices;
            let candidates = [];
            if (gender === 'female') {
                candidates = pool.filter(v => this.isVoiceFemale(v));
                if (!candidates.length) candidates = pool.filter(v => !this.isMaleVoice(v));
            } else {
                candidates = pool.filter(v => this.isMaleVoice(v));
                if (!candidates.length) candidates = pool.filter(v => !this.isVoiceFemale(v));
            }
            return candidates[0] || pool[0] || this._availableVoices[0] || null;
        }

        getSpeechText() {
            const sel = window.getSelection();
            if (sel && sel.toString().trim()) return sel.toString().trim();
            const wrapper = document.getElementById(CONTENT_WRAPPER_ID);
            return wrapper ? wrapper.innerText.trim() : '';
        }

        startSpeech(text) {
            this.stopSpeech();
            if (!this.isSpeechSupported() || !text.trim()) return;

            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = document.documentElement.lang || 'pt-BR';
            utterance.rate = this.currentSettings.voiceRate;

            const voice = this.getVoiceByGender();
            if (voice) utterance.voice = voice;

            utterance.onstart = () => {
                this._isSpeaking = true;
                this.updateVoiceReaderUI();
            };
            utterance.onend = () => {
                if (this._isRestarting) return;
                this.stopVoiceRestartSchedule();
                this._isSpeaking = false;
                this.updateVoiceReaderUI();
                this.updatePanelUI();
                this.saveSettings();
            };
            utterance.onerror = (ev) => {
                if (this._isRestarting) return;
                if (ev.error === 'interrupted') return; // expected on cancel
                console.warn('SeeB TTS error:', ev.error);
                this.stopVoiceRestartSchedule();
                this._isSpeaking = false;
                this.updateVoiceReaderUI();
            };

            this._speechUtterance = utterance;
            window.speechSynthesis.speak(utterance);
        }

        stopSpeech() {
            if (!this.isSpeechSupported()) return;
            if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
                window.speechSynthesis.cancel();
            }
        }

        toggleVoiceReader() {
            if (!this.isSpeechSupported()) {
                alert('Leitor de voz não suportado neste navegador.');
                return;
            }
            if (this._isSpeaking) {
                this.stopVoiceRestartSchedule();
                this.stopSpeech();
                this._isSpeaking = false;
                this.updateVoiceReaderUI();
                this.updatePanelUI();
                this.saveSettings();
            } else {
                const text = this.getSpeechText();
                if (!text) { alert('Nenhum texto encontrado para leitura.'); return; }
                this._isSpeaking = true;
                this.updateVoiceReaderUI();
                this.startSpeech(text);
            }
        }

        updateVoiceReaderUI() {
            const sr = this.shadowRootRef;
            const btn      = sr.querySelector('#voice-reader-btn');
            const controls = sr.querySelector('#voice-reader-controls');
            if (!btn) return;

            if (this._isSpeaking) {
                btn.textContent = '⏹️ Parar Leitura';
                btn.classList.add('active');
                if (controls) controls.style.display = 'block';
            } else {
                btn.textContent = '🔊 Iniciar Leitura de Voz';
                btn.classList.remove('active');
                if (controls) controls.style.display = 'none';
            }

            // Sync voice type buttons
            const gender = this.currentSettings.voiceGender;
            sr.querySelectorAll('.voice-type-btn').forEach(b => {
                b.classList.toggle('active', b.getAttribute('data-gender') === gender);
            });

            // Sync speed display
            const speedDisplay = sr.querySelector('#voice-speed-display');
            const speedSlider  = sr.querySelector('#voice-speed-slider');
            if (speedDisplay) speedDisplay.textContent = parseFloat(this.currentSettings.voiceRate).toFixed(1) + 'x';
            if (speedSlider)  speedSlider.value = this.currentSettings.voiceRate;
        }

        stopVoiceRestartSchedule() {
            if (this._voiceChangeTimeout) {
                clearTimeout(this._voiceChangeTimeout);
                this._voiceChangeTimeout = null;
            }
        }

        scheduleVoiceRestart() {
            if (!this._isSpeaking || !window.speechSynthesis.speaking) return;
            this.stopVoiceRestartSchedule();
            this._voiceChangeTimeout = setTimeout(() => {
                const text = this.getSpeechText();
                if (text && this._isSpeaking) {
                    this._isRestarting = true;
                    window.speechSynthesis.cancel();
                    this._voiceChangeTimeout = null;
                    setTimeout(() => {
                        this._isRestarting = false;
                        this.startSpeech(text);
                    }, 50);
                }
            }, 400);
        }

        // ── Focus line ─────────────────────────────────────────────────────────────

        toggleFocusLine(enable, color) {
            document.removeEventListener('mouseover', this.handleMouseOver);
            document.removeEventListener('mouseout',  this.handleMouseOut);
            document.querySelectorAll('[data-seeb-focused]').forEach(el => {
                el.style.removeProperty('background-color');
                el.removeAttribute('data-seeb-focused');
            });
            if (enable) {
                this.currentSettings.focusLineColor = color;
                this.handleMouseOver = this.handleMouseOver.bind(this);
                this.handleMouseOut  = this.handleMouseOut.bind(this);
                document.addEventListener('mouseover', this.handleMouseOver);
                document.addEventListener('mouseout',  this.handleMouseOut);
            }
        }

        handleMouseOver(e) {
            if (this._focusRafId) cancelAnimationFrame(this._focusRafId);
            this._focusRafId = requestAnimationFrame(() => {
                this._focusRafId = null;
                const target = e.target;
                if (target.closest('seeb-widget') || target.closest('#a11y-reading-guide')) return;
                const wrapper = document.getElementById(CONTENT_WRAPPER_ID);
                if (!wrapper) return;
                const TAGS = new Set(['p','h1','h2','h3','h4','h5','h6','li','a','div']);
                let cur = target;
                while (cur && cur !== wrapper && cur.parentNode) {
                    if (TAGS.has(cur.tagName.toLowerCase()) && (cur.textContent.trim() || cur.children.length)) {
                        cur.style.setProperty('background-color', this.currentSettings.focusLineColor, 'important');
                        cur.setAttribute('data-seeb-focused', true);
                        break;
                    }
                    cur = cur.parentElement;
                }
            });
        }

        handleMouseOut() {
            document.querySelectorAll('[data-seeb-focused]').forEach(el => {
                el.style.removeProperty('background-color');
                el.removeAttribute('data-seeb-focused');
            });
        }

        // ── Reading guide ──────────────────────────────────────────────────────────

        setupReadingGuideFollow() {
            let rafId = null;
            document.addEventListener('mousemove', (e) => {
                if (!this.currentSettings.readingGuide || rafId !== null) return;
                rafId = requestAnimationFrame(() => {
                    rafId = null;
                    const ruler = document.getElementById('a11y-reading-guide');
                    if (ruler && ruler.classList.contains('active')) {
                        const h = this.currentSettings.rulerHeight;
                        let top = e.clientY - h / 2;
                        top = Math.max(0, Math.min(window.innerHeight - h, top));
                        ruler.style.top    = `${top}px`;
                        ruler.style.height = `${h}px`;
                    }
                });
            });
        }

        // ── Drag ───────────────────────────────────────────────────────────────────

        startDrag(e) {
            if (e.button !== 0) return;
            e.preventDefault();

            const container = this.shadowRootRef.getElementById('a11y-container');
            const rect = container.getBoundingClientRect();
            this._dragStart  = { x: e.clientX, y: e.clientY };
            this._dragOffset = { x: e.clientX - rect.left, y: e.clientY - rect.top };
            this._isDragging = false;
            this._dragRafId  = null;

            let posStyle = this.shadowRootRef.getElementById('seeb-position-style');
            if (!posStyle) {
                posStyle = document.createElement('style');
                posStyle.id = 'seeb-position-style';
                this.shadowRootRef.appendChild(posStyle);
            }

            this._onDragMove = (ev) => {
                const dx = ev.clientX - this._dragStart.x;
                const dy = ev.clientY - this._dragStart.y;
                if (!this._isDragging && Math.hypot(dx, dy) > 5) this._isDragging = true;
                if (!this._isDragging || this._dragRafId !== null) return;
                this._dragRafId = requestAnimationFrame(() => {
                    this._dragRafId = null;
                    let x = ev.clientX - this._dragOffset.x;
                    let y = ev.clientY - this._dragOffset.y;
                    x = Math.max(0, Math.min(window.innerWidth  - container.offsetWidth,  x));
                    y = Math.max(0, Math.min(window.innerHeight - container.offsetHeight, y));
                    posStyle.textContent = `
                        #a11y-container { top:${y}px !important; left:${x}px !important; right:auto !important; bottom:auto !important; transform:none !important; transition:none !important; }
                        #a11y-container.is-hidden { transform:scale(0.8) !important; }
                    `;
                });
            };

            this._onDragEnd = () => {
                document.removeEventListener('mousemove', this._onDragMove);
                document.removeEventListener('mouseup',   this._onDragEnd);
                if (this._dragRafId !== null) { cancelAnimationFrame(this._dragRafId); this._dragRafId = null; }
                if (this._isDragging) {
                    const r = container.getBoundingClientRect();
                    this.currentSettings.widgetPositionPreset = 'custom';
                    this.currentSettings.widgetPositionX = r.left;
                    this.currentSettings.widgetPositionY = r.top;
                    this.saveSettings();
                    this.updatePanelUI();
                } else {
                    this.togglePanel(true);
                }
                this._isDragging = false;
            };

            document.addEventListener('mousemove', this._onDragMove);
            document.addEventListener('mouseup',   this._onDragEnd);
        }

        // ── Panel UI ───────────────────────────────────────────────────────────────

        updatePanelUI() {
            const sr = this.shadowRootRef;
            const s  = this.currentSettings;

            sr.querySelectorAll('.btn').forEach(btn => {
                const action = btn.getAttribute('data-action');
                const value  = btn.getAttribute('data-value');
                let active = false;

                switch (action) {
                    case 'reading-guide':    active = s.readingGuide; break;
                    case 'focus-line':       active = s.focusLine; break;
                    case 'text-spacing':     active = s.textSpacing; break;
                    case 'font-size':        active = s.fontSizeIncreased; break;
                    case 'color-blindness':  active = s.colorBlindness === value; break;
                    case 'contrast':         active = s.contrast === value; break;
                    case 'widget-position':  active = s.widgetPositionPreset === value; break;
                    case 'invert-colors':    active = s.invertColors; break;
                    case 'dark-mode':        active = s.darkMode; break;
                    case 'hide-images':          active = s.hideImages; break;
                    case 'hide-bg-images':       active = s.hideBgImages; break;
                    case 'big-cursor':           active = s.bigCursor; break;
                    case 'highlight-links':      active = s.highlightLinks; break;
                    case 'pause-animations':     active = s.pauseAnimations; break;
                    case 'bold-text':            active = s.boldText; break;
                    case 'underline-links':      active = s.underlineLinks; break;
                    case 'highlight-focus':      active = s.highlightFocus; break;
                    case 'reduce-transparency':  active = s.reduceTransparency; break;
                    case 'reset':                active = true; break;
                }
                btn.classList.toggle('active', active);
            });

            const get = (id) => sr.getElementById(id);

            get('font-size-btn').textContent = s.fontSizeIncreased ? 'Texto Ampliado' : 'Ampliar Texto';
            sr.querySelector('[data-action="reading-guide"]').textContent  = s.readingGuide  ? 'Guia de Leitura Ativa' : 'Guia de Leitura';
            sr.querySelector('[data-action="focus-line"]').textContent     = s.focusLine     ? 'Linha de Foco Ativa'   : 'Linha de Foco';
            sr.querySelector('[data-action="text-spacing"]').textContent   = s.textSpacing   ? 'Espaçamento Ativo'     : 'Espaçamento';
            sr.querySelector('[data-action="bold-text"]').textContent      = s.boldText      ? 'Negrito Ativo'         : 'Negrito';
            sr.querySelector('[data-action="underline-links"]').textContent   = s.underlineLinks    ? 'Links Sublinhados'       : 'Sublinhar Links';
            sr.querySelector('[data-action="highlight-focus"]').textContent   = s.highlightFocus    ? 'Foco Realçado'           : 'Realçar Foco';
            sr.querySelector('[data-action="hide-bg-images"]').textContent    = s.hideBgImages      ? 'Fundos Ocultos'          : 'Ocultar Fundos';
            sr.querySelector('[data-action="reduce-transparency"]').textContent = s.reduceTransparency ? 'Transparência Reduzida' : 'Reduzir Transparência';
            sr.querySelector('[data-action="reset"]').textContent = 'Redefinir Tudo';

            const brightnessSlider  = get('brightness-slider');
            const brightnessDisplay = get('brightness-display');
            if (brightnessSlider)  brightnessSlider.value = s.brightness ?? 100;
            if (brightnessDisplay) brightnessDisplay.textContent = `${s.brightness ?? 100}%`;

            const saturationSlider  = get('saturation-slider');
            const saturationDisplay = get('saturation-display');
            if (saturationSlider)  saturationSlider.value = s.saturation ?? 100;
            if (saturationDisplay) saturationDisplay.textContent = `${s.saturation ?? 100}%`;

            const rulerSlider = get('ruler-height-slider');
            const rulerDisplay = get('ruler-height-display');
            if (rulerSlider)  rulerSlider.value = s.rulerHeight;
            if (rulerDisplay) rulerDisplay.textContent = `${s.rulerHeight}px`;

            const focusPicker = get('focus-line-color-picker');
            const iconPicker  = get('widget-icon-color-picker');
            const panelPicker = get('widget-panel-color-picker');
            if (focusPicker) focusPicker.value = s.focusLineColor;
            if (iconPicker)  iconPicker.value  = s.widgetIconColor;
            if (panelPicker) panelPicker.value = s.widgetPanelColor;

            this.updateVoiceReaderUI();
        }

        handleButtonClick(e) {
            const btn = e.target.closest('.btn');
            if (!btn) return;

            const action = btn.getAttribute('data-action');
            const value  = btn.getAttribute('data-value');
            const s = this.currentSettings;

            switch (action) {
                case 'font-size':       s.fontSizeIncreased = !s.fontSizeIncreased; s.fontSize = s.fontSizeIncreased ? 125 : 100; break;
                case 'reading-guide':   s.readingGuide   = !s.readingGuide; break;
                case 'focus-line':      s.focusLine       = !s.focusLine; break;
                case 'text-spacing':    s.textSpacing     = !s.textSpacing; break;
                case 'color-blindness': s.colorBlindness  = value; break;
                case 'contrast':        s.contrast        = value; break;
                case 'widget-position': s.widgetPositionPreset = value; s.widgetPositionX = null; s.widgetPositionY = null; break;
                case 'invert-colors':   s.invertColors = !s.invertColors; if (s.invertColors) s.darkMode = false; break;
                case 'dark-mode':       s.darkMode = !s.darkMode; if (s.darkMode) s.invertColors = false; break;
                case 'hide-images':          s.hideImages         = !s.hideImages; break;
                case 'hide-bg-images':       s.hideBgImages        = !s.hideBgImages; break;
                case 'big-cursor':           s.bigCursor           = !s.bigCursor; break;
                case 'highlight-links':      s.highlightLinks       = !s.highlightLinks; break;
                case 'pause-animations':     s.pauseAnimations      = !s.pauseAnimations; break;
                case 'bold-text':            s.boldText             = !s.boldText; break;
                case 'underline-links':      s.underlineLinks       = !s.underlineLinks; break;
                case 'highlight-focus':      s.highlightFocus       = !s.highlightFocus; break;
                case 'reduce-transparency':  s.reduceTransparency   = !s.reduceTransparency; break;
                case 'voice-reader':    this.toggleVoiceReader(); return;
                case 'reset':           this.resetSettings(); return;
                default: return;
            }

            this.applySettings(s);
            this.updatePanelUI();
            this.saveSettings();
        }

        // ── Event listeners ────────────────────────────────────────────────────────

        setupEventListeners() {
            const sr = this.shadowRootRef;

            sr.getElementById('a11y-icon').addEventListener('mousedown', (e) => this.startDrag(e));
            sr.getElementById('a11y-close-btn').addEventListener('click', () => this.togglePanel(false));
            sr.querySelector('#a11y-panel').addEventListener('click', this.handleButtonClick.bind(this));
            sr.querySelectorAll('.tab-btn').forEach(btn => {
                btn.addEventListener('click', () => this.switchTab(btn.getAttribute('data-tab')));
            });

            // Brightness slider
            const brightnessSlider = sr.getElementById('brightness-slider');
            if (brightnessSlider) {
                brightnessSlider.addEventListener('input', (e) => {
                    this.currentSettings.brightness = parseInt(e.target.value);
                    const display = sr.getElementById('brightness-display');
                    if (display) display.textContent = `${this.currentSettings.brightness}%`;
                    this.applyFilters(this.currentSettings);
                });
                brightnessSlider.addEventListener('change', () => this.saveSettings());
            }

            // Saturation slider
            const saturationSlider = sr.getElementById('saturation-slider');
            if (saturationSlider) {
                saturationSlider.addEventListener('input', (e) => {
                    this.currentSettings.saturation = parseInt(e.target.value);
                    const display = sr.getElementById('saturation-display');
                    if (display) display.textContent = `${this.currentSettings.saturation}%`;
                    this.applyFilters(this.currentSettings);
                });
                saturationSlider.addEventListener('change', () => this.saveSettings());
            }

            // Ruler height slider
            const rulerSlider = sr.getElementById('ruler-height-slider');
            rulerSlider.addEventListener('input', (e) => {
                this.currentSettings.rulerHeight = parseInt(e.target.value);
                sr.getElementById('ruler-height-display').textContent = `${this.currentSettings.rulerHeight}px`;
                if (this.currentSettings.readingGuide) this.applySettings(this.currentSettings);
            });
            rulerSlider.addEventListener('change', () => this.saveSettings());

            // Focus line color
            sr.getElementById('focus-line-color-picker').addEventListener('change', (e) => {
                this.currentSettings.focusLineColor = e.target.value;
                if (this.currentSettings.focusLine) this.toggleFocusLine(true, e.target.value);
                this.saveSettings();
            });

            // Widget colors
            sr.getElementById('widget-icon-color-picker').addEventListener('change', (e) => {
                this.currentSettings.widgetIconColor = e.target.value;
                this.applyWidgetColors(this.currentSettings);
                this.saveSettings();
            });
            sr.getElementById('widget-panel-color-picker').addEventListener('change', (e) => {
                this.currentSettings.widgetPanelColor = e.target.value;
                this.applyWidgetColors(this.currentSettings);
                this.saveSettings();
            });

            // Voice speed slider — update live WITHOUT closing controls
            const speedSlider = sr.getElementById('voice-speed-slider');
            if (speedSlider) {
                speedSlider.addEventListener('input', (e) => {
                    const rate = parseFloat(e.target.value);
                    this.currentSettings.voiceRate = rate;
                    const display = sr.getElementById('voice-speed-display');
                    if (display) display.textContent = rate.toFixed(1) + 'x';
                    this.scheduleVoiceRestart();
                });
                speedSlider.addEventListener('change', () => this.saveSettings());
            }

            // Voice type buttons — update live WITHOUT closing controls
            sr.querySelectorAll('.voice-type-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.currentSettings.voiceGender = btn.getAttribute('data-gender');
                    sr.querySelectorAll('.voice-type-btn').forEach(b =>
                        b.classList.toggle('active', b === btn)
                    );
                    this.scheduleVoiceRestart();
                    this.saveSettings();
                });
            });

            this.updatePanelUI();
        }

        switchTab(tabName) {
            const sr = this.shadowRootRef;
            sr.querySelectorAll('.tab-btn').forEach(b =>
                b.classList.toggle('active', b.getAttribute('data-tab') === tabName)
            );
            sr.querySelectorAll('.tab-content').forEach(c =>
                c.classList.toggle('active', c.id === `tab-${tabName}`)
            );
        }

        togglePanel(open) {
            const panel     = this.shadowRootRef.getElementById('a11y-panel');
            const container = this.shadowRootRef.getElementById('a11y-container');
            panel.classList.toggle('open', open);
            container.classList.toggle('is-hidden', open);
        }

        // ── Keyboard shortcuts ─────────────────────────────────────────────────────

        setupKeyboardShortcuts() {
            document.addEventListener('keydown', (e) => {
                if (!e.altKey) return;
                const key       = e.key.toLowerCase();
                const panelOpen = this.shadowRootRef.getElementById('a11y-panel').classList.contains('open');
                const p = () => e.preventDefault();
                const apply = () => { this.applySettings(this.currentSettings); this.updatePanelUI(); this.saveSettings(); };
                const s = this.currentSettings;

                if      (key==='a') { p(); this.togglePanel(!panelOpen); }
                else if (key==='t') { p(); s.fontSizeIncreased=!s.fontSizeIncreased; s.fontSize=s.fontSizeIncreased?125:100; apply(); }
                else if (key==='e') { p(); s.textSpacing=!s.textSpacing; apply(); }
                else if (key==='b') { p(); s.boldText=!s.boldText; apply(); }
                else if (key==='u') { p(); s.underlineLinks=!s.underlineLinks; apply(); }
                else if (key==='v') { p(); this.toggleVoiceReader(); }
                else if (key==='j') { p(); s.highlightFocus=!s.highlightFocus; apply(); }
                else if (key==='g') { p(); s.readingGuide=!s.readingGuide; apply(); }
                else if (key==='f') { p(); s.focusLine=!s.focusLine; apply(); }
                else if (key==='c') { p(); s.contrast=s.contrast==='normal'?'high':'normal'; apply(); }
                else if (key==='i') { p(); s.invertColors=!s.invertColors; if(s.invertColors) s.darkMode=false; apply(); }
                else if (key==='d') { p(); s.darkMode=!s.darkMode; if(s.darkMode) s.invertColors=false; apply(); }
                else if (key==='h') { p(); s.hideImages=!s.hideImages; apply(); }
                else if (key==='m') { p(); s.bigCursor=!s.bigCursor; apply(); }
                else if (key==='k') { p(); s.highlightLinks=!s.highlightLinks; apply(); }
                else if (key==='p') { p(); s.pauseAnimations=!s.pauseAnimations; apply(); }
                else if (key==='r') { p(); this.resetSettings(); }
                else if (key==='1') { p(); s.colorBlindness='normal';       apply(); }
                else if (key==='2') { p(); s.colorBlindness='protanopia';    apply(); }
                else if (key==='3') { p(); s.colorBlindness='deuteranopia';  apply(); }
                else if (key==='4') { p(); s.colorBlindness='tritanopia';    apply(); }
                else if (key==='5') { p(); s.colorBlindness='monochromatic'; apply(); }
            });
        }
    }

    // ── Register & auto-init ──────────────────────────────────────────────────────

    if (!customElements.get('seeb-widget')) {
        customElements.define('seeb-widget', SeeBWidget);

        function initSeeBWidget() {
            if (!document.querySelector('seeb-widget')) {
                document.body.appendChild(document.createElement('seeb-widget'));
            }
        }

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initSeeBWidget);
        } else {
            initSeeBWidget();
        }
    }
}
