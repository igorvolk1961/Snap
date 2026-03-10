// TemplateSlotMorph ///////////////////////////////////////////////////

/*
    I am a reporter block template sitting on a pedestal.
    My block spec is

    %t        - template

    evaluate returns the embedded reporter template's label string
*/

// TemplateSlotMorph inherits from ArgMorph:

TemplateSlotMorph.prototype = new ArgMorph();
TemplateSlotMorph.prototype.constructor = TemplateSlotMorph;
TemplateSlotMorph.uber = ArgMorph.prototype;

// TemplateSlotMorph instance creation:

export function TemplateSlotMorph(name) {
    this.init(name);
}

TemplateSlotMorph.prototype.init = function (name) {
    var template = new ReporterBlockMorph();
    this.labelString = name || '';
    template.isDraggable = false;
    template.isTemplate = true;
    if (modules.objects !== undefined) {
        template.color = SpriteMorph.prototype.blockColor.variables;
        template.category = 'variables';
    } else {
        template.color = new Color(243, 118, 29);
        template.category = null;
    }
    template.setSpec(this.labelString);
    template.selector = 'reportGetVar';
    template.reports = 'any';
    TemplateSlotMorph.uber.init.call(this);
    this.add(template);
    this.fixLayout();
    this.isDraggable = false;
    this.isStatic = true; // I cannot be exchanged
};

// TemplateSlotMorph accessing:

TemplateSlotMorph.prototype.getSpec = function () {
    return '%t';
};

TemplateSlotMorph.prototype.template = function () {
    return this.children[0];
};

TemplateSlotMorph.prototype.contents = function () {
    return this.template().blockSpec;
};

TemplateSlotMorph.prototype.setContents = function (aString) {
    var tmp = this.template();
    tmp.setSpec(aString instanceof Array? localize(aString[0]) : aString);
    tmp.fixBlockColor(); // fix zebra coloring
    tmp.fixLabelColor();
};

// TemplateSlotMorph evaluating:

TemplateSlotMorph.prototype.evaluate = function () {
    return this.contents();
};

// TemplateSlotMorph layout:

TemplateSlotMorph.prototype.fixLayout = function () {
    var template = this.template();
    this.bounds.setExtent(template.extent().add(this.edge * 2 + 2));
    template.setPosition(this.position().add(this.edge + 1));
    if (this.parent) {
        if (this.parent.fixLayout) {
            this.parent.fixLayout();
        }
    }
};

// TemplateSlotMorph drop behavior:

TemplateSlotMorph.prototype.wantsDropOf = function (aMorph) {
    return aMorph.selector === 'reportGetVar';
};

TemplateSlotMorph.prototype.reactToDropOf = function (droppedMorph) {
    if (droppedMorph.selector === 'reportGetVar') {
        droppedMorph.destroy();
    }
};

// TemplateSlotMorph visualizing scope:

TemplateSlotMorph.prototype.mouseEnter = function () {
    if (Process.prototype.enableSingleStepping) {
        this.flashScope();
    }
};

TemplateSlotMorph.prototype.mouseLeave = function () {
    if (Process.prototype.enableSingleStepping) {
        this.unflashScope();
    }
};

TemplateSlotMorph.prototype.flashScope = function () {
    var tmp = this.template(),
        scope = tmp.fullScopeFor(tmp.blockSpec, true),
        clr = this.activeHighlight.darker();
    scope.forEach(elem => elem.flash(clr));
};

TemplateSlotMorph.prototype.unflashScope = function () {
    var tmp = this.template(),
        scope = tmp.fullScopeFor(tmp.blockSpec, true);
    scope.forEach(elem => elem.unflash());
};

// TemplateSlotMorph drawing:

TemplateSlotMorph.prototype.render = function (ctx) {
    if (this.parent instanceof Morph) {
        this.color = this.parent.color.copy();
    }
    BlockMorph.prototype.render.call(this, ctx);
};

TemplateSlotMorph.prototype.outlinePath =
    ReporterBlockMorph.prototype.outlinePathOval;

TemplateSlotMorph.prototype.outlinePath =
    ReporterBlockMorph.prototype.outlinePathOval;

TemplateSlotMorph.prototype.drawEdges = ReporterBlockMorph
    .prototype.drawEdgesOval;

TemplateSlotMorph.prototype.hasLocationPin = function () {
    return false;
};

TemplateSlotMorph.prototype.isRuleHat = function () {
    return false;
};

TemplateSlotMorph.prototype.cSlots = function () {
    return [];
};

// TemplateSlotMorph single-stepping

TemplateSlotMorph.prototype.flash = function (aColor) {
    this.template().flash(aColor);
};

TemplateSlotMorph.prototype.unflash = function () {
    this.template().unflash();
};

// TemplateSlotMorph dynamic, user-scriptable contents

TemplateSlotMorph.prototype.dynamicContents =
    InputSlotMorph.prototype.dynamicContents;

TemplateSlotMorph.prototype.dynamicMenu = function () {
    var tmp = this.template(),
        block = this.parentThatIsA(BlockMorph),
        rcvr = block.scriptTarget(),
        def = block.isGlobal ? block.definition
            : rcvr.getMethod(block.blockSpec),
        names = def.inputNames(),
        inputName = names[block.inputs().indexOf(
            this.parent instanceof MultiArgMorph ? this.parent : this
        )],
        script = detect(def.scripts, each =>
            each.selector === 'receiveSlotEvent' &&
                each.inputs()[0].evaluate() === inputName &&
                each.inputs()[1].evaluateOption() === 'menu'),
        stage = rcvr.parentThatIsA(StageMorph),
        isTxtOrNum = dta => isString(dta) || parseFloat(dta) === +dta,
        vars, ask, show, format;

    ask = () =>
    new DialogBoxMorph(
        tmp,
        tmp.userSetSpec,
        tmp
    ).prompt(
        "Script variable name",
        tmp.blockSpec,
        tmp.world()
    );

    format = list => {
        var dict = {};
        if (!(list instanceof List)) {
            return dict;
        }
        list.map(item => {
            var key, val;
            if (item instanceof List && item.length() === 2) {
                key = item.at(1);
                val = item.at(2);
                if (isTxtOrNum(key)) {
                    if (val instanceof List) {
                        dict[key.toString()] = format(val);
                    } else if (isTxtOrNum(val)) {
                        dict[key.toString()] = val.toString();
                    }
                }
            } else if (isTxtOrNum(item)) {
                dict[item.toString()] = item.toString();
            }
        });
        return dict;
    };

    show = (result = new List()) => {
        var menu = this.menuFromDict(format(result), true); // no empty choice
        if (!menu) { // has already happened
            return;
        }
        if (menu.items.length > 0) {
            menu.addLine();
            menu.addItem('rename...', ask);
            menu.popup(this.world(), this.bottomLeft());
        } else {
            ask();
        }

    };

    if (!script) {return show(); }

    // fully evaluate the block's inputs, including embedded reporters, if any
    vars = new InputList(block, names);

    // evaluate the script that makes the menu
    stage.threads.startProcess(
        script,
        rcvr,
        null, // threadsafe
        null, // export result
        show, // callback
        null, // clicked
        true, // right away
        null, // atomic
        vars,
        null,
        null,
        true // silent variable reference - dynamic user-scripted widgets
    );
};

TemplateSlotMorph.prototype.menuFromDict =
    InputSlotMorph.prototype.menuFromDict;

TemplateSlotMorph.prototype.userSetContents =
    TemplateSlotMorph.prototype.setContents;
