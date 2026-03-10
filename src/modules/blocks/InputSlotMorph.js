// InputSlotMorph //////////////////////////////////////////////////////

/*
    I am an editable text input slot. I can be either rectangular or
    rounded, and can have an optional drop-down menu. If I'm set to
    read-only I must have a drop-down menu and will assume a darker
    shade of my parent's color.

    my most important public attributes and accessors are:

    setContents(str/float)    - display the argument (string or float)
    contents().text           - get the displayed string
    choices                   - a key/value list for my optional drop-down
    isReadOnly                - governs whether I am editable or not
    isNumeric                 - governs my outer shape (round or rect)

    my block specs are:

    %s        - string input, rectangular
    %n        - numerical input, semi-circular vertical edges
    %anyUE    - any unevaluated

    evaluate() returns my displayed string, cast to float if I'm numerical

    there are also a number of specialized drop-down menu presets, refer
    to BlockMorph for details.
*/

// InputSlotMorph inherits from ArgMorph:

InputSlotMorph.prototype = new ArgMorph();
InputSlotMorph.prototype.constructor = InputSlotMorph;
InputSlotMorph.uber = ArgMorph.prototype;

// InputSlotMorph instance creation:

export function InputSlotMorph(text, isNumeric, choiceDict, isReadOnly) {
    this.init(text, isNumeric, choiceDict, isReadOnly);
}

InputSlotMorph.prototype.init = function (
    text,
    isNumeric,
    choiceDict,
    isReadOnly
) {
    var contents = new InputSlotStringMorph(''),
        arrow = new ArrowMorph(
            'down',
            0,
            Math.max(Math.floor(this.fontSize / 6), 1),
            BLACK,
            true
        );

    contents.fontSize = this.fontSize;
    contents.isShowingBlanks = true;

	this.selectedBlock = null;
    this.symbol = null;

    this.isUnevaluated = false;
    this.choices = choiceDict || null; // object, function or selector
    this.oldContentsExtent = contents.extent();
    this.isNumeric = isNumeric || false;
    this.evaluateAsString = false; // special case for RANDOM NUMBER reporter
    this.isAlphanumeric = false; // temporary override for allowing text
    this.isReadOnly = isReadOnly || false;
    this.minWidth = 0; // can be chaged for text-type inputs ("landscape")
    this.constant = null;
    this.onSetContents = null;

    InputSlotMorph.uber.init.call(this, null, true);
    this.color = WHITE;
    this.add(contents);
    this.add(arrow);
    contents.isEditable = true;
    contents.isDraggable = false;
    contents.enableSelecting();
    this.setContents(text);
};

// InputSlotMorph accessing:

InputSlotMorph.prototype.getSpec = function () {
    if (this.isUnevaluated) {
        return '%anyUE';
    }
    if (this.isNumeric) {
        return '%n';
    }
    return '%s'; // default
};

InputSlotMorph.prototype.contents = function () {
    return detect(
        this.children,
        child => child instanceof StringMorph
    );
};

InputSlotMorph.prototype.arrow = function () {
    return detect(
        this.children,
        child => child instanceof ArrowMorph
    );
};

InputSlotMorph.prototype.setContents = function (data) {
	// data can be a String, Float, or "wish" Block
    var cnts = this.contents(),
        dta = data,
        isConstant = dta instanceof Array,
        block;

	if (this.selectedBlock) {
   		this.selectedBlock = null;
	}
	if (this.symbol) {
        this.symbol.destroy();
   		this.symbol = null;
	}

    if (isConstant) {
        // migrate old "any" constants
        if (dta[0] === 'any') {
            dta[0] = 'random';
        }
        if (dta[0] === '__shout__go__') {
            this.symbol = this.labelPart('$greenflag');
            this.add(this.symbol);
            dta = '';
        } else {
            dta = localize(dta[0]);
            cnts.isItalic = !this.isReadOnly;
        }
    } else if (dta instanceof BlockMorph) {
    	this.selectedBlock = dta;
      	dta = ''; // make sure the contents text emptied
    } else {
        cnts.isItalic = false;
        /*
        // assume dta is a localizable choice if it's a key in my choices
        if (!isNil(this.choices) && this.choices[dta] instanceof Array) {
            return this.setContents(this.choices[dta]);
        }
        */
    }
    cnts.text = dta;
    if (isNil(dta)) {
        cnts.text = '';
    } else if (dta.toString) {
        cnts.text = dta.toString();
    }
    if (this.isReadOnly && !MorphicPreferences.isFlat) {
        cnts.shadowOffset = new Point(1, 1); // correct initial dimensions
    }
    cnts.fixLayout();

    // remember the constant, if any
    this.constant = isConstant ? data : null;

    // adjust to zebra coloring:
    if (this.isReadOnly) {
        block = this.parentThatIsA(BlockMorph); // could be inside a multi-arg
        if (block) {
            block.fixLabelColor();
        }
    }

    // run onSetContents if any
    if (this.onSetContents) {
        this[this.onSetContents](data);
    }
};

InputSlotMorph.prototype.userSetContents = function (aStringOrFloat) {
    // enable copy-on-edit for inherited scripts
    var block = this.parentThatIsA(BlockMorph),
        trgt = block.scriptTarget(true);
    this.selectForEdit().setContents(aStringOrFloat);
    if (trgt && !block.isTemplate) {
        trgt.recordUserEdit(
            'scripts',
            'input slot',
            'set',
            block.abstractBlockSpec(),
            aStringOrFloat
        );
    }
    this.reactToEdit();
};

// InputSlotMorph drop-down menu:

InputSlotMorph.prototype.dropDownMenu = function (enableKeyboard) {
    var menu;
    if (this.choices === 'dynamicMenu') {
        return this.dynamicMenu(null, enableKeyboard);
    }
    menu = this.menuFromDict(this.choices, null, enableKeyboard);
    if (!menu) { // has already happened
        return;
    }
    if (menu.items.length > 0) {
        if (enableKeyboard) {
            menu.popup(this.world(), this.bottomLeft());
            menu.getFocus();
        } else {
            menu.popUpAtHand(this.world());
        }
    }
};

InputSlotMorph.prototype.menuFromDict = function (
    choices,
    noEmptyOption,
    enableKeyboard)
{
    var key, dial, flag,
    	myself = this,
        selector,
        block = this.parentThatIsA(BlockMorph),
        trgt = block.scriptTarget(true),
        menu = new MenuMorph(
            this.userSetContents,
            null,
            this,
            this.fontSize
        );

	function update(num) {
    	myself.setContents(num);
        myself.reactToSliderEdit();
        if (trgt && !block.isTemplate) {
            trgt.recordUserEdit(
                'scripts',
                'input slot',
                'set choice',
                block.abstractBlockSpec(),
                num
            );
        }
 	}

    function getImg(block) {
        return () => block.fullImage();
    }

    if (choices instanceof Function) {
        if (!Process.prototype.enableJS) {
            menu.addItem('JavaScript extensions for Snap!\nare turned off');
            return menu;
        }
        choices = choices.call(this);
    } else if (isString(choices)) {
        if (choices.indexOf('ext_') === 0) {
            selector = choices.slice(4);
            choices = SnapExtensions.menus.get(selector);
            if (choices) {
                choices = choices.call(this);
            } else {
                menu.addItem('cannot find extension menu "' + selector + '"');
                return menu;
            }
        } else {
            choices = this[choices]();
        }
        if (!choices) { // menu has already happened
            return;
        }
    }
    if (!noEmptyOption) {
        menu.addItem(' ', null);
    }
    for (key in choices) {
        if (Object.prototype.hasOwnProperty.call(choices, key)) {
            if (key[0] && key[0].split('').every(c => c === '~')) {
                menu.addLine();
            } else if (key.indexOf('§_def') === 0) {
                menu.addItem(
                    this.doWithAlpha(1, getImg(choices[key])),
                    choices[key]
                );
            } else if (key.indexOf('§_dir') === 0) {
			    dial = new DialMorph();
    			dial.rootForGrab = function () {return this; };
    			dial.target = this;
       			dial.action = update;
       			dial.fillColor = this.parent.color;
          		dial.setRadius(this.fontSize * 3);
				dial.setValue(+this.evaluate(), false, true);
       			menu.addLine();
			    menu.items.push(dial);
            	menu.addLine();
            } else if (key.indexOf('§_angle') === 0) {
			    dial = new DialMorph();
                dial.bearings = 'math';
    			dial.rootForGrab = function () {return this; };
    			dial.target = this;
       			dial.action = update;
       			dial.fillColor = this.parent.color;
          		dial.setRadius(this.fontSize * 3);
				dial.setValue(+this.evaluate(), false, true);
       			menu.addLine();
			    menu.items.push(dial);
            	menu.addLine();
            } else if (key.indexOf('§_') === 0) {
                // prefixing a key with '§_' only makes the menu item
                // appear when the user holds down the shift-key
                // use with care because mobile devices might only
                // have a "soft" keyboard that isn't always there
                if (this.world().currentKey === 16) { // shift
                    menu.addItem(
                        key.slice(2),
                        choices[key],
                        null, // hint
                        null, // color
                        null, // bold
                        true, // italic
                        null, // doubleClickAction
                        null, // shortcut
                        !(choices[key] instanceof Array) &&
                            typeof choices[key] !== 'function' // verbatim?
                    );
                }
            } else if (key === '__shout__go__') {
                // show the green flag symbol
                flag = new SymbolMorph('flag');
                flag.size = this.fontSize * 1.5;
                flag.setColor(new Color(0, 200, 0));
                flag.fixLayout();
                menu.addItem(flag, ['__shout__go__']);
            } else if (choices[key] instanceof Object &&
                    !(choices[key] instanceof Array) &&
                    (typeof choices[key] !== 'function')) {
                menu.addMenu(
                    key,
                    this.menuFromDict(choices[key],true),
                    null,  // indicator
                    true   // verbatim? - don't translate
                );
            } else if (choices[key] instanceof Array &&
                    choices[key][0] instanceof Object &&
                    typeof choices[key][0] !== 'function') {
                menu.addMenu(
                    key,
                    this.menuFromDict(choices[key][0],true),
                    null,  // indicator
                    false  // verbatim? - do translate, if inside an array
                );
            } else {
                menu.addItem(
                    key,
                    choices[key],
                    null, // hint
                    null, // color
                    null, // bold
                    null, // italic
                    null, // doubleClickAction
                    null, // shortcut
                    !(choices[key] instanceof Array) &&
                        typeof choices[key] !== 'function' &&
                            typeof(choices[key]) !== 'number' // verbatim?
                );
            }
        }
    }
    return menu;
};

// InputSlotMorph special drop-down menus:
// Note each function returning a drop-down menu
// must accept a Boolean parameter enabling its
// access for searching

InputSlotMorph.prototype.dynamicMenu = function (searching, enableKeyboard) {
    if (searching) {return {}; }
    var block = this.parentThatIsA(BlockMorph),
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
        vars, show, format;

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
                        dict[key] = format(val);
                    } else if (isTxtOrNum(val)) {
                        dict[key] = val;
                    }
                }
            } else if (isTxtOrNum(item)) {
                dict[item] = item;
            }
        });
        return dict;
    };

    show = (result = new List()) => {
        var first = result.at(1),
            src, subslotIdx, menuIdx, menu;

        if (this.parent instanceof MultiArgMorph &&
            first instanceof List &&
            first.isEmpty()
        ) {
            subslotIdx = this.parent.inputs().indexOf(this);
            menuIdx = (subslotIdx % (result.length() - 1)) + 2;
            src = result.at(menuIdx);
        } else {
            src = result;
        }
        menu = this.menuFromDict(format(src), null, enableKeyboard);
        if (!menu) { // has already happened
            return;
        }
        if (menu.items.length > 0) {
            menu.popup(this.world(), this.bottomLeft());
            if (enableKeyboard) {
                menu.getFocus();
            }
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

InputSlotMorph.prototype.dynamicContents = function () {
    if (this.isUnevaluated) {return; }
    var block = this.parentThatIsA(BlockMorph),
        rcvr = block.scriptTarget(),
        def = block.isGlobal ? block.definition
            : rcvr.getMethod(block.blockSpec),
        names = def.inputNames(),
        inputName = names[block.inputs().indexOf(this.parent)], // multi-slot
        script = detect(def.scripts, each =>
            each.selector === 'receiveSlotEvent' &&
                each.inputs()[0].evaluate() === inputName &&
                each.inputs()[1].evaluateOption() === 'expand'),
        stage = rcvr.parentThatIsA(StageMorph),
        isTxtOrNum = dta => isString(dta) || parseFloat(dta) === +dta,
        vars, fill;

    fill = (result = new List()) => {
        if (isTxtOrNum(result)) {
            this.setContents(result);
        }
    };

    if (!script) {return; }

    // fully evaluate the block's inputs, including embedded reporters, if any
    vars = new InputList(block, names);

    // evaluate the script that reports the dynamic content
    stage.threads.startProcess(
        script,
        rcvr,
        null, // threadsafe
        null, // export result
        fill, // callback
        null, // clicked
        true, // right away
        null, // atomic
        vars,
        null,
        null,
        true // silent variable reference - dynamic user-scripted widgets
    );
};

InputSlotMorph.prototype.menuSelectorsMenu = function () {
    var blockEditor = this.parentThatIsA(BlockEditorMorph),
        dict = {};
    if (blockEditor) {
        blockEditor.prototypeSlots().forEach((value, key) => {
            if (value[2] === '§_dynamicMenu') {
                dict[key] = key;
            }
        });
    }
    return dict;
};

InputSlotMorph.prototype.inputSlotsMenu = function () {
    var blockEditor = this.parentThatIsA(BlockEditorMorph),
        dict = {};
    if (blockEditor) {
        blockEditor.prototypeSlots().forEach((value, key) => {
            let info = SyntaxElementMorph.prototype.labelParts[value[0]];
            if (value[0].startsWith('%mult') || value[0].startsWith('%group') ||
                (info && ['input', 'boolean', 'template'].includes(info.type))
            ) {
                dict[key] = key;
            }
        });
    }
    return dict;
};

InputSlotMorph.prototype.keysMenu = function () {
    return {
        'any key' : ['any key'],
        'up arrow': ['up arrow'],
        'down arrow': ['down arrow'],
        'right arrow': ['right arrow'],
        'left arrow': ['left arrow'],
        enter: ['enter'],
        space : ['space'],
        '+' : ['+'],
        '-' : ['-'],
        a : ['a'],
        b : ['b'],
        c : ['c'],
        d : ['d'],
        e : ['e'],
        f : ['f'],
        g : ['g'],
        h : ['h'],
        i : ['i'],
        j : ['j'],
        k : ['k'],
        l : ['l'],
        m : ['m'],
        n : ['n'],
        o : ['o'],
        p : ['p'],
        q : ['q'],
        r : ['r'],
        s : ['s'],
        t : ['t'],
        u : ['u'],
        v : ['v'],
        w : ['w'],
        x : ['x'],
        y : ['y'],
        z : ['z'],
        '0' : ['0'],
        '1' : ['1'],
        '2' : ['2'],
        '3' : ['3'],
        '4' : ['4'],
        '5' : ['5'],
        '6' : ['6'],
        '7' : ['7'],
        '8' : ['8'],
        '9' : ['9']
    };
};

InputSlotMorph.prototype.messagesMenu = function (searching) {
    if (searching) {return {}; }

    var dict = {},
        rcvr = this.parentThatIsA(BlockMorph).scriptTarget(),
        stage = rcvr.parentThatIsA(StageMorph),
        allNames = [];

    stage.children.concat(stage).forEach(morph => {
        if (isSnapObject(morph)) {
            morph.allMessageNames().forEach(msg => {
                if (!allNames.some(m => snapEquals(m, msg))) {
                    allNames.push(msg);
                }
            });
        }
    });
    allNames.sort().forEach(name =>
        dict[name] = name
    );
    dict.__shout__go__ = ['__shout__go__'];
    if (allNames.length > 0) {
        dict['~'] = null;
    }
    dict['new...'] = () =>
        new DialogBoxMorph(
            this,
            this.setContents,
            this
        ).prompt(
            'Message name',
            null,
            this.world()
        );
    return dict;
};

InputSlotMorph.prototype.messagesReceivedMenu = function (searching) {
    var dict = {
            '__shout__go__': ['__shout__go__'],
            'any message': ['any message']
        },
        rcvr,
        stage,
        allNames;

    if (searching) {return dict; }

    rcvr = this.parentThatIsA(BlockMorph).scriptTarget();
    stage = rcvr.parentThatIsA(StageMorph);
    allNames = [];

    stage.children.concat(stage).forEach(morph => {
        if (isSnapObject(morph)) {
            allNames = allNames.concat(morph.allMessageNames());
        }
    });
    allNames.sort().forEach(name => {
        if (name !== '__shout__go__') {
            dict[name] = name;
        }
    });
    dict['~'] = null;
    dict['new...'] = () =>
        new DialogBoxMorph(
            this,
            this.setContents,
            this
        ).prompt(
            'Message name',
            null,
            this.world()
        );
    return dict;
};

InputSlotMorph.prototype.eventsMenu = function (searching) {
    if (searching) {return {}; }
    return {__shout__go__: ['__shout__go__']};
};

InputSlotMorph.prototype.primitivesMenu = function () {
    var dict = {};
    Object.keys(SpriteMorph.prototype.blocks).toSorted().forEach(key =>
        dict[key] = key
    );
    return dict;
};

InputSlotMorph.prototype.extensionsMenu = function () {
    var dict = {},
        allNames = Array.from(SnapExtensions.primitives.keys());

    allNames.sort().forEach(name =>
        dict[name] = name
    );
    return dict;
};

InputSlotMorph.prototype.collidablesMenu = function (searching) {
    var dict = {
            'mouse-pointer' : ['mouse-pointer'],
            edge : ['edge'],
            'pen trails' : ['pen trails']
        },
        rcvr,
        stage,
        allNames;

    if (searching) {return dict; }

    rcvr = this.parentThatIsA(BlockMorph).scriptTarget();
    stage = rcvr.parentThatIsA(StageMorph);
    allNames = [];

    stage.children.forEach(morph => {
        if (morph instanceof SpriteMorph && !morph.isTemporary) {
            if (morph.name !== rcvr.name &&
                !allNames.some(n => snapEquals(n, morph.name))
            ) {
                allNames.push(morph.name);
            }
        }
    });
    if (allNames.length > 0) {
        dict['~'] = null;
        allNames.forEach(name =>
            dict[name] = name
        );
    }
    return dict;
};

InputSlotMorph.prototype.locationMenu = function (searching) {
    var dict = {
            'mouse-pointer' : ['mouse-pointer'],
            'myself' : ['myself']
        },
        rcvr,
        stage,
        allNames = [];

    if (searching) {return dict; }

    rcvr = this.parentThatIsA(BlockMorph).scriptTarget();
    stage = rcvr.parentThatIsA(StageMorph);
    allNames = [];

    stage.children.forEach(morph => {
        if (morph instanceof SpriteMorph && !morph.isTemporary) {
            if (morph.name !== rcvr.name &&
                !allNames.some(n => snapEquals(n, morph.name))
            ) {
                allNames.push(morph.name);
            }
        }
    });
    if (allNames.length > 0) {
        dict['~'] = null;
        allNames.forEach(name =>
            dict[name] = name
        );
    }
    return dict;
};

InputSlotMorph.prototype.destinationsMenu = function (searching) {
    if (searching) {
        return {
            'mouse-pointer': ['mouse-pointer'],
            center: ['center']
        };
    }

	var block = this.parentThatIsA(BlockMorph),
        dict = {},
        rcvr = this.parentThatIsA(BlockMorph).scriptTarget(),
        stage = rcvr.parentThatIsA(StageMorph),
        allNames = [];

	if (block && (block.selector !== 'reportRelationTo')) {
	    dict['random position'] = ['random position'];
 	}
	dict['mouse-pointer'] = ['mouse-pointer'];
    dict.center = ['center'];

    stage.children.forEach(morph => {
        if (morph instanceof SpriteMorph && !morph.isTemporary) {
            if (morph.name !== rcvr.name &&
                !allNames.some(n => snapEquals(n, morph.name))
            ) {
                allNames.push(morph.name);
            }
        }
    });
    if (allNames.length > 0) {
        dict['~'] = null;
        allNames.forEach(name =>
            dict[name] = name
        );
    }
    return dict;
};

InputSlotMorph.prototype.clonablesMenu = function (searching) {
    if (searching) {return {}; }

    var dict = {},
        rcvr = this.parentThatIsA(BlockMorph).scriptTarget(),
        stage = rcvr.parentThatIsA(StageMorph),
        allNames = [];

    if (rcvr instanceof SpriteMorph) {
        dict.myself = ['myself'];
    }
    stage.children.forEach(morph => {
        if (morph instanceof SpriteMorph && !morph.isTemporary) {
            if (!allNames.some(n => snapEquals(n, morph.name))) {
                allNames.push(morph.name);
            }
        }
    });
    if (allNames.length > 0) {
        dict['~'] = null;
        allNames.forEach(name =>
            dict[name] = name
        );
    }
    return dict;
};

InputSlotMorph.prototype.clonablesMenuWithTurtle = function (searching) {
    if (searching) {return {}; }

    var dict = {},
        rcvr = this.parentThatIsA(BlockMorph).scriptTarget(),
        stage = rcvr.parentThatIsA(StageMorph),
        allNames = [];

    if (rcvr instanceof SpriteMorph) {
        dict.myself = ['myself'];
    }
    dict['Turtle sprite'] = ['Turtle sprite'];
    stage.children.forEach(morph => {
        if (morph instanceof SpriteMorph && !morph.isTemporary) {
            if (!allNames.some(n => snapEquals(n, morph.name))) {
                allNames.push(morph.name);
            }
        }
    });
    if (allNames.length > 0) {
        dict['~'] = null;
        allNames.forEach(name =>
            dict[name] = name
        );
    }
    return dict;
};

InputSlotMorph.prototype.objectsMenuWithSelf = function (searching) {
    if (searching) {return {}; }
    return this.objectsMenu(false, true);
};

InputSlotMorph.prototype.surfacesMenu = function (searching) {
    // currently unused - drawing on the stage draws on the pen trails layer
    var obj = this.objectsMenu(),
        dict = {
            'pen trails' : ['pen trails']
        };
    if (searching) {return {}; }
    Object.keys(obj).forEach(key => dict[key] = obj[key]);
    return dict;
};

InputSlotMorph.prototype.objectsMenu = function (searching, includeMyself) {
    if (searching) {return {}; }

    var rcvr = this.parentThatIsA(BlockMorph).scriptTarget(),
        stage = rcvr.parentThatIsA(StageMorph),
        dict = {},
        allNames = [];

    if (includeMyself) {
        dict.myself = ['myself'];
    }
    dict[stage.name] = stage.name;
    stage.children.forEach(morph => {
        if (morph instanceof SpriteMorph && !morph.isTemporary) {
            if (!allNames.some(n => snapEquals(n, morph.name))) {
                allNames.push(morph.name);
            }
        }
    });
    if (allNames.length > 0) {
        dict['~'] = null;
        allNames.forEach(name =>
            dict[name] = name
        );
    }
    return dict;
};

InputSlotMorph.prototype.receiversMenu = function (searching) {
    var dict = {all: ['all']},
    rcvr,
    stage;

    if (searching) {return dict; }
    rcvr = this.parentThatIsA(BlockMorph).scriptTarget();
    stage = rcvr.parentThatIsA(StageMorph);
    dict['~'] = null;
    dict[stage.name] = stage.name;
    stage.children.forEach(morph => {
        if (morph instanceof SpriteMorph && !morph.isTemporary) {
            if (!Object.keys(dict).some(k => snapEquals(k, morph.name))) {
                dict[morph.name] = morph.name;
            }
        }
    });
    return dict;
};

InputSlotMorph.prototype.userEditMenu = function (searching) {
    var dict = {'anything': ['anything']},
        rcvr,
        stage;

    if (searching) {return dict; }
    rcvr = this.parentThatIsA(BlockMorph).scriptTarget();
    stage = rcvr.parentThatIsA(StageMorph);
    dict['~'] = null;
    dict[stage.name] = stage.name;
    stage.children.forEach(morph => {
        if (morph instanceof SpriteMorph && !morph.isTemporary &&
            !Object.keys(dict).some(k => snapEquals(k, morph.name))
        ) {
            dict[morph.name] = morph.name;
        }
    });
    return dict;
};

InputSlotMorph.prototype.typesMenu = function () {
    var dict = {
        number : ['number'],
        text : ['text'],
        Boolean : ['Boolean'],
        list : ['list']
    };
    if (SpriteMorph.prototype.enableFirstClass) {
        dict.sprite = ['sprite'];
        dict.stage = ['stage'];
    }
    dict.costume = ['costume'];
    dict.sound = ['sound'];
    dict.color = ['color'];
    dict.command = ['command'];
    dict.reporter = ['reporter'];
    dict.predicate = ['predicate'];
    dict.hat = ['hat'];
    dict['~'] = null;
    // the following entries are collective types and thus not unique:
    if (SpriteMorph.prototype.enableFirstClass) {
        dict.agent = ['agent'];
    }
    dict.script = ['script'];
    return dict;
};

InputSlotMorph.prototype.gettablesMenu = function () {
    var dict = {},
        nest = SpriteMorph.prototype.enableNesting,
        oop = StageMorph.prototype.enableInheritance;

    dict.neighbors = ['neighbors'];
    dict.self = ['self'];
    dict['other sprites'] = ['other sprites'];
    dict.clones = ['clones'];
    dict['other clones'] = ['other clones'];
    if (nest) {
        dict.parts = ['parts'];
        dict.anchor = ['anchor'];
    }
    dict.stage = ['stage'];
    if (oop) {
        dict.children = ['children'];
        dict.parent = ['parent'];
        dict['temporary?'] = ['temporary?'];
    }
    dict.name = ['name'];
    dict.scripts = ['scripts'];
    dict.solutions = ['solutions'];
    dict.costume = ['costume'];
    dict.costumes = ['costumes'];
    dict.sounds = ['sounds'];
    dict.blocks = ['blocks'];
    dict.categories = ['categories'];
    dict['dangling?'] = ['dangling?'];
    dict['draggable?'] = ['draggable?'];
    dict.width = ['width'];
    dict.height = ['height'];
    dict.left = ['left'];
    dict.right = ['right'];
    dict.top = ['top'];
    dict.bottom = ['bottom'];
    dict['rotation style'] = ['rotation style'];
    dict['rotation x'] = ['rotation x'];
    dict['rotation y'] = ['rotation y'];
    dict['center x'] = ['center x'];
    dict['center y'] = ['center y'];
    return dict;
};

InputSlotMorph.prototype.attributesMenu = function (searching) {
    var dict = {
            'position' : ['position'],
            'x position' : ['x position'],
            'y position' : ['y position'],
            'direction' : ['direction'],
            'costume #' : ['costume #'],
            'costume name' : ['costume name'],
            'size' : ['size'],
            'extent' : ['extent'],
            'width': ['width'],
            'height': ['height'],
            'left' : ['left'],
            'right' : ['right'],
            'top' : ['top'],
            'bottom' : ['bottom'],
            'volume' : ['volume'],
            'balance' : ['balance']
        },
        block,
        objName,
        rcvr,
        stage,
        obj,
        varNames;

    if (searching) {return dict; }

    block = this.parentThatIsA(BlockMorph);
    objName = block.inputs()[1].evaluate();
    rcvr = block.scriptTarget();
    stage = rcvr.parentThatIsA(StageMorph);
    varNames = [];

    if (objName === stage.name) {
        obj = stage;
    } else {
        obj = detect(
            stage.children,
            morph => morph.name === objName
        );
    }
    if (obj instanceof StageMorph) {
        dict = {
            'costume #' : ['costume #'],
            'costume name' : ['costume name'],
            'volume' : ['volume'],
            'balance' : ['balance'],
            'extent' : ['extent'],
            'width': ['width'],
            'height': ['height'],
            'left' : ['left'],
            'right' : ['right'],
            'top' : ['top'],
            'bottom' : ['bottom']
        };
    }
    dict['~'] = null;
    dict.variables = ['variables'];
    if (!isSnapObject(obj)) {
        dict['input names'] = ['input names'];
    }
    if (obj) {
        varNames = obj.variables.names();
        if (varNames.length > 0) {
            varNames.forEach(name =>
                dict[name] = name
            );
        }
        obj.allBlocks(true).forEach((def, i) =>
            dict['§_def' + i] = def.blockInstance(true) // include translations
        );
    }
    return dict;
};

InputSlotMorph.prototype.costumesMenu = function (searching) {
    if (searching) {return {}; }

    var block = this.parentThatIsA(BlockMorph),
        rcvr = block.scriptTarget(),
        dict,
        allNames = [];
    if (rcvr instanceof SpriteMorph) {
        dict = {Turtle : ['Turtle']};
    } else { // stage
        dict = {Empty : ['Empty']};
    }
    if (block.selector !== 'doSwitchToCostume') {
        dict.current = ['current'];
    }
    rcvr.costumes.asArray().forEach(costume => {
        if (!allNames.some(n => snapEquals(n, costume.name))) {
            allNames.push(costume.name);
        }
    });
    if (allNames.length > 0) {
        dict['~'] = null;
        allNames.forEach(name =>
            dict[name] = name
        );
    }
    return dict;
};

InputSlotMorph.prototype.soundsMenu = function (searching) {
    if (searching) {return {}; }

    var rcvr = this.parentThatIsA(BlockMorph).scriptTarget(),
        allNames = [],
        dict = {};

    rcvr.sounds.asArray().forEach(sound => {
        if (!allNames.some(n => snapEquals(n, sound.name))) {
            allNames.push(sound.name);
        }
    });
    if (allNames.length > 0) {
        allNames.sort().forEach(name =>
            dict[name] = name
        );
    }
    return dict;
};

InputSlotMorph.prototype.shadowedVariablesMenu = function (searching) {
    if (searching) {return {}; }

    var block = this.parentThatIsA(BlockMorph),
        vars,
        attribs,
        rcvr,
        dict = {};

    if (!block) {return dict; }
    rcvr = block.scriptTarget();
    if (this.parentThatIsA(RingMorph) ||
            this.topBlock().selector === 'receiveOnClone') {
    	// show own local vars and attributes, because this is likely to be
     	// inside TELL, ASK or OF or when initializing a new clone
        vars = rcvr.variables.names();
        vars.forEach(name =>
            dict[name] = name
        );
        attribs = rcvr.attributes;
        /*
        if (vars.length && attribs.length) {
            dict['~'] = null; // add line
        }
        */
        attribs.forEach(name =>
            dict[name] = [name]
        );
    } else if (rcvr && rcvr.exemplar) {
    	// only show shadowed vars and attributes
        vars = rcvr.inheritedVariableNames(true);
        vars.forEach(name =>
            dict[name] = name
        );
        attribs = rcvr.shadowedAttributes();
        /*
        if (vars.length && attribs.length) {
            dict['~'] = null; // add line
        }
        */
        attribs.forEach(name =>
            dict[name] = [name]
        );
    }
    return dict;
};

InputSlotMorph.prototype.pianoKeyboardMenu = function (searching) {
    if (searching) {return {}; }

    var menu, block, instrument;
    block = this.parentThatIsA(BlockMorph);
    if (block) {
        instrument = block.scriptTarget().instrument;
    }
    menu = new PianoMenuMorph(
        this.setContents,
        this,
        this.fontSize,
        instrument
    );
    menu.popup(this.world(), new Point(
        this.right() - (menu.width() / 2),
        this.bottom()
    ));
    menu.selectKey(Math.min(Math.max(+this.evaluate(), 0), 143));
};

InputSlotMorph.prototype.directionDialMenu = function (searching) {
    if (searching) {return {}; }
    return {'§_dir': null};
};

InputSlotMorph.prototype.angleDialMenu = function (searching) {
    if (searching) {return {}; }
    return {'§_angle': null};
};

InputSlotMorph.prototype.audioMenu = function (searching) {
    var dict = {
        'volume' : ['volume'],
        'note' : ['note'],
        'frequency' : ['frequency'],
        'samples' : ['samples'],
        'sample rate' : ['sample rate'],
        'spectrum' : ['spectrum'],
        'resolution' : ['resolution']
    };
    if (searching) {return dict; }

    if (this.world().currentKey === 16) { // shift
        dict['~'] = null;
        dict.modifier = ['modifier'];
        dict.output = ['output'];
    }
    return dict;
};

InputSlotMorph.prototype.scenesMenu = function (searching) {
    var dict = {},
        ide, scenes;
    if (!searching) {
        ide = this.parentThatIsA(IDE_Morph) ||
            this.parentThatIsA(BlockEditorMorph)
                .target.parentThatIsA(IDE_Morph);
        scenes = ide.scenes;
        if (scenes.length() > 1) {
            scenes.itemsArray().forEach(scn => {
                if (scn.name) {
                    dict[scn.name] = scn.name;
                }
            });
        }
    }
    dict['~'] = null;
    dict.next = ['next'];
    dict.previous = ['previous'];
    // dict['1 '] = 1; // trailing space needed to prevent undesired sorting
    // dict.last = ['last'];
    dict.random = ['random'];
    return dict;
};

InputSlotMorph.prototype.setChoices = function (dict, readonly) {
    // externally specify choices and read-only status,
    // used for custom blocks
    var cnts = this.contents();
    this.choices = dict;
    this.isReadOnly = readonly || false;
    if (this.parent instanceof BlockMorph) {
        this.parent.fixLabelColor();
        if (!readonly) {
            cnts.shadowOffset = ZERO;
            cnts.shadowColor = null;
            cnts.setColor(BLACK);
        }
    }
    this.fixLayout();
};

// InputSlotMorph layout:

InputSlotMorph.prototype.fixLayout = function () {
    var width, height, arrowWidth,
        contents = this.contents(),
        arrow = this.arrow(),
        tp = this.topBlock();

    contents.isNumeric = this.isNumeric && !this.isAlphanumeric;
    contents.isEditable = (!this.isReadOnly);
    if (this.isReadOnly) {
        contents.disableSelecting();
        contents.color = WHITE;
    } else {
        contents.enableSelecting();
        contents.color = BLACK;
    }

    if (this.choices) {
        arrow.setSize(fontHeight(this.fontSize));
        arrow.show();
    } else {
        arrow.hide();
    }
    arrowWidth = arrow.isVisible ? arrow.width() : 0;

	// determine slot dimensions
    if (this.selectedBlock) { // a "wish" in the OF-block's left slot
        height = this.selectedBlock.height() + this.edge * 2;
         width = this.selectedBlock.width()
            + arrowWidth
            + this.edge * 2
            + this.typeInPadding * 2;
    } else if (this.symbol) {
        this.symbol.fixLayout();
        this.symbol.setPosition(this.position().add(this.edge * 2));
        height = this.symbol.height() + this.edge * 4;
        width = this.symbol.width()
            + arrowWidth
            + this.edge * 4
            + this.typeInPadding * 2;
    } else {
        height = contents.height() + this.edge * 2; // + this.typeInPadding * 2
        if (this.isNumeric) {
            width = contents.width()
                + Math.floor(arrowWidth * 0.5)
                + height
                + this.typeInPadding * 2;
        } else {
            width = Math.max(
                contents.width()
                    + arrowWidth
                    + this.edge * 2
                    + this.typeInPadding * 2,
                contents.rawHeight ? // single vs. multi-line contents
                            contents.rawHeight() + arrowWidth
                                    : fontHeight(contents.fontSize) / 1.3
                                        + arrowWidth,
                this.minWidth // for text-type slots
            );
        }
    }
    this.bounds.setExtent(new Point(width, height));

    if (this.isNumeric) {
        contents.setPosition(new Point(
            Math.floor(height / 2),
            this.edge
        ).add(new Point(this.typeInPadding, 0)).add(this.position()));
    } else {
        contents.setPosition(new Point(
            this.edge,
            this.edge
        ).add(new Point(this.typeInPadding, 0)).add(this.position()));
    }

    if (arrow.isVisible) {
        arrow.setPosition(new Point(
            this.right() - arrowWidth - this.edge,
            contents.top() - arrowWidth / 8
        ));
    }

    if (this.parent && this.parent.fixLayout) {
        tp.fullChanged();
        this.parent.fixLayout();
        tp.fullChanged();
    }
};

// InputSlotMorph events:

InputSlotMorph.prototype.mouseDownLeft = function (pos) {
    if (this.isReadOnly || this.symbol ||
            this.arrow().bounds.containsPoint(pos)) {
        this.escalateEvent('mouseDownLeft', pos);
    } else {
        this.selectForEdit().contents().edit();
    }
};

InputSlotMorph.prototype.mouseClickLeft = function (pos) {
    if (this.arrow().bounds.containsPoint(pos)) {
        this.dropDownMenu();
    } else if (this.isReadOnly || this.symbol) {
        this.dropDownMenu();
    } else {
        this.contents().edit();
    }
};

InputSlotMorph.prototype.reactToKeystroke = function () {
    var cnts;
    if (this.constant) {
        cnts = this.contents();
        this.constant = null;
        cnts.isItalic = false;
        cnts.rerender();
    }
};

InputSlotMorph.prototype.reactToEdit = function () {
    var block = this.parentThatIsA(BlockMorph),
        trgt = block.scriptTarget(true);
    this.contents().clearSelection();
    if (trgt && !block.isTemplate) {
        trgt.recordUserEdit(
            'scripts',
            'input slot',
            'edit',
            block.abstractBlockSpec(),
            this.evaluate()
        );
    }
    if (block.isCustomBlock) {
        block.fireSlotEditedEvent(
            this.parent instanceof MultiArgMorph ? this.parent : this
        );
    }
};

InputSlotMorph.prototype.freshTextEdit = function (aStringOrTextMorph) {
    this.onNextStep = () => aStringOrTextMorph.selectAll();
};

// InputSlotMorph menu:

InputSlotMorph.prototype.slotMenu = function () {
    var menu;
    if (StageMorph.prototype.enableCodeMapping) {
        menu = new MenuMorph(this);
        if (this.isNumeric) {
            menu.addItem(
                'code number mapping...',
                'mapNumberToCode'
            );
        } else {
            menu.addItem(
                'code string mapping...',
                'mapStringToCode'
            );
        }
        return menu;
    }
    return null;
};

// InputSlotMorph reacting to user choices

/*
    if selecting an option from a dropdown menu might affect the visibility
    or contents of another input slot, the methods in this section can
    offer functionality that can be specified externally by setting
    the "onSetContents" property to the name of the according method
*/

InputSlotMorph.prototype.updateEventUpvar = function (data) {
    // assumes a second multi-arg input slot to my right that is
    // either shown or hidden and collapsed based on whether
    // "any ..." is selected as choice.

    var trg = this.parent.inputs()[1];
    if (data instanceof Array && data[0].indexOf('any') === 0) {
        trg.show();
    } else {
        trg.removeInput();
        trg.hide();
    }
    this.parent.fixLayout();
};


// InputSlotMorph code mapping

/*
    code mapping lets you use blocks to generate arbitrary text-based
    source code that can be exported and compiled / embedded elsewhere,
    it's not part of Snap's evaluator and not needed for Snap itself
*/

InputSlotMorph.prototype.mapStringToCode = function () {
    // private - open a dialog box letting the user map code via the GUI
    new DialogBoxMorph(
        this,
        code => StageMorph.prototype.codeMappings.string = code,
        this
    ).promptCode(
        'Code mapping - String <#1>',
        StageMorph.prototype.codeMappings.string || '',
        this.world()
    );
};

InputSlotMorph.prototype.mapNumberToCode = function () {
    // private - open a dialog box letting the user map code via the GUI
    new DialogBoxMorph(
        this,
        code => StageMorph.prototype.codeMappings.number = code,
        this
    ).promptCode(
        'Code mapping - Number <#1>',
        StageMorph.prototype.codeMappings.number || '',
        this.world()
    );
};

InputSlotMorph.prototype.mappedCode = function () {
    var block = this.parentThatIsA(BlockMorph),
        val = this.evaluate(),
        code;

    if (this.isNumeric) {
        code = StageMorph.prototype.codeMappings.number || '<#1>';
        return code.replace(/<#1>/g, val);
    }
    if (!isNaN(+val)) {return val; }
    if (!isString(val)) {return val; }
    if (block && contains(
            ['doSetVar', 'doChangeVar', 'doShowVar', 'doHideVar'],
            block.selector
        )) {
        return val;
    }
    code = StageMorph.prototype.codeMappings.string || '<#1>';
    return code.replace(/<#1>/g, val);
};

// InputSlotMorph evaluating:

InputSlotMorph.prototype.evaluate = function () {
    // answer my contents, which can be a "wish", i.e. a block that refers to
    // another sprite's local method, or a text string. If I am numerical
    // convert that string to a number. If the conversion fails answer the
    // string (e.g. for special choices like 'random', 'all' or 'last')
    // otherwise the numerical value.
    var val, num;
 	if (this.selectedBlock) {
  		return this.selectedBlock;
  	}
    if (this.symbol) {
        if (this.symbol.name === 'flag') {
            return ['__shout__go__'];
        }
        return '';
    }
    if (this.constant) {
        return this.constant;
    }
    val = this.contents().text;
    if (this.isNumeric &&
        !this.isAlphanumeric &&
        (!this.evaluateAsString || val === '')
    ) {
        num = +val;
        if (!isNaN(num)) {
            return num;
        }
    }
    return val;
};

InputSlotMorph.prototype.evaluateOption = function () {
    var val = this.evaluate();
    return val instanceof Array ? val[0] : val;
};

InputSlotMorph.prototype.isEmptySlot = function () {
    return this.contents().text === '' && !this.selectedBlock && !this.symbol;
};

InputSlotMorph.prototype.matches = function (typestring) {
    if (this.isNumeric) {
        return ['number', 'any'].includes(typestring);
    }
    return true;
};

// InputSlotMorph single-stepping:

InputSlotMorph.prototype.flash = function (aColor) {
    // don't redraw the label b/c zebra coloring
    if (!this.cachedNormalColor) {
        this.cachedNormalColor = this.color;
        this.color = aColor || this.activeHighlight;
        this.rerender();
    }
};

InputSlotMorph.prototype.unflash = function () {
    // don't redraw the label b/c zebra coloring
    if (this.cachedNormalColor) {
        var clr = this.cachedNormalColor;
        this.cachedNormalColor = null;
        this.color = clr;
        this.rerender();
    }
};

// InputSlotMorph drawing:

InputSlotMorph.prototype.render = function (ctx) {
    var borderColor, r;

    // initialize my surface property
    if (this.cachedNormalColor) { // if flashing
        borderColor = this.color;
    } else if (this.parent) {
        borderColor = this.parent.color;
    } else {
        borderColor = new Color(120, 120, 120);
    }
    ctx.fillStyle = this.color.toString();
    if (this.isReadOnly && !this.cachedNormalColor) { // unless flashing
        ctx.fillStyle = borderColor.darker().toString();
    }

    // cache my border colors
    this.cachedClr = borderColor.toString();
    this.cachedClrBright = borderColor.lighter(this.contrast)
        .toString();
    this.cachedClrDark = borderColor.darker(this.contrast).toString();

    if (!this.isNumeric) {
        ctx.fillRect(
            this.edge,
            this.edge,
            this.width() - this.edge * 2,
            this.height() - this.edge * 2
        );
        if (!MorphicPreferences.isFlat) {
            this.drawRectBorder(ctx);
        }
    } else {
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
    }

	// draw my "wish" block, if any
	if (this.selectedBlock) {
 		ctx.drawImage(
        	this.doWithAlpha(1, () => this.selectedBlock.fullImage()),
            this.edge + this.typeInPadding,
            this.edge
        );
 	}
};

InputSlotMorph.prototype.drawRectBorder = function (ctx) {
    var shift = this.edge * 0.5,
        gradient;

    ctx.lineWidth = this.edge;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (useBlurredShadows) {
        ctx.shadowOffsetY = shift;
        ctx.shadowBlur = this.edge;
        ctx.shadowColor = this.color.darker(80).toString();
    }

    gradient = ctx.createLinearGradient(
        0,
        0,
        0,
        this.edge
    );
    gradient.addColorStop(0, this.cachedClr);
    gradient.addColorStop(1, this.cachedClrDark);
    ctx.strokeStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(this.edge, shift);
    ctx.lineTo(this.width() - this.edge - shift, shift);
    ctx.stroke();

    ctx.shadowOffsetY = 0;

    gradient = ctx.createLinearGradient(
        0,
        0,
        this.edge,
        0
    );
    gradient.addColorStop(0, this.cachedClr);
    gradient.addColorStop(1, this.cachedClrDark);
    ctx.strokeStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(shift, this.edge);
    ctx.lineTo(shift, this.height() - this.edge - shift);
    ctx.stroke();

    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.shadowBlur = 0;

    gradient = ctx.createLinearGradient(
        0,
        this.height() - this.edge,
        0,
        this.height()
    );
    gradient.addColorStop(0, this.cachedClrBright);
    gradient.addColorStop(1, this.cachedClr);
    ctx.strokeStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(this.edge, this.height() - shift);
    ctx.lineTo(this.width() - this.edge, this.height() - shift);
    ctx.stroke();

    gradient = ctx.createLinearGradient(
        this.width() - this.edge,
        0,
        this.width(),
        0
    );
    gradient.addColorStop(0, this.cachedClrBright);
    gradient.addColorStop(1, this.cachedClr);
    ctx.strokeStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(this.width() - shift, this.edge);
    ctx.lineTo(this.width() - shift, this.height() - this.edge);
    ctx.stroke();

};

InputSlotMorph.prototype.drawRoundBorder = function (ctx) {
    var shift = this.edge * 0.5,
        r = Math.max((this.height() - (this.edge * 2)) / 2, 0),
        start,
        end,
        gradient;

    ctx.lineWidth = this.edge;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // straight top edge:
    start = r + this.edge;
    end = this.width() - r - this.edge;
    if (end > start) {

        if (useBlurredShadows) {
            ctx.shadowOffsetX = shift;
            ctx.shadowOffsetY = shift;
            ctx.shadowBlur = this.edge;
            ctx.shadowColor = this.color.darker(80).toString();
        }

        gradient = ctx.createLinearGradient(
            0,
            0,
            0,
            this.edge
        );
        gradient.addColorStop(0, this.cachedClr);
        gradient.addColorStop(1, this.cachedClrDark);
        ctx.strokeStyle = gradient;
        ctx.beginPath();

        ctx.moveTo(start, shift);
        ctx.lineTo(end, shift);
        ctx.stroke();

        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
        ctx.shadowBlur = 0;
    }

    // straight bottom edge:
    gradient = ctx.createLinearGradient(
        0,
        this.height() - this.edge,
        0,
        this.height()
    );
    gradient.addColorStop(0, this.cachedClrBright);
    gradient.addColorStop(1, this.cachedClr);
    ctx.strokeStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(r + this.edge, this.height() - shift);
    ctx.lineTo(this.width() - r - this.edge, this.height() - shift);
    ctx.stroke();

    r = Math.max(this.height() / 2, this.edge);

    if (useBlurredShadows) {
        ctx.shadowOffsetX = shift;
        ctx.shadowOffsetY = shift;
        ctx.shadowBlur = this.edge;
        ctx.shadowColor = this.color.darker(80).toString();
    }

    // top edge: left corner
    gradient = ctx.createRadialGradient(
        r,
        r,
        r - this.edge,
        r,
        r,
        r
    );
    gradient.addColorStop(1, this.cachedClr);
    gradient.addColorStop(0, this.cachedClrDark);
    ctx.strokeStyle = gradient;
    ctx.beginPath();
    ctx.arc(
        r,
        r,
        r - shift,
        radians(180),
        radians(270),
        false
    );

    ctx.stroke();

    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.shadowBlur = 0;

    // bottom edge: right corner
    gradient = ctx.createRadialGradient(
        this.width() - r,
        r,
        r - this.edge,
        this.width() - r,
        r,
        r
    );
    gradient.addColorStop(1, this.cachedClr);
    gradient.addColorStop(0, this.cachedClrBright);
    ctx.strokeStyle = gradient;
    ctx.beginPath();
    ctx.arc(
        this.width() - r,
        r,
        r - shift,
        radians(0),
        radians(90),
        false
    );
    ctx.stroke();
};
