if (typeof window === 'undefined' || typeof document === 'undefined') {
    // SSR environment (Next.js, Angular Universal) — skip
} else if (window._seebLoaded) {
    console.warn("SeeB widget already loaded. Skipping.");
} else {
    window._seebLoaded = true;

    const ICON_URL_DEFAULT = 'https://raw.githubusercontent.com/devrafcks/seeb-extension/main/icons/logo.png';

    const SHORTCUTS = [
        { keys: 'Alt + A', label: 'Abrir/Fechar painel' },
        { keys: 'Alt + T', label: 'Ampliar texto' },
        { keys: 'Alt + E', label: 'Espaçamento de texto' },
        { keys: 'Alt + B', label: 'Negrito' },
        { keys: 'Alt + U', label: 'Sublinhar links' },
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

    const ROOT = document.documentElement;
    const BODY = document.body;
    const CONTENT_WRAPPER_ID = 'seeb-content-wrapper'; 

    const GLOBAL_CSS = `
        @import url('https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&display=swap');
        
        :root {
            --cor-principal: #003667;
            --cor-destaque: #014C83;
            --cor-neutra-clara: #E6EDF3;
            --cor-neutra-escura: #1A4975;
            --cor-fundo-panel: var(--cor-neutra-clara);
            --cor-fundo-icone: var(--cor-principal);
            --cor-texto-padrao: var(--cor-neutra-escura);
            --cor-texto-claro: #FFFFFF;
            --cor-borda-padrao: #C3D2E0;
            --cor-borda-clara: #D3E1EE;
            --cor-borda-foco: #315A81;
            --cor-fundo-hover: #D6E6F2;
            --cor-sombra-leve: rgba(0, 0, 0, 0.08);
            --cor-sombra-media: rgba(0, 0, 0, 0.2);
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

        /* Filters are applied via inline style for correct combination */

        /* Re-invert media when invert/dark-mode is active so images look natural */
        .seeb-reinvert-media #${CONTENT_WRAPPER_ID} img,
        .seeb-reinvert-media #${CONTENT_WRAPPER_ID} video,
        .seeb-reinvert-media #${CONTENT_WRAPPER_ID} picture,
        .seeb-reinvert-media #${CONTENT_WRAPPER_ID} iframe {
            filter: invert(1) hue-rotate(180deg) !important;
        }

        /* Hide images */
        .seeb-hide-images #${CONTENT_WRAPPER_ID} img,
        .seeb-hide-images #${CONTENT_WRAPPER_ID} video,
        .seeb-hide-images #${CONTENT_WRAPPER_ID} picture { visibility: hidden !important; }

        /* Big cursor */
        .seeb-big-cursor, .seeb-big-cursor * {
            cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32'%3E%3Cpath d='M4 2 L4 26 L9 21 L13 30 L16 29 L12 20 L20 20 Z' fill='black' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3E%3C/svg%3E") 4 2, auto !important;
        }

        /* Highlight links */
        .seeb-highlight-links #${CONTENT_WRAPPER_ID} a {
            outline: 2px solid #0066cc !important;
            background-color: rgba(0, 102, 204, 0.12) !important;
            text-decoration: underline !important;
            border-radius: 2px !important;
            padding: 1px 2px !important;
        }

        /* Pause animations */
        .seeb-pause-animations #${CONTENT_WRAPPER_ID} *,
        .seeb-pause-animations #${CONTENT_WRAPPER_ID} *::before,
        .seeb-pause-animations #${CONTENT_WRAPPER_ID} *::after {
            animation-play-state: paused !important;
            transition-duration: 0ms !important;
        }

        /* Bold text */
        .seeb-bold-text #${CONTENT_WRAPPER_ID} * { font-weight: 700 !important; }

        /* Underline links */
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

        #${CONTENT_WRAPPER_ID}.seeb-text-spacing-active {
            word-spacing: initial !important;
            letter-spacing: initial !important;
            line-height: initial !important;
        }
        
    `;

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
        #a11y-icon:hover {
            box-shadow: 0 8px 20px var(--cor-sombra-media);
        }
        #a11y-icon img {
            user-select: none;
            width: 100%;
            height: 100%;
            object-fit: contain;
            display: block;
        }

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

        #a11y-panel *:not(img):not(video):not(iframe):not(svg):not(canvas):not(picture):not(source) {
            font-family: var(--fonte-principal) !important;
            color: inherit !important;
            background: inherit !important;
            border-color: inherit !important;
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
        #a11y-panel .close-btn:hover {
            transform: scale(1.2);
            color: var(--cor-alerta) !important;
        }

        #a11y-panel .panel-content { padding: 25px; flex: 1; overflow-y: auto; }
        #a11y-panel .section { margin-bottom: 30px; }
        #a11y-panel .section-title {
            font-weight: 700;
            margin-bottom: 18px;
            color: var(--cor-neutra-escura) !important;
            font-size: 17px;
            padding-bottom: 10px;
            border-bottom: 2px solid var(--cor-borda-padrao) !important;
        }

        #a11y-panel .btn-group {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
            gap: 10px; 
            margin-bottom: 18px;
        }
        #a11y-panel .btn-group-2cols {
            grid-template-columns: 1fr 1fr;
        }
        #a11y-panel .btn-group-1col .btn {
            grid-column: 1 / -1;
        }
        #a11y-panel .btn {
            padding: 12px 10px;
            background: var(--cor-texto-claro) !important;
            border: 1px solid var(--cor-borda-clara) !important;
            border-radius: 8px; 
            cursor: pointer;
            font-size: 14px;
            transition: all 0.2s ease-in-out;
            color: var(--cor-neutra-escura) !important;
            font-weight: 500;
            box-shadow: 0 3px 8px var(--cor-sombra-leve);
            min-height: 48px;
            line-height: 1.2;
            white-space: nowrap;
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
        }
        
        #a11y-icon { cursor: grab; }
        #a11y-icon:active { cursor: grabbing; }

        .position-hint {
            font-size: 13px;
            color: var(--cor-neutra-escura) !important;
            margin: 0 0 14px 0;
            opacity: 0.75;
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
            background: none !important;
            border: none !important;
            border-bottom: 3px solid transparent !important;
            color: rgba(255,255,255,0.65) !important;
            font-size: 13px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s ease;
            font-family: var(--fonte-principal) !important;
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
        }
        .tab-content.active { display: block; }

        .shortcuts-list {
            list-style: none;
            padding: 0;
            margin: 0;
        }
        .shortcut-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 10px 0;
            border-bottom: 1px solid var(--cor-borda-clara) !important;
            gap: 10px;
        }
        .shortcut-item:last-child { border-bottom: none !important; }
        .shortcut-label {
            font-size: 14px;
            color: var(--cor-neutra-escura) !important;
            flex: 1;
        }
        .shortcut-keys {
            display: flex;
            gap: 4px;
            align-items: center;
            flex-shrink: 0;
        }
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
    `;

    const SHORTCUTS_TAB_HTML = SHORTCUTS.map(s => {
        const parts = s.keys.split(' + ');
        const kbds = parts.map(p => `<kbd>${p}</kbd>`).join('<span style="font-size:11px;color:inherit"> + </span>');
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

                <div class="btn-group btn-group-2cols" style="margin-bottom: 10px;">
                    <button id="font-size-btn" class="btn" data-action="font-size" data-value="toggle">Ampliar Texto</button>
                    <button class="btn" data-action="text-spacing" data-value="toggle">Espaçamento</button>
                </div>
                <div class="btn-group btn-group-2cols" style="margin-bottom: 20px;">
                    <button class="btn" data-action="bold-text" data-value="toggle">Negrito</button>
                    <button class="btn" data-action="underline-links" data-value="toggle">Sublinhar Links</button>
                </div>

                <div class="btn-group btn-group-1col">
                    <button class="btn" data-action="reading-guide" data-value="toggle">Guia de Leitura</button>
                </div>

                <div class="slider-container">
                    <label>Altura da Régua: <span id="ruler-height-display">50px</span></label>
                    <input type="range" min="10" max="200" value="50" class="slider" id="ruler-height-slider">
                </div>

                <div class="btn-group btn-group-1col">
                    <button class="btn" data-action="focus-line" data-value="toggle">Linha de Foco</button>
                </div>

                <div class="color-picker-container">
                    <label>Cor da Linha de Foco:</label>
                    <input type="color" value="#AED5F2" class="color-picker" id="focus-line-color-picker">
                </div>
            </div>

            <div class="section">
                <h3 class="section-title">Visibilidade</h3>
                <div class="btn-group btn-group-2cols">
                    <button class="btn" data-action="invert-colors" data-value="toggle">Inverter Cores</button>
                    <button class="btn" data-action="dark-mode" data-value="toggle">Modo Escuro</button>
                </div>
                <div class="btn-group btn-group-2cols">
                    <button class="btn" data-action="hide-images" data-value="toggle">Ocultar Imagens</button>
                    <button class="btn" data-action="pause-animations" data-value="toggle">Parar Animações</button>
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

            <hr class="section-divider" />

            <div class="btn-group" style="grid-template-columns: 1fr;">
                <button class="btn active" data-action="reset" data-value="all">Redefinir Tudo</button>
            </div>
        </div>

        <div class="tab-content" id="tab-atalhos">
            <div class="section">
                <h3 class="section-title">Atalhos de Teclado</h3>
                <ul class="shortcuts-list">
                    ${SHORTCUTS_TAB_HTML}
                </ul>
            </div>
        </div>
    `;
    
    const SVG_FILTERS = `
        <svg id="seeb-svg-filters" style="height: 0; width: 0; position: absolute; overflow: hidden;">
            <defs>
                <filter id="protanopia-filter">
                    <feColorMatrix type="matrix" values="0.567, 0.433, 0, 0, 0
                                                        0.558, 0.442, 0, 0, 0
                                                        0, 0.242, 0.758, 0, 0
                                                        0, 0, 0, 1, 0"/>
                </filter>
                <filter id="deuteranopia-filter">
                    <feColorMatrix type="matrix" values="0.625, 0.375, 0, 0, 0
                                                        0.7, 0.3, 0, 0, 0
                                                        0, 0.3, 0.7, 0, 0
                                                        0, 0, 0, 1, 0"/>
                </filter>
                <filter id="tritanopia-filter">
                    <feColorMatrix type="matrix" values="0.95, 0.05, 0, 0, 0
                                                        0, 0.433, 0.567, 0, 0
                                                        0, 0.475, 0.525, 0, 0
                                                        0, 0, 0, 1, 0"/>
                </filter>
                <filter id="monochromatic-filter">
                    <feColorMatrix type="matrix" values="0.2126, 0.7152, 0.0722, 0, 0
                                                        0.2126, 0.7152, 0.0722, 0, 0
                                                        0.2126, 0.7152, 0.0722, 0, 0
                                                        0, 0, 0, 1, 0"/>
                </filter>
            </defs>
        </svg>
    `;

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
            bigCursor: false,
            highlightLinks: false,
            pauseAnimations: false,
            boldText: false,
            underlineLinks: false,
        };
        currentSettings = { ...this.DEFAULT_SETTINGS };
        
        constructor() {
            super();
            this.attachShadow({ mode: 'open' });
            this.shadowRootRef = this.shadowRoot;

            this.injectGlobalStyles(); 
            this.injectSVGFiters();
            this.wrapContent(); 

            this.shadowRootRef.innerHTML = `
                <style>${WIDGET_CSS}</style>
                <div id="a11y-container">
                    <div id="a11y-icon" title="Abrir Opções de Acessibilidade SeeB">
                        <img src="${ICON_URL_DEFAULT}" alt="Ícone de Acessibilidade" />
                    </div>
                </div>
                <div id="a11y-panel">
                    ${PANEL_HTML}
                </div>
            `;
            
            this.injectReadingGuide(); 
            this.loadSettings();
            
            this.setupEventListeners();
            this.setupReadingGuideFollow();
            this.setupKeyboardShortcuts();
        }
        
        wrapContent() {
            if (document.getElementById(CONTENT_WRAPPER_ID)) return;

            const wrapper = document.createElement('div');
            wrapper.id = CONTENT_WRAPPER_ID;

            // Detect framework root to avoid breaking their DOM reconciliation
            const frameworkRoot =
                document.getElementById('__next') ||           // Next.js
                document.getElementById('__nuxt') ||           // Nuxt.js
                document.querySelector('[ng-version]') ||      // Angular
                (typeof window.getAllAngularRootElements === 'function'
                    ? window.getAllAngularRootElements()[0]
                    : null);

            if (frameworkRoot) {
                // Wrap only the single framework root — children stay untouched
                frameworkRoot.parentNode.insertBefore(wrapper, frameworkRoot);
                wrapper.appendChild(frameworkRoot);
            } else {
                // Default: wrap all eligible body children
                const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'LINK']);
                const SKIP_IDS  = new Set(['seeb-svg-filters', 'a11y-reading-guide']);
                Array.from(document.body.childNodes).forEach(child => {
                    if (child.nodeType === Node.TEXT_NODE) {
                        if (child.textContent.trim() !== '') wrapper.appendChild(child);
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

        injectSVGFiters() {
            if (document.getElementById('seeb-svg-filters')) return;
            BODY.insertAdjacentHTML('beforeend', SVG_FILTERS);
        }

        injectReadingGuide() {
            if (!document.getElementById('a11y-reading-guide')) {
                const ruler = document.createElement('div');
                ruler.id = 'a11y-reading-guide';
                BODY.appendChild(ruler);
            }
        }

        loadSettings() {
            try {
                const savedSettings = localStorage.getItem(this.LS_KEY);
                if (savedSettings) {
                    this.currentSettings = { ...this.DEFAULT_SETTINGS, ...JSON.parse(savedSettings) };
                }
            } catch (e) { 
                this.currentSettings = { ...this.DEFAULT_SETTINGS };
            }
            this.applySettings(this.currentSettings);
        }

        saveSettings() {
            try {
                localStorage.setItem(this.LS_KEY, JSON.stringify(this.currentSettings));
            } catch (e) { }
        }

        resetFontSize() {
            this.currentSettings.fontSize = 100;
            this.currentSettings.fontSizeIncreased = false;
        }

        resetSettings() {
            this.clearAllA11yStyles();
            
            this.resetFontSize(); 
            this.currentSettings = { ...this.DEFAULT_SETTINGS };
            localStorage.removeItem(this.LS_KEY);

            this.applySettings(this.currentSettings);
            
            this.updatePanelUI();
            this.togglePanel(false); 
        }
        
        clearAllA11yStyles() {
            const wrapper = document.getElementById(CONTENT_WRAPPER_ID);
            if (!wrapper) return;

            const ruler = document.getElementById('a11y-reading-guide');
            if (ruler) ruler.classList.remove('active');
            this.toggleFocusLine(false);
            
            ROOT.style.removeProperty('font-size');
            
            ROOT.classList.remove('seeb-font-active');
            ROOT.classList.remove('seeb-text-spacing-active');
            
            wrapper.style.filter = '';

            ROOT.classList.remove(
                'seeb-reinvert-media', 'seeb-hide-images', 'seeb-big-cursor',
                'seeb-highlight-links', 'seeb-pause-animations', 'seeb-bold-text',
                'seeb-underline-links'
            );

            ROOT.style.removeProperty('--cor-principal');
            ROOT.style.removeProperty('--cor-fundo-icone');
            ROOT.style.removeProperty('--cor-fundo-panel');
        }

        applySettings(settings) {
            ROOT.classList.add('seeb-font-active');

            ROOT.style.setProperty('font-size', `${settings.fontSize}%`, 'important');

            const ruler = document.getElementById('a11y-reading-guide');
            if (ruler) {
                if (settings.readingGuide) {
                    ruler.classList.add('active');
                    ruler.style.height = `${settings.rulerHeight}px`;
                } else {
                    ruler.classList.remove('active');
                }
            }

            this.toggleFocusLine(settings.focusLine, settings.focusLineColor);

            ROOT.classList.toggle('seeb-text-spacing-active', settings.textSpacing);
            ROOT.classList.toggle('seeb-hide-images',        settings.hideImages);
            ROOT.classList.toggle('seeb-big-cursor',         settings.bigCursor);
            ROOT.classList.toggle('seeb-highlight-links',    settings.highlightLinks);
            ROOT.classList.toggle('seeb-pause-animations',   settings.pauseAnimations);
            ROOT.classList.toggle('seeb-bold-text',          settings.boldText);
            ROOT.classList.toggle('seeb-underline-links',    settings.underlineLinks);

            this.applyFilters(settings);
            this.applyWidgetColors(settings);
            this.applyWidgetPosition(settings);
        }

        applyWidgetColors(settings) {
            ROOT.style.setProperty('--cor-principal', settings.widgetIconColor);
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
                    #a11y-container.is-hidden { transform: scale(0.8) !important; }
                `;
            } else {
                const pos = POSITION_PRESETS[settings.widgetPositionPreset] || POSITION_PRESETS['right-center'];
                const hiddenTransform = pos.transform !== 'none'
                    ? `${pos.transform} scale(0.8)`
                    : 'scale(0.8)';
                posStyle.textContent = `
                    #a11y-container { top:${pos.top} !important; left:${pos.left} !important; right:${pos.right} !important; bottom:${pos.bottom} !important; transform:${pos.transform} !important; }
                    #a11y-container.is-hidden { transform: ${hiddenTransform} !important; }
                `;
            }
        }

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

                if (!this._isDragging && Math.sqrt(dx * dx + dy * dy) > 5) {
                    this._isDragging = true;
                }

                if (!this._isDragging || this._dragRafId !== null) return;

                this._dragRafId = requestAnimationFrame(() => {
                    this._dragRafId = null;
                    let x = ev.clientX - this._dragOffset.x;
                    let y = ev.clientY - this._dragOffset.y;
                    const w = container.offsetWidth;
                    const h = container.offsetHeight;
                    x = Math.max(0, Math.min(window.innerWidth  - w, x));
                    y = Math.max(0, Math.min(window.innerHeight - h, y));

                    posStyle.textContent = `
                        #a11y-container { top:${y}px !important; left:${x}px !important; right:auto !important; bottom:auto !important; transform:none !important; transition:none !important; }
                        #a11y-container.is-hidden { transform: scale(0.8) !important; }
                    `;
                });
            };

            this._onDragEnd = () => {
                document.removeEventListener('mousemove', this._onDragMove);
                document.removeEventListener('mouseup',   this._onDragEnd);
                if (this._dragRafId !== null) {
                    cancelAnimationFrame(this._dragRafId);
                    this._dragRafId = null;
                }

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

        applyFilters(settings) {
            const wrapper = document.getElementById(CONTENT_WRAPPER_ID);
            if (!wrapper) return;

            const parts = [];

            if (settings.colorBlindness !== 'normal') {
                parts.push(`url("#${settings.colorBlindness}-filter")`);
            }

            if (settings.darkMode) {
                parts.push('invert(0.9) hue-rotate(180deg)');
            } else if (settings.invertColors) {
                parts.push('invert(1)');
            }

            if (settings.contrast === 'high') {
                parts.push('contrast(1.5) saturate(1.5)');
            }

            wrapper.style.filter = parts.length > 0 ? parts.join(' ') : '';

            // Re-invert images/videos so they look natural under inversion
            ROOT.classList.toggle('seeb-reinvert-media', settings.darkMode || settings.invertColors);
        }
        
        setupReadingGuideFollow() {
            let rafId = null;
            document.addEventListener('mousemove', (e) => {
                if (!this.currentSettings.readingGuide) return;
                if (rafId !== null) return;
                rafId = requestAnimationFrame(() => {
                    rafId = null;
                    const ruler = document.getElementById('a11y-reading-guide');
                    if (ruler && ruler.classList.contains('active')) {
                        const rulerHeight = this.currentSettings.rulerHeight;
                        let topPosition = e.clientY - rulerHeight / 2;
                        topPosition = Math.max(0, Math.min(window.innerHeight - rulerHeight, topPosition));
                        ruler.style.top    = `${topPosition}px`;
                        ruler.style.height = `${rulerHeight}px`;
                    }
                });
            });
        }
        
        toggleFocusLine(enable, color) {
            document.removeEventListener('mouseover', this.handleMouseOver);
            document.removeEventListener('mouseout', this.handleMouseOut);
            
            document.querySelectorAll('[data-seeb-focused]').forEach(el => {
                el.style.removeProperty('background-color');
                el.removeAttribute('data-seeb-focused');
            });

            if (enable) {
                this.currentSettings.focusLineColor = color; 
                this.handleMouseOver = this.handleMouseOver.bind(this);
                this.handleMouseOut = this.handleMouseOut.bind(this);
                document.addEventListener('mouseover', this.handleMouseOver);
                document.addEventListener('mouseout', this.handleMouseOut);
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

                const FOCUS_TAGS = new Set(['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'a', 'div']);
                let current = target;
                while (current && current !== wrapper && current.parentNode) {
                    if (FOCUS_TAGS.has(current.tagName.toLowerCase())) {
                        if (current.textContent.trim().length > 0 || current.children.length > 0) {
                            current.style.setProperty('background-color', this.currentSettings.focusLineColor, 'important');
                            current.setAttribute('data-seeb-focused', true);
                            break;
                        }
                    }
                    current = current.parentElement;
                }
            });
        }

        handleMouseOut() {
            document.querySelectorAll('[data-seeb-focused]').forEach(el => {
                el.style.removeProperty('background-color');
                el.removeAttribute('data-seeb-focused');
            });
        }

        updatePanelUI() {
            const sr = this.shadowRootRef;
            
            sr.querySelectorAll('.btn').forEach(btn => {
                const action = btn.getAttribute('data-action');
                const value = btn.getAttribute('data-value');
                
                let isActive = false;
                
                if (action === 'reading-guide') {
                    isActive = this.currentSettings.readingGuide;
                } else if (action === 'focus-line') {
                    isActive = this.currentSettings.focusLine;
                } else if (action === 'text-spacing') {
                    isActive = this.currentSettings.textSpacing;
                } else if (action === 'font-size') {
                    isActive = this.currentSettings.fontSizeIncreased;
                } else if (action === 'color-blindness') {
                    isActive = this.currentSettings.colorBlindness === value;
                } else if (action === 'contrast') {
                    isActive = this.currentSettings.contrast === value;
                } else if (action === 'widget-position') {
                    isActive = this.currentSettings.widgetPositionPreset === value;
                } else if (action === 'invert-colors') {
                    isActive = this.currentSettings.invertColors;
                } else if (action === 'dark-mode') {
                    isActive = this.currentSettings.darkMode;
                } else if (action === 'hide-images') {
                    isActive = this.currentSettings.hideImages;
                } else if (action === 'big-cursor') {
                    isActive = this.currentSettings.bigCursor;
                } else if (action === 'highlight-links') {
                    isActive = this.currentSettings.highlightLinks;
                } else if (action === 'pause-animations') {
                    isActive = this.currentSettings.pauseAnimations;
                } else if (action === 'bold-text') {
                    isActive = this.currentSettings.boldText;
                } else if (action === 'underline-links') {
                    isActive = this.currentSettings.underlineLinks;
                }

                if (action === 'reset') {
                    isActive = true; 
                }

                btn.classList.toggle('active', isActive);
            });
            
            sr.getElementById('font-size-btn').textContent = this.currentSettings.fontSizeIncreased ? 'Texto Ampliado' : 'Ampliar Texto';
            sr.querySelector('[data-action="reading-guide"]').textContent = this.currentSettings.readingGuide ? 'Guia de Leitura Ativa' : 'Guia de Leitura';
            sr.querySelector('[data-action="focus-line"]').textContent = this.currentSettings.focusLine ? 'Linha de Foco Ativa' : 'Linha de Foco';
            sr.querySelector('[data-action="text-spacing"]').textContent = this.currentSettings.textSpacing ? 'Espaçamento Ativo' : 'Espaçamento';
            sr.querySelector('[data-action="bold-text"]').textContent = this.currentSettings.boldText ? 'Negrito Ativo' : 'Negrito';
            sr.querySelector('[data-action="underline-links"]').textContent = this.currentSettings.underlineLinks ? 'Links Sublinhados' : 'Sublinhar Links';
            sr.querySelector('[data-action="reset"]').textContent = 'Redefinir Tudo';


            const slider = sr.getElementById('ruler-height-slider');
            const display = sr.getElementById('ruler-height-display');
            if (slider) slider.value = this.currentSettings.rulerHeight;
            if (display) display.textContent = `${this.currentSettings.rulerHeight}px`;

            const colorPicker = sr.getElementById('focus-line-color-picker');
            if (colorPicker) colorPicker.value = this.currentSettings.focusLineColor;

            const iconColorPicker = sr.getElementById('widget-icon-color-picker');
            if (iconColorPicker) iconColorPicker.value = this.currentSettings.widgetIconColor;

            const panelColorPicker = sr.getElementById('widget-panel-color-picker');
            if (panelColorPicker) panelColorPicker.value = this.currentSettings.widgetPanelColor;
        }
        
        handleButtonClick(e) {
            const btn = e.target.closest('.btn'); 
            if (!btn) return;

            const action = btn.getAttribute('data-action');
            const value = btn.getAttribute('data-value');
            
            if (action === 'font-size' && value === 'toggle') {
                this.currentSettings.fontSizeIncreased = !this.currentSettings.fontSizeIncreased;
                this.currentSettings.fontSize = this.currentSettings.fontSizeIncreased ? 125 : 100;
            } else if (action === 'reading-guide') {
                this.currentSettings.readingGuide = !this.currentSettings.readingGuide;
            } else if (action === 'focus-line') {
                this.currentSettings.focusLine = !this.currentSettings.focusLine;
            } else if (action === 'text-spacing') {
                this.currentSettings.textSpacing = !this.currentSettings.textSpacing;
            } else if (action === 'color-blindness') {
                this.currentSettings.colorBlindness = value;
            } else if (action === 'contrast') {
                this.currentSettings.contrast = value;
            } else if (action === 'widget-position') {
                this.currentSettings.widgetPositionPreset = value;
                this.currentSettings.widgetPositionX = null;
                this.currentSettings.widgetPositionY = null;
            } else if (action === 'invert-colors') {
                this.currentSettings.invertColors = !this.currentSettings.invertColors;
                if (this.currentSettings.invertColors) this.currentSettings.darkMode = false;
            } else if (action === 'dark-mode') {
                this.currentSettings.darkMode = !this.currentSettings.darkMode;
                if (this.currentSettings.darkMode) this.currentSettings.invertColors = false;
            } else if (action === 'hide-images') {
                this.currentSettings.hideImages = !this.currentSettings.hideImages;
            } else if (action === 'big-cursor') {
                this.currentSettings.bigCursor = !this.currentSettings.bigCursor;
            } else if (action === 'highlight-links') {
                this.currentSettings.highlightLinks = !this.currentSettings.highlightLinks;
            } else if (action === 'pause-animations') {
                this.currentSettings.pauseAnimations = !this.currentSettings.pauseAnimations;
            } else if (action === 'bold-text') {
                this.currentSettings.boldText = !this.currentSettings.boldText;
            } else if (action === 'underline-links') {
                this.currentSettings.underlineLinks = !this.currentSettings.underlineLinks;
            } else if (action === 'reset' && value === 'all') {
                this.resetSettings();
                return; 
            }
            
            this.applySettings(this.currentSettings);
            this.updatePanelUI(); 
            this.saveSettings();
        }


        setupEventListeners() {
            const sr = this.shadowRootRef;
            sr.getElementById('a11y-icon').addEventListener('mousedown', (e) => this.startDrag(e));
            sr.getElementById('a11y-close-btn').addEventListener('click', () => this.togglePanel(false));
            
            sr.querySelector('#a11y-panel').addEventListener('click', this.handleButtonClick.bind(this));

            sr.querySelectorAll('.tab-btn').forEach(btn => {
                btn.addEventListener('click', () => this.switchTab(btn.getAttribute('data-tab')));
            });


            const rulerSlider = sr.getElementById('ruler-height-slider');
            rulerSlider.addEventListener('input', (e) => {
                this.currentSettings.rulerHeight = parseInt(e.target.value);
                this.shadowRootRef.getElementById('ruler-height-display').textContent = `${this.currentSettings.rulerHeight}px`;
                if (this.currentSettings.readingGuide) {
                    this.applySettings(this.currentSettings); 
                }
            });
            rulerSlider.addEventListener('change', () => this.saveSettings());

            const colorPicker = sr.getElementById('focus-line-color-picker');
            colorPicker.addEventListener('change', (e) => {
                this.currentSettings.focusLineColor = e.target.value;
                if (this.currentSettings.focusLine) {
                    this.toggleFocusLine(true, this.currentSettings.focusLineColor);
                }
                this.saveSettings();
            });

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

            this.updatePanelUI();
        }
        
        switchTab(tabName) {
            const sr = this.shadowRootRef;
            sr.querySelectorAll('.tab-btn').forEach(btn => {
                btn.classList.toggle('active', btn.getAttribute('data-tab') === tabName);
            });
            sr.querySelectorAll('.tab-content').forEach(content => {
                content.classList.toggle('active', content.id === `tab-${tabName}`);
            });
        }

        setupKeyboardShortcuts() {
            document.addEventListener('keydown', (e) => {
                if (!e.altKey) return;

                const key = e.key.toLowerCase();
                const panelOpen = this.shadowRootRef.getElementById('a11y-panel').classList.contains('open');

                const prevent = () => e.preventDefault();

                if (key === 'a') {
                    prevent();
                    this.togglePanel(!panelOpen);
                } else if (key === 't') {
                    prevent();
                    this.currentSettings.fontSizeIncreased = !this.currentSettings.fontSizeIncreased;
                    this.currentSettings.fontSize = this.currentSettings.fontSizeIncreased ? 125 : 100;
                    this.applySettings(this.currentSettings);
                    this.updatePanelUI();
                    this.saveSettings();
                } else if (key === 'e') {
                    prevent();
                    this.currentSettings.textSpacing = !this.currentSettings.textSpacing;
                    this.applySettings(this.currentSettings);
                    this.updatePanelUI();
                    this.saveSettings();
                } else if (key === 'g') {
                    prevent();
                    this.currentSettings.readingGuide = !this.currentSettings.readingGuide;
                    this.applySettings(this.currentSettings);
                    this.updatePanelUI();
                    this.saveSettings();
                } else if (key === 'f') {
                    prevent();
                    this.currentSettings.focusLine = !this.currentSettings.focusLine;
                    this.applySettings(this.currentSettings);
                    this.updatePanelUI();
                    this.saveSettings();
                } else if (key === 'c') {
                    prevent();
                    this.currentSettings.contrast = this.currentSettings.contrast === 'normal' ? 'high' : 'normal';
                    this.applySettings(this.currentSettings);
                    this.updatePanelUI();
                    this.saveSettings();
                } else if (key === 'r') {
                    prevent();
                    this.resetSettings();
                } else if (key === '1') {
                    prevent();
                    this.currentSettings.colorBlindness = 'normal';
                    this.applySettings(this.currentSettings);
                    this.updatePanelUI();
                    this.saveSettings();
                } else if (key === '2') {
                    prevent();
                    this.currentSettings.colorBlindness = 'protanopia';
                    this.applySettings(this.currentSettings);
                    this.updatePanelUI();
                    this.saveSettings();
                } else if (key === '3') {
                    prevent();
                    this.currentSettings.colorBlindness = 'deuteranopia';
                    this.applySettings(this.currentSettings);
                    this.updatePanelUI();
                    this.saveSettings();
                } else if (key === '4') {
                    prevent();
                    this.currentSettings.colorBlindness = 'tritanopia';
                    this.applySettings(this.currentSettings);
                    this.updatePanelUI();
                    this.saveSettings();
                } else if (key === '5') {
                    prevent();
                    this.currentSettings.colorBlindness = 'monochromatic';
                    this.applySettings(this.currentSettings);
                    this.updatePanelUI();
                    this.saveSettings();
                } else if (key === 'i') {
                    prevent();
                    this.currentSettings.invertColors = !this.currentSettings.invertColors;
                    if (this.currentSettings.invertColors) this.currentSettings.darkMode = false;
                    this.applySettings(this.currentSettings);
                    this.updatePanelUI();
                    this.saveSettings();
                } else if (key === 'd') {
                    prevent();
                    this.currentSettings.darkMode = !this.currentSettings.darkMode;
                    if (this.currentSettings.darkMode) this.currentSettings.invertColors = false;
                    this.applySettings(this.currentSettings);
                    this.updatePanelUI();
                    this.saveSettings();
                } else if (key === 'h') {
                    prevent();
                    this.currentSettings.hideImages = !this.currentSettings.hideImages;
                    this.applySettings(this.currentSettings);
                    this.updatePanelUI();
                    this.saveSettings();
                } else if (key === 'm') {
                    prevent();
                    this.currentSettings.bigCursor = !this.currentSettings.bigCursor;
                    this.applySettings(this.currentSettings);
                    this.updatePanelUI();
                    this.saveSettings();
                } else if (key === 'k') {
                    prevent();
                    this.currentSettings.highlightLinks = !this.currentSettings.highlightLinks;
                    this.applySettings(this.currentSettings);
                    this.updatePanelUI();
                    this.saveSettings();
                } else if (key === 'p') {
                    prevent();
                    this.currentSettings.pauseAnimations = !this.currentSettings.pauseAnimations;
                    this.applySettings(this.currentSettings);
                    this.updatePanelUI();
                    this.saveSettings();
                } else if (key === 'b') {
                    prevent();
                    this.currentSettings.boldText = !this.currentSettings.boldText;
                    this.applySettings(this.currentSettings);
                    this.updatePanelUI();
                    this.saveSettings();
                } else if (key === 'u') {
                    prevent();
                    this.currentSettings.underlineLinks = !this.currentSettings.underlineLinks;
                    this.applySettings(this.currentSettings);
                    this.updatePanelUI();
                    this.saveSettings();
                }
            });
        }

        togglePanel(shouldOpen) {
            const panel = this.shadowRootRef.getElementById('a11y-panel');
            const container = this.shadowRootRef.getElementById('a11y-container');
            
            if (shouldOpen) {
                panel.classList.add('open');
                container.classList.add('is-hidden');
            } else {
                panel.classList.remove('open');
                container.classList.remove('is-hidden');
            }
        }
    }

    if (!customElements.get('seeb-widget')) {
        customElements.define('seeb-widget', SeeBWidget);

        function initSeeBWidget() {
            if (!document.querySelector('seeb-widget')) {
                const widgetElement = document.createElement('seeb-widget');
                document.body.appendChild(widgetElement);
            }
        }

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initSeeBWidget);
        } else {
            initSeeBWidget();
        }
    }
}
