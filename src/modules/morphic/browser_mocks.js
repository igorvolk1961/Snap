// Моки браузерных API для тестирования в Node.js

// Глобальные объекты
if (typeof global !== 'undefined') {
    // Node.js environment
    if (!global.window) {
        global.window = {};
    }
    if (!global.document) {
        global.document = {};
    }
    if (!global.HTMLCanvasElement) {
        global.HTMLCanvasElement = class HTMLCanvasElement {
            constructor() {
                this.width = 0;
                this.height = 0;
                this.dataset = {};
                this.isRetinaEnabled = false;
            }
            
            getContext(contextType) {
                if (contextType === '2d') {
                    return {
                        clearRect: () => {},
                        drawImage: () => {},
                        getImageData: () => ({ data: [0, 0, 0, 0] }),
                        measureText: () => ({ width: 10 }),
                        fillText: () => {},
                        fillStyle: '',
                        textBaseline: '',
                        font: ''
                    };
                }
                return null;
            }
        };
    }
}

// Мок для document.createElement
const originalCreateElement = document.createElement;
document.createElement = function(tagName) {
    if (tagName === 'canvas') {
        return new HTMLCanvasElement();
    }
    return originalCreateElement ? originalCreateElement.call(document, tagName) : {};
};

// Мок для atob и btoa
if (typeof atob === 'undefined') {
    global.atob = function(str) {
        return Buffer.from(str, 'base64').toString('binary');
    };
}

if (typeof btoa === 'undefined') {
    global.btoa = function(str) {
        return Buffer.from(str, 'binary').toString('base64');
    };
}

// Мок для window.pageXOffset и window.pageYOffset
if (window) {
    if (typeof window.pageXOffset === 'undefined') {
        window.pageXOffset = 0;
    }
    if (typeof window.pageYOffset === 'undefined') {
        window.pageYOffset = 0;
    }
    if (!window.document) {
        window.document = document;
    }
}

// Мок для document.documentElement
if (document && !document.documentElement) {
    document.documentElement = {
        scrollLeft: 0,
        scrollTop: 0
    };
}

// Мок для getBoundingClientRect
if (document && typeof document.getBoundingClientRect === 'undefined') {
    document.getBoundingClientRect = function() {
        return {
            left: 0,
            top: 0,
            right: 0,
            bottom: 0,
            width: 0,
            height: 0
        };
    };
}

// Экспортируем моки
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        window,
        document,
        HTMLCanvasElement,
        atob,
        btoa
    };
}