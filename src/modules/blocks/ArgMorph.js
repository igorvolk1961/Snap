// ArgMorph //////////////////////////////////////////////////////////

/*
    I am a syntax element and the ancestor of all block inputs.
    I am present in block labels.
    Usually I am just a receptacle for inherited methods and attributes,
    however, if my 'type' attribute is set to one of the following
    values, I act as an iconic slot myself:

        'list'      - a list symbol
        'object'    - a turtle symbol
*/

// ArgMorph inherits from SyntaxElementMorph:

ArgMorph.prototype = new SyntaxElementMorph();
ArgMorph.prototype.constructor = ArgMorph;
ArgMorph.uber = SyntaxElementMorph.prototype;

// ArgMorph instance creation:

export function ArgMorph(type) {
    this.init(type);
}

ArgMorph.prototype.init = function (type) {
    this.type = type || null;
    this.icon = null;
    ArgMorph.uber.init.call(this);
    this.color = new Color(0, 17, 173);
    this.createIcon();
    if (type === 'list') {
        this.alpha = 1;
    }
};

// ArgMorph preferences settings:

ArgMorph.prototype.executeOnSliderEdit = false;

// ArgMorph events:

ArgMorph.prototype.reactToSliderEdit = function () {
/*
    directly execute the stack of blocks I'm part of if my
    "executeOnSliderEdit" setting is turned on, obeying the stage's
    thread safety setting. This feature allows for "Bret Victor" style
    interactive coding.
*/
    var block, top, receiver, stage;
    if (!this.executeOnSliderEdit) {return; }
    block = this.parentThatIsA(BlockMorph);
    if (block) {
        top = block.topBlock();
        receiver = top.scriptTarget();
        if (top instanceof PrototypeHatBlockMorph) {
            return;
        }
        if (receiver) {
            stage = receiver.parentThatIsA(StageMorph);
            if (stage && (stage.isThreadSafe ||
                    Process.prototype.enableSingleStepping)) {
                stage.threads.startProcess(top, receiver, stage.isThreadSafe);
            } else {
                top.mouseClickLeft();
            }
        }
    }
};

ArgMorph.prototype.setContents = function () {
    // subclass responsibility
    nop();
};

// ArgMorph drag & drop: for demo puposes only

ArgMorph.prototype.justDropped = function () {
    if (!(this instanceof CommandSlotMorph)) {
        this.fixLayout();
        this.rerender();
    }
};

// ArgMorph spec extrapolation (for demo purposes)

ArgMorph.prototype.getSpec = function () {
    return this.type === 'list' ? '%l' : '%s'; // default
};

// ArgMorph menu

ArgMorph.prototype.userMenu = function () {
    var sm = this.slotMenu(),
        menu;
    if (!sm && !(this.parent instanceof MultiArgMorph)) {
        return this.parent.userMenu();
    }
    menu = sm || new MenuMorph(this);
    if (this.parent instanceof MultiArgMorph &&
        this.parentThatIsA(ScriptsMorph) &&
        !(this.parent.slotSpec instanceof Array)
    ) {
        if (!this.parent.maxInputs ||
            (this.parent.inputs().length < this.parent.maxInputs)
        ) {
            menu.addItem(
                'insert a slot',
                () => this.parent.insertNewInputBefore(this)
            );
        }
        if (this.parent.inputs().length > this.parent.minInputs) {
            menu.addItem(
                'delete slot',
                () => this.parent.deleteSlot(this)
            );
        }
    }
    return menu;
};

ArgMorph.prototype.slotMenu = function () {
    // subclass responsibility
    return null;
};

// ArgMorph drawing

ArgMorph.prototype.createIcon = function () {
    switch (this.type) {
    case 'list':
        this.icon = this.labelPart('$list');
        this.add(this.icon);
        break;
    case 'object':
        this.icon = this.labelPart('$turtle');
        this.add(this.icon);
        break;
    default:
        nop(); // no icon
    }
};

ArgMorph.prototype.fixLayout = function () {
    if (this.icon) {
        this.icon.setPosition(this.position());
        this.bounds.setExtent(this.icon.extent());
    } else {
        ArgMorph.uber.fixLayout.call(this);
    }
};

ArgMorph.prototype.render = function (ctx) {
    // make sure my icon's shadow color matches my block's color
    var block;
    if (this.icon) {
        block = this.parentThatIsA(BlockMorph);
        if (block) {
            this.icon.shadowColor = block.color.darker(this.labelContrast);
        }
        switch (this.type) {
        case 'list':
            this.color = new Color(255, 140, 0); // list color
            break;
        default:
            return; // don't draw anything except the icon
        }
    }
    ArgMorph.uber.render.call(this, ctx);
};

// ArgMorph evaluation

ArgMorph.prototype.evaluate = function () {
    return this.type === 'list' ? new List() : null;
};

ArgMorph.prototype.isEmptySlot = function () {
    return this.type !== null;
};

ArgMorph.prototype.matches = function (typestring) {
    var expected = [this.type === 'list' ? 'list' : 'actor', 'any'];
    return expected.includes(typestring);
};

// ArgMorph op-sequence analysis

ArgMorph.prototype.unwind = function () {
    var nxt = this.parent instanceof MultiArgMorph ? this.parent
                : this.parentThatIsA(BlockMorph);
    return [this].concat(nxt.unwindAfter(this));
};
