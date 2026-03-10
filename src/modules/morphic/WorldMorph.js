// WorldMorph //////////////////////////////////////////////////////////

// I represent the <canvas> element

// WorldMorph inherits from FrameMorph:

WorldMorph.prototype = new FrameMorph();
WorldMorph.prototype.constructor = WorldMorph;
WorldMorph.uber = FrameMorph.prototype;

// WorldMorph global settings & examples

WorldMorph.prototype.customMorphs = [];

// WorldMorph instance creation:

export function WorldMorph(aCanvas, fillPage) {
    this.init(aCanvas, fillPage);
}

// WorldMorph initialization:

WorldMorph.prototype.init = function (aCanvas, fillPage) {
    WorldMorph.uber.init.call(this);
    this.color = new Color(205, 205, 205);
    this.alpha = 1;
    this.bounds = new Rectangle(0, 0, aCanvas.width, aCanvas.height);
    this.isVisible = true;
    this.isDraggable = false;
    this.currentKey = null; // currently pressed key code
    this.worldCanvas = aCanvas;

    // additional properties:
    this.stamp = Date.now(); // reference in multi-world setups
    while (this.stamp === Date.now()) {nop(); }
    this.stamp = Date.now();

    this.useFillPage = fillPage;
    if (this.useFillPage === undefined) {
        this.useFillPage = true;
    }
    this.isDevMode = false;
    this.broken = [];
    this.animations = [];
    this.hand = new HandMorph(this);
    this.keyboardHandler = null;
    this.keyboardFocus = null;
    this.cursor = null;
    this.lastEditedText = null;
    this.activeMenu = null;
    this.activeHandle = null;

    if (!fillPage && aCanvas.isRetinaEnabled) {
        this.initRetina();
    }

    this.initKeyboardHandler();
    this.resetKeyboardHandler();
    this.initEventListeners();
};

// World Morph display:

WorldMorph.prototype.fullDrawOn = function (aContext, aRect) {
    WorldMorph.uber.fullDrawOn.call(this, aContext, aRect);
    this.hand.fullDrawOn(aContext, aRect);
};

WorldMorph.prototype.updateBroken = function () {
    var ctx = this.worldCanvas.getContext('2d');
    this.condenseDamages();
    ctx.restore(); // make sure to hit rock-bottom scale
    ctx.save();
    ctx.scale(ZOOM, ZOOM);
    this.broken.forEach(rect => {
        if (rect.extent().gt(ZERO)) {
            this.fullDrawOn(ctx, rect);
        }
    });
    ctx.restore();
    this.broken = [];
};

WorldMorph.prototype.stepAnimations = function () {
    this.animations.forEach(anim => anim.step());
    this.animations = this.animations.filter(anim => anim.isActive);
};

WorldMorph.prototype.condenseDamages = function () {
    // collapse clustered damaged rectangles into their unions,
    // thereby reducing the array of brokens to a manageable size

    function condense(src) {
        var trgt = [],
            len = src.length,
            rect,
            test = each => each.isNearTo(rect, 20),
            hit, i;

        for (i = 0; i < len; i += 1) {
            rect = src[i];
            hit = detect(trgt, test);
            if (hit) {
                hit.mergeWith(rect);
            } else {
                trgt.push(rect);
            }
        }
        return trgt;
    }

    function mergeAll(rects) {
        var left = rects[0].origin.x,
            top = rects[0].origin.y,
            right = rects[0].corner.x,
            bottom = rects[0].corner.y,
            len = rects.length,
            each,
            i;

        for (i = 1; i < len; i += 1) {
            each = rects[i];
            left = Math.min(left, each.origin.x);
            top = Math.min(top, each.origin.y);
            right = Math.max(right, each.corner.x);
            bottom = Math.max(bottom, each.corner.y);
        }

        return new Rectangle(left, top, right, bottom);
    }

    if (this.broken.length > 1000) {
        this.broken = [mergeAll(this.broken)];
    } else {
        this.broken = condense(this.broken);
    }

    /* // overly eager reduction algorithm, commented out for performance
    var again = true,
        size = this.broken.length;
    
    while (again) {
        this.broken = condense(this.broken);
        again = (this.broken.length < size);
        size = this.broken.length;
    }
    */
};

WorldMorph.prototype.doOneCycle = function () {
    this.stepFrame();
    this.stepAnimations();
    this.updateBroken();
};

WorldMorph.prototype.fillPage = function () {
    var clientHeight = window.innerHeight,
        clientWidth = window.innerWidth;

    this.worldCanvas.style.position = "absolute";
    this.worldCanvas.style.left = "0px";
    this.worldCanvas.style.right = "0px";
    this.worldCanvas.style.width = "100%";
    this.worldCanvas.style.height = "100%";

    if (document.documentElement.scrollTop) {
        // scrolled down b/c of viewport scaling
        clientHeight = document.documentElement.clientHeight;
    }
    if (document.documentElement.scrollLeft) {
        // scrolled left b/c of viewport scaling
        clientWidth = document.documentElement.clientWidth;
    }
    if (this.worldCanvas.width !== clientWidth) {
        this.worldCanvas.width = clientWidth;
    }
    if (this.worldCanvas.height !== clientHeight) {
        this.worldCanvas.height = clientHeight;
    }
    this.setExtent(new Point(clientWidth, clientHeight).divideBy(ZOOM));
    this.children.forEach(child => {
        if (child.reactToWorldResize) {
            child.reactToWorldResize(this.bounds);
        }
    });
};

WorldMorph.prototype.initRetina = function () {
    var canvasHeight = this.worldCanvas.getBoundingClientRect().height,
        canvasWidth = this.worldCanvas.getBoundingClientRect().width;
    this.worldCanvas.style.width = canvasWidth + 'px';
    this.worldCanvas.width = canvasWidth;
    this.setWidth(canvasWidth);
    this.worldCanvas.style.height = canvasHeight + 'px';
    this.worldCanvas.height = canvasHeight;
    this.setHeight(canvasHeight);
};

WorldMorph.prototype.zoom = function (factor = 1) {
    ZOOM = Math.max(factor, 1);
    this.fillPage();
};

// WorldMorph scheduling:

WorldMorph.prototype.schedule = function (callback, timeout) {
    // run a function once after a given time in msecs in lockstep
    // with the Morphic scheduler, answer an Animation object
    // if timeout is omitted the callback is executed at the next
    // display cycle
    var schedule = new Animation(
        nop, // setter
        nop, // getter
        0, // delta
        timeout || 0, // duration msecs
        nop, // easing
        callback || nop // onComplete
    );
    this.animations.push(schedule);
    return schedule;
};

// WorldMorph global pixel access:

WorldMorph.prototype.getGlobalPixelColor = function (point) {
    // answer the color at the given point.
    // first, create a new temporary canvas representing the fullImage
    // and sample that one instead of the actual world canvas
    // this slows things down but keeps Chrome from crashing
    // in v119 in the Fall of 2023
    var dta = Morph.prototype.fullImage.call(this)
            .getContext('2d')
            .getImageData(point.x, point.y, 1, 1)
            .data;
    return new Color(dta[0], dta[1], dta[2]);
};

// WorldMorph events:

WorldMorph.prototype.initKeyboardHandler = function () {
    var kbd = document.getElementById('morphic_keyboard');
    if (kbd) { // share existing handler with other worlds
        this.keyboardHandler = kbd;
        return;
    }
    kbd = document.createElement('textarea');
    kbd.setAttribute('id', 'morphic_keyboard');
    kbd.setAttribute('style', 'caret-color:transparent;');
    kbd.style.position = 'absolute';
    kbd.style.overflow = "hidden";
    kbd.style.border = 'none';
    kbd.style.resize = 'none';
    kbd.wrap = "off";
    kbd.world = this;
    kbd.style.zIndex = -1;
    kbd.autofocus = true;
    kbd.style.width = '0px';
    kbd.style.height = '0px';
    document.body.appendChild(kbd);
    this.keyboardHandler = kbd;

    kbd.addEventListener(
        "keydown",
         event => {
            // remember the keyCode in the world's currentKey property
            kbd.world.currentKey = event.keyCode;
            if (kbd.world.activeMenu && !kbd.world.activeMenu.hasFocus) {
                kbd.world.stopEditing();
                kbd.world.activeMenu.getFocus();
            }
            if (kbd.world.keyboardFocus &&
                    kbd.world.keyboardFocus.processKeyDown) {
                kbd.world.keyboardFocus.processKeyDown(event);
            }
            // suppress tab override and make sure tab gets
            // received by all browsers
            if (event.keyCode === 9) {
                if (kbd.world.keyboardFocus &&
                        kbd.world.keyboardFocus.processKeyPress) {
                    kbd.world.keyboardFocus.processKeyPress(event);
                }
                event.preventDefault();
            }
            // suppress cmd-d/f/i/p/s override
            if ((event.ctrlKey || event.metaKey) &&
                    'dfiops'.includes(event.key)) {
                event.preventDefault();
            }
        },
        true
    );

    kbd.addEventListener(
        "keyup",
        event => {
            // flush the world's currentKey property
            kbd.world.currentKey = null;
            // dispatch to keyboard receiver
            if (kbd.world.keyboardFocus &&
                    kbd.world.keyboardFocus.processKeyUp) {
                kbd.world.keyboardFocus.processKeyUp(event);
            }
            event.preventDefault();
        },
        false
    );

    kbd.addEventListener(
        "keypress",
        event => {
            if (kbd.world.keyboardFocus &&
                    kbd.world.keyboardFocus.processKeyPress) {
                kbd.world.keyboardFocus.processKeyPress(event);
                event.preventDefault();
            }
        },
        false
    );

    kbd.addEventListener(
        "input",
        event => {
            if (kbd.world.keyboardFocus &&
                    kbd.world.keyboardFocus.processInput) {
                // flush the world's currentKey property
                kbd.world.currentKey = null;
                kbd.world.keyboardFocus.processInput(event);
            } else {
                kbd.world.keyboardHandler.value = '';
            }
            event.preventDefault();
        },
        false
    );
};

WorldMorph.prototype.resetKeyboardHandler = function (keepValue) {
    var pos = getDocumentPositionOf(this.worldCanvas);

    function number2px (n) {
        return Math.ceil(n) + 'px';
    }

    if (!keepValue) {
        this.keyboardHandler.value = '';
    }
    this.keyboardHandler.style.top = number2px(pos.y);
    this.keyboardHandler.style.left = number2px(pos.x);
};

WorldMorph.prototype.initEventListeners = function () {
    var canvas = this.worldCanvas;

    if (this.useFillPage) {
        this.fillPage();
    } else {
        this.changed();
    }

    canvas.addEventListener(
        "mousedown",
        event => {
            event.preventDefault();
            this.keyboardHandler.world = this; // focus the current world
            this.resetKeyboardHandler(true); // keep the handler's value
            if (!this.onNextStep) {
                // horrible kludge to keep Safari from popping up
                // a overlay when right-clicking out of a focused
                // and edited text or string element
                this.keyboardHandler.blur();
                this.onNextStep = () => this.keyboardHandler.focus();
            }
            this.hand.processMouseDown(event);
        },
        true
    );

    canvas.addEventListener(
        "touchstart",
        event => this.hand.processTouchStart(event),
        false
    );

    canvas.addEventListener(
        "mouseup",
        event => {
            event.preventDefault();
            this.hand.processMouseUp(event);
        },
        false
    );

    canvas.addEventListener(
        "dblclick",
        event => {
            event.preventDefault();
            this.hand.processDoubleClick(event);
        },
        false
    );

    canvas.addEventListener(
        "touchend",
        event => this.hand.processTouchEnd(event),
        false
    );

    canvas.addEventListener(
        "mousemove",
        event => this.hand.processMouseMove(event),
        false
    );

    canvas.addEventListener(
        "touchmove",
        event => this.hand.processTouchMove(event),
        {passive: true}
    );

    canvas.addEventListener(
        "contextmenu",
        event => event.preventDefault(),
        true // suppress context menu for Mac-Firefox
    );

    canvas.addEventListener( // Safari, Chrome
        "mousewheel",
        event => {
            this.hand.processMouseScroll(event);
            event.preventDefault();
        },
        false
    );
    canvas.addEventListener( // Firefox
        "DOMMouseScroll",
        event => {
            this.hand.processMouseScroll(event);
            event.preventDefault();
        },
        false
    );

    window.addEventListener(
        "dragover",
        event => event.preventDefault(),
        true
    );
    window.addEventListener(
        "drop",
        event => {
            this.hand.processMouseMove(event);
            this.hand.processDrop(event);
            event.preventDefault();
        },
        false
    );

    window.addEventListener(
        "resize",
        () => {
            if (this.useFillPage) {
                this.fillPage();
            }
        },
        false
    );

    this.onbeforeunloadListener = (evt) => {
        if (this.hasUnsavedEdits() && !window.noExitWarning) {
            evt.preventDefault();
            // legacy browsers support
            evt.returnValue = true;
        }
    };
    window.addEventListener("beforeunload", this.onbeforeunloadListener);
};

WorldMorph.prototype.hasUnsavedEdits = function () {
    // any top-level morph can implement an hasUnsavedEdits() method
    return this.children.some(any =>
        any.hasUnsavedEdits && any.hasUnsavedEdits()
    );
};

WorldMorph.prototype.mouseDownLeft = nop;

WorldMorph.prototype.mouseClickLeft = nop;

WorldMorph.prototype.mouseDownRight = nop;

WorldMorph.prototype.mouseClickRight = nop;

WorldMorph.prototype.wantsDropOf = function () {
    // allow handle drops if any drops are allowed
    return this.acceptsDrops;
};

WorldMorph.prototype.droppedImage = nop;

WorldMorph.prototype.droppedSVG = nop;

WorldMorph.prototype.droppedAudio = nop;

WorldMorph.prototype.droppedText = nop;

WorldMorph.prototype.beginBulkDrop = nop;

WorldMorph.prototype.endBulkDrop = nop;

// WorldMorph text field tabbing:

WorldMorph.prototype.nextTab = function (editField) {
    var next = this.nextEntryField(editField);
    if (next) {
        editField.clearSelection();
        next.selectAll();
        next.edit();
    }
};

WorldMorph.prototype.previousTab = function (editField) {
    var prev = this.previousEntryField(editField);
    if (prev) {
        editField.clearSelection();
        prev.selectAll();
        prev.edit();
    }
};

// WorldMorph menu:

WorldMorph.prototype.contextMenu = function () {
    var menu;

    if (this.isDevMode) {
        menu = new MenuMorph(this, this.constructor.name ||
            this.constructor.toString().split(' ')[1].split('(')[0]);
    } else {
        menu = new MenuMorph(this, 'Morphic');
    }
    if (this.isDevMode) {
        menu.addItem("demo...", 'userCreateMorph', 'sample morphs');
        menu.addLine();
        menu.addItem(
            "zoom...",
            () => {
                this.prompt(
                    menu.title + '\nzoom:',
                    num => this.zoom(num / 100),
                    this,
                    Math.round(ZOOM * 100).toString(),
                    null,
                    100,
                    500,
                    true
                );
            },
            'set the global\nmagnification'
        );
        menu.addItem("hide all...", 'hideAll');
        menu.addItem("show all...", 'showAllHiddens');
        menu.addItem(
            "move all inside...",
            'keepAllSubmorphsWithin',
            'keep all submorphs\nwithin and visible'
        );
        menu.addItem(
            "inspect...",
            'inspect',
            'open a window on\nall properties'
        );
        menu.addItem(
            "screenshot...",
            () => window.open(this.fullImage().toDataURL()),
            'open a new window\nwith a picture of this morph'
        );
        menu.addLine();
        menu.addItem(
            "restore display",
            'changed',
            'redraw the\nscreen once'
        );
        menu.addItem(
            "fill page...",
            'fillPage',
            'let the World automatically\nadjust to browser resizing'
        );
        if (useBlurredShadows) {
            menu.addItem(
                "sharp shadows...",
                'toggleBlurredShadows',
                'sharp drop shadows\nuse for old browsers'
            );
        } else {
            menu.addItem(
                "blurred shadows...",
                'toggleBlurredShadows',
                'blurry shades,\n use for new browsers'
            );
        }
        menu.addItem(
            "color...",
            () => {
                this.pickColor(
                    menu.title + localize('\ncolor:'),
                    this.setColor,
                    this,
                    this.color
                );
            },
            'choose the World\'s\nbackground color'
        );
        if (MorphicPreferences === standardSettings) {
            menu.addItem(
                "touch screen settings",
                'togglePreferences',
                'bigger menu fonts\nand sliders'
            );
        } else {
            menu.addItem(
                "standard settings",
                'togglePreferences',
                'smaller menu fonts\nand sliders'
            );
        }
        if (MorphicPreferences.showHoles) {
            menu.addItem(
                'hide holes',
                'toggleHolesDisplay',
                'debug untouchable regions'
            );
        } else {
            menu.addItem(
                'show holes',
                'toggleHolesDisplay',
                'debug untouchable regions'
            );
        }
        menu.addLine();
    }
    if (this.isDevMode) {
        menu.addItem(
            "user mode...",
            'toggleDevMode',
            'disable developers\'\ncontext menus'
        );
    } else {
        menu.addItem("development mode...", 'toggleDevMode');
    }
    menu.addItem("about morphic.js...", 'about');
    return menu;
};

WorldMorph.prototype.userCreateMorph = function () {
    var myself = this, menu, newMorph;

    function create(aMorph) {
        var cpy = aMorph.fullCopy();
        cpy.isDraggable = true;
        cpy.pickUp(myself);
    }

    menu = new MenuMorph(this, 'make a morph');
    menu.addItem('rectangle', () => create(new Morph()));
    menu.addItem('box', () => create(new BoxMorph()));
    menu.addItem('circle box', () => create(new CircleBoxMorph()));
    menu.addLine();
    menu.addItem('slider', () => create(new SliderMorph()));
    menu.addItem('dial', () => {
    	newMorph = new DialMorph();
     	newMorph.pickUp(this);
    });
    menu.addItem('frame', () => {
        newMorph = new FrameMorph();
        newMorph.setExtent(new Point(350, 250));
        create(newMorph);
    });
    menu.addItem('scroll frame', () => {
        newMorph = new ScrollFrameMorph();
        newMorph.contents.acceptsDrops = true;
        newMorph.contents.adjustBounds();
        newMorph.setExtent(new Point(350, 250));
        create(newMorph);
    });
    menu.addItem('handle', () => create(new HandleMorph()));
    menu.addLine();
    menu.addItem('string', () => {
        newMorph = new StringMorph('Hello, World!');
        newMorph.isEditable = true;
        create(newMorph);
    });
    menu.addItem('text', () => {
        newMorph = new TextMorph(
            "Ich wei\u00DF nicht, was soll es bedeuten, dass ich so " +
                "traurig bin, ein M\u00E4rchen aus uralten Zeiten, das " +
                "kommt mir nicht aus dem Sinn. Die Luft ist k\u00FChl " +
                "und es dunkelt, und ruhig flie\u00DFt der Rhein; der " +
                "Gipfel des Berges funkelt im Abendsonnenschein. " +
                "Die sch\u00F6nste Jungfrau sitzet dort oben wunderbar, " +
                "ihr gold'nes Geschmeide blitzet, sie k\u00E4mmt ihr " +
                "goldenes Haar, sie k\u00E4mmt es mit goldenem Kamme, " +
                "und singt ein Lied dabei; das hat eine wundersame, " +
                "gewalt'ge Melodei. Den Schiffer im kleinen " +
                "Schiffe, ergreift es mit wildem Weh; er schaut " +
                "nicht die Felsenriffe, er schaut nur hinauf in " +
                "die H\u00F6h'. Ich glaube, die Wellen verschlingen " +
                "am Ende Schiffer und Kahn, und das hat mit ihrem " +
                "Singen, die Loreley getan."
        );
        newMorph.isEditable = true;
        newMorph.maxWidth = 300;
        newMorph.fixLayout();
        create(newMorph);
    });
    menu.addItem('speech bubble', () => {
        newMorph = new SpeechBubbleMorph('Hello, World!');
        create(newMorph);
    });
    menu.addLine();
    menu.addItem('gray scale palette', () => create(new GrayPaletteMorph()));
    menu.addItem('color palette', () => create(new ColorPaletteMorph()));
    menu.addItem('color picker', () => create(new ColorPickerMorph()));
    menu.addLine();
    menu.addItem('sensor demo', () => {
        newMorph = new MouseSensorMorph();
        newMorph.setColor(new Color(230, 200, 100));
        newMorph.edge = 35;
        newMorph.border = 15;
        newMorph.borderColor = new Color(200, 100, 50);
        newMorph.alpha = 0.2;
        newMorph.setExtent(new Point(100, 100));
        create(newMorph);
    });
    menu.addItem('animation demo', () => {
        var foo, bar, baz, garply, fred;

        foo = new BouncerMorph();
        foo.setPosition(new Point(50, 20));
        foo.setExtent(new Point(300, 200));
        foo.alpha = 0.9;
        foo.speed = 3;

        bar = new BouncerMorph();
        bar.setColor(new Color(50, 50, 50));
        bar.setPosition(new Point(80, 80));
        bar.setExtent(new Point(80, 250));
        bar.type = 'horizontal';
        bar.direction = 'right';
        bar.alpha = 0.9;
        bar.speed = 5;

        baz = new BouncerMorph();
        baz.setColor(new Color(20, 20, 20));
        baz.setPosition(new Point(90, 140));
        baz.setExtent(new Point(40, 30));
        baz.type = 'horizontal';
        baz.direction = 'right';
        baz.speed = 3;

        garply = new BouncerMorph();
        garply.setColor(new Color(200, 20, 20));
        garply.setPosition(new Point(90, 140));
        garply.setExtent(new Point(20, 20));
        garply.type = 'vertical';
        garply.direction = 'up';
        garply.speed = 8;

        fred = new BouncerMorph();
        fred.setColor(new Color(20, 200, 20));
        fred.setPosition(new Point(120, 140));
        fred.setExtent(new Point(20, 20));
        fred.type = 'vertical';
        fred.direction = 'down';
        fred.speed = 4;

        bar.add(garply);
        bar.add(baz);
        foo.add(fred);
        foo.add(bar);

        create(foo);
    });
    menu.addItem('pen', () => create(new PenMorph()));
    if (this.customMorphs.length) {
        menu.addLine();
        this.customMorphs.forEach(item => {
            var sub;
            if (item instanceof Array) { // assume [name, [morphs]]
                sub = new MenuMorph();
                item[1].forEach(morph => sub.addItem(morph,
                    () => create(morph instanceof Array ? morph[0] : morph)));
                menu.addMenu(item[0], sub);
            } else { // assume a Morph
                menu.addItem(item.toString(), () => create(item));
            }
        });
    }
    menu.popUpAtHand(this);
};

WorldMorph.prototype.toggleDevMode = function () {
    this.isDevMode = !this.isDevMode;
};

WorldMorph.prototype.hideAll = function () {
    this.children.forEach(child => child.hide());
};

WorldMorph.prototype.showAllHiddens = function () {
    this.forAllChildren(child => {
        if (!child.isVisible) {
            child.show();
        }
    });
};

WorldMorph.prototype.about = function () {
    var versions = '', module;

    for (module in modules) {
        if (Object.prototype.hasOwnProperty.call(modules, module)) {
            versions += ('\n' + module + ' (' + modules[module] + ')');
        }
    }
    if (versions !== '') {
        versions = '\n\nmodules:\n\n' +
            'morphic (' + morphicVersion + ')' +
            versions;
    }

    this.inform(
        'morphic.js\n\n' +
            'a lively Web GUI\ninspired by Squeak\n' +
            morphicVersion +
            '\n\nwritten by Jens M\u00F6nig\njens@moenig.org' +
            versions
    );
};

WorldMorph.prototype.edit = function (aStringOrTextMorph) {
    if (this.lastEditedText === aStringOrTextMorph) {
        return;
    }
    if (!isNil(this.lastEditedText)) {
        this.stopEditing();
    }
    if (!aStringOrTextMorph.isEditable) {
        return null;
    }
    if (this.cursor) {
        this.cursor.destroy();
    }

    // some magic we apparently need for Android
    this.worldCanvas.focus();
    this.keyboardHandler.focus();

    // create a new cursor
    this.cursor = new CursorMorph(aStringOrTextMorph, this.keyboardHandler);
    this.keyboardFocus = this.cursor;
    aStringOrTextMorph.parent.add(this.cursor);
    this.cursor.rerender();
    if (MorphicPreferences.useSliderForInput) {
        if (!aStringOrTextMorph.parentThatIsA(MenuMorph)) {
            this.slide(aStringOrTextMorph);
        }
    }
    if (this.lastEditedText !== aStringOrTextMorph) {
        aStringOrTextMorph.escalateEvent('freshTextEdit', aStringOrTextMorph);
    }
    this.lastEditedText = aStringOrTextMorph;
};

WorldMorph.prototype.slide = function (aStringOrTextMorph) {
    // display a slider for numeric text entries
    var val = parseFloat(aStringOrTextMorph.text),
        menu,
        slider;

    if (isNaN(val)) {
        val = 0;
    }
    menu = new MenuMorph();
    slider = new SliderMorph(
        val - 25,
        val + 25,
        val,
        10,
        'horizontal'
    );
    slider.alpha = 1;
    slider.color = new Color(225, 225, 225);
    slider.button.color = menu.borderColor;
    slider.button.highlightColor = slider.button.color.copy();
    slider.button.highlightColor.b += 100;
    slider.button.pressColor = slider.button.color.copy();
    slider.button.pressColor.b += 150;
    slider.setExtent(new Point(
        MorphicPreferences.scrollBarSize * 10,
        MorphicPreferences.menuFontSize
    ));
    slider.action = (num) => {
        aStringOrTextMorph.changed();
        aStringOrTextMorph.text = Math.round(num).toString();
        aStringOrTextMorph.fixLayout();
        aStringOrTextMorph.rerender();
        aStringOrTextMorph.escalateEvent(
            'reactToSliderEdit',
            aStringOrTextMorph
        );
    };
    menu.items.push(slider);
    menu.popup(this, aStringOrTextMorph.bottomLeft().add(new Point(0, 5)));
};

WorldMorph.prototype.stopEditing = function () {
    if (this.cursor) {
        this.cursor.target.escalateEvent('reactToEdit', this.cursor.target);
        this.cursor.target.clearSelection();
        this.cursor.destroy();
        this.cursor = null;
    }
    if (this.keyboardFocus && this.keyboardFocus.stopEditing) {
    	this.keyboardFocus.stopEditing();
    }
    this.keyboardFocus = null;
    this.lastEditedText = null;
};

WorldMorph.prototype.toggleBlurredShadows = function () {
    useBlurredShadows = !useBlurredShadows;
};

WorldMorph.prototype.togglePreferences = function () {
    if (MorphicPreferences === standardSettings) {
        MorphicPreferences = touchScreenSettings;
    } else {
        MorphicPreferences = standardSettings;
    }
};

WorldMorph.prototype.toggleHolesDisplay = function () {
    MorphicPreferences.showHoles = !MorphicPreferences.showHoles;
    this.rerender();
};

WorldMorph.prototype.destroy = function () {
    window.removeEventListener("onbeforeunload", this.onbeforeunloadListener);
    WorldMorph.uber.destroy.call(this);
};
