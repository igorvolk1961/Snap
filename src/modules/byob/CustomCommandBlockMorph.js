// CustomCommandBlockMorph /////////////////////////////////////////////

// CustomCommandBlockMorph inherits from CommandBlockMorph:

CustomCommandBlockMorph.prototype = new CommandBlockMorph();
CustomCommandBlockMorph.prototype.constructor = CustomCommandBlockMorph;
CustomCommandBlockMorph.uber = CommandBlockMorph.prototype;

// CustomCommandBlockMorph shared settings:

CustomCommandBlockMorph.prototype.isCustomBlock = true;

// CustomCommandBlockMorph instance creation:

export function CustomCommandBlockMorph(definition, isProto) {
    this.init(definition, isProto);
}

CustomCommandBlockMorph.prototype.init = function (definition, isProto) {
    this.definition = definition; // mandatory
    this.semanticSpec = '';
    this.isGlobal = definition ? definition.isGlobal : false;
    this.isPrototype = isProto || false; // optional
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

CustomCommandBlockMorph.prototype.reactToTemplateCopy = function () {
    var def;
    if (this.isPrototype) {
        def = this.definition;
        this.isPrototype = false;
        this.setSpec(' ');
        this.refresh();
        this.refreshDefaults(def);
    }
    CustomCommandBlockMorph.uber.reactToTemplateCopy.call(this);
};

CustomCommandBlockMorph.prototype.initializeVariables = function (names, old) {
    this.variables = new VariableFrame();
    names.forEach(name => {
        var v = old ? old[name] : null;
        this.variables.addVar(
            name,
            v instanceof Variable ? v.value : null
        );
    });
};

CustomCommandBlockMorph.prototype.refresh = function (aDefinition, offset) {
    var def = aDefinition || this.definition,
        newSpec = this.isPrototype ?
                def.spec : def.localizedSpec(),
        oldInputs;

	this.semanticSpec = def.blockSpec();

    // make sure local custom blocks don't hold on to a method.
    // future performance optimization plan:
    // null out the definition for local blocks here,
    // and then cache them again when invoking them
    if (!this.isGlobal && !this.isPrototype) {
        this.definition = null;
    }

    this.setCategory(def.category);
    this.selector = def.primitive || 'evaluateCustomBlock';
    this.enforceTypes = def.enforceTypes;
    if (this.blockSpec !== newSpec) {
        oldInputs = this.inputs();
        if (!this.zebraContrast) {
            this.forceNormalColoring();
        } else {
            this.fixBlockColor();
        }
        this.setSpec(newSpec, def);
        this.fixLabelColor();
    } else { // update all input slots' drop-downs and all ADT slots
        this.inputs().forEach((inp, i) => {
            if (inp instanceof ArgMorph &&
                    !(inp instanceof TemplateSlotMorph)) {
                inp.isStatic = def.isIrreplaceableInputIdx(i);
                inp.canBeEmpty = !inp.isStatic;
            }
            if (inp instanceof InputSlotMorph ||
                inp instanceof MultiArgMorph
            ) {
                inp.setChoices.apply(inp, def.inputOptionsOfIdx(i));
            } else if (inp instanceof ADT_SlotMorph) {
                inp.setContents(def.defaultValueOfInputIdx(i));
            }
        });
    }

    // find unnamed upvars (indicated by non-breaking space) and label them
    // to their internal definition (default).
    // make sure to set the separator, collapse and expand labels
    // for variadic input slots
    this.cachedInputs = null;
    this.inputs().forEach((inp, idx) => {
        if (inp instanceof TemplateSlotMorph && inp.contents() === '\xa0') {
            inp.setContents(def.inputNames()[idx]);
        } else if (inp instanceof ADT_SlotMorph) {
            inp.setContents(def.defaultValueOfInputIdx(idx));
        } else if (inp instanceof MultiArgMorph) {
            inp.setIrreplaceable(def.isIrreplaceableInputIdx(idx));
            if (!['%scriptVars', '%receive', '%send', '%elseif'].includes(
                inp.elementSpec
            )) {
                inp.setInfix(def.separatorOfInputIdx(idx));
                inp.setCollapse(def.collapseOfInputIdx(idx));
                inp.setExpand(def.expandOfInputIdx(idx));
                inp.setDefaultValue(def.defaultValueOfInputIdx(idx));
                inp.setInitialSlots(def.initialSlotsOfInputIdx(idx));
                inp.setMinSlots(def.minSlotsOfInputIdx(idx));
                inp.setMaxSlots(def.maxSlotsOfInputIdx(idx));
            }
        }
    });

    // restore old inputs if any
    if (oldInputs) {
        this.restoreInputs(oldInputs, offset);
    }

    // initialize block vars
    // preserve values of unchanged variable names
    this.initializeVariables(def.variableNames, this.variables.vars);

    // make (double) sure I'm colored correctly
    this.forceNormalColoring();
    this.fixBlockColor(null, true);
};

CustomCommandBlockMorph.prototype.restoreInputs = function (oldInputs, offset) {
    // try to restore my previous inputs when my spec has been changed

    if (offset) { // || this.definition?.primitive) {
        // assuming a "relabel" action that needs to shift inputs
        this.refreshDefaults();
        BlockMorph.prototype.restoreInputs.call(this, oldInputs, offset);
        return;
    }

    var newInputs = this.inputs(),
        len = Math.max(oldInputs.length, newInputs.length),
        scripts = this.parentThatIsA(ScriptsMorph),
        old,
        inp,
        i;

    function preserve(item) {
        // keep unused blocks around in the scripting area
        if (item instanceof MultiArgMorph) {
            return item.inputs().forEach(slot => preserve(slot));
        } else if (item instanceof CSlotMorph ) {
            item = item.evaluate();
        }
        if (item instanceof BlockMorph && scripts) {
            scripts.add(item);
            item.moveBy(new Point(20, 20));
            item.fixBlockColor();
        }
    }

    if (this.isPrototype) {return; }
    this.cachedInputs = null;
    for (i = 0; i < len; i += 1) {
        inp = newInputs[i];
        old = oldInputs[i];
        if (old instanceof ArgLabelMorph) {
            old = old.argMorph();
        }
        if (old instanceof ReporterBlockMorph && inp &&
                (!(inp instanceof TemplateSlotMorph))) {
            this.replaceInput(inp, old.fullCopy());
        } else if (old instanceof InputSlotMorph &&
                inp instanceof InputSlotMorph) {
            if (old.isEmptySlot()) {
                inp.setContents('');
            } else {
                inp.setContents(old.evaluate());
            }
        } else if (old instanceof BooleanSlotMorph &&
                inp instanceof BooleanSlotMorph) {
            inp.setContents(old.evaluate());
        } else if (old instanceof TemplateSlotMorph &&
                inp instanceof TemplateSlotMorph) {
            inp.setContents(old.evaluate());
        } else if (old instanceof CSlotMorph &&
                inp instanceof CSlotMorph) {
            inp.nestedBlock(old.evaluate());
        } else if (old instanceof MultiArgMorph &&
                inp instanceof MultiArgMorph &&
                (old.slotSpec === inp.slotSpec)) {
            this.replaceInput(inp, old.fullCopy());
        } else {
            preserve(old);
        }
    }
    this.cachedInputs = null;
};

CustomCommandBlockMorph.prototype.refreshDefaults = function (definition) {
    // fill my editable slots with the defaults specified in my definition
    if (this.isPrototype) {
        return;
    }

    var inputs = this.inputs(),
        idx = 0;

    inputs.forEach(inp => {
        var i;
        if (inp instanceof InputSlotMorph ||
            inp instanceof BooleanSlotMorph ||
            inp instanceof TemplateSlotMorph ||
            inp instanceof ColorSlotMorph ||
            inp instanceof ADT_SlotMorph
        ) {
            inp.setContents(
                (definition || this.definition).defaultValueOfInputIdx(idx)
            );
        } else if (inp instanceof MultiArgMorph) {
            // collapse and expand to the initial number of slots
            inp.collapseAll();
            for (i = 0; i < inp.initialSlots; i += 1) {
                inp.addInput();
            }
            // populate each subslot with its default preset value, if any
            inp.inputs().forEach((slot, i) => {
                if (slot instanceof InputSlotMorph) {
                    slot.setContents(inp.defaultValueFor(i));
                }
            });
        }
        idx += 1;
    });
    this.cachedInputs = null;
};

CustomCommandBlockMorph.prototype.refreshPrototype = function () {
    // create my label parts from my (edited) fragments only
    var hat,
        protoSpec,
        frags = [],
        myself = this, // CAUTION: myself changes its value in this method
        words,
        newFrag,
        i = 0;

    if (!this.isPrototype) {return null; }

    hat = this.parentThatIsA(PrototypeHatBlockMorph);

    // remember the edited fragments
    this.parts().forEach(part => {
        if (!part.fragment.isDeleted) {
            // take into consideration that a fragment may spawn others
            // if it isn't an input label consisting of several words
            if (part.fragment.type) { // marked as input, take label as is
                frags.push(part.fragment);
            } else { // not an input, devide into several non-input fragments
                words = myself.definition.parseSpec(
                    part.fragment.labelString
                );
                words.forEach(word => {
                    newFrag = part.fragment.copy();
                    newFrag.labelString = word;
                    frags.push(newFrag);
                });
            }
        }
    });

    // remember the edited prototype spec,
    // and prevent removing the last one
    protoSpec = this.specFromFragments() || this.blockSpec;

    // update the prototype's type
    // and possibly exchange 'this' for 'myself'
    if (this instanceof CustomCommandBlockMorph && hat.type !== 'command') {
        if (['reporter', 'predicate'].includes(hat.type)) {
            myself = new CustomReporterBlockMorph(
                this.definition,
                hat.type === 'predicate',
                true
            );
        } else if (hat.type === 'hat') {
            myself = new CustomHatBlockMorph(
                this.definition,
                true
            );
        }
        hat.replaceInput(this, myself);
    } else if (this instanceof CustomReporterBlockMorph) {
        if (hat.type === 'command') {
            myself = new CustomCommandBlockMorph(
                this.definition,
                true
            );
            hat.replaceInput(this, myself);
        } else if (hat.type === 'hat') {
            myself = new CustomHatBlockMorph(
                this.definition,
                true
            );
            hat.replaceInput(this, myself);
        } else if (this.isPredicate !== (hat.type === 'predicate')) {
            this.isPredicate = (hat.type === 'predicate');
            this.fixLayout();
            this.rerender();
        }
    } else if (this instanceof CustomHatBlockMorph && hat.type !== 'hat') {
        if (hat.type === 'command') {
            myself = new CustomCommandBlockMorph(
                this.definition,
                true
            );
        } else if (['reporter', 'predicate'].includes(hat.type)) {
            myself = new CustomReporterBlockMorph(
                this.definition,
                hat.type === 'predicate',
                true
            );
        }
        hat.replaceInput(this, myself);
    }

    // update the (new) prototype's category & color
    myself.setCategory(hat.blockCategory || 'other');
    hat.fixBlockColor();

    // update the (new) prototype's appearance
    myself.setSpec(protoSpec);

    // update the (new) prototype's (new) fragments
    // with the previously edited ones

    myself.parts().forEach(part => {
        if (!(part instanceof BlockLabelPlaceHolderMorph)) {
            if (frags[i]) { // don't delete the default fragment
                part.fragment = frags[i];
            }
            i += 1;
        }
    });

    // refresh slot type indicators
    this.refreshPrototypeSlotTypes();

    hat.fixLayout();
};

CustomCommandBlockMorph.prototype.refreshPrototypeSlotTypes = function () {
    this.parts().forEach(part => {
        if (part instanceof BlockInputFragmentMorph) {
            part.template().instantiationSpec = part.contents();
            part.setContents(part.fragment.defTemplateSpecFragment());
        }
    });
    this.fixBlockColor(null, true); // enforce zebra coloring of templates
};


CustomCommandBlockMorph.prototype.inputFragmentNames = function () {
    // for the variable name slot drop-down menu (in the block editor)
    var ans = [];

    this.parts().forEach(part => {
        if (!part.fragment.isDeleted && (part.fragment.type)) {
            ans.push(part.fragment.labelString);
        }
    });
    return ans;
};

CustomCommandBlockMorph.prototype.upvarFragmentNames = function () {
    // for the variable name slot drop-down menu (in the block editor)
    var ans = [];

    this.parts().forEach(part => {
        if (!part.fragment.isDeleted && (part.fragment.type === '%upvar')) {
            ans.push(part.fragment.labelString);
        }
    });
    return ans;
};

CustomCommandBlockMorph.prototype.upvarFragmentName = function (idx) {
    // for block prototypes while they are being edited
    return this.upvarFragmentNames()[idx] || '\u2191';
};

CustomCommandBlockMorph.prototype.specFromFragments = function () {
    // for block prototypes while they are being edited
    var ans = '';

    this.parts().forEach(part => {
        if (!part.fragment.isDeleted) {
            ans = ans + part.fragment.defSpecFragment() + ' ';
        }
    });
    return ans.trim();
};

CustomCommandBlockMorph.prototype.blockSpecFromFragments = function () {
    // for block instances while their prototype is being edited
    var ans = '';

    this.parts().forEach(part => {
        if (!part.fragment.isDeleted) {
            ans = ans + part.fragment.blockSpecFragment() + ' ';
        }
    });
    return ans.trim();
};

CustomCommandBlockMorph.prototype.declarationsFromFragments = function () {
    // returns a Map object for type declarations:
    //     key: inputName
    //     value: [type, default, options, isReadOnly]
    var ans = new Map();

    this.parts().forEach(part => {
        if (part instanceof BlockInputFragmentMorph) {
            ans.set(
                part.fragment.labelString,
                [
                    part.fragment.type,
                    part.fragment.defaultValue,
                    part.fragment.options,
                    part.fragment.isReadOnly,
                    part.fragment.isIrreplaceable,
                    part.fragment.separator,
                    part.fragment.collapse,
                    part.fragment.expand,
                    part.fragment.initialSlots,
                    part.fragment.minSlots,
                    part.fragment.maxSlots
                ]
            );
        }
    });
    return ans;
};

CustomCommandBlockMorph.prototype.parseSpec = function (spec) {
    if (!this.isPrototype) {
        return CustomCommandBlockMorph.uber.parseSpec.call(this, spec);
    }
    return CustomBlockDefinition.prototype.parseSpec(spec);
};

CustomCommandBlockMorph.prototype.mouseClickLeft = function () {
    if (!this.isPrototype) {
        return CustomCommandBlockMorph.uber.mouseClickLeft.call(this);
    }
    this.edit();
};

CustomCommandBlockMorph.prototype.edit = function () {
    var def = this.definition,
        editor, block,
        hat,
        rcvr;

    if (this.isPrototype) {
        block = this.definition.blockInstance();
        block.addShadow();
        hat = this.parentThatIsA(PrototypeHatBlockMorph);
        new BlockDialogMorph(
            null,
            (definition) => {
                if (definition) { // temporarily update everything
                    hat.blockCategory = definition.category;
                    hat.type = definition.type;
                    this.refreshPrototype();
                }
            },
            this
        ).openForChange(
            'Change block',
            hat.blockCategory,
            hat.type,
            this.world(),
            block.doWithAlpha(1, () => block.fullImage()),
            this.isInUse()
        );
    } else {
        // check for local custom block inheritance
        rcvr = this.scriptTarget();
        if (!this.isGlobal) {
            if (contains(
                    Object.keys(rcvr.inheritedBlocks()),
                    this.blockSpec
                )
            ) {
                this.duplicateBlockDefinition();
                return;
            }
            def = rcvr.getMethod(this.semanticSpec);
        }
        editor = new BlockEditorMorph(def, rcvr);
        editor.popUp();
        editor.changed();
    }
};

CustomCommandBlockMorph.prototype.labelPart = function (spec) {
    if (!this.isPrototype) {
        return CustomCommandBlockMorph.uber.labelPart.call(this, spec);
    }
    if ((spec[0] === '%') && (spec.length > 1)) {
        // return new BlockInputFragmentMorph(spec.slice(1));
        return new BlockInputFragmentMorph(spec.replace(/%/g, ''));
    }
    return new BlockLabelFragmentMorph(
        spec,
        CustomCommandBlockMorph.uber.labelPart.call(this, spec)
    );
};

CustomCommandBlockMorph.prototype.placeHolder = function () {
    var part;

    part = new BlockLabelPlaceHolderMorph();
    part.fontSize = this.fontSize * 1.4;
    part.color = new Color(45, 45, 45);
    part.fixLayout();
    return part;
};

CustomCommandBlockMorph.prototype.attachTargets = function () {
    if (this.isPrototype) {
        return [];
    }
    return CustomCommandBlockMorph.uber.attachTargets.call(this);
};

CustomCommandBlockMorph.prototype.isInUse = function () {
    // answer true if an instance of my definition is found
    // in any of my receiver's scripts or block definitions
    // NOTE: for sprite-local blocks only to be used in a situation
    // where the user actively clicks on a block in the IDE,
    // e.g. to edit it (and change its type)
    var def = this.definition,
        rcvr = this.scriptTarget(),
        ide = rcvr.parentThatIsA(IDE_Morph);
    if (def.isGlobal && ide) {
        return ide.sprites.asArray().concat([ide.stage]).some((any, idx) =>
            any.usesBlockInstance(def, false, idx)
        );
    }
    return rcvr.allDependentInvocationsOf(this.blockSpec).length > 0;
};

// CustomCommandBlockMorph menu:

CustomCommandBlockMorph.prototype.userMenu = function () {
    var hat = this.parentThatIsA(PrototypeHatBlockMorph),
        rcvr = this.scriptTarget(),
        myself = this,
        shiftClicked = this.world().currentKey === 16,
        dlg, menu, def;

    function addOption(label, toggle, test, onHint, offHint) {
        menu.addItem(
            [
                test ? new SymbolMorph(
                    'checkedBox',
                    MorphicPreferences.menuFontSize * 0.75
                ) : new SymbolMorph(
                    'rectangle',
                    MorphicPreferences.menuFontSize * 0.75
                ),
                localize(label)
            ],
            toggle,
            test ? onHint : offHint
        );
    }

   function monitor(vName) {
        var stage = rcvr.parentThatIsA(StageMorph),
            varFrame = myself.variables;
        menu.addItem(
            vName + '...',
            function () {
                var watcher = detect(
                    stage.children,
                    function (morph) {
                        return morph instanceof WatcherMorph
                            && morph.target === varFrame
                            && morph.getter === vName;
                    }
                ),
                    others;
                if (watcher !== null) {
                    watcher.show();
                    watcher.fixLayout(); // re-hide hidden parts
                    return;
                }
                watcher = new WatcherMorph(
                    vName + ' ' + localize('(temporary)'),
                    SpriteMorph.prototype.blockColor.variables,
                    varFrame,
                    vName
                );
                watcher.setPosition(stage.position().add(10));
                others = stage.watchers(watcher.left());
                if (others.length > 0) {
                    watcher.setTop(others[others.length - 1].bottom());
                }
                stage.add(watcher);
                watcher.fixLayout();
            }
        );
    }

    if (this.isPrototype) {
        menu = new MenuMorph(this);
        menu.addItem(
            "script pic...",
            function () {
                var ide = this.world().children[0],
                    top = this.topBlock(),
                    xml = ide.blocksLibraryXML(
                        [top.definition].concat(
                            top.definition.collectDependencies(
                                SpriteMorph.prototype.bootstrappedBlocks(),
                                [],
                                top.scriptTarget()
                            )
                        ),
                        null,
                        true
                    );
                ide.saveFileAs(
                    embedMetadataPNG(top.scriptPic(), xml),
                    'image/png',
                    (ide.getProjectName() || localize('untitled')) + ' ' +
                        localize('script pic')
                );
            },
            'save a picture\nof this script'
        );
        menu.addItem(
            "translations...",
            function () {
                hat.parentThatIsA(BlockEditorMorph).editTranslations();
            }
        );
        if (hat.inputs().length < 2) {
            menu.addItem(
                "block variables...",
                function () {
                    hat.enableBlockVars();
                }
            );
        } else {
            menu.addItem(
                "remove block variables...",
                function () {
                    hat.enableBlockVars(false);
                }
            );
        }
        if (this.isGlobal) {
            menu.addItem(
                "selector...",
                () => hat.editSelector(),
                "overload a primitive"
            );
        }
        if (this instanceof CustomHatBlockMorph) {
            addOption(
                'condition',
                () => {
                    this.semantics = this.semantics ? null : 'rule';
                    this.changed();
                },
                this.semantics === 'rule',
                'uncheck for\nevent semantics',
                'check for\ncondition semantics'
            );
        }
        addOption(
            'in palette',
            () => hat.isHelper = !hat.isHelper,
            !hat.isHelper,
            'uncheck to\nhide in palette',
            'check to\nshow in palette'
        );
        if (this instanceof ReporterBlockMorph) {
            menu.addItem(
                "return data type ...",
                () => hat.editReportType(),
                "specify what kind of data this block reports"
            );
        }
        addOption(
            'enforce types',
            () => hat.enforceTypes = !hat.enforceTypes,
            hat.enforceTypes,
            'uncheck for dynamically\ntyped inputs',
            'check to enforce\nstatically typed inputs'
        );
        menu.addItem(
            "export...",
            () => hat.exportBlockDefinition(),
            'including dependencies'
        );
    } else {
        menu = this.constructor.uber.userMenu.call(this);
        if (rcvr.parentThatIsA(IDE_Morph).config.noOwnBlocks) {
            return menu;
        }
        dlg = this.parentThatIsA(DialogBoxMorph);
        if (dlg && !(dlg instanceof BlockEditorMorph)) {
            return menu;
        }
        if (!menu) {
            menu = new MenuMorph(this);
        } else {
            menu.addLine();
        }
        if (this.isTemplate) { // inside the palette
            if (this.isGlobal) {
                if (shiftClicked) {
                    if (this.definition.isBootstrapped()) {
                        menu.addItem(
                            "un-bootstrap",
                            () => this.definition.unBootstrap(rcvr)
                        );
                    } else if (this.definition.selector) {
                        menu.addItem(
                            "bootstrap",
                            () => this.definition.bootstrap(rcvr),
                            'replace this corresponding primitive',
                            new Color(100, 0, 0)
                        );
                    }
                }
                menu.addItem(
                    "delete block definition...",
                    'deleteBlockDefinition'
                );
            } else { // local method
                if (contains(
                        Object.keys(rcvr.inheritedBlocks()),
                        this.blockSpec
                )) {
                    // inherited
                    addOption(
                        'inherited',
                        function () {
                            var ide = myself.parentThatIsA(IDE_Morph);
                            rcvr.customBlocks.push(
                                rcvr.getMethod(
                                    myself.blockSpec
                                ).copyAndBindTo(rcvr)
                            );
                            if (ide) {
                                ide.flushPaletteCache();
                                ide.refreshPalette();
                            }
                        },
                        true,
                        'uncheck to\ndisinherit',
                        null
                    );
                } else if (rcvr.exemplar &&
                    rcvr.exemplar.getMethod(this.blockSpec
                )) {
                    // shadowed
                    addOption(
                        'inherited',
                        'deleteBlockDefinition',
                        false,
                        null,
                        localize('check to inherit\nfrom')
                            + ' ' + rcvr.exemplar.name
                    );
                } else {
                    // own block
                    menu.addItem(
                        "delete block definition...",
                        'deleteBlockDefinition'
                    );
                }
            }
            menu.addItem(
                "duplicate block definition...",
                'duplicateBlockDefinition'
            );
            menu.addItem(
                "export block definition...",
                'exportBlockDefinition',
                'including dependencies'
            );
            if (!this.isGlobal || !this.definition.isBootstrapped()) {
                menu.addLine();
                def = this.isGlobal ? this.definition
                        : rcvr.getMethod(this.blockSpec);
                addOption(
                    'space above',
                    function () {
                        var ide = myself.parentThatIsA(IDE_Morph);
                        def.spaceAbove = !def.spaceAbove;
                        rcvr.recordUserEdit(
                            'palette',
                            'custom block',
                            def.isGlobal ? 'global' : 'local',
                            'space',
                            def.spaceAbove ? 'added' : 'removed',
                            def.abstractBlockSpec()
                        );
                        if (ide) {
                            ide.flushPaletteCache();
                            ide.refreshPalette();
                        }
                    },
                    def.spaceAbove,
                    'uncheck to remove space above',
                    'check to add space above'
                );
                menu.addPair(
                    [
                        new SymbolMorph(
                            'arrowUp',
                            MorphicPreferences.menuFontSize
                        ),
                        localize('move up')
                    ],
                    () => this.moveInPalette('up'),
                    null, // shortcut
                    'move one up in the palette'
                );
                menu.addPair(
                    [
                        new SymbolMorph(
                            'arrowDown',
                            MorphicPreferences.menuFontSize
                        ),
                        localize('move down')
                    ],
                    () => this.moveInPalette('down'),
                    null, // shortcut
                    'move one down in the palette'
                );
                menu.addLine();
            }
        } else { // inside a script
            // if global or own method - let the user delete the definition
            if (this.isGlobal && contains(
                    Object.keys(rcvr.ownBlocks()),
                    this.blockSpec
                )
            ) {
                menu.addItem(
                    "delete block definition...",
                    'deleteBlockDefinition'
                );
            }
        }

        this.variables.names().forEach(vName =>
            monitor(vName)
        );
    }
    menu.addItem("edit...", 'edit'); // works also for prototypes
    return menu;
};

CustomCommandBlockMorph.prototype.moveInPalette = function (dir = 'up') {
    var method, idx, blocks, cat, t_idx,
        rcvr = this.scriptTarget(),
        ide = rcvr.parentThatIsA(IDE_Morph),
        swap = (arr, i1, i2) => {
            let tmp = arr[i1];
            arr[i1] = arr[i2];
            arr[i2] = tmp;
        };
    if (this.isGlobal) {
        method = this.definition;
        blocks = rcvr.parentThatIsA(StageMorph).globalBlocks;
    } else {
        method = rcvr.getLocalMethod(this.blockSpec);
        blocks = rcvr.customBlocks;
	}
    idx = blocks.indexOf(method);
    if (idx > -1) {
        cat = blocks[idx].category;
        if (dir === 'up') {
            for (t_idx = idx - 1; t_idx > -1; t_idx -= 1) {
                if (blocks[t_idx].category === cat && !blocks[t_idx].isHelper) {
                    break;
                }
            }
        } else { // 'down'
            for (t_idx = idx + 1; t_idx < blocks.length; t_idx += 1) {
                if (blocks[t_idx].category === cat && !blocks[t_idx].isHelper) {
                    break;
                }
            }
        }
        if (-1 < t_idx && t_idx < blocks.length) {
            swap(blocks, t_idx, idx);
        }
    }
    if (ide) {
        ide.flushPaletteCache();
        ide.refreshEmptyCategories();
        ide.refreshPalette();
    }    
};

CustomCommandBlockMorph.prototype.exportBlockDefinition = function () {
    var rcvr = this.scriptTarget(),
        ide = rcvr.parentThatIsA(IDE_Morph),
        def = this.isGlobal || this instanceof PrototypeHatBlockMorph ?
            this.definition
                : rcvr.getMethod(this.blockSpec);
    new BlockExportDialogMorph(
        ide.serializer,
        [def].concat(def.collectDependencies(
            SpriteMorph.prototype.bootstrappedBlocks(),
            [],
            rcvr
        )),
        ide
    ).popUp(this.world());
};

CustomCommandBlockMorph.prototype.duplicateBlockDefinition = function () {
    var rcvr = this.scriptTarget(),
        ide = this.parentThatIsA(IDE_Morph),
        def = this.isGlobal ? this.definition : rcvr.getMethod(this.blockSpec),
        dup = def.copyAndBindTo(rcvr),
        spec = dup.spec,
        exp = dup.body? dup.body.expression : null,
        count = 1;

    function rebindRecursiveCalls(topBlock) {
        topBlock.forAllChildren(morph => {
            if (morph.definition === def) {
                morph.definition = dup;
                morph.refresh();
            }
        });
    }

    if (this.isGlobal) {
        ide.stage.globalBlocks.push(dup);
    } else {
        rcvr.customBlocks.push(dup);
    }

    // find a unique spec
    while (rcvr.doubleDefinitionsFor(dup).length > 0) {
        count += 1;
        dup.spec = spec + ' (' + count + ')';
    }

    // rebind recursive calls
    dup.scripts.forEach(script => rebindRecursiveCalls(script));
    if (exp instanceof BlockMorph) {
        rebindRecursiveCalls(exp);
    }
 

    ide.flushPaletteCache();
    ide.refreshPalette();
    rcvr.recordUserEdit(
        'palette',
        'custom block',
        this.isGlobal ? 'global' : 'local',
        'duplicate definition',
        dup.abstractBlockSpec()
    );
    new BlockEditorMorph(dup, rcvr).popUp();
};

CustomCommandBlockMorph.prototype.deleteBlockDefinition = function () {
    var idx, stage, ide, method, block,
        rcvr = this.scriptTarget();
    if (this.isPrototype) {
        return null; // under construction...
    }
    method = this.isGlobal? this.definition
            : rcvr.getLocalMethod(this.blockSpec);
    if (method.isBootstrapped()) {
        rcvr.restorePrimitive(method);
        return;
    }
    block = method.blockInstance();
    new DialogBoxMorph(
        this,
        () => {
            rcvr.deleteAllBlockInstances(method);
            if (method.isGlobal) {
                stage = rcvr.parentThatIsA(StageMorph);
                idx = stage.globalBlocks.indexOf(method);
                if (idx !== -1) {
                    stage.globalBlocks.splice(idx, 1);
                }
            } else {
                // delete local definition
                idx = rcvr.customBlocks.indexOf(method);
                if (idx !== -1) {
                    rcvr.customBlocks.splice(idx, 1);
                }
                // refresh instances of inherited method, if any
                method = rcvr.getMethod(this.blockSpec);
                if (method) {
                    rcvr.allDependentInvocationsOf(this.blockSpec).forEach(
                        block => block.refresh(method)
                    );
                }
            }
            ide = rcvr.parentThatIsA(IDE_Morph);
            if (ide) {
                ide.flushPaletteCache();
                ide.refreshEmptyCategories();
                ide.refreshPalette();
            }
            rcvr.recordUserEdit(
                'palette',
                'custom block',
                this.isGlobal ? 'global' : 'local',
                'delete definition',
                this.abstractBlockSpec()
            );
        },
        this
    ).askYesNo(
        'Delete Custom Block',
        localize('block deletion dialog text'), // long string lookup
        this.world(),
        block.doWithAlpha(
            1,
            () => {
                block.addShadow();
                return block.fullImage();
            }
        )
    );
};

// CustomCommandBlockMorph relabelling

CustomCommandBlockMorph.prototype.relabel = function (alternatives) {
    var menu = new MenuMorph(this),
        oldSpec = this.abstractBlockSpec(),
        oldInputs = this.inputs().map(each => each.fullCopy());
    alternatives.forEach(alt => {
        var def, block, sel, off;
        if (alt instanceof CustomBlockDefinition) {
            def = alt;
            block = def.blockInstance();
            block.restoreInputs(oldInputs);
        } else { // assume a selector or tuple: selector, offset
            if (alt instanceof Array) {
                sel = alt[0];
                off = -alt[1];
            } else {
                sel = alt;
                off = 0;
            }
            block = SpriteMorph.prototype.blockForSelector(sel, true);
            if (!block.isCustomBlock || !block.isGlobal) {
                return;
            }
            def = block.definition;
            block.restoreInputs(oldInputs, off);
        }
        block.fixBlockColor(null, true);
        block.addShadow(new Point(3, 3));
        menu.addItem(
            block.doWithAlpha(1, () => block.fullImage()),
            () => {
                this.definition = def;
                this.isGlobal = def.isGlobal;
                this.refresh(def, off);
                this.fixLayout();
                this.scriptTarget().recordUserEdit(
                    'scripts',
                    'block',
                    'relabel',
                    oldSpec,
                    this.abstractBlockSpec()
                );
            }
        );
    });
    menu.popup(this.world(), this.bottomLeft().subtract(new Point(
        8,
        this instanceof CommandBlockMorph ? this.corner : 0
    )));
};

CustomCommandBlockMorph.prototype.alternatives = function () {
    var rcvr = this.scriptTarget(),
        stage = rcvr.parentThatIsA(StageMorph),
        allDefs = rcvr.customBlocks.concat(stage.globalBlocks),
        type = this instanceof CommandBlockMorph ? 'command'
            : (this.isPredicate ? 'predicate' : 'reporter');

    if (this.isGlobal && this.definition.primitive) {
        return (SpriteMorph.prototype.blockAlternatives[
            this.definition.primitive] || []).filter(sel =>
                StageMorph.prototype.hiddenPrimitives[sel] !== true);
    }
    return allDefs.filter(each =>
        each !== this.definition && each.type === type && !each.isHelper
    );
};
