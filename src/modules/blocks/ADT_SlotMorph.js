// ADT_SlotMorph //////////////////////////////////////////////////////

/*
    I am an oval-shaped input slot for a user-defined data structure (ADT).
    I can display a type-string indicating the kind of data I'm expecting.
    I am not directly user-editable.

    my block spec is %adt

    evaluate() returns my typestring or "ADT"
*/

// ADT_SlotMorph  inherits from ArgMorph:

ADT_SlotMorph.prototype = new ArgMorph();
ADT_SlotMorph.prototype.constructor = ADT_SlotMorph;
ADT_SlotMorph.uber = ArgMorph.prototype;

// ADT_SlotMorph  instance creation:

export function ADT_SlotMorph(typeString) {
    this.init(typeString);
}

ADT_SlotMorph.prototype.init = function (typeString) {
    var contents = new InputSlotStringMorph('');
    contents.fontSize = this.fontSize;
    contents.isItalic = true;
    contents.isShowingBlanks = false;
    contents.shadowOffset = new Point(1, 1);
    ADT_SlotMorph.uber.init.call(this);
    this.add(contents);
    contents.isEditable = false;
    contents.isDraggable = false;
    contents.disableSelecting();
    this.setContents(typeString || 'ADT');
    this.fixLayout();
};

ADT_SlotMorph.prototype.getSpec = function () {
    return '%adt';
};

ADT_SlotMorph.prototype.contents = InputSlotMorph.prototype.contents;

ADT_SlotMorph.prototype.setContents = function (typeString = 'ADT') {
    var cnts = this.contents(),
        block = this.parentThatIsA(BlockMorph); // could be inside a multi-arg
    cnts.text = typeString;
    cnts.fixLayout();
    if (block) {
        block.fixLabelColor();
    }
};

ADT_SlotMorph.prototype.evaluate = function () {
    return new List();
};

ADT_SlotMorph.prototype.matches = function (typestring) {
    return [this.contents().text, 'any'].includes(typestring);
};

ADT_SlotMorph.prototype.isEmptySlot = function () {
    return true;
};

ADT_SlotMorph.prototype.fixLayout = function () {
    var width, height,
        contents = this.contents(),
        tp = this.topBlock();

    height = contents.height() + this.edge * 2;
    width = contents.width() + height;
    this.bounds.setExtent(new Point(width, height));

    contents.setPosition(new Point(
        height * 0.4,
        this.edge
    ).add(this.position()));

    if (this.parent && this.parent.fixLayout) {
        tp.fullChanged();
        this.parent.fixLayout();
        tp.fullChanged();
    }
};

ADT_SlotMorph.prototype.render = function (ctx) {
    var borderColor,
        r;

    if (this.parent) {
        borderColor = this.parent.color;
    } else {
        borderColor = new Color(120, 120, 120);
    }
    ctx.fillStyle = borderColor.darker().toString();

    // cache my border colors
    this.cachedClr = borderColor.toString();
    this.cachedClrBright = borderColor.lighter(this.contrast)
        .toString();
    this.cachedClrDark = borderColor.darker(this.contrast).toString();

    r = Math.max((this.height() - (this.edge * 2)) / 2, 0);
    ctx.beginPath();
    ctx.arc(
        r + this.edge,
        r + this.edge,
        r,
        radians(90),
        radians(-90),
        false
    );
    ctx.arc(
        this.width() - r - this.edge,
        r + this.edge,
        r,
        radians(-90),
        radians(90),
        false
    );
    ctx.closePath();
    ctx.fill();
    if (!MorphicPreferences.isFlat) {
        this.drawRoundBorder(ctx);
    }
};

ADT_SlotMorph.prototype.drawRoundBorder =
    InputSlotMorph.prototype.drawRoundBorder;
