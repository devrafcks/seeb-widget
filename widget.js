if (window._seebLoaded) {
    console.warn("SeeB widget already loaded. Skipping.");
} else {
    window._seebLoaded = true;

    const ICON_URL_DEFAULT = 'https://raw.githubusercontent.com/devrafcks/seeb-extension/main/icons/logo.png';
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

        #${CONTENT_WRAPPER_ID}.color-filter-active {
            transition: filter 0.3s ease;
        }

        #${CONTENT_WRAPPER_ID}.color-filter-protanopia { filter: url("#protanopia-filter"); }
        #${CONTENT_WRAPPER_ID}.color-filter-deuteranopia { filter: url("#deuteranopia-filter"); }
        #${CONTENT_WRAPPER_ID}.color-filter-tritanopia { filter: url("#tritanopia-filter"); }
        #${CONTENT_WRAPPER_ID}.color-filter-monochromatic { filter: url("#monochromatic-filter"); }

        #${CONTENT_WRAPPER_ID}.contrast-high { filter: contrast(1.5) saturate(1.5); }
        #${CONTENT_WRAPPER_ID}.contrast-normal { filter: none; } 
        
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
        
        #a11y-panel::-webkit-scrollbar { width: 8px; }
        #a11y-panel::-webkit-scrollbar-track { background: var(--cor-neutra-clara) !important; border-radius: 4px; }
        #a11y-panel::-webkit-scrollbar-thumb { background: #C1C1C1 !important; border-radius: 4px; }
        #a11y-panel::-webkit-scrollbar-thumb:hover { background: #A0A0A0 !important; }
    `;

    const PANEL_HTML = `
        <div class="panel-header">
            <div class="panel-title">SeeB</div>
            <button id="a11y-close-btn" class="close-btn" title="Fechar Painel">×</button>
        </div>

        <div class="panel-content">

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
                
                <div class="btn-group btn-group-2cols" style="margin-bottom: 20px;">
                    <button id="font-size-btn" class="btn" data-action="font-size" data-value="toggle">Ampliar Texto</button>
                    <button class="btn" data-action="text-spacing" data-value="toggle">Espaçamento</button>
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

            <hr class="section-divider" />

            <div class="btn-group" style="grid-template-columns: 1fr;">
                <button class="btn active" data-action="reset" data-value="all">Redefinir Tudo</button>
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
        }
        
        wrapContent() {
            let contentWrapper = document.getElementById(CONTENT_WRAPPER_ID);

            if (!contentWrapper) {
                contentWrapper = document.createElement('div');
                contentWrapper.id = CONTENT_WRAPPER_ID;

                const bodyChildren = Array.from(document.body.childNodes);
                bodyChildren.forEach(child => {
                    if (child.nodeType === Node.ELEMENT_NODE &&
                        child.tagName.toLowerCase() !== 'seeb-widget' &&
                        child.id !== 'seeb-svg-filters' &&
                        child.id !== 'a11y-reading-guide' &&
                        child.tagName !== 'SCRIPT' &&
                        child.tagName !== 'STYLE' &&
                        child.tagName !== 'LINK') 
                    {
                        contentWrapper.appendChild(child);
                    } else if (child.nodeType === Node.TEXT_NODE && child.textContent.trim() !== '') {
                        contentWrapper.appendChild(child);
                    }
                });
                document.body.appendChild(contentWrapper);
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
            
            wrapper.classList.remove('color-filter-active', 'color-filter-protanopia', 'color-filter-deuteranopia', 'color-filter-tritanopia', 'color-filter-monochromatic');
            wrapper.classList.remove('contrast-high');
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
            
            this.applyColorFilter(settings.colorBlindness, settings.contrast);
        }
        
        applyColorFilter(colorBlindness, contrast) {
            const wrapper = document.getElementById(CONTENT_WRAPPER_ID);
            if (!wrapper) return;

            wrapper.classList.remove('color-filter-active', 'color-filter-protanopia', 'color-filter-deuteranopia', 'color-filter-tritanopia', 'color-filter-monochromatic');
            wrapper.classList.remove('contrast-high');
            
            let filterApplied = false;

            if (colorBlindness !== 'normal') {
                wrapper.classList.add(`color-filter-${colorBlindness}`);
                filterApplied = true;
            }

            if (contrast !== 'normal') {
                wrapper.classList.add(`contrast-${contrast}`);
                filterApplied = true;
            }
            
            wrapper.classList.toggle('color-filter-active', filterApplied);
        }
        
        setupReadingGuideFollow() {
            document.addEventListener('mousemove', (e) => {
                if (!this.currentSettings.readingGuide) return;
                
                const ruler = document.getElementById('a11y-reading-guide');
                if (ruler && ruler.classList.contains('active')) {
                    const rulerHeight = this.currentSettings.rulerHeight;
                    const halfHeight = rulerHeight / 2;
                    
                    let topPosition = e.clientY - halfHeight;
                    
                    topPosition = Math.max(0, topPosition);
                    topPosition = Math.min(window.innerHeight - rulerHeight, topPosition);

                    ruler.style.top = `${topPosition}px`;
                    ruler.style.height = `${rulerHeight}px`;
                }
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
            let target = e.target;
            if (target.closest('seeb-widget') || target.closest('#a11y-reading-guide')) return; 

            const wrapper = document.getElementById(CONTENT_WRAPPER_ID);
            if (!wrapper) return;

            let current = e.target;
            while(current && current !== wrapper && current.parentNode) {
                const tagName = current.tagName.toLowerCase();
                if (['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'a', 'div'].includes(tagName)) {
                    if (current.textContent.trim().length > 0 || current.children.length > 0) {
                        current.style.setProperty('background-color', this.currentSettings.focusLineColor, 'important');
                        current.setAttribute('data-seeb-focused', true);
                        break;
                    }
                }
                current = current.parentElement;
            }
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
            sr.querySelector('[data-action="reset"]').textContent = 'Redefinir Tudo';


            const slider = sr.getElementById('ruler-height-slider');
            const display = sr.getElementById('ruler-height-display');
            if (slider) slider.value = this.currentSettings.rulerHeight;
            if (display) display.textContent = `${this.currentSettings.rulerHeight}px`;

            const colorPicker = sr.getElementById('focus-line-color-picker');
            if (colorPicker) colorPicker.value = this.currentSettings.focusLineColor;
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
            }
            
            else if (action === 'reset' && value === 'all') {
                this.resetSettings();
                return; 
            }
            
            this.applySettings(this.currentSettings);
            this.updatePanelUI(); 
            this.saveSettings();
        }


        setupEventListeners() {
            const sr = this.shadowRootRef;
            sr.getElementById('a11y-icon').addEventListener('click', () => this.togglePanel(true));
            sr.getElementById('a11y-close-btn').addEventListener('click', () => this.togglePanel(false));
            
            sr.querySelector('#a11y-panel').addEventListener('click', this.handleButtonClick.bind(this));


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
            
            this.updatePanelUI();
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
        
        document.addEventListener('DOMContentLoaded', () => {
            if (!document.querySelector('seeb-widget')) {
                const widgetElement = document.createElement('seeb-widget');
                document.body.appendChild(widgetElement);
            }
        });
    }
}