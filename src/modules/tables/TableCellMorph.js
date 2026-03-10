// TableCellMorph /////////////////////////////////////////////////////////

// basic fast data view, currently constrained to a single line of text

// TableCellMorph inherits from Morph:

TableCellMorph.prototype = new Morph();
TableCellMorph.prototype.constructor = TableCellMorph;
TableCellMorph.uber = Morph.prototype;

// TableCellMorph global setting:

TableCellMorph.prototype.cachedListSymbol = null;

TableCellMorph.prototype.listSymbol = function () {
    if (!this.cachedListSymbol || this.cachedListSymbol.height() !==
            SyntaxElementMorph.prototype.fontSize) {
        this.cachedListSymbol = new SymbolMorph(
            'list',
            SyntaxElementMorph.prototype.fontSize,
            SpriteMorph.prototype.blockColor.lists.darker(50)
        );
    }
    return this.cachedListSymbol;
};

// TableCellMorph instance creation:

export function TableCellMorph(data, extent, isLabel) {
    this.init(data, extent, isLabel);
}

TableCellMorph.prototype.init = function (data, extent, isLabel) {
    // additional properties:
    this.data = data;
    this.isLabel = isLabel || false;
    this.labelString = null;

    // initialize inherited properties:
    TableCellMorph.uber.init.call(this, true);

    // override inherited properites:
    if (extent) {this.bounds.setExtent(extent); }
    this.fixLayout();
};

TableCellMorph.prototype.setData = function (data, extent) {
    this.data = data;
    if (extent && (!extent.eq(this.extent()))) {
        this.bounds.setExtent(extent);
    }
    this.rerender();
};

TableCellMorph.prototype.getData = function () {
    return this.data instanceof Array ? this.data[0] : this.data;
};

TableCellMorph.prototype.render = function (ctx) {
    var dta = this.labelString || this.dataRepresentation(this.data),
        raw = this.getData(),
        fontSize = SyntaxElementMorph.prototype.fontSize,
        empty = TableMorph.prototype.highContrast ? 'rgb(220, 220, 220)'
                : 'transparent',
        orphaned = 'rgb(217, 77, 17)',
        fontStyle = this.isLabel ?
                (this.data instanceof Array ? 'italic'  : '')
                        : this.shouldBeList() ? 'bold' : '',
        font = fontStyle + ' ' + fontSize + 'px Helvetica, Arial, sans-serif',
        background = this.labelString ? 'rgb(220, 220, 250)'
            : (this.isLabel ? empty
                : (this.shouldBeList() ? orphaned
                        : (this.isOvershooting() ? 'white'
                                : (isNil(this.data) ? empty : 'white')))),
        foreground = !this.isLabel && this.shouldBeList()? 'white' : 'black',
        width = this.width(),
        height = this.height(),
        txtWidth,
        txtHeight,
        x,
        y;

    this.isDraggable = !SpriteMorph.prototype.disableDraggingData &&
        ((raw instanceof Context) ||
            (raw instanceof Costume) ||
            (raw instanceof Sound));

    ctx.fillStyle = background;
    if (this.shouldBeList()) {
        BoxMorph.prototype.outlinePath.call(
            this, ctx, SyntaxElementMorph.prototype.corner + 1, 0
        );
        ctx.fill();
    } else if (this.isOvershooting()) {
        this.raggedBoxPath(ctx);
        ctx.fill();
    } else {
        ctx.fillRect(0, 0, width, height);
    }

    if (!dta) {return; }
    if (dta instanceof HTMLCanvasElement) {
        x = Math.max((width - dta.width) / 2, 0);
        y = Math.max((height - dta.height) / 2, 0);
        if (useBlurredShadows) {
            ctx.shadowOffsetX = 4;
            ctx.shadowOffsetY = 4;
            ctx.shadowBlur = 4;
            ctx.shadowColor = 'lightgray';
        }
        ctx.drawImage(dta, x, y);
    } else if (dta instanceof Morph) {
        ctx.save();
        ctx.translate(
            Math.max((width - dta.width()) / 2, 0),
            Math.max((height - dta.height()) / 2, 0)
        );
        dta.render(ctx); // to do: center horizontally
        ctx.restore();
    } else { // text
        ctx.font = font;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'bottom';
        txtWidth = ctx.measureText(dta).width;
        txtHeight = fontHeight(fontSize);
        ctx.fillStyle = foreground;
        x = Math.max((width - txtWidth) / 2, 0);
        y = Math.max((height - txtHeight) / 2, 0);
        ctx.fillText(dta, x, txtHeight + y);
    }
};

TableCellMorph.prototype.dataRepresentation = function (dta) {
    if (dta instanceof Morph) {
        if (isSnapObject(dta)) {
            return dta.thumbnail(new Point(40, 40), null, true); // no watchers
        }
        return dta;
    } else if (isString(dta)) {
        return dta.length > 100 ? dta.slice(0, 100) + '...' : dta;
    } else if (typeof dta === 'number') {
        return dta.toString();
    } else if (typeof dta === 'boolean') {
        return SpriteMorph.prototype.booleanMorph.call(
            null,
            dta
        );
    } else if (dta instanceof Array) {
        if (dta[0] instanceof Array && isString(dta[0][0])) {
            return display(dta[0]);
        }
        return this.dataRepresentation(dta[0]);
    } else if (dta instanceof Variable) {
        return this.dataRepresentation(dta.value);
    } else if (dta instanceof HTMLCanvasElement) {
        return dta;
    } else if (dta instanceof Context) {
        return dta.image();
    } else if (dta instanceof Costume) {
        return dta.thumbnail(new Point(40, 40));
    } else if (dta instanceof Sound) {
        return new SymbolMorph(
            'notes', SyntaxElementMorph.prototype.fontSize
        );
    } else if (dta instanceof List) {
        return this.listSymbol();
    } else if (dta instanceof Color) {
        return SpriteMorph.prototype.colorSwatch(
            dta,
            SyntaxElementMorph.prototype.fontSize * 1.4
        );
    } else {
        return dta ? dta.toString() : (dta === 0 ? '0' : null);
    }
};

TableCellMorph.prototype.raggedBoxPath = function (context) {
    var width = this.width(),
        height = this.height(),
        x = width * 0.75,
        step = height / 6,
        y = 0;
    context.beginPath();
    context.moveTo(0, 0);
    context.lineTo(width, 0);
    for (y = 0; y < height; y += (step * 2)) {
        context.lineTo(x, y + step);
        context.lineTo(width, y + (step * 2));
    }
    context.lineTo(width, height);
    context.lineTo(0, height);
    context.closePath();
};

TableCellMorph.prototype.shouldBeList = function () {
    return this.data instanceof Array;
};

TableCellMorph.prototype.isOvershooting = function () {
    return this.data instanceof Variable;
};

// TableCellMorph events:

TableCellMorph.prototype.mouseDoubleClick = function (pos) {
    if (this.data instanceof Table || this.data instanceof List) {
        new TableDialogMorph(this.data).popUp(this.world());
    } else if (this.data instanceof Array && this.data[0] instanceof List) {
        new TableDialogMorph(this.data[0]).popUp(this.world());
    } else {
        this.escalateEvent('mouseDoubleClick', pos);
    }
};

TableCellMorph.prototype.mouseEnter = function () {
    var tm, x, c;
    if (this.isLabel) {
        tm = this.parentThatIsA(TableMorph);
        x = tm.world().hand.left() - tm.left();
        c = tm.columnAt(x);
        if (c > 0) {
            this.labelString = c;
            this.rerender();
        }
    }
};

TableCellMorph.prototype.mouseLeave = function () {
    if (this.isLabel) {
        this.labelString = null;
        this.rerender();
    }
};

TableCellMorph.prototype.selectForEdit = function () {
    if (this.getData() instanceof Context) {
        return this.selectContextForEdit();
    }
    if (this.getData() instanceof Costume) {
        return this.selectCostumeForEdit();
    }
    if (this.getData() instanceof Sound) {
        return this.selectSoundForEdit();
    }
};

TableCellMorph.prototype.selectContextForEdit = function () {
    var script = this.getData().toUserBlock(),
        prepare = script.prepareToBeGrabbed,
        ide = this.parentThatIsA(IDE_Morph) ||
            this.world().childThatIsA(IDE_Morph);

    script.prepareToBeGrabbed = function (hand) {
        prepare.call(this, hand);
        hand.grabOrigin = {
            origin: ide.palette,
            position: ide.palette.center()
        };
        this.prepareToBeGrabbed = prepare;
    };

    if (ide.isAppMode) {return; }
    script.setPosition(this.position());
    return script;
};

TableCellMorph.prototype.selectCostumeForEdit = function () {
    var cst = this.getData().copy(),
        icon,
        prepare,
        ide = this.parentThatIsA(IDE_Morph)||
            this.world().childThatIsA(IDE_Morph);

    cst.name = ide.currentSprite.newCostumeName(cst.name);
    icon = new CostumeIconMorph(cst);
    prepare = icon.prepareToBeGrabbed;

    icon.prepareToBeGrabbed = function (hand) {
        hand.grabOrigin = {
            origin: ide.palette,
            position: ide.palette.center()
        };
        this.prepareToBeGrabbed = prepare;
    };

    if (ide.isAppMode) {return; }
    icon.setCenter(this.center());
    return icon;
};

TableCellMorph.prototype.selectSoundForEdit = function () {
    var snd = this.getData().copy(),
        icon,
        prepare,
        ide = this.parentThatIsA(IDE_Morph)||
            this.world().childThatIsA(IDE_Morph);

    snd.name = ide.currentSprite.newSoundName(snd.name);
    icon = new SoundIconMorph(snd);
    prepare = icon.prepareToBeGrabbed;

    icon.prepareToBeGrabbed = function (hand) {
        hand.grabOrigin = {
            origin: ide.palette,
            position: ide.palette.center()
        };
        this.prepareToBeGrabbed = prepare;
    };

    if (ide.isAppMode) {return; }
    icon.setCenter(this.center());
    return icon;
};
