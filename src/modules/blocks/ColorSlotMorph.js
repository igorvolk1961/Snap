// ColorSlotMorph //////////////////////////////////////////////////////

/*
    I am an editable input slot for a color. Users can edit my color by
    clicking on me, in which case a display a color gradient palette
    and let the user select another color. Note that the user isn't
    restricted to selecting a color from the palette, any color from
    anywhere within the World can be chosen.

    my block spec is %clr

    evaluate() returns my color
*/

// ColorSlotMorph  inherits from ArgMorph:

ColorSlotMorph.prototype = new ArgMorph();
ColorSlotMorph.prototype.constructor = ColorSlotMorph;
ColorSlotMorph.uber = ArgMorph.prototype;

// ColorSlotMorph  instance creation:

export function ColorSlotMorph(clr) {
    this.init(clr);
}

ColorSlotMorph.prototype.init = function (clr) {
    ColorSlotMorph.uber.init.call(this);
    this.alpha = 1;
    this.setColor(clr);
    this.fixLayout();
};

ColorSlotMorph.prototype.getSpec = function () {
    return '%clr';
};

ColorSlotMorph.prototype.setContents = function (clr) {
    this.setColor(clr);
};

ColorSlotMorph.prototype.setColor = function (clr) {
    ColorSlotMorph.uber.setColor.call(
        this,
        isString(clr) && clr.length > 10 ? Color.fromString(clr)
            : (clr instanceof Color ? clr : new Color(145, 26, 68))
    );
};

// ColorSlotMorph  color sensing:

ColorSlotMorph.prototype.getUserColor = function () {
    var myself = this,
        world = this.world(),
        hand = world.hand,
        posInDocument = getDocumentPositionOf(world.worldCanvas),
        mouseMoveBak = hand.processMouseMove,
        mouseDownBak = hand.processMouseDown,
        mouseUpBak = hand.processMouseUp,
        cpal = new ColorPaletteMorph(null, new Point(
            this.fontSize * 16,
            this.fontSize * 10
        )),
        gpal = new GrayPaletteMorph(null, new Point(
            this.fontSize * 16,
            this.fontSize
        )),
        ctx;
    world.add(cpal);
    cpal.setPosition(this.bottomLeft().add(new Point(0, this.edge)));
    world.add(gpal);
    gpal.setPosition(cpal.bottomLeft().subtract(new Point(0, 1)));

    // cache the world surface property (its full image)
    // to prevent memory issues from constantly generating
    // huge canvasses and and reading back pixel data only once
    // note: this optimization makes it hard / impossible for the
    // user to "catch" and sample the color of moving sprites
    // but without it Chrome crashes as of Fall 2023
    ctx = Morph.prototype.fullImage.call(world).getContext('2d');

    hand.processMouseMove = function (event) {
        var pos = hand.position().divideBy(ZOOM),
            dta = ctx.getImageData(pos.x, pos.y, 1, 1).data;
        hand.setPosition(new Point(
            event.pageX - posInDocument.x,
            event.pageY - posInDocument.y
        ));
        myself.setColor(new Color(dta[0], dta[1], dta[2]));
    };

    hand.processMouseDown = nop;

    hand.processMouseUp = function () {
        cpal.destroy();
        gpal.destroy();
        hand.processMouseMove = mouseMoveBak;
        hand.processMouseDown = mouseDownBak;
        hand.processMouseUp = mouseUpBak;
    };
};

// ColorSlotMorph events:

ColorSlotMorph.prototype.mouseClickLeft = function () {
    this.selectForEdit().getUserColor();
};

// ColorSlotMorph evaluating:

ColorSlotMorph.prototype.evaluate = function () {
    return this.color;
};

ColorSlotMorph.prototype.matches = function (typestring) {
    return ['color', 'any'].includes(typestring);
};

// ColorSlotMorph drawing:

ColorSlotMorph.prototype.fixLayout = function () {
    // determine my extent
    var side = this.fontSize + this.edge * 2 + this.typeInPadding * 2;
    this.bounds.setWidth(side);
    this.bounds.setHeight(side);
};

ColorSlotMorph.prototype.render = function (ctx) {
    var borderColor;

    if (this.parent) {
        borderColor = this.parent.color;
    } else {
        borderColor = new Color(120, 120, 120);
    }
    ctx.fillStyle = this.color.toString();

    // cache my border colors
    this.cachedClr = borderColor.toString();
    this.cachedClrBright = borderColor.lighter(this.contrast)
        .toString();
    this.cachedClrDark = borderColor.darker(this.contrast).toString();

    ctx.fillRect(
        this.edge,
        this.edge,
        this.width() - this.edge * 2,
        this.height() - this.edge * 2
    );
    if (!MorphicPreferences.isFlat) {
        this.drawRectBorder(ctx);
    }
};

ColorSlotMorph.prototype.drawRectBorder =
    InputSlotMorph.prototype.drawRectBorder;
