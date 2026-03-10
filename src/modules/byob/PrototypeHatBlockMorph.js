// PrototypeHatBlockMorph /////////////////////////////////////////////

// PrototypeHatBlockMorph inherits from HatBlockMorph:

PrototypeHatBlockMorph.prototype = new HatBlockMorph();
PrototypeHatBlockMorph.prototype.constructor = PrototypeHatBlockMorph;
PrototypeHatBlockMorph.uber = HatBlockMorph.prototype;

// PrototypeHatBlockMorph instance creation:

export function PrototypeHatBlockMorph(definition) {
    this.init(definition);
}

PrototypeHatBlockMorph.prototype.init = function (definition) {
    var proto = definition.prototypeInstance(),
        vars;

    this.definition = definition;

    // additional attributes to store edited data
    this.blockCategory = definition ? definition.category : null;
    this.type = definition ? definition.type : null;
    this.isHelper = definition ? definition.isHelper : false;
    this.blockSelector = definition && definition.isGlobal ?
        definition.selector : null;

    // init inherited stuff
    HatBlockMorph.uber.init.call(this);
    this.reports = definition ? definition.reports : null;
    this.enforceTypes = definition ? definition.enforceTypes : false;
    this.color = SpriteMorph.prototype.blockColor.control;
    this.category = 'control';
    this.add(proto);
    if (definition.variableNames.length) {
        vars = this.labelPart('%blockVars');
        this.add(this.labelPart('%br'));
        this.add(vars);
        definition.variableNames.forEach(name =>
            vars.addInput(name)
        );
    }
    proto.refreshPrototypeSlotTypes(); // show slot type indicators
    this.fixLayout();
    proto.fixBlockColor(this, true);
};

PrototypeHatBlockMorph.prototype.mouseClickLeft = function () {
    // relay the mouse click to my prototype block to
    // pop-up a Block Dialog, unless the shift key
    // is pressed, in which case initiate keyboard
    // editing support

    if (this.world().currentKey === 16) { // shift-clicked
        return this.focus();
    }
    this.parts()[0].mouseClickLeft();
};

PrototypeHatBlockMorph.prototype.userMenu = function () {
    return this.parts()[0].userMenu();
};

PrototypeHatBlockMorph.prototype.exportBlockDefinition =
    CustomCommandBlockMorph.prototype.exportBlockDefinition;

// PrototypeHatBlockMorph zebra coloring

PrototypeHatBlockMorph.prototype.fixBlockColor = function (
    nearestBlock,
    isForced
) {
    var nearest = this.parts()[0] || nearestBlock;

    if (!this.zebraContrast && !isForced) {
        return;
    }
    if (!this.zebraContrast && isForced) {
        return this.forceNormalColoring();
    }

    if (nearest.category === this.category) {
        if (nearest.color.eq(this.color)) {
            this.alternateBlockColor();
        }
    } else if (this.category && !this.color.eq(
            SpriteMorph.prototype.blockColorFor(this.category)
        )) {
        this.alternateBlockColor();
    }
    if (isForced) {
        this.fixChildrensBlockColor(true);
    }
};

// PrototypeHatBlockMorph block instance variables

PrototypeHatBlockMorph.prototype.variableNames = function (choice) {
    var parts = this.parts();
    if (parts.length < 3) {return []; }
    return parts[2].evaluate();
};

PrototypeHatBlockMorph.prototype.enableBlockVars = function (choice) {
    var prot = this.parts()[0];
    if (choice === false) {
        this.setSpec('%s', true);
    } else {
        this.setSpec('%s %br %blockVars', true);
    }
    this.replaceInput(this.parts()[0], prot);
    this.spec = null;
};

// PrototypeHatBlockMorph specifying a return data type for reporters

PrototypeHatBlockMorph.prototype.editReportType = function () {
    var block = this.definition.blockInstance();
    block.addShadow(new Point(3, 3));

    new DialogBoxMorph(
        this,
        str => this.reports = str,
        this
    ).prompt(
        "Return Data Type",
        this.reports || '',
        this.world(),
        block.doWithAlpha(1, () => block.fullImage()),
        // this.selectorMenu
        InputSlotMorph.prototype.typesMenu
    );
};

// PrototypeHatBlockMorph overloading a primitive with a custom block

PrototypeHatBlockMorph.prototype.editSelector = function () {
    var block = this.definition.blockInstance();
    block.addShadow(new Point(3, 3));

    new DialogBoxMorph(
        this,
        str => this.blockSelector = str,
        this
    ).prompt(
        "Selector",
        this.blockSelector || '',
        this.world(),
        block.doWithAlpha(1, () => block.fullImage()),
        this.selectorMenu
    );
};

PrototypeHatBlockMorph.prototype.selectorMenu = function () {
    var lst = [];
    Object.keys(SpriteMorph.prototype.blocks).forEach(sel => {
        var block = SpriteMorph.prototype.blockForSelector(sel);
        if (!isNil(block) &&
                !(block instanceof HatBlockMorph) &&
                !(block instanceof RingMorph)) {
            block.addShadow(new Point(3, 3));
            lst.push([
                [block.doWithAlpha(1, () => block.fullImage()), sel],
                sel
            ]);
        }
    });
    return lst;
};

PrototypeHatBlockMorph.prototype.blockSequence = function () {
    // override my inherited method so that I am not part of my sequence
    var result;
    result = HatBlockMorph.uber.blockSequence.call(this);
    result.shift();
    return result;
};
