// MultiArgMorph ///////////////////////////////////////////////////////

/*
    I am an arity controlled list of input slots

    my block specs are

        %mult%x - where x is any single input slot
        %group%x%y - where x and y are any single input slots
        %inputs - for an additional text label 'with inputs'

    evaluation is handles by the interpreter
*/

// MultiArgMorph inherits from ArgMorph:

MultiArgMorph.prototype = new ArgMorph();
MultiArgMorph.prototype.constructor = MultiArgMorph;
MultiArgMorph.uber = ArgMorph.prototype;

// MultiArgMorph instance creation:

export function MultiArgMorph(
    slotSpec,
    labelTxt,
    min,
    eSpec,
    arrowColor,
    labelColor,
    shadowColor,
    shadowOffset,
    isTransparent,
    infix,
    collapse,
    defaults,
    group
) {
    this.init(
        slotSpec,
        labelTxt,
        min,
        eSpec,
        arrowColor,
        labelColor,
        shadowColor,
        shadowOffset,
        isTransparent,
        infix,
        collapse,
        defaults,
        group
    );
}

MultiArgMorph.prototype.init = function (
    slotSpec, // string or array of type strings
    labelTxt, // string or array of prefix labels
    min,
    eSpec,
    arrowColor,
    labelColor,
    shadowColor,
    shadowOffset,
    isTransparent,
    infix,
    collapse,
    defaults,
    group
) {
    var label,
        collapseLabel,
        arrows = new FrameMorph(),
        initial = min || 0,
        listSymbol,
        leftArrow,
        rightArrow,
        i;

    this.slotSpec = slotSpec || '%s';
    this.labelText = labelTxt instanceof Array ?
        labelTxt.map(each => localize(each || ''))
        : localize(labelTxt || '');
    this.infix = infix || '';
    this.collapse = localize(collapse || '');
    this.defaultValue = defaults || null;
    this.groupInputs = 1;
    this.initialSlots = isNil(initial) ? 1 : initial ;
    this.minInputs = this.infix ? 0 : initial;
    this.maxInputs = 0;
    this.elementSpec = eSpec || null;
    this.labelColor = labelColor || null;
    this.shadowColor = shadowColor || null;
    this.shadowOffset = shadowOffset || null;

    // in case an input group spec is specified, initialize it
    this.initGroup(group);

    this.canBeEmpty = true;
    MultiArgMorph.uber.init.call(this);

    // MultiArgMorphs are transparent by default b/c of zebra coloring
    this.alpha = isTransparent === false ? 1 : 0;
    arrows.alpha = isTransparent === false ? 1 : 0;

    // collapse label text:
    if (this.collapse) {
        collapseLabel = this.labelPart(this.collapse);
        this.add(collapseLabel);
        collapseLabel.hide();
    }

    // label text:
    if (this.labelText || (this.slotSpec === '%cs')) {
        label = this.labelPart(
            this.labelText instanceof Array ?
                this.labelText[0]
                : this.labelText
        );
        this.add(label);
        label.hide();
    }

    // left arrow:
    leftArrow = new ArrowMorph(
        'left', // direction
        fontHeight(this.fontSize), // size
        Math.max(Math.floor(this.fontSize / 6), 1), // padding
        arrowColor,
        true // isLbl
    );

    // right arrow:
    rightArrow = new ArrowMorph(
        'right', // direction
        fontHeight(this.fontSize), // size
        Math.max(Math.floor(this.fontSize / 6), 1), // padding
        arrowColor,
        true // isLbl
    );

    // list symbol:
    // listSymbol = this.labelPart('$verticalEllipsis-0.98');

    // alternative list symbol designs to contemplate in the future:
    // listSymbol = this.labelPart('$listNarrow-0.9');

    /*
    listSymbol = this.labelPart('$listNarrow-.98');
    listSymbol.backgroundColor = new Color(255, 140, 0); // list color
    */

    // /*
    // listSymbol = new SymbolMorph('listNarrow', this.fontSize * 0.8);
    listSymbol = new SymbolMorph('verticalEllipsis', this.fontSize);
    listSymbol.alpha = 0.5;
    listSymbol.getRenderColor = function () {
        // behave the same as arrows when fading the blocks
        if (IDE_Morph.prototype.isBright) {
            return this.color;
        }
        return SyntaxElementMorph.prototype.alpha > 0.5 ? this.color : WHITE;
    };
    // */

    // control panel:
    arrows.add(leftArrow);
    arrows.add(rightArrow);
    arrows.add(listSymbol);
    arrows.rerender();
    arrows.acceptsDrops = false;

    this.add(arrows);

    // create the initial number of inputs
    for (i = 0; i < initial; i += 1) {
        this.addInput();
    }
};

MultiArgMorph.prototype.initGroup = function (aBlockSpec) {
    var groupSpec,
        words,
        isSlot = word => word.startsWith('%') && word.length > 1,
        labels = [],
        part = [];
    if (aBlockSpec) {
        // translate block spec
        groupSpec = BlockMorph.prototype.localizeBlockSpec(aBlockSpec);
        // determine input slot specs
        words =  groupSpec.split(' ');
        this.slotSpec = words.filter(word => isSlot(word));
        // determine group size
        this.groupInputs = this.slotSpec.length;
        // determine label texts
        words.forEach(word => {
            if (isSlot(word)) {
                labels.push(part);
                part = [];
            } else {
                part.push(word);
            }
        });
        // only add a postfix if it's non-empty
        if (part.some(any => any.length)) {
            labels.push(part);
        }
        this.labelText = labels.map(arr => arr.join(' '));
    }
    // special case: if maxSlots equals the input group size
    // expand and collapse the group inputs one by one
    // otherwise group-wise
    if (this.slotSpec instanceof Array) { // input group
        if (this.groupInputs === this.maxInputs) {
            this.groupInputs = 1;
        } else {
            this.groupInputs = this.slotSpec.length;
        }
    }
};

MultiArgMorph.prototype.collapseLabel = function () {
    return this.collapse ? this.children[0] : null;
};

MultiArgMorph.prototype.label = function () {
    return this.labelText ?
        this.children[this.collapse ? 1 : 0]
        : null;
};

MultiArgMorph.prototype.allLabels = function () {
    // including infix labels
    return this.children.filter(m => m instanceof BlockLabelMorph);
};

MultiArgMorph.prototype.arrows = function () {
    return this.children[this.children.length - 1];
};

MultiArgMorph.prototype.listSymbol = function () {
    return this.arrows().children[2];
};

MultiArgMorph.prototype.getSpec = function () {
    return '%mult' + this.slotSpec;
};

MultiArgMorph.prototype.setIrreplaceable = function (irreplaceable = false) {
    this.isStatic = irreplaceable;
    this.canBeEmpty = !irreplaceable;
    this.fixLayout();
};

MultiArgMorph.prototype.setInfix = function (separator = '') {
    var inps;
    if (this.infix === separator) {
        return;
    }
    inps = this.inputs();
    this.collapseAll();
    this.infix = (separator === '$nl' ? '%br' : separator);
    inps.forEach(slot => this.replaceInput(this.addInput(), slot));
    if (inps.length === 1 && this.infix) { // show at least 2 slots with infix
        this.addInput();
    }
};

MultiArgMorph.prototype.setCollapse = function (collapse = '') {
    var inps, coll, collapseLabel;
    if (this.collapse === collapse) {
        return;
    }
    coll = this.collapseLabel();
    inps = this.inputs();
    this.collapseAll();
    this.collapse = collapse;
    this.removeChild(coll); // shouldn't matter if coll is null
    if (this.collapse) {
        collapseLabel = this.labelPart(this.collapse);
        this.addChildFirst(collapseLabel);
        collapseLabel.hide();
    }
    inps.forEach(slot => this.replaceInput(this.addInput(), slot));
    if (inps.length === 1 && this.infix) { // show at least 2 slots with infix
        this.addInput();
    }
    this.fixLayout();
};

MultiArgMorph.prototype.setExpand = function (expand) {
    var inps, label;

    // parse expansion labels to determine its cardiinality
    function massage(str) {
        var items = (str || '').toString().split('\n').map(line => {
                let dta = line.trim();
                return dta === '$nl' ? '%br'
                    : (dta.startsWith('$_') ? localize(dta.slice(2)) : dta);
            }).filter(each => each.length);
        return items.length > 1 ? items : items[0] || null;
    }

    if (this.labelText === expand) {
        return;
    }
    label = this.label();
    inps = this.inputs();
    this.collapseAll();
    this.labelText = massage(expand);
    this.removeChild(label); // shouldn't matter if coll is null
    if (this.labelText) {
        label = this.labelPart(
            this.labelText instanceof Array ?
                this.labelText[0]
                : this.labelText
        );
        this.children.splice(this.collapse ? 1 : 0, null, label);
        label.parent = this;
        label.hide();
    }
    inps.forEach(slot => this.replaceInput(this.addInput(), slot));
    if (inps.length === 1 && this.infix) { // show at least 2 slots with infix
        this.addInput();
    }
    this.fixLayout();
};

MultiArgMorph.prototype.setDefaultValue = function (defaultValue) {

    // parse default values to determine their arity
    function massage(str) {
        var items = (str || '').toString().split('\n')
            .filter(each => each.length).map(each =>
                isString(each) && each.length > 2 && each.startsWith('$_') ?
                    [each.slice(2)]
                    : each);
        return items.length > 1 ? items : items[0] || null;
    }

    if (this.defaultValue === defaultValue) {
        return;
    }
    this.defaultValue = massage(defaultValue);
};

MultiArgMorph.prototype.setInitialSlots = function (initialSlots) {
    this.initialSlots = Math.min(initialSlots, 12);
};

MultiArgMorph.prototype.setMinSlots = function (minSlots) {
    this.minInputs = Math.min(minSlots, 12);
};

MultiArgMorph.prototype.setMaxSlots = function (maxSlots) {
    this.maxInputs = +maxSlots;

    // special case: if maxSlots equals the input group size
    // expand and collapse the group inputs one by one
    // otherwise group-wise
    if (this.slotSpec instanceof Array) { // input group
        if (this.slotSpec.length === this.maxInputs) {
            this.groupInputs = 1;
        } else {
            this.groupInputs = this.slotSpec.length;
        }
    }
};

MultiArgMorph.prototype.setChoices = function (dict, readonly) {
    // externally specify choices and read-only status,
    // used for custom blocks
    this.inputs().forEach(subslot => {
        if (subslot instanceof InputSlotMorph && !subslot.isUnevaluated) {
            subslot.setChoices(dict, readonly);
        }
    });
};

// MultiArgMorph defaults:

MultiArgMorph.prototype.setContents = function (anArray) {
    var inputs = this.inputs(), i;

    if (!(anArray instanceof Array) && this.slotSpec === '%rcv') {
        // special case for migrating former SEND block inputs to
        // newer BROADCAST expansion slots for receivers
        // this can be removed once all SEND blocks have been
        // converted to v7
        anArray = [anArray];
    }

    for (i = 0; i < anArray.length; i += 1) {
        if (anArray[i] !== null && (inputs[i])) {
            inputs[i].setContents(anArray[i]);
        }
    }
};

// MultiArgMorph hiding and showing:

/*
    override the inherited behavior to recursively hide/show all
    children, so that my instances get restored correctly when
    switching back out of app mode.
*/

MultiArgMorph.prototype.hide = function () {
    this.isVisible = false;
    this.changed();
};

MultiArgMorph.prototype.show = function () {
    this.isVisible = true;
    this.changed();
};

// MultiArgMorph coloring:

MultiArgMorph.prototype.setLabelColor = function (
    textColor,
    shadowColor,
    shadowOffset
) {
    this.textColor = textColor;
    this.shadowColor = shadowColor;
    this.shadowOffset = shadowOffset;
    MultiArgMorph.uber.setLabelColor.call(
        this,
        textColor,
        shadowColor,
        shadowOffset
    );
};

// MultiArgMorph layout:

MultiArgMorph.prototype.fixLayout = function () {
    var labels, shadowColor, shadowOffset, block;
    if (this.slotSpec === '%t') {
        this.isStatic = true; // in this case I cannot be exchanged
    }
    if (this.parent) {
        labels = this.allLabels();
        this.color = this.parent.color;
        this.arrows().color = this.color;
        shadowColor = this.shadowColor ||
            this.parent.color.darker(this.labelContrast);
        block = this.parentThatIsA(BlockMorph);
        this.arrows().children[2].shadowColor = block ?
            block.color.darker(this.labelContrast)
            : shadowColor;
        if (labels.length) {
            labels.forEach(label => {
                shadowOffset = this.shadowOffset ||
                    (label ? label.shadowOffset : null);
                if (!label.shadowColor.eq(shadowColor)) {
                    label.shadowColor = shadowColor;
                    label.shadowOffset = shadowOffset;
                    label.fixLayout();
                    label.rerender();
                }
            });
        }
    }
    this.fixArrowsLayout();
    MultiArgMorph.uber.fixLayout.call(this);
    if (this.parent) {
        this.parent.fixLayout();
    }
};

MultiArgMorph.prototype.fixArrowsLayout = function () {
    var label = this.label(),
        collapseLabel = this.collapseLabel(),
        arrows = this.arrows(),
        leftArrow = arrows.children[0],
        rightArrow = arrows.children[1],
        listSymbol = arrows.children[2],
        inpCount = this.inputs().length,
        dim = new Point(rightArrow.width() / 2, rightArrow.height()),
        centerList = true;
    leftArrow.show();
    listSymbol.show();
    rightArrow.show();
    arrows.setHeight(dim.y);
    if (collapseLabel) {
        collapseLabel.hide();
    }
    if (this.isStatic) {
        listSymbol.hide();
    }
    if (inpCount < (this.minInputs + 1)) { // hide left arrow
        if (label) {
            label.hide();
        }
        leftArrow.hide();
        if (this.minInputs && this.minInputs === this.maxInputs) {
            rightArrow.hide();
        }
        if (this.isStatic) {
            arrows.setWidth(dim.x);
        } else {
            if (collapseLabel) {
                collapseLabel.show();
            }
            arrows.setWidth(dim.x * 1.3 + listSymbol.width());
            listSymbol.setCenter(arrows.center());
            listSymbol.setLeft(arrows.left());
            centerList = false;
        }
    } else if (this.is3ArgRingInHOF() && inpCount > 2) { // hide right arrow
        rightArrow.hide();
        arrows.width(dim.x);
    } else { // show both arrows
        if (label) {
            label.show();
        }
        arrows.setWidth(dim.x * 2.4 + (this.isStatic ? 0 : listSymbol.width()));
        if (this.maxInputs && inpCount > this.maxInputs - 1) {
            // hide right arrow
            rightArrow.hide();
            if (this.isStatic) {
                arrows.setWidth(dim.x);
            } else {
                arrows.setWidth(dim.x * 1.3 + listSymbol.width());
                centerList = false;
            }
        }
    }
    leftArrow.setCenter(arrows.center());
    leftArrow.setLeft(arrows.left());
    rightArrow.setCenter(arrows.center());
    rightArrow.setRight(arrows.right());
    if (centerList) {
        listSymbol.setCenter(arrows.center());
    }
    arrows.rerender();
};

MultiArgMorph.prototype.fixHolesLayout = function () {
    var pos;
    this.holes = [];
    if (this.slotSpec.includes('%cs')) {
        pos = this.position();
        this.inputs().forEach(slot => {
            if (slot instanceof CSlotMorph) {
                slot.fixHolesLayout();
                this.holes.push(
                    slot.holes[0].translateBy(slot.position().subtract(pos))
                );
            }
        });
    }
};

MultiArgMorph.prototype.refresh = function () {
    this.inputs().forEach(input => {
        input.fixLayout();
        input.rerender();
    });
};

// MultiArgMorph deleting & inserting slots:
/*
    caution, only call these methods with "primitive" inputs,
    since they don't preserve embedded blocks (yes, on purpose)
*/

MultiArgMorph.prototype.deleteSlot = function (anInput) {
    var len = this.inputs().length,
        idx = this.children.indexOf(anInput),
        block = this.parentThatIsA(BlockMorph),
        sprite = block.scriptTarget();
    if (len <= this.minInputs) {
        return;
    }
    if (this.infix) {
        if (idx === (this.children.length - 2)) { // b/c arrows
            this.removeChild(this.children[idx - 1]);
        } else {
            this.removeChild(this.children[idx + 1]);
        }
    }
    this.removeChild(anInput);
    this.fixLayout();
    sprite.recordUserEdit(
        'scripts',
        'poly slot',
        'delete',
        block.abstractBlockSpec()
    );
    if (block.isCustomBlock) {
        block.fireSlotEditedEvent(this);
    }
};

MultiArgMorph.prototype.insertNewInputBefore = function (anInput, contents) {
    var idx = this.children.indexOf(anInput),
        newPart = this.labelPart(this.slotSpec),
        block = this.parentThatIsA(BlockMorph),
        sprite = block.scriptTarget(),
        infix;
    
    if (this.maxInputs && (this.inputs().length >= this.maxInputs)) {
        return;
    }
    if (contents) {
        newPart.setContents(contents);
    }
    newPart.parent = this;
    if (this.infix) {
        infix = this.labelPart(localize(this.infix));
        infix.parent = this;
        this.children.splice(idx, 0, newPart, infix);
    } else {
        this.children.splice(idx, 0, newPart);
    }
    newPart.fixLayout();
    if (this.parent instanceof BlockMorph) {
        this.parent.fixLabelColor();
    }
    this.fixLayout();
    sprite.recordUserEdit(
        'scripts',
        'poly slot',
        'insert',
        block.abstractBlockSpec()
    );
    return newPart;
};

// MultiArgMorph arity control:

MultiArgMorph.prototype.addInput = function (contents) {
    var len = this.inputs().length,
        newPart = this.labelPart(this.slotSpecFor(len)),
        value = isNil(contents) ? this.defaultValueFor(len) : contents,
        i, name, idx, def, rcvr;

    this.addInfix();
    idx = this.children.length - 1;
    if (value !== '' && !isNil(value)) {
        newPart.setContents(value);
    } else if (this.elementSpec === '%scriptVars' ||
            this.elementSpec === '%blockVars') {
        name = '';
        i = idx;
        if (this.elementSpec === '%scriptVars') {
            // compensate for missing label element
            i += 1;
        }
        while (i > 0) {
            name = String.fromCharCode(97 + (i - 1) % 26) + name;
            i = Math.floor((i - 1) / 26);
        }
        newPart.setContents(name);
    } else if (contains(['%parms', '%ringparms'], this.elementSpec)) {
        if (this.is3ArgRingInHOF() && idx < 5) {
            newPart.setContents([
                localize('value'),
                localize('index'),
                localize('list')
            ][idx - 1]);
        } else {
            newPart.setContents('#' + idx);
        }
    } else if (this.elementSpec === '%message') {
        newPart.setContents(localize('data'));
    } else if (this.elementSpec === '%keyName') {
        newPart.setContents(localize('key'));
    }
    newPart.parent = this;
    this.children.splice(idx, 0, newPart);
    this.addPostfix();
    newPart.fixLayout();
    if (this.parent instanceof BlockMorph) {
        if (this.parent.isCustomBlock) {
            if (this.parent.isGlobal) {
                def = this.parent.definition;
            } else {
                rcvr = this.parent.scriptTarget(true);
                if (rcvr) {
                    def = rcvr.getMethod(this.parent.blockSpec);
                }
            }
            if (def && newPart instanceof InputSlotMorph &&
                !newPart.isUnevaluated
            ) {
                newPart.setChoices.apply(
                    newPart,
                    def.inputOptionsOfIdx(
                        this.parent.inputs().indexOf(this)
                    )
                );
            }
        }
        this.parent.fixLabelColor();
    }
    this.fixLayout();
    return newPart;
};

MultiArgMorph.prototype.addInfix = function () {
    var infix,
        len = this.inputs().length,
        label = this.infix ? localize(this.infix)
        : (this.labelText instanceof Array ?
            (this.slotSpec instanceof Array ?
                this.labelText[len % this.slotSpec.length]
                : this.labelText[len % this.labelText.length])
            : '');

    if (label === '' || !len || this.children.length < 2) {return; }
    infix = this.labelPart(label);
    infix.parent = this;
    this.children.splice(this.children.length - 1, 0, infix);
};

MultiArgMorph.prototype.addPostfix = function () {
    var postfix;
    if (this.labelText instanceof Array &&
        this.slotSpec instanceof Array &&
        this.inputs().length % this.slotSpec.length === 0 &&
        this.labelText.length === (this.slotSpec.length + 1)
    ) {
        postfix = this.labelPart(this.labelText[this.slotSpec.length]);
        postfix.parent = this;
        this.children.splice(this.children.length - 1, 0, postfix);
    }
};

MultiArgMorph.prototype.removePostfix = function (idx) {
    if (this.labelText instanceof Array &&
        idx % this.slotSpec.length === 0 &&
        this.labelText.length === (this.slotSpec.length + 1)
    ) {
        this.removeChild(this.children[this.children.length - 2]);
    }
};

MultiArgMorph.prototype.removeInput = function () {
    var len = this.inputs().length,
        oldPart, scripts;
    if (len > 0) {
        this.removePostfix(len);
        oldPart = this.inputs()[len - 1];
        this.removeChild(oldPart);
        if (oldPart instanceof CSlotMorph) {
            oldPart = oldPart.nestedBlock();
        }
        if (oldPart instanceof BlockMorph &&
                !(oldPart instanceof RingMorph && !oldPart.contents())) {
            scripts = this.parentThatIsA(ScriptsMorph);
            if (scripts) {
                oldPart.moveBy(10);
                scripts.add(oldPart);
            }
        }
    }
    if (this.infix ||
        (this.labelText instanceof Array && this.inputs().length)
    ) {
        if (this.children.length > (this.collapse ? 2 : 1) &&
                !(this.labelText instanceof Array &&
                    this.labelText[this.inputs().length % this.slotSpec.length]
                        === '')
        ) {
            this.removeChild(this.children[this.children.length - 2]);
        }
    }
    this.fixLayout();
};

MultiArgMorph.prototype.collapseAll = function () {
    var len = this.inputs().length,
        i;
    for (i = 0; i < len; i += 1) {
        this.removeInput();
    }
};

MultiArgMorph.prototype.expandTo = function (arity = 0) {
    // experimental in v10.2
    var len = this.inputs().length,
        i;

    arity = Math.max(arity, this.minInputs);
    if (this.maxInputs > 0) {
        arity = Math.min(arity, this.maxInputs);
    }
    if (arity > len) {
        for (i = len; i < arity; i += 1) {
            this.addInput();
        }
    } else if (arity < len) {
        for (i = len; i > arity; i -= 1) {
            this.removeInput();
        }
    }
};

MultiArgMorph.prototype.isVertical = function () {
    return contains(['%repRing', '%predRing', '%cmdRing'], this.slotSpec);
};

MultiArgMorph.prototype.is3ArgRingInHOF = function () {
    // answer true if I am embedded into a ring inside a HOF block
    // that supports 3 parameters ("item, idx, data")
    // of which there are currently only MAP, KEEP and FIND
    // and their atomic counterparts
    var ring = this.parent,
        block;
    if (ring) {
        block = ring.parent;
        if (block instanceof ReporterBlockMorph) {
            return block.inputs()[0] === ring &&
                contains(
                    [
                        'reportMap',
                        'reportAtomicMap',
                        'reportKeep',
                        'reportAtomicKeep',
                        'reportFindFirst',
                        'reportAtomicFindFirst'
                    ],
                    block.selector
                );
        }
    }
    return false;
};

MultiArgMorph.prototype.slotSpecFor = function (index) {
    return this.slotSpec instanceof Array ?
        this.slotSpec[index % this.slotSpec.length]
        : this.slotSpec;
};

MultiArgMorph.prototype.defaultValueFor = function (index) {
    var dta = this.defaultValueDataFor(this.slotSpec === '%adt' ? 0 : index);
    return this.parentThatIsA(BlockMorph)?.definition?.selector ?
        localize(dta) : dta;
};

MultiArgMorph.prototype.defaultValueDataFor = function (index) {
    // private - answer the raw untranslated data
    // repeat & wrap default values inside label groups
    var dflt;

    if (!this.parent || this.groupInputs > 1) {
        return this.defaultValue instanceof Array ?
            this.defaultValue[index % this.defaultValue.length]
            : this.defaultValue;
    }

    // otherwise use them just once each
    dflt = isNil(this.defaultValue) ? this.defaults
        : this.defaultValue;
    if (dflt instanceof Array) {
        return dflt[index] || '';
    }
    return index ? '' : dflt;
};

// MultiArgMorph events:

MultiArgMorph.prototype.mouseClickLeft = function (pos) {
    // prevent expansion in the palette
    // (because it can be hard or impossible to collapse again)
    var block = this.parentThatIsA(BlockMorph),
        sprite = block.scriptTarget(),
        slot;
    if (!this.parentThatIsA(ScriptsMorph)) {
        this.escalateEvent('mouseClickLeft', pos);
        return;
    }
    // if the <shift> key is pressed, repeat action 3 times
    var target = this.selectForEdit(),
        arrows = target.arrows(),
        leftArrow = arrows.children[0],
        rightArrow = arrows.children[1],
        arrowsBounds = target.arrows().bounds.expandBy(this.fontSize / 3),
        arrowsCenter = arrows.center().x,
        isExpansionClick,
        repetition = this.groupInputs *
            (target.world().currentKey === 16 ? 3 : 1),
        i;

    if (arrowsBounds.containsPoint(pos)) {
        if (leftArrow.isVisible && rightArrow.isVisible) {
            isExpansionClick = pos.x >= arrowsCenter;
        } else {
            isExpansionClick = rightArrow.isVisible;
        }
        if (isExpansionClick) { // right arrow
            if (this.infix && !this.inputs().length) {
                repetition = Math.max(repetition, 2);
            }
            for (i = 0; i < repetition; i += 1) {
                if (rightArrow.isVisible) {
                    slot = target.addInput();
                    if (this.parent?.isCustomBlock && slot.dynamicContents) {
                        slot.dynamicContents();
                    }
                }
            }
            sprite.recordUserEdit(
                'scripts',
                'poly slot',
                'expand',
                block.abstractBlockSpec()
            );
        } else { // left arrow
            if (this.infix && this.inputs().length < 3) {
                repetition = 2;
            }
            for (i = 0; i < repetition; i += 1) {
                if (leftArrow.isVisible) {
                    target.removeInput();
                }
            }
            sprite.recordUserEdit(
                'scripts',
                'poly slot',
                'collapse',
                block.abstractBlockSpec()
            );
        }
        if (block.isCustomBlock) {
            block.fireSlotEditedEvent(this);
        }
    } else {
        target.escalateEvent('mouseClickLeft', pos);
    }
};

// MultiArgMorph menu:

MultiArgMorph.prototype.userMenu = function () {
    var menu = new MenuMorph(this),
        block = this.parentThatIsA(BlockMorph),
        key = '';
    if (!StageMorph.prototype.enableCodeMapping) {
        return this.parent.userMenu();
    }
    if (block) {
        if (block instanceof RingMorph) {
            key = 'parms_';
        } else if (block.selector === 'doDeclareVariables') {
            key = 'tempvars_';
        }
    }
    menu.addItem(
        'code list mapping...',
        () => this.mapCodeList(key)
    );
    menu.addItem(
        'code item mapping...',
        () => this.mapCodeItem(key)
    );
    menu.addItem(
        'code delimiter mapping...',
        () => this.mapCodeDelimiter(key)
    );
    return menu;
};

// MultiArgMorph code mapping

/*
    code mapping lets you use blocks to generate arbitrary text-based
    source code that can be exported and compiled / embedded elsewhere,
    it's not part of Snap's evaluator and not needed for Snap itself
*/

MultiArgMorph.prototype.mapCodeDelimiter = function (key) {
    this.mapToCode(key + 'delim', 'list item delimiter');
};

MultiArgMorph.prototype.mapCodeList = function (key) {
    this.mapToCode(key + 'list', 'list contents <#1>');
};

MultiArgMorph.prototype.mapCodeItem = function (key) {
    this.mapToCode(key + 'item', 'list item <#1>');
};

MultiArgMorph.prototype.mapToCode = function (key, label) {
    // private - open a dialog box letting the user map code via the GUI
    new DialogBoxMorph(
        this,
        code => StageMorph.prototype.codeMappings[key] = code,
        this
    ).promptCode(
        'Code mapping - ' + label,
        StageMorph.prototype.codeMappings[key] || '',
        this.world()
    );
};

MultiArgMorph.prototype.mappedCode = function (definitions) {
    var block = this.parentThatIsA(BlockMorph),
        key = '',
        code,
        items = '',
        itemCode,
        delim,
        count = 0,
        parts = [];

    if (block) {
        if (block instanceof RingMorph) {
            key = 'parms_';
        } else if (block.selector === 'doDeclareVariables') {
            key = 'tempvars_';
        }
    }

    code = StageMorph.prototype.codeMappings[key + 'list'] || '<#1>';
    itemCode = StageMorph.prototype.codeMappings[key + 'item'] || '<#1>';
    delim = StageMorph.prototype.codeMappings[key + 'delim'] || ' ';

    this.inputs().forEach(input =>
        parts.push(itemCode.replace(/<#1>/g, input.mappedCode(definitions)))
    );
    parts.forEach(part => {
        if (count) {
            items += delim;
        }
        items += part;
        count += 1;
    });
    code = code.replace(/<#1>/g, items);
    return code;
};

// MultiArgMorph arity evaluating:

MultiArgMorph.prototype.evaluate = function () {
    // this is usually overridden by the interpreter. This method is only
    // called (and needed) for the variables menu.

    var result = [];
    this.inputs().forEach(slot =>
        result.push(slot.evaluate())
    );
    return result;
};

MultiArgMorph.prototype.isEmptySlot = function () {
    return this.canBeEmpty ? this.inputs().length === 0 : false;
};

MultiArgMorph.prototype.matches = function (typestring) {
    return ['list', 'any'].includes(typestring);
};

// MultiArgMorph op-sequence analysis

MultiArgMorph.prototype.unwind = BlockMorph.prototype.unwind;
MultiArgMorph.prototype.unwindAfter = BlockMorph.prototype.unwindAfter;
