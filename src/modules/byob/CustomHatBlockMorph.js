// CustomHatBlockMorph ////////////////////////////////////////////

// CustomHatBlockMorph inherits from HatBlockMorph:

CustomHatBlockMorph.prototype = new HatBlockMorph();
CustomHatBlockMorph.prototype.constructor = CustomHatBlockMorph;
CustomHatBlockMorph.uber = HatBlockMorph.prototype;

// CustomHatBlockMorph shared settings:

CustomHatBlockMorph.prototype.isCustomBlock = true;

// CustomHatBlockMorph instance creation:

export function CustomHatBlockMorph(definition, isProto) {
    this.init(definition, isProto);
}

CustomHatBlockMorph.prototype.init = function (definition, isProto) {
    this.definition = definition; // mandatory
    this.semanticSpec = '';
    this.isGlobal = definition ? definition.isGlobal : false;
    this.isPrototype = isProto || false; // optional

    // additional property for custom hat blocks
    this.semantics = null; // "event" (default) or "rule"

    CustomCommandBlockMorph.uber.init.call(this);
    if (isProto) {
        this.isTemplate = true;
    }
    this.category = definition.category;
    this.selector = definition.primitive || 'evaluateCustomBlock';
    this.variables = null;
	this.storedTranslations = null; // transient - only for "wishes"
    this.initializeVariables(definition.variableNames);
    if (definition) { // needed for de-serializing
        this.refresh();
    }
};

CustomHatBlockMorph.prototype.initializeVariables =
    CustomCommandBlockMorph.prototype.initializeVariables;

CustomHatBlockMorph.prototype.reactToTemplateCopy =
    CustomCommandBlockMorph.prototype.reactToTemplateCopy;

CustomHatBlockMorph.prototype.refresh = function (aDefinition, offset) {
    var def = aDefinition || this.definition;
    this.semantics = def.semantics || null;
    CustomCommandBlockMorph.prototype.refresh.call(this, aDefinition, offset);
    this.changed();
};

CustomHatBlockMorph.prototype.isRuleHat = function () {
    return !!this.semantics; // currently either "rule" or null for "event"
};

CustomHatBlockMorph.prototype.mouseClickLeft = function () {
    if (!this.isPrototype) {
        return CustomHatBlockMorph.uber.mouseClickLeft.call(this);
    }
    this.edit();
};

CustomHatBlockMorph.prototype.placeHolder =
    CustomCommandBlockMorph.prototype.placeHolder;

CustomHatBlockMorph.prototype.parseSpec =
    CustomCommandBlockMorph.prototype.parseSpec;

CustomHatBlockMorph.prototype.edit =
    CustomCommandBlockMorph.prototype.edit;

CustomHatBlockMorph.prototype.labelPart =
    CustomCommandBlockMorph.prototype.labelPart;

CustomHatBlockMorph.prototype.upvarFragmentNames =
    CustomCommandBlockMorph.prototype.upvarFragmentNames;

CustomHatBlockMorph.prototype.upvarFragmentName
    = CustomCommandBlockMorph.prototype.upvarFragmentName;

CustomHatBlockMorph.prototype.inputFragmentNames
    = CustomCommandBlockMorph.prototype.inputFragmentNames;

CustomHatBlockMorph.prototype.specFromFragments
    = CustomCommandBlockMorph.prototype.specFromFragments;

CustomHatBlockMorph.prototype.blockSpecFromFragments
    = CustomCommandBlockMorph.prototype.blockSpecFromFragments;

CustomHatBlockMorph.prototype.declarationsFromFragments
    = CustomCommandBlockMorph.prototype.declarationsFromFragments;

CustomHatBlockMorph.prototype.refreshPrototype
    = CustomCommandBlockMorph.prototype.refreshPrototype;

CustomHatBlockMorph.prototype.refreshPrototypeSlotTypes
    = CustomCommandBlockMorph.prototype.refreshPrototypeSlotTypes;

CustomHatBlockMorph.prototype.restoreInputs
    = CustomCommandBlockMorph.prototype.restoreInputs;

CustomHatBlockMorph.prototype.refreshDefaults
    = CustomCommandBlockMorph.prototype.refreshDefaults;

CustomHatBlockMorph.prototype.isInUse
    = CustomCommandBlockMorph.prototype.isInUse;

CustomHatBlockMorph.prototype.attachTargets
    = CustomCommandBlockMorph.prototype.attachTargets;

// CustomHatBlockMorph menu:

CustomHatBlockMorph.prototype.userMenu
    = CustomCommandBlockMorph.prototype.userMenu;

CustomHatBlockMorph.prototype.moveInPalette =
    CustomCommandBlockMorph.prototype.moveInPalette;

CustomHatBlockMorph.prototype.duplicateBlockDefinition
    = CustomCommandBlockMorph.prototype.duplicateBlockDefinition;

CustomHatBlockMorph.prototype.deleteBlockDefinition
    = CustomCommandBlockMorph.prototype.deleteBlockDefinition;

CustomHatBlockMorph.prototype.exportBlockDefinition
    = CustomCommandBlockMorph.prototype.exportBlockDefinition;

// CustomHatBlockMorph events:

CustomHatBlockMorph.prototype.fireSlotEditedEvent =
    CustomCommandBlockMorph.prototype.fireSlotEditedEvent;

// CustomHatBlockMorph accessing slots by their name

CustomHatBlockMorph.prototype.inputSlotNamed =
    CustomCommandBlockMorph.prototype.inputSlotNamed;

// hover help - commented out for now
/*
CustomHatBlockMorph.prototype.mouseEnter
    = CustomCommandBlockMorph.prototype.mouseEnter;

CustomHatBlockMorph.prototype.mouseLeave
    = CustomCommandBlockMorph.prototype.mouseLeave;
*/

// CustomHatBlockMorph bubble help:

CustomHatBlockMorph.prototype.bubbleHelp
    = CustomCommandBlockMorph.prototype.bubbleHelp;

CustomHatBlockMorph.prototype.popUpbubbleHelp
    = CustomCommandBlockMorph.prototype.popUpbubbleHelp;

// CustomHatBlockMorph relabelling

CustomHatBlockMorph.prototype.relabel
    = CustomCommandBlockMorph.prototype.relabel;

CustomHatBlockMorph.prototype.alternatives
    = CustomCommandBlockMorph.prototype.alternatives;

// CustomHatBlockMorph syntax analysis

CustomHatBlockMorph.prototype.reify = BlockMorph.prototype.reify;
