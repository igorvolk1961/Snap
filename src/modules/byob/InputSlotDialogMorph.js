// InputSlotDialogMorph ////////////////////////////////////////////////

// ... "inherits" some methods from BlockDialogMorph

// InputSlotDialogMorph inherits from DialogBoxMorph:

InputSlotDialogMorph.prototype = new DialogBoxMorph();
InputSlotDialogMorph.prototype.constructor = InputSlotDialogMorph;
InputSlotDialogMorph.uber = DialogBoxMorph.prototype;

// InputSlotDialogMorph preferences settings:

// if "isLaunchingExpanded" is true I always open in the long form
InputSlotDialogMorph.prototype.isLaunchingExpanded = false;

// InputSlotDialogMorph instance creation:

export function InputSlotDialogMorph(
    fragment,
    target,
    action,
    environment,
    category
) {
    this.init(fragment, target, action, environment, category);
}

InputSlotDialogMorph.prototype.init = function (
    fragment,
    target,
    action,
    environment,
    category
) {
    var scale = SyntaxElementMorph.prototype.scale,
        fh = fontHeight(10) / 1.2 * scale; // "raw height"

    // additional properties:
    this.fragment = fragment || new BlockLabelFragment();
    this.textfield = null;
    this.types = null;
    this.slots = null;
    this.isExpanded = false;
    this.category = category || 'other';
    this.noDelete = false;

    // initialize inherited properties:
    BlockDialogMorph.uber.init.call(
        this,
        target,
        action,
        environment
    );

    // override inherited properites:
    this.types = new AlignmentMorph('row', this.padding);
    this.types.respectHiddens = true; // prevent the arrow from flipping
    this.add(this.types);
    this.slots = new BoxMorph();
    this.slots.color = new Color(55, 55, 55); // same as palette
    this.slots.borderColor = this.slots.color.lighter(50);
    this.slots.setExtent(new Point((fh + 10) * 24, (fh + 10 * scale) * 10.4));
    this.add(this.slots);
    this.createSlotTypeButtons();
    this.fixSlotsLayout();
    this.addSlotsMenu();
    this.createTypeButtons();
    this.fixLayout();
};

InputSlotDialogMorph.prototype.createTypeButtons = function () {
    var block,
        arrow,
        clr = SpriteMorph.prototype.blockColorFor(this.category);


    block = new JaggedBlockMorph(localize('Title text'));
    block.setColor(clr);
    this.addBlockTypeButton(
        () => this.setType(null),
        block,
        () => this.fragment.type === null
    );

    block = new JaggedBlockMorph('%inputName');
    block.setColor(clr);
    this.addBlockTypeButton(
        () => this.setType('%s'),
        block,
        () => this.fragment.type !== null
    );

    // add an arrow button for long form/short form toggling
    arrow = new ArrowMorph(
        'right',
        PushButtonMorph.prototype.fontSize + 4,
        2
    );
    arrow.noticesTransparentClick = true;
    this.types.add(arrow);
    this.types.fixLayout();

    // configure arrow button
    arrow.refresh = (initial) => {
        if (this.fragment.type === null) {
            this.isExpanded = false;
            arrow.hide();
        } else {
            arrow.show();
            if (initial || this.isExpanded) {
                arrow.direction = 'down';
            } else {
                arrow.direction = 'right';
            }
            arrow.fixLayout();
            arrow.rerender();
        }
    };

    arrow.mouseClickLeft = () => {
        if (arrow.isVisible) {
            this.isExpanded = !this.isExpanded;
            this.types.children.forEach(c => c.refresh());
            this.changed();
            this.fixLayout();
            this.rerender();
            this.edit();
        }
    };

    arrow.refresh(this.isLaunchingExpanded);
};

InputSlotDialogMorph.prototype.addTypeButton
    = BlockDialogMorph.prototype.addTypeButton;

InputSlotDialogMorph.prototype.addBlockTypeButton
    = BlockDialogMorph.prototype.addBlockTypeButton;

InputSlotDialogMorph.prototype.setType = function (fragmentType) {
    this.textfield.choices = fragmentType ? null : this.symbolMenu;
    this.textfield.fixLayout();
    this.fragment.type = fragmentType || null;
    this.types.children.forEach(c => c.refresh());
    this.slots.children.forEach(c => c.refresh());
    this.isExpanded = this.isExpanded ||
        (!isNil(fragmentType) && this.isLaunchingExpanded);
    this.types.children.forEach(c => c.refresh());
    this.changed();
    this.fixLayout();
    this.keepWithin(this.world());
    this.rerender();
    this.edit();
};

InputSlotDialogMorph.prototype.getInput = function () {
    var lbl;
    if (this.body instanceof InputFieldMorph) {
        lbl = this.normalizeSpaces(this.body.getValue());
    }
    if (lbl) {
        this.fragment.labelString = lbl;
        if (contains(['%b', '%boolUE'], this.fragment.type)) {
            this.fragment.defaultValue =
                this.slots.defaultSwitch.evaluate();
        } else if (this.fragment.type === '%clr') {
            this.fragment.defaultValue =
                this.slots.defaultPicker.evaluate().toString();
        } else if (this.slots.defaultInputField.isVisible) {
            this.fragment.defaultValue =
                this.slots.defaultInputField.getValue();
        }
        return lbl;
    }
    // otherwise remove the fragment
    this.fragment.isDeleted = true;
    return null;
};

InputSlotDialogMorph.prototype.fixLayout = function () {
    var maxWidth,
        left = this.left(),
        th = fontHeight(this.titleFontSize) + this.titlePadding * 2;

    if (!this.isExpanded) {
        if (this.slots) {
            this.slots.hide();
        }
        return BlockDialogMorph.prototype.fixLayout.call(this);
    }

    this.slots.show();
    maxWidth = this.slots.width();

    // arrange panes :
    // body (input field)
    this.body.setPosition(this.position().add(new Point(
        this.padding + (maxWidth - this.body.width()) / 2,
        th + this.padding
    )));

    // label
    this.label.setLeft(
        left + this.padding + (maxWidth - this.label.width()) / 2
    );
    this.label.setTop(this.top() + (th - this.label.height()) / 2);

    // types
    this.types.fixLayout();
    this.types.setTop(this.body.bottom() + this.padding);
    this.types.setLeft(
        left + this.padding + (maxWidth - this.types.width()) / 2
    );

    // slots
    this.slots.setPosition(new Point(
        this.left() + this.padding,
        this.types.bottom() + this.padding
    ));
    this.slots.children.forEach(c => c.refresh());

    // buttons
    this.buttons.fixLayout();
    this.buttons.setTop(this.slots.bottom() + this.padding);
    this.buttons.setLeft(
        left + this.padding + (maxWidth - this.buttons.width()) / 2
    );

    // set dialog box dimensions:
    this.bounds.setHeight(this.buttons.bottom() - this.top() + this.padding);
    this.bounds.setWidth(this.slots.right() - this.left() + this.padding);

    // refresh a shallow shadow
    this.removeShadow();
    this.addShadow();
};

InputSlotDialogMorph.prototype.open = function (
    title,
    defaultString,
    world,
    pic,
    noDeleteButton
) {
    var txt = new InputFieldMorph(defaultString);

    if (!this.fragment.type) {
        txt.choices = this.symbolMenu;
    }
    this.isExpanded = !isNil(this.fragment.type) && this.isLaunchingExpanded;
    txt.setWidth(250);
    this.labelString = title;
    this.createLabel();
    if (pic) {this.setPicture(pic); }
    this.addBody(txt);
    this.textfield = txt;
    this.addButton('ok', 'OK');
    if (!noDeleteButton) {
        this.addButton('deleteFragment', 'Delete');
    } else {
        this.noDelete = true;
    }
    this.addButton('cancel', 'Cancel');
    this.fixLayout();
    this.popUp(world);
    this.add(this.types); // make the types come to front
    this.changed();
};

InputSlotDialogMorph.prototype.symbolMenu = function () {
    var symbols = [],
        symbolColor = new Color(100, 100, 130);
    SymbolMorph.prototype.names.forEach(sym =>
        symbols.push([
            [
                new SymbolMorph(sym, this.fontSize, symbolColor),
                localize(sym)
            ],
            '$' + sym
        ])
    );
    symbols.push(['\u23CE ' + localize('new line'), '$nl']);
    return symbols;
};

InputSlotDialogMorph.prototype.deleteFragment = function () {
    this.fragment.isDeleted = true;
    this.accept();
};

InputSlotDialogMorph.prototype.createSlotTypeButtons = function () {
    // populate my 'slots' area with radio buttons, labels and input fields
    var defLabel, defInput, defSwitch, defPicker, loopArrow, settingsButton;

    // slot types
    this.addSlotTypeButton('Color', '%clr');
    this.addSlotTypeButton('Text', '%txt');
    this.addSlotTypeButton('List', '%l');
    this.addSlotTypeButton('Number', '%n');
    this.addSlotTypeButton('Any type', '%s');
    this.addSlotTypeButton('Boolean (T/F)', '%b');
    this.addSlotTypeButton('Command\n(inline)', '%cmdRing'); //'%cmd');
    this.addSlotTypeButton('Reporter', '%repRing'); //'%r');
    this.addSlotTypeButton('Predicate', '%predRing'); //'%p');
    this.addSlotTypeButton('Command\n(C-shape)', ['%cs', '%ca', '%loop']);
    this.addSlotTypeButton('Any\n(unevaluated)', '%anyUE');
    this.addSlotTypeButton('Boolean\n(unevaluated)', '%boolUE');

    // arity and upvars
    this.slots.radioButtonSingle = this.addSlotArityButton(
        () => this.setSlotArity('single'),
        "Single input.",
        () => this.fragment.isSingleInput()
    );
    this.addSlotArityButton(
        () => this.setSlotArity('multiple'),
        "Multiple inputs (value is list of inputs)",
        () => this.fragment.isMultipleInput()
    );
    this.addSlotArityButton(
        () => this.setSlotArity('upvar'),
        "Upvar - make internal variable visible to caller",
        () => this.fragment.isUpvar()
    );

    // default values
    defLabel = new StringMorph(localize('Default Value:'));
    defLabel.fontSize = this.slots.radioButtonSingle.fontSize;
    defLabel.setColor(WHITE);
    defLabel.refresh = () => {
        if (this.isExpanded && contains(
                [
                    '%s', '%n', '%txt', '%anyUE', '%b', '%boolUE', '%adt',
                    '%mlt', '%code', '%upvar', '%parameter', '%clr', '%mult%adt'
                ],
                this.fragment.type
            )) {
            defLabel.changed();
            if (this.fragment.type === '%adt') {
                defLabel.text = localize('ADT Type:');
            } else if (['%upvar', '%parameter'].includes(this.fragment.type)) {
                defLabel.text = localize('Default Name:');
            } else {
                defLabel.text = localize('Default Value:');
            }
            defLabel.fixLayout();
            defLabel.rerender();
            defLabel.show();
        } else {
            defLabel.hide();
        }
    };
    this.slots.defaultInputLabel = defLabel;
    this.slots.add(defLabel);

    defInput = new InputFieldMorph(this.fragment.defaultValue);
    defInput.contents().fontSize = defLabel.fontSize;
    defInput.contrast = 90;
    defInput.setWidth(50);
    defInput.refresh = () => {
        if (this.isExpanded && contains(
            ['%s', '%n', '%txt', '%anyUE', '%mlt', '%code', '%upvar',
                '%parameter', '%adt', '%mult%adt'],
            this.fragment.type
        )) {
            defInput.show();
            if (this.fragment.type === '%n') {
                defInput.setIsNumeric(true);
            } else {
                defInput.setIsNumeric(false);
            }
        } else {
            defInput.hide();
        }
    };
    this.slots.defaultInputField = defInput;
    this.slots.add(defInput);

    defSwitch = new BooleanSlotMorph(this.fragment.defaultValue);
    defSwitch.refresh = () => {
        if (this.isExpanded && contains(
            ['%b', '%boolUE'],
            this.fragment.type
        )) {
            defSwitch.show();
        } else {
            defSwitch.hide();
        }
    };
    this.slots.defaultSwitch = defSwitch;
    this.slots.add(defSwitch);

    defPicker = new ColorSlotMorph(this.fragment.defaultValue);
    defPicker.refresh = () => {
        if (this.isExpanded && this.fragment.type === '%clr') {
            defPicker.show();
        } else {
            defPicker.hide();
        }
    };
    this.slots.defaultPicker = defPicker;
    this.slots.add(defPicker);

    // loop arrow checkbox //
    loopArrow = new ToggleMorph(
        'checkbox',
        this, // target
        () => { // action
            if (['%ca', '%loop'].includes(this.fragment.type)) {
                this.setType('%cs');
            } else {
                this.setType('%ca');
            }
        },
        null, // label string
        () => ['%ca', '%loop'].includes(this.fragment.type),
        null, // environment
        null, // hint
        new SymbolMorph(
            'loop',
            this.fontSize * 0.7,
            WHITE
        ).getImage(),
        null // builder method that constructs the element morph
    );
    loopArrow.refresh = () => {
        ToggleMorph.prototype.refresh.call(loopArrow);
        if (this.isExpanded && contains(
                ['%cs', '%ca', '%loop'],
                this.fragment.type
            )) {
            loopArrow.show();
        } else {
            loopArrow.hide();
        }
    };
    this.slots.loopArrow = loopArrow;
    this.slots.add(loopArrow);

    // settings button
    settingsButton = new PushButtonMorph(
        this.slots,
        () => this.slots.userMenu().popUpAtHand(this.world()),
        new SymbolMorph('gearPartial', this.fontSize * 1.5)
    );
    settingsButton.padding = 0;
    settingsButton.fixLayout();
    settingsButton.refresh = nop;
    this.slots.settingsButton = settingsButton;
    this.slots.add(settingsButton);

};

InputSlotDialogMorph.prototype.setSlotType = function (type) {
    this.fragment.setSingleInputType(type);
    this.slots.children.forEach(c => c.refresh());
    this.edit();
};

InputSlotDialogMorph.prototype.setSlotArity = function (arity) {
    if (arity === 'single') {
        this.fragment.setToSingleInput();
    } else if (arity === 'multiple') {
        this.fragment.setToMultipleInput();
    } else if (arity === 'upvar') {
        this.fragment.setToUpvar();
        // hide other options - under construction
    }
    this.slots.children.forEach(c => c.refresh());
    this.edit();
};

InputSlotDialogMorph.prototype.setSlotOptions = function (text) {
    this.fragment.options = text;
};

InputSlotDialogMorph.prototype.addSlotTypeButton = function (
    label,
    spec // slot spec or array of specs (I *hate* the arrow symbol, -Jens)
) {
/*
    this method produces a radio button with a picture of the
    slot type indicated by "spec" and the "label" text to
    its right.
    Note that you can make the slot picture interactive (turn
    it into a ToggleElementMorph by changing the

        element.fullImage()

    line to just

        element

    I've opted for the simpler representation because it reduces
    the duration of time it takes for the InputSlotDialog to load
    and show. But in the future computers and browsers may be
    faster.
*/
    var action = () => {
            this.setSlotType(spec instanceof Array ? spec[0] : spec);
        },
        query,
        element = new JaggedBlockMorph(spec instanceof Array ? spec[0] : spec),
        button;

    query = () => {
        return spec instanceof Array ?
            contains(spec, this.fragment.singleInputType())
            : this.fragment.singleInputType() === spec;
    };
    element.setCategory(this.category);
    element.rebuild();
    button = new ToggleMorph(
        'radiobutton',
        this,
        action,
        label,
        query,
        null,
        null,
        element.doWithAlpha(1, () => element.fullImage()),
        'rebuild'
    );
    button.edge = this.buttonEdge / 2;
    button.outline = this.buttonOutline / 2;
    button.outlineColor = this.buttonOutlineColor;
    button.outlineGradient = this.buttonOutlineGradient;
    button.fixLayout();
    button.label.isBold = false;
    button.label.setColor(WHITE);
    this.slots.add(button);
    return button;
};

InputSlotDialogMorph.prototype.addSlotArityButton = function (
    action,
    label,
    query
) {
    var button = new ToggleMorph(
        'radiobutton',
        this,
        action,
        label,
        query,
        null,
        null
    );
    button.edge = this.buttonEdge / 2;
    button.outline = this.buttonOutline / 2;
    button.outlineColor = this.buttonOutlineColor;
    button.outlineGradient = this.buttonOutlineGradient;

    button.fixLayout();
    // button.label.isBold = false;
    button.label.setColor(WHITE);
    this.slots.add(button);
    return button;
};

InputSlotDialogMorph.prototype.fixSlotsLayout = function () {
    var slots = this.slots,
        scale = SyntaxElementMorph.prototype.scale,
        xPadding = 10 * scale,
        ypadding = 14 * scale,
        bh = (fontHeight(10) / 1.2 + 15) * scale, // slot type button height
        ah = (fontHeight(10) / 1.2 + 10) * scale, // arity button height
        size = 12, // number slot type radio buttons
        cols = [
            slots.left() + xPadding,
            slots.left() + slots.width() / 3,
            slots.left() + slots.width() * 2 / 3
        ],
        rows = [
            slots.top() + ypadding,
            slots.top() + ypadding + bh,
            slots.top() + ypadding + bh * 2,
            slots.top() + ypadding + bh * 3,
            slots.top() + ypadding + bh * 4,
            slots.top() + ypadding + bh * 5,

            slots.top() + ypadding + bh * 5 + ah,
            slots.top() + ypadding + bh * 5 + ah * 2
        ],
        idx,
        row = -1,
        col;

    // slot types:

    for (idx = 0; idx < size; idx += 1) {
        col = idx % 3;
        if (idx % 3 === 0) {row += 1; }
        slots.children[idx].setPosition(new Point(
            cols[col],
            rows[row]
        ));
    }

    // arity:

    col = 0;
    row = 5;
    for (idx = size; idx < size + 3; idx += 1) {
        slots.children[idx].setPosition(new Point(
            cols[col],
            rows[row + idx - size]
        ));
    }

    // default input

    this.slots.defaultInputLabel.setPosition(
        this.slots.radioButtonSingle.label.topRight().add(new Point(5, 0))
    );
    this.slots.defaultInputField.setCenter(
        this.slots.defaultInputLabel.center().add(new Point(
            this.slots.defaultInputField.width() / 2
                + this.slots.defaultInputLabel.width() / 2 + 5,
            0
        ))
    );
    this.slots.defaultSwitch.setCenter(
        this.slots.defaultInputLabel.center().add(new Point(
            this.slots.defaultSwitch.width() / 2
                + this.slots.defaultInputLabel.width() / 2 + 5,
            0
        ))
    );

    this.slots.defaultPicker.setCenter(
        this.slots.defaultInputLabel.center().add(new Point(
            this.slots.defaultPicker.width() / 2
                + this.slots.defaultInputLabel.width() / 2 + 5,
            0
        ))
    );

    // loop arrow

    this.slots.loopArrow.setPosition(this.slots.defaultInputLabel.position());
    this.slots.settingsButton.setPosition(
        this.slots.bottomRight().subtract(
            this.slots.settingsButton.extent().add(
                this.padding + this.slots.border
            )
        )
    );

    this.slots.changed();
};

InputSlotDialogMorph.prototype.addSlotsMenu = function () {
    this.slots.userMenu = () => {
        var menu = new MenuMorph(this),
            on = '\u2611 ',
            off = '\u2610 ',
            isEditable = contains(
                ['%s', '%n', '%txt', '%anyUE', '%mlt', '%code'],
                this.fragment.type
            );
        if (['%upvar', '%parameter'].includes(this.fragment.type)) {
            return this.specialSlotsMenu();
        }
        if (isEditable) {
            menu.addItem(
                (this.fragment.hasOptions() ? on : off) +
                    localize('options') +
                    '...',
                'editSlotOptions'
            );
            menu.addItem(
                (this.fragment.isReadOnly ? on : off) +
                    localize('read-only'),
                () => this.fragment.isReadOnly = !this.fragment.isReadOnly
            );
        }
        menu.addItem(
            (this.fragment.isIrreplaceable ? on : off) +
                localize('static'),
            () => this.fragment.isIrreplaceable =
                !this.fragment.isIrreplaceable
        );
        menu.addLine();
        if (isEditable) {
            menu.addMenu(
                (this.fragment.hasSpecialMenu() ? on : off) +
                    localize('menu'),
                this.specialOptionsMenu()
            );
        }
        if (this.fragment.type.includes('%mult') ||
            this.fragment.type.includes('%group')
        ) {
            menu.addItem(
                (this.fragment.separator ? on : off) +
                    localize('separator') +
                    '...',
                'editSeparator'
            );
            menu.addItem(
                (this.fragment.collapse ? on : off) +
                    localize('collapse') +
                    '...',
                'editCollapse'
            );
            menu.addItem(
                (this.fragment.expand ? on : off) +
                    localize('expand') +
                    '...',
                'editExpand'
            );
            menu.addItem(
                (this.fragment.defaultValue ? on : off) +
                    localize('defaults') +
                    '...',
                'editVariadicDefaults'
            );
            menu.addItem(
                (this.fragment.initialSlots ? on : off) +
                    localize('initial slots') +
                    '...',
                'editVariadicInitialSlots'
            );
            menu.addItem(
                (this.fragment.minSlots ? on : off) +
                    localize('min slots') +
                    '...',
                'editVariadicMinSlots'
            );
            menu.addItem(
                (this.fragment.maxSlots ? on : off) +
                    localize('max slots') +
                    '...',
                'editVariadicMaxSlots'
            );
            menu.addItem(
                (this.fragment.type.includes('%group') ? on : off) +
                    localize('group') +
                    '...',
                'editVariadicGroup'
            );
            menu.addLine();
        }
        menu.addMenu(
            (contains(
                ['%mlt', '%code', '%obj', '%scriptVars', '%receive', '%send',
                    '%elseif', '%upvar', '%mult%upvar', '%parameter', '%adt',
                    '%mult%parameter', '%mult%adt'],
                this.fragment.type
            ) ? on : off) +
            localize('special'),
            this.specialSlotsMenu()
        );
        if (this.world().currentKey === 16) { // shift-key down
            menu.addMenu(
                (this.fragment.hasExtensionMenu() ? on : off) +
                localize('extension'),
                this.extensionOptionsMenu()
            );
        }
        return menu;
    };
};

InputSlotDialogMorph.prototype.editSlotOptions = function () {
    new DialogBoxMorph(
        this,
        options => this.fragment.options = options.trim(),
        this
    ).promptCode(
        'Input Slot Options',
        this.fragment.options,
        this.world(),
        null,
        localize('Enter one option per line.\n' +
            'Optionally use "=" as key/value delimiter ' +
            'and {} for submenus. ' +
            'e.g.\n   the answer=42')
    );
};

InputSlotDialogMorph.prototype.specialSlotsMenu = function () {
    var menu = new MenuMorph(this.setSlotType, null, this),
        myself = this,
        on = '\u26AB ',
        off = '\u26AA ';

    function addSpecialSlotType(label, spec) {
        menu.addItem(
            (myself.fragment.type === spec ||
                myself.fragment.type === '%mult' + spec ?
                    on : off) + localize(label),
            spec
        );
    }

    addSpecialSlotType('multi-line', '%mlt');
    addSpecialSlotType('code', '%code');
    addSpecialSlotType('object', '%obj');
    addSpecialSlotType('parameter', '%parameter');
    addSpecialSlotType('ADT', '%adt');
    menu.addLine();
    addSpecialSlotType('variables', '%scriptVars');
    addSpecialSlotType('receivers', '%receive');
    addSpecialSlotType('send data', '%send');
    addSpecialSlotType('conditionals', '%elseif');
    return menu;
};

InputSlotDialogMorph.prototype.specialOptionsMenu = function () {
    var menu = new MenuMorph(this.setSlotOptions, null, this),
        myself = this,
        on = '\u26AB ',
        off = '\u26AA ';

    function addSpecialOptions(label, selector) {
        menu.addItem(
            (myself.fragment.options === selector ?
                    on : off) + localize(label),
            selector
        );
    }

    addSpecialOptions('(none)', '');
    addSpecialOptions('scripted', '§_dynamicMenu');
    menu.addLine();
    addSpecialOptions('messages', '§_messagesMenu');
    addSpecialOptions('objects', '§_objectsMenu');
    addSpecialOptions('data types', '§_typesMenu');
    addSpecialOptions('costumes', '§_costumesMenu');
    addSpecialOptions('sounds', '§_soundsMenu');
    addSpecialOptions('variables', '§_getVarNamesDict');
    addSpecialOptions('piano keyboard', '§_pianoKeyboardMenu');
    addSpecialOptions('360° dial', '§_directionDialMenu');
    addSpecialOptions('360° angles', '§_angleDialMenu');
    menu.addLine();
    addSpecialOptions('destinations', '§_destinationsMenu');
    addSpecialOptions('locations', '§_locationMenu');
    addSpecialOptions('keys', '§_keysMenu');
    addSpecialOptions('objects + self', '§_objectsMenuWithSelf');
    addSpecialOptions('sprites + self', '§_clonablesMenu');
    addSpecialOptions('sprites + turtle', '§_clonablesMenuWithTurtle');
    addSpecialOptions('collidables', '§_collidablesMenu');
    addSpecialOptions('object attributes', '§_gettablesMenu');
    addSpecialOptions('properties', '§_attributesMenu');
    addSpecialOptions('scenes', '§_scenesMenu');
    addSpecialOptions('microphone', '§_audioMenu');
    addSpecialOptions('primitives', '§_primitivesMenu');
    addSpecialOptions('extensions', '§_extensionsMenu');
    addSpecialOptions('input slots', '§_inputSlotsMenu');
    return menu;
};

InputSlotDialogMorph.prototype.extensionOptionsMenu = function () {
    var menu = new MenuMorph(this.setSlotOptions, null, this),
        myself = this,
        selectors = Array.from(SnapExtensions.menus.keys()),
        on = '\u26AB ',
        off = '\u26AA ';

    function addSpecialOptions(label, selector) {
        menu.addItem(
            (myself.fragment.options === selector ?
                    on : off) + localize(label),
            selector
        );
    }

    selectors.forEach(sel => {
        addSpecialOptions(sel.slice(4), '§_ext_' + sel);
    });
    return menu;
};

InputSlotDialogMorph.prototype.editSeparator = function () {
        new DialogBoxMorph(
            this,
            str => this.fragment.separator = str,
            this
        ).prompt(
            "Separator",
            this.fragment.separator || '',
            this.world()
        );
};

InputSlotDialogMorph.prototype.editCollapse = function () {
        new DialogBoxMorph(
            this,
            str => this.fragment.collapse = str,
            this
        ).prompt(
            "Collapse",
            this.fragment.collapse || '',
            this.world()
        );
};

InputSlotDialogMorph.prototype.editExpand = function () {
    new DialogBoxMorph(
        this,
        str => this.fragment.expand = str,
        this
    ).promptCode(
        "Expand",
        this.fragment.expand || '',
        this.world(),
        null,
        localize('Enter one item per line.')
    );
};

InputSlotDialogMorph.prototype.editVariadicDefaults = function () {
    new DialogBoxMorph(
        this,
        str => this.fragment.defaultValue = str,
        this
    ).promptCode(
        "Defaults",
        this.fragment.defaultValue || '',
        this.world(),
        null,
        localize('Enter one item per line.')
    );
};

InputSlotDialogMorph.prototype.editVariadicInitialSlots = function () {
    new DialogBoxMorph(
        this,
        num => this.fragment.initialSlots = Math.min(num, 12),
        this
    ).prompt(
        "Initial slots",
        (this.fragment.initialSlots || 0).toString(),
        this.world(),
        null, // pic
        { // choices
            '0': 0,
            '1': 1,
            '2': 2,
            '3': 3
        },
        false, // read-only?
        true, // numeric
        0, // slider-min
        3, // slider-max
        null, // slider-action
        0 // decimals
    );
};

InputSlotDialogMorph.prototype.editVariadicMinSlots = function () {
    new DialogBoxMorph(
        this,
        num => this.fragment.minSlots = Math.min(num, 12),
        this
    ).prompt(
        "Min slots",
        (this.fragment.minSlots || 0).toString(),
        this.world(),
        null, // pic
        { // choices
            '0': 0,
            '1': 1,
            '2': 2,
            '3': 3
        },
        false, // read-only?
        true, // numeric
        0, // slider-min
        3, // slider-max
        null, // slider-action
        0 // decimals
    );
};

InputSlotDialogMorph.prototype.editVariadicMaxSlots = function () {
    new DialogBoxMorph(
        this,
        num => this.fragment.maxSlots = num,
        this
    ).prompt(
        "Max slots",
        (this.fragment.maxSlots || 0).toString(),
        this.world(),
        null, // pic
        { // choices
            '0': 0,
            '1': 1,
            '2': 2,
            '3': 3,
            '4': 4,
            '5': 5,
            '6': 6,
            '7': 7,
            '8': 8,
            '9': 9,
        },
        false, // read-only?
        true, // numeric
        0, // slider-min
        20, // slider-max
        null, // slider-action
        0 // decimals
    );
};

InputSlotDialogMorph.prototype.editVariadicGroup = function () {
    new DialogBoxMorph(
        this,
        str => {
            let slots = str.split('\n');
            this.fragment.type = '%group' + slots.map(
                each => Process.prototype.slotSpec(
                    Process.prototype.slotType(each.trim())
                )
            ).join('');
            this.fragment.initialSlots = Math.min(slots.length, 12);
        },
        this
    ).promptCode(
        "Input group",
        this.fragment.type.split('%').slice(2).map(each =>
            Process.prototype.slotType(each.trim())
        ).join('\n'),
        this.world(),
        null, // pic
        localize('Enter one item per line.')
    );
};

// InputSlotDialogMorph hiding and showing:

/*
    override the inherited behavior to recursively hide/show all
    children, so that my instances get restored correctly when
    hiding/showing my parent.
*/

InputSlotDialogMorph.prototype.hide = function () {
    this.isVisible = false;
    this.changed();
};

InputSlotDialogMorph.prototype.show = function () {
    this.isVisible = true;
    this.changed();
};
