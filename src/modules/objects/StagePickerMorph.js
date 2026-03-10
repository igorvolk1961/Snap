// StagePickerMorph ////////////////////////////////////////////////////////

/*
    I am a sensor-category-colored input box which lets the user pick one
    from a list of options.
*/

// StagePickerMorph inherits from MenuMorph:

StagePickerMorph.prototype = new MenuMorph();
StagePickerMorph.prototype.constructor = StagePickerMorph;
StagePickerMorph.uber = MenuMorph.prototype;

// StagePickerMorph instance creation:

export function StagePickerMorph(options) {
    this.init(options);
}

StagePickerMorph.prototype.init = function (options) {
    var first = options.at(1),
        isSubmenu = this.isSubmenu(options),
        title = isSubmenu ? first : null,
        items = isSubmenu ? options.at(2) : options;

    // additional properties
    this.answer = null;
    this.isDone = false;
    this.scale = 1;

    // initialize inherited properties
    StagePickerMorph.uber.init.call(
        this,
        choice => {
            var root = this.rootMenu();
            root.answer = choice;
            root.isDone = true;
        },
        title, // title
        this, // environment
        null // font size
    );

    // override inherited behavior

    // create items
    items.map(each => {
        var key, value, isLine;
        if (this.isSubmenu(each)) {
            this.addMenu(
                each.at(1), // label
                new StagePickerMorph(each.at(2)), // aMenu
                null, // indicator
                true // verbatim, don't translate
            );
        } else {
            key = each;
            value = each;
            if (each instanceof List) { // treat as pair
                isLine = each.isEmpty();
                if (this.isLeftQuote(each)) {
                    value = each.at(1);
                    key = new SpriteBubbleMorph(value);
                } else if (this.isRightQuote(each)) {
                    value = each.at(2);
                    key = new SpriteBubbleMorph(value);
                    key.isPointingRight = false;
                } else {
                    key = each.at(1);
                    if (key instanceof List) {
                        if (this.isLeftQuote(key)) {
                            key = new SpriteBubbleMorph(key.at(1));
                        } else if (this.isRightQuote(key)) {
                            key = new SpriteBubbleMorph(key.at(2));
                            key.isPointingRight = false;
                        } else if (this.isShortcut(key)) {
                            this.addPair(
                                key.at(1).toString(),
                                each.at(2),
                                key.at(2).toString()
                            );
                            return;
                        } else {
                            key = key.itemsArray();
                        }
                    }
                    value = each.at(2);
                }
            }
            if (isLine) {
                this.addLine();
            } else {
                this.addItem(
                    key,
                    value,
                    null, // hint
                    null, // color
                    null, // bold
                    null, // italic
                    null, // doubleClickAction
                    null, // shortcut
                    true // verbatim? don't translate
                );
            }
        }
    });

};

StagePickerMorph.prototype.isSubmenu = function (options) {
    var first;
    if (!(options instanceof List)) {
        return false;
    }
    first = options.at(1);
    return (isString(first) || !isNaN(+first)) &&
        first.toString().length &&
        options.length() === 2 &&
        options.rank() > 1;
};

StagePickerMorph.prototype.isLeftQuote = function (options) {
    return options instanceof List && !options.isEmpty() && !options.at(2);
};

StagePickerMorph.prototype.isRightQuote = function (options) {
    return options instanceof List &&
        !options.isEmpty() &&
        !options.at(1) &&
        (options.at(1) !== false);
};

StagePickerMorph.prototype.isShortcut = function (key) {
    var types = ['text', 'number'];
    return key instanceof List &&
        (key.length() === 2) &&
        key.at(1) &&
        key.at(2) &&
        contains(types, Process.prototype.reportTypeOf(key.at(1))) &&
        contains(types, Process.prototype.reportTypeOf(key.at(2)));
};

StagePickerMorph.prototype.dataRepresentation = function (data) {
    var sym, img;
    if (data instanceof SpeechBubbleMorph) {
        data.bubbleFontSize = 12;
        data.bubbleFontIsBold = false;
        data.bubbleCorner = 5;
        data.bubbleBorder = 0; // 1.5;
        data.bubblePadding = 0;
        data.scale = this.scale;
        data.bubbleFontColor = data.isPointingRight ? BLACK : WHITE;
        data.color = data.isPointingRight ? new Color(220, 220, 220)
            : SpriteMorph.prototype.blockColor.sensing;
        data.fixLayout();
        data.rerender();
        sym = data.fullImage();
        if (data.isPointingRight) {
            return sym;
        }
        img = newCanvas(new Point(
            (SpriteMorph.prototype.bubbleMaxTextWidth + 10) * this.scale,
            sym.height
        ));
        img.getContext('2d').drawImage(sym, img.width - sym.width, 0);
        return img;
    }
    switch (Process.prototype.reportTypeOf(data)) {
    case 'costume':
    case 'sprite':
    case 'stage':
        return data.thumbnail(new Point(40, 40).multiplyBy(this.scale));
    case 'command':
    case 'reporter':
    case 'predicate':
        return data.image();
    case 'Boolean':
        sym = new BooleanSlotMorph(data);
        sym.fontSize *= this.scale;
        sym.edge *= this.scale;
        sym.fixLayout();
        return sym.fullImage();
    case 'sound':
        return (new SymbolMorph('notes', 30 * this.scale)).fullImage();
    case 'color':
        return SpriteMorph.prototype.colorSwatch(data, 20 * this.scale);
    default:
        return data.toString();
    }
};

StagePickerMorph.prototype.addItem = function (
    labelString,
    action,
    hint,
    color,
    bold, // bool
    italic, // bool
    doubleClickAction, // optional, when used as list contents
    shortcut, // optional string, icon (Morph or Canvas) or tuple [icon, string]
    verbatim // optional bool, don't translate if true
) {
    /*
    labelString is normally a single-line string. But it can also be one
    of the following:

        * a multi-line string (containing line breaks)
        * an icon (either a Morph or a Canvas)
        * a tuple of format: [icon, string]
    */
    this.items.push([
        verbatim ? labelString : localize(labelString),
        action === 0 ? 0 : action || nop,
        hint,
        color,
        bold || false,
        italic || false,
        doubleClickAction,
        shortcut,
        verbatim]);
};

// StagePickerMorph popping up

StagePickerMorph.prototype.popup = function (stage, pos) {
	var scroller;

    this.setPosition(pos);
    this.keepWithin(stage);

    if (this.bottom() > stage.bottom()) {
    	// scroll menu items if the menu is taller than the stage
        scroller = this.scroll();
        this.bounds.corner.y = stage.bottom() - 2;
        scroller.setHeight(stage.bottom() - scroller.top() - this.edge - 2);
        scroller.adjustScrollBars();
     }

    if (this.items.length < 1 && !this.title) { // don't show empty menus
        return;
    }
    stage.add(this);
    this.fullChanged();
};

StagePickerMorph.prototype.createLabel = function () {
    var text;
    if (this.label !== null) {
        this.label.destroy();
    }
    text = new TextMorph(
        this.title.toString(),
        SpriteMorph.prototype.bubbleFontSize * this.scale,
        null, // MorphicPreferences.menuFontName,
        true,
        false,
        'center'
    );
    text.alignment = 'center';
    text.color = WHITE;
    text.backgroundColor = this.borderColor;
    text.fixLayout();

    // reflow text boundaries
    text.setWidth(Math.min(
        text.width(),
        SpriteMorph.prototype.bubbleMaxTextWidth * this.scale * 2
    ));

    this.label = new BoxMorph(this.edge, 0);
    this.label.color = this.borderColor;
    this.label.borderColor = this.borderColor;

    this.label.outlinePath = function (ctx, corner, inset) {
        // modify to only draw the top corners rounded
        var w = this.width(),
            h = this.height(),
            radius = Math.min(corner, (Math.min(w, h) - inset) / 2);
        ctx.roundRect(
            inset,
            inset,
            w - inset * 2,
            h - inset * 2,
            [radius, radius, 0, 0]
        );
    };

    this.label.setExtent(text.extent().add(this.edge));
    this.label.add(text);
    this.label.text = text;
};

StagePickerMorph.prototype.createItems = function (scale) {
    var item,
        x,
        y,
        isLine = false;

    this.scale = scale;
    this.children.forEach(m => m.destroy());
    this.children = [];
    this.edge = SyntaxElementMorph.prototype.rounding  * this.scale;
    this.border = SpriteMorph.prototype.bubbleBorder * this.scale;
    this.color = WHITE;
    this.borderColor = SpriteMorph.prototype.blockColor.sensing;
    this.setExtent(new Point(0, 0));

    y = this.border;
    x = this.left() + this.border;
    if (this.title) {
        this.createLabel();
        this.label.setPosition(this.bounds.origin);
        this.add(this.label);
        y = this.label.bottom();
    } else {
        y = this.top() + this.edge;
    }
    y += 1;
    this.items.forEach(tuple => {
        isLine = false;
        if (tuple[0] === 0 && tuple[1]) {
            isLine = true;
            item = new Morph();
            item.color = this.borderColor;
            item.setHeight(tuple[1] * this.scale);
        } else {
            item = new StagePickerItemMorph(
                this.target,
                tuple[1],
                tuple[0] instanceof Array ?
                    [this.dataRepresentation(tuple[0][0]), tuple[0][1]]
                        : this.dataRepresentation(tuple[0]),
                SpriteMorph.prototype.bubbleFontSize  * this.scale,
                null, // MorphicPreferences.menuFontName,
                this.environment,
                tuple[2], // bubble help hint
                tuple[3], // color
                tuple[4], // bold
                tuple[5], // italic
                tuple[6], // doubleclick action
                tuple[7], // shortcut
                this.scale
            );
        }
        if (isLine) {
            y += 1;
        }
        item.setPosition(new Point(x, y));
        this.add(item);
        y = y + item.height();
        if (isLine) {
            y += 1;
        }
    });

    this.adjustWidths();
    this.setExtent(
        this.fullBounds().extent().add(new Point(this.border, this.edge))
    );
    if (this.label) {
        this.label.setWidth(this.width());
        this.label.text.setPosition(
            this.label.center().subtract(
                this.label.text.extent().floorDivideBy(2)
            )
        );
    }
};

StagePickerMorph.prototype.maxWidth = function () {
    var w = 0;

    if (this.parent instanceof FrameMorph) {
        if (this.parent.scrollFrame instanceof ScrollFrameMorph) {
            w = this.parent.scrollFrame.width();
        }
    }
    this.children.forEach(item => {
        if (item instanceof MenuItemMorph) {
            w = Math.max(
                w,
                item.label.width() + this.edge +
                    (item.shortcut ? item.shortcut.width() + this.border : 0)
            );
        }
    });
    if (this.label) {
        w = Math.max(w, this.label.width() - this.border);
    }
    return w;
};

StagePickerMorph.prototype.adjustWidths = function () {
    var w = this.maxWidth();
    this.children.forEach(item => {
        item.setWidth(w);
        item.fixLayout();
    });
};

// StagePickerMorph removing

StagePickerMorph.prototype.destroy = function () {
    MenuMorph.uber.destroy.call(this);
};

// StagePickerMorph submenus

StagePickerMorph.prototype.closeSubmenu = function () {
    if (this.submenu) {
        this.submenu.destroy();
        this.submenu = null;
        this.unselectAllItems();
    }
};

StagePickerMorph.prototype.rootMenu = function () {
    return (this.parent instanceof StagePickerMorph) ?
        this.parent.rootMenu()
        : this;
};
