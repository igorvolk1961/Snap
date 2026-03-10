// RingMorph /////////////////////////////////////////////////////////////

/*
    I am a reporter block which reifies its contents, my outer shape is
    always roundish (never diamond)
*/

// RingMorph inherits from ReporterBlockMorph:

RingMorph.prototype = new ReporterBlockMorph();
RingMorph.prototype.constructor = RingMorph;
RingMorph.uber = ReporterBlockMorph.prototype;

// RingMorph preferences settings:

RingMorph.prototype.isCachingInputs = false;
// RingMorph.prototype.edge = 2;
// RingMorph.prototype.rounding = 9;
// RingMorph.prototype.alpha = 0.8;
// RingMorph.prototype.contrast = 85;

// RingMorph instance creation:

export function RingMorph() {
    this.init();
}

RingMorph.prototype.init = function () {
    RingMorph.uber.init.call(this);
    this.category = 'other';
    this.contrast = RingMorph.prototype.contrast;
    this.setExtent(new Point(200, 80));
};

// RingMorph drawing

RingMorph.prototype.render = function (ctx) {
    var slot = this.inputs()[0],
        pos = this.position();

    if (!slot) {return; }

    this.cachedClr = this.color.toString();
    this.cachedClrBright = this.bright();
    this.cachedClrDark = this.dark();

    if (MorphicPreferences.isFlat) {
        // draw the outer filled shape
        // draw the outline
        ctx.fillStyle = this.cachedClrDark;
        ctx.beginPath();
        this.outlinePath(ctx, 0);

        // render the hole:
        slot.outlinePath(ctx, slot.position().subtract(pos));

        // ctx.closePath();
        ctx.clip('evenodd');
        ctx.fillRect(0, 0, this.width(), this.height());

        // draw the inner filled shaped
        // draw the outline
        ctx.fillStyle = this.cachedClr;
        ctx.beginPath();
        this.outlinePath(ctx, this.flatEdge);

        // render the hole:
        slot.outlinePath(ctx, slot.position().subtract(pos));

        // ctx.closePath();
        ctx.clip('evenodd');
        ctx.fillRect(0, 0, this.width(), this.height());
    } else {
        // draw the flat shape
        // draw the outline
        ctx.fillStyle = this.cachedClr;
        ctx.beginPath();
        this.outlinePath(ctx, 0);

        // render the hole:
        slot.outlinePath(ctx, slot.position().subtract(pos));

        // ctx.closePath();
        ctx.clip('evenodd');
        ctx.fillRect(0, 0, this.width(), this.height());

        // add 3D-Effect:
        this.drawEdges(ctx);
    }
};

// RingMorph dragging and dropping

RingMorph.prototype.rootForGrab = function () {
    if (this.parent?.isTemplate) {
        return this.parent;
    } else if (this.parent instanceof MultiArgMorph &&
            this.parent.parent?.isTemplate) {
        return this.parent.parent;
    }
    if (this.isDraggable) {
        return this;
    }
    return BlockMorph.uber.rootForGrab.call(this);
};

// RingMorph ops - Note: these assume certain layouts defined elsewhere -

RingMorph.prototype.embed = function (aBlock, inputNames, noVanish) {
    var slot;

    // set my color
    this.color = SpriteMorph.prototype.blockColor.other;
    this.isDraggable = true;

    // set my type, selector, and nested block:
    if (aBlock instanceof CommandBlockMorph &&
        !(aBlock instanceof HatBlockMorph)
    ) {
        this.isStatic = false;
        this.setSpec('%rc %ringparms');
        this.selector = 'reifyScript';
        slot = this.parts()[0];
        slot.nestedBlock(aBlock);
    } else if (aBlock.isPredicate) {
        this.isStatic = true;
        this.setSpec('%rp %ringparms');
        this.selector = 'reifyPredicate';
        slot = this.parts()[0];
        slot.replaceInput(slot.contents(), aBlock);
    } else if (aBlock instanceof BooleanSlotMorph) {
        this.isStatic = false;
        this.setSpec('%rp %ringparms');
        this.selector = 'reifyPredicate';
        slot = this.parts()[0];
        slot.replaceInput(slot.contents(), aBlock);
    } else { // reporter or input slot)
        this.isStatic = false;
        this.setSpec('%rr %ringparms');
        this.selector = 'reifyReporter';
        slot = this.parts()[0];
        slot.replaceInput(slot.contents(), aBlock, noVanish);
    }

    // set my inputs, if any
    slot = this.parts()[1];
    if (inputNames) {
        inputNames.forEach(name =>
            slot.addInput(name)
        );
    }

    // ensure zebra coloring
    this.fixBlockColor(null, true);
};

RingMorph.prototype.vanishForSimilar = function () {
    // let me disappear if I am nesting a variable getter or Ring
    // but only if I'm not already inside another ring
    var slot = this.parts()[0],
        block = slot.nestedBlock();

    if (!block) {return null; }
    if (!(this.parent instanceof SyntaxElementMorph)) {return null; }
    if (this.parent instanceof RingReporterSlotMorph
            || (this.parent instanceof RingCommandSlotMorph)) {
        return null;
    }
    /*  // adjustment for auto-ringification of variable getter accessors
        // inside variable assigment blocks,
        // experimental for OOP 2.0
        // currently not needed, commented out for now.
    if (this.getSlotSpec() === '%var') {return null; }
    */
    if ((block.selector === 'reportGetVar' &&
            !contains(this.inputNames(), block.blockSpec)) ||
        // block.selector === 'reportListItem' ||
        block.selector === 'reportJSFunction' ||
        block.selector === 'reportAttributeOf' ||
        block.selector === 'reportCompiled' ||
        block.selector === 'reportThisContext' ||
        (block instanceof RingMorph)
    ) {
        this.parent.replaceInput(this, block);
    }
};

RingMorph.prototype.contents = function () {
    return this.parts()[0].nestedBlock();
};

RingMorph.prototype.setContents = function () {
    // subclass responsibility
    nop();
};

RingMorph.prototype.inputNames = function () {
    return this.parts()[1].evaluate();
};

RingMorph.prototype.dataType = function () {
    switch (this.selector) {
    case 'reifyScript':
        return 'command';
    case 'reifyPredicate':
        return 'predicate';
    default:
        return 'reporter';
    }
};

RingMorph.prototype.isEmptySlot = function () {
    return this.contents() === null &&
        (this.getSlotSpec().indexOf('Ring') > 0);
};

// RingMorph zebra coloring

RingMorph.prototype.fixBlockColor = function (nearest, isForced) {
    var slot = this.parts()[0];
    RingMorph.uber.fixBlockColor.call(this, nearest, isForced);
    slot.fixLayout();
};

// RingMorph menu

RingMorph.prototype.userMenu = function () {
    var menu = new MenuMorph(this);
    if (this.parent instanceof MultiArgMorph &&
        this.parentThatIsA(ScriptsMorph)
    ) {
        if (!this.parent.maxInputs ||
            (this.parent.inputs().length < this.parent.maxInputs)
        ) {
            menu.addItem(
                'insert a slot',
                () => this.parent.insertNewInputBefore(this)
            );
        }
        if (this.isEmptySlot() &&
            this.parent.inputs().length > this.parent.minInputs
        ) {
            menu.addItem(
                'delete slot',
                () => this.parent.deleteSlot(this)
            );
        }
    return menu;
    }
    return RingMorph.uber.userMenu.call(this);
};

// RingMorph op-sequence analysis

RingMorph.prototype.unwind = function () {
    var nested = this.contents(),
        parms = this.inputs()[1].inputs(),
        nxt = this.parent instanceof MultiArgMorph ? this.parent
                : this.parent.parentThatIsA(BlockMorph);
    if (nested) {
        return [parms.concat(nested.unwind()).concat([this])]
            .concat(nxt ? nxt.unwindAfter(this) : []);
    }
    return [parms].concat([this]).concat(nxt ? nxt.unwindAfter(this) : []);
};

RingMorph.prototype.unwindAfter = function (elem) {
    var nested;
    if (elem === this.inputs()[1]) {
        nested = this.contents();
        if (nested) {
            return nested.unwind();
        }
    }
    return [];
};
