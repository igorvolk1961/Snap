// BlockMorph //////////////////////////////////////////////////////////

/*
    I am an abstraction of all blocks (commands, reporters, hats).

    Aside from the visual settings inherited from Morph and
    SyntaxElementMorph my most important attributes and public
    accessors are:

    selector        - (string) name of method to be triggered
    scriptTarget()  - answer the object (sprite) to which I apply
    inputs()        - answer an array with my arg slots and nested reporters
    defaults        - an optional Array containing default input values
    topBlock()      - answer the top block of the stack I'm attached to
    blockSpec       - a formalized description of my label parts
    setSpec()       - force me to change my label structure
    evaluate()      - answer the result of my evaluation
    isUnevaluated() - answer whether I am part of a special form

    Zebra coloring provides a mechanism to alternate brightness of nested,
    same colored blocks (of the same category). The deviation of alternating
    brightness is set in the preferences setting:

    zebraContrast - <number> percentage of brightness deviation

    attribute. If the attribute is set to zero, zebra coloring is turned
    off. If it is a positive number, nested blocks will be colored in
    a brighter shade of the same hue and the label color (for texts)
    alternates between white and black. If the attribute is set to a negative
    number, nested blocks are colored in a darker shade of the same hue
    with no alternating label colors.

    Note: Some of these methods are inherited from SyntaxElementMorph
    for technical reasons, because they are shared among Block and
    MultiArgMorph (e.g. topBlock()).

    blockSpec is a formatted string consisting of plain words and
    reserved words starting with the percent character (%), which
    represent the following pre-defined input slots and/or label
    features:

    arity: single

    %br     - user-forced line break
    %s      - white rectangular type-in slot ("string-type")
    %txt    - white rectangular type-in slot ("text-type")
    %mlt    - white rectangular type-in slot ("multi-line-text-type")
    %code   - white rectangular type-in slot, monospaced font
    %n      - white roundish type-in slot ("numerical")
    %dir    - white roundish type-in slot with drop-down for directions
    %inst   - white roundish type-in slot with drop-down for instruments
    %ida    - white roundish type-in slot with drop-down for list indices
    %idx    - white roundish type-in slot for indices incl. "random"
    %dim    - white roundish type-in slot for dimensinos incl. "current"
    %obj    - specially drawn slot for object reporters
    %rel    - chameleon colored rectangular drop-down for relation options
    %spr    - chameleon colored rectangular drop-down for object-names
    %col    - chameleon colored rectangular drop-down for collidables
    %dst    - chameleon colored rectangular drop-down for destinations
    %cst    - chameleon colored rectangular drop-down for costume-names
    %eff    - chameleon colored rectangular drop-down for graphic effects
    %snd    - chameleon colored rectangular drop-down for sound names
    %key    - chameleon colored rectangular drop-down for keyboard keys
    %msg    - chameleon colored rectangular drop-down for messages
    %att    - chameleon colored rectangular drop-down for attributes
    %fun    - chameleon colored rectangular drop-down for math functions
    %typ    - chameleon colored rectangular drop-down for data types
    %var    - chameleon colored rectangular drop-down for variable names
    %shd    - Chameleon colored rectuangular drop-down for shadowed var names
    %b      - chameleon colored hexagonal slot (for predicates)
    %bool   - chameleon colored hexagonal slot (for predicates), static
    %l      - list icon
    %c      - C-shaped command slot, special form for primitives
    %loop   - C-shaped with loop arrow, special form for certain primitives
    %ca     - C-shaped with loop arrow, for custom blocks
    %cs     - C-shaped, auto-reifying, accepts reporter drops
    %cl     - C-shaped, auto-reifying, rejects reporters
    %cla    - C-shaped with loop arrows, auto-reifying, rejects reporters
    %clr    - interactive color slot
    %adt    - chameleon colored oval slot displaying a typestring
    %t      - inline variable reporter template
    %anyUE  - white rectangular type-in slot, unevaluated if replaced
    %boolUE - chameleon colored hexagonal slot, unevaluated if replaced
    %f      - round function slot, unevaluated if replaced,
    %r      - round reporter slot
    %p      - hexagonal predicate slot
    %vid    - chameleon colored rectangular drop-down for video modes
    %scn    - chameleon colored rectangular drop-down for scene names

    rings:

    %cmdRing    - command slotted ring with %ringparms
    %repRing    - round slotted ringn with %ringparms
    %predRing   - diamond slotted ring with %ringparms

    arity: multiple

    %mult%x      - where %x stands for any of the above single inputs
    %group%x%y   - where %x and %y stand for any of the above single inputs
    %inputs      - for an additional text label 'with inputs'
    %words       - for an expandable list of default 2 (used in JOIN)
    %lists       - for an expandable list of default 2 lists (CONCAT)
    %exp         - for a static expandable list of minimum 0 (used in LIST)
    %scriptVars  - for an expandable list of variable reporter templates
    %parms       - for an expandable list of formal parameters
    %ringparms   - the same for use inside Rings

    special form: upvar

    %upvar       - same as %t (inline variable reporter template)

    special form: input name

    %inputName   - variable blob (used in input type dialog)

    examples:

        'if %b %c else %c'        - creates Scratch's If/Else block
        'set pen color to %clr'   - creates Scratch's Pen color block
        'list %mult%s'            - creates BYOB's list reporter block
        'call %n %inputs'         - creates BYOB's Call block
        'the script %parms %c'    - creates BYOB's THE SCRIPT block
*/

// BlockMorph inherits from SyntaxElementMorph:

BlockMorph.prototype = new SyntaxElementMorph();
BlockMorph.prototype.constructor = BlockMorph;
BlockMorph.uber = SyntaxElementMorph.prototype;

// BlockMorph preferences settings:

BlockMorph.prototype.isCachingInputs = true;
BlockMorph.prototype.zebraContrast = 40; // alternating color brightness

// BlockMorph sound feedback:

BlockMorph.prototype.snapSound = null;

BlockMorph.prototype.toggleSnapSound = function () {
    if (this.snapSound !== null) {
        this.snapSound = null;
    } else {
        BlockMorph.prototype.snapSound = document.createElement('audio');
        BlockMorph.prototype.snapSound.src = 'src/click.wav';
    }
    CommentMorph.prototype.snapSound = BlockMorph.prototype.snapSound;
};

// BlockMorph instance creation:

export function BlockMorph() {
    this.init();
}

BlockMorph.prototype.init = function () {
    this.selector = null; // name of method to be triggered
    this.blockSpec = ''; // formal description of label and arguments
    this.comment = null; // optional "sticky" comment morph
    this.enforceTypes = false;

    // not to be persisted:
    this.instantiationSpec = null; // spec to set upon fullCopy() of template
    this.category = null; // for zebra coloring (non persistent)
    this.isCorpse = false; // marked for deletion fom a custom block definition
    this.afterglow = 0; // frame count-down for displaying the "active" halo

    BlockMorph.uber.init.call(this);
    this.color = new Color(102, 102, 102);
    this.cachedInputs = null;
};

BlockMorph.prototype.scriptTarget = function (noError) {
    // answer the sprite or stage that this block acts on,
    // if the user clicks on it.
    // NOTE: since scripts can be shared by more than a single sprite
    // this method only gives the desired result within the context of
    // the user actively clicking on a block inside the IDE
    // there is no direct relationship between a block and a sprite.
    var scripts = this.parentThatIsA(ScriptsMorph),
        ide, dlg;
    if (scripts) {
        return scripts.scriptTarget();
    }
    ide = this.parentThatIsA(IDE_Morph);
    if (ide) {
        return ide.currentSprite;
    }
    dlg = this.parentThatIsA(DialogBoxMorph);
    if (dlg) {
        if (isSnapObject(dlg.target)) {
            return dlg.target;
        }
        if (dlg.target instanceof IDE_Morph) {
            return dlg.target.currentSprite;
        }
    }
    if (noError) {return null; }
    throw new Error('script target cannot be found for orphaned block');
};

BlockMorph.prototype.toString = function () {
    return 'a ' +
        (this.constructor.name ||
            this.constructor.toString().split(' ')[1].split('(')[0]) +
        ' ("' +
        this.blockSpec.slice(0, 30) + '...")';
};

// BlockMorph spec:

BlockMorph.prototype.parseSpec = function (spec) {
    var result = [],
        words,
        word = '';

    words = isString(spec) ? spec.split(' ') : [];
    if (words.length === 0) {
        words = [spec];
    }
    if (this.labelWordWrap) {
        return words;
    }

    function addWord(w) {
        if ((w[0] === '%') && (w.length > 1)) {
            if (word !== '') {
                result.push(word);
                word = '';
            }
            result.push(w);
        } else {
            if (word !== '') {
                word += ' ' + w;
            } else {
                word = w;
            }
        }
    }

    words.forEach(each => addWord(each));
    if (word !== '') {
        result.push(word);
    }
    return result;
};

BlockMorph.prototype.setSpec = function (spec, definition) {
    var part,
        inputIdx = -1;

    if (!spec) {return; }
    this.parts().forEach(part =>
        part.destroy()
    );
    if (this.isPrototype) {
        this.add(this.placeHolder());
    }
    this.parseSpec(spec).forEach((word, idx, arr) => {
        if (word[0] === '%' && (word !== '%br')) {
            inputIdx += 1;
        }
        part = this.labelPart(word);
        if (isNil(part)) {
            // console.log('could not create label part', word);
            return;
        }
        this.add(part);
        if (!(part instanceof CommandSlotMorph ||
                part instanceof StringMorph)) {
            part.fixLayout();
            part.rerender();
        }
        if (part instanceof RingMorph) {
            part.fixBlockColor();
        }
        if (part instanceof MultiArgMorph ||
                part.constructor === CommandSlotMorph ||
                part.constructor === RingCommandSlotMorph) {
            part.fixLayout();
        }
        if (this.isPrototype) {
            this.add(this.placeHolder());
        }
        if (this.isCustomBlock) {
            if (part instanceof InputSlotMorph ||
                part instanceof MultiArgMorph
            ) {
                part.setChoices.apply(
                    part,
                    (definition || this.definition).inputOptionsOfIdx(inputIdx)
                );
            }
            if (part instanceof ArgMorph &&
                    !(part instanceof TemplateSlotMorph)) {
                part.isStatic = (definition
                    || this.definition).isIrreplaceableInputIdx(inputIdx);
                part.canBeEmpty = !part.isStatic;
            }
        }
    });
    this.blockSpec = spec;
    this.fixLayout();
    this.rerender();
    this.cachedInputs = null;
};

BlockMorph.prototype.userSetSpec = function (spec) {
    var tb = this.topBlock(),
        old = this.abstractBlockSpec();
    tb.fullChanged();
    this.setSpec(spec);
    tb.fullChanged();
    tb.scriptTarget().recordUserEdit(
        'scripts',
        'block',
        'label',
        old,
        this.abstractBlockSpec()
    );
};

BlockMorph.prototype.buildSpec = function () {
    // create my blockSpec from my parts - for demo purposes only
    this.blockSpec = '';
    this.parts().forEach(part => {
        if (part instanceof StringMorph) {
            this.blockSpec += part.text;
        } else if (part instanceof ArgMorph) {
            this.blockSpec += part.getSpec();
        } else if (part.isBlockLabelBreak) {
            this.blockSpec += part.getSpec();
        } else {
            this.blockSpec += '[undefined]';
        }
        this.blockSpec += ' ';
    });
    this.blockSpec = this.blockSpec.trim();
};

BlockMorph.prototype.rebuild = function (contrast) {
    // rebuild my label fragments, for use in ToggleElementMorphs
    this.setSpec(this.blockSpec);
    if (contrast) {
        this.inputs().forEach(input => {
            if (input instanceof ReporterBlockMorph) {
                input.setColor(input.color.lighter(contrast));
                input.setSpec(input.blockSpec);
            }
        });
    }
};

BlockMorph.prototype.abstractBlockSpec = function () {
	// answer the semantic block spec substituting each input
 	// with an underscore. Used as "name" of the Block.
    return this.parseSpec(this.blockSpec).map(str =>
        str === '%br' ? '$nl' : (str.length > 1 && (str[0]) === '%') ? '_' : str
    ).join(' ');
};

BlockMorph.prototype.localizeBlockSpec = function (spec) {
    // answer the translated block spec where the translation itself
    // is in the form of an abstract spec, i.e. with padded underscores
    // in place for percent-sign prefixed slot specs.
    var prefixes = ['%', '$'],
        slotSpecs = [],
        slotCount = -1,
        abstractSpec,
        translation;

    abstractSpec = this.parseSpec(spec).map(str => {
        if (str.length > 1 && prefixes.includes(str[0])) {
            slotSpecs.push(str);
            return '_';
        }
        return str;
    }).join(' ');

    // make sure to also remove any explicit slot specs from the translation
    translation = this.parseSpec(localize(abstractSpec)).map(str =>
        (str.length > 1 && prefixes.includes(str[0])) ? '_' : str
    ).join(' ');

    // replace abstract slot placeholders in the translation with their
    // concrete specs from the original block spec
    return translation.split(' ').map(word => {
        if (word === '_') {
            slotCount += 1;
            return slotSpecs[slotCount] || '';
        }
        return word;
    }).join(' ');
};

// BlockMorph menu:

BlockMorph.prototype.userMenu = function () {
    var menu = new MenuMorph(this),
        world = this.world(),
        myself = this,
        hasLine = false,
        proc = this.activeProcess(),
        top = this.topBlock(),
        vNames = proc && proc.context && proc.context.outerContext ?
                proc.context.outerContext.variables.names() : [],
        slot,
        mult,
        alternatives,
        compiledAlternatives,
        field,
        rcvr;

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

    function renameVar() {
        var blck = myself.fullCopy(),
            frag = myself.parent instanceof BlockInputFragmentMorph ?
                myself.parent.fragment
                : null;
        blck.addShadow();

        new DialogBoxMorph(
            myself,
            frag ?
                newName => {
                    myself.userSetSpec(newName);
                    myself.instantiationSpec = newName;
                    myself.parent.fragment.labelString = newName;
                }
                : myself.userSetSpec,
            myself
        ).prompt(
            "Variable name",
            frag ?
                frag.labelString
                : myself.blockSpec,
            world,
            blck.doWithAlpha(1, () => blck.fullImage()), // pic
            InputSlotMorph.prototype.getVarNamesDict.call(myself)
        );
    }

    menu.addItem(
        "help...",
        'showHelp'
    );
    if (!this.isCustomBlock &&
        SpriteMorph.prototype.customBlockDefinitionFor(this.selector)
    ) {
        menu.addItem("edit...", "editPrimitive");
    }
    if (this.isTemplate) {
        if (this.parent instanceof SyntaxElementMorph) { // in-line
            if (this.selector === 'reportGetVar') { // script var definition
                menu.addLine();
                menu.addItem(
                    'rename...',
                    renameVar,
                    'rename only\nthis reporter'
                );
                menu.addItem(
                    'rename all...',
                    'refactorInlineTemplate',
                    'rename all blocks that\naccess this variable'
                );
                if (this.parent.parent instanceof MultiArgMorph &&
                        this.parentThatIsA(ScriptsMorph)) {
                    // offer to insert / delete a variable slot
                    slot = this.parent;
                    mult = slot.parent;
                    menu.addLine();
                    if (!mult.maxInputs ||
                            (mult.inputs().length < mult.maxInputs)) {
                        if (!mult.is3ArgRingInHOF() ||
                                mult.inputs().length < 3) {
                            menu.addItem(
                                'insert a variable',
                                () => mult.insertNewInputBefore(
                                    slot,
                                    localize('variable')
                                )
                            );
                        }
                    }
                    if (mult.inputs().length > mult.minInputs) {
                        menu.addItem(
                            'delete variable',
                            () => mult.deleteSlot(slot)
                        );
                    }
                }
            }
        } else { // in palette
            if (this.selector === 'reportGetVar') {
                rcvr = this.scriptTarget();
                if (this.isInheritedVariable(false)) { // fully inherited
                    addOption(
                        'inherited',
                        () => rcvr.toggleInheritedVariable(this.blockSpec),
                        true,
                        'uncheck to\ndisinherit',
                        null
                    );
                } else { // not inherited
                    if (this.isInheritedVariable(true)) { // shadowed
                        addOption(
                            'inherited',
                            () => rcvr.toggleInheritedVariable(
                                this.blockSpec
                            ),
                            false,
                            null,
                            localize('check to inherit\nfrom')
                                + ' ' + rcvr.exemplar.name
                        );
                    }
                    addOption(
                        'transient',
                        'toggleTransientVariable',
                        this.isTransientVariable(),
                        'uncheck to save contents\nin the project',
                        'check to prevent contents\nfrom being saved'
                    );
                    menu.addLine();
                    menu.addItem(
                        'rename...',
                        'refactorPaletteTemplate',
                        'rename only\nthis reporter'
                    );
                    menu.addItem(
                        'rename all...',
                        () => this.refactorPaletteTemplate(true), // everywhere
                        'rename all blocks that\naccess this variable'
                    );
                    menu.addLine();
                    menu.addItem(
                        'delete',
                        () => rcvr.deleteVariable(
                            this.instantiationSpec || this.blockSpec,
                            !this.isLocalVarTemplate)
                    );
                }
            }

            // allow toggling inheritable attributes
            if (StageMorph.prototype.enableInheritance) {
                rcvr = this.scriptTarget();
                field = {
                    xPosition: 'x position',
                    yPosition: 'y position',
                    direction: 'direction',
                    getScale: 'size',
                    getCostumeIdx: 'costume #',
                    getVolume: 'volume',
                    getPan: 'balance',
                    reportShown: 'shown?',
                    getPenDown: 'pen down?'
                }[this.selector];
                if (field && rcvr && rcvr.exemplar) {
                    menu.addLine();
                    addOption(
                        'inherited',
                        () => rcvr.toggleInheritanceForAttribute(field),
                        rcvr.inheritsAttribute(field),
                        'uncheck to\ndisinherit',
                        localize('check to inherit\nfrom')
                            + ' ' + rcvr.exemplar.name
                    );
                }
            }

            if (StageMorph.prototype.enableCodeMapping) {
                menu.addLine();
                menu.addItem(
                    'header mapping...',
                    'mapToHeader'
                );
                menu.addItem(
                    'code mapping...',
                    'mapToCode'
                );
            }
        }
        return menu;
    }
    menu.addLine();
    if (this.selector === 'reportGetVar') {
        menu.addItem(
            'rename...',
            renameVar,
            'rename only\nthis reporter'
        );
    } else if (this.isCustomBlock && this.alternatives) {
        alternatives = this.alternatives();
        if (alternatives.length > 0) {
            menu.addItem(
                'relabel...',
                () => this.relabel(alternatives)
            );
        }
    } else {
        alternatives = (SpriteMorph.prototype.blockAlternatives[
            this.selector] || []).filter(sel =>
                StageMorph.prototype.hiddenPrimitives[sel] !== true);
        if (alternatives.length > 0) {
            menu.addItem(
                'relabel...',
                () => this.relabel(alternatives)
            );
        }
    }

    // direct relabelling:
    // - JIT-compile HOFs - experimental
    // - vector pen trails
    if (
        contains(
            ['reportMap', 'reportKeep', 'reportFindFirst', 'reportCombine'],
            this.selector
        )
    ) {
        compiledAlternatives = {
            reportMap : 'reportAtomicMap',
            reportKeep : 'reportAtomicKeep',
            reportFindFirst: 'reportAtomicFindFirst',
            reportCombine : 'reportAtomicCombine'
        };
        menu.addItem(
            'compile',
            () => this.setSelector(compiledAlternatives[this.selector]),
            'experimental!\nmake this reporter fast and uninterruptable\n' +
                'CAUTION: Errors in the ring\ncan break your Snap! session!'
        );
    } else if (
        contains(
            [
                'reportAtomicMap',
                'reportAtomicKeep',
                'reportAtomicFindFirst',
                'reportAtomicCombine'
            ],
            this.selector
        )
    ) {
        compiledAlternatives = {
            reportAtomicMap : 'reportMap',
            reportAtomicKeep : 'reportKeep',
            reportAtomicFindFirst: 'reportFindFirst',
            reportAtomicCombine : 'reportCombine'
        };
        menu.addItem(
            'uncompile',
            () => this.setSelector(compiledAlternatives[this.selector])
        );
    } else if (
        contains(
            ['reportPenTrailsAsCostume', 'reportPentrailsAsSVG'],
            this.selector
        )
    ) {
        alternatives = {
            reportPenTrailsAsCostume : 'reportPentrailsAsSVG',
            reportPentrailsAsSVG : 'reportPenTrailsAsCostume'
        };
        menu.addItem(
            localize(
                SpriteMorph.prototype.blocks[
                    alternatives[this.selector]
                ].spec
            ),
            () => {
                this.setSelector(alternatives[this.selector]);
                this.changed();
            }
        );
    }

    menu.addItem(
        "duplicate",
        () => {
            var dup = this.fullCopy(),
                ide = this.parentThatIsA(IDE_Morph),
                blockEditor = this.parentThatIsA(BlockEditorMorph);
            dup.pickUp(world);
            // register the drop-origin, so the block can
            // slide back to its former situation if dropped
            // somewhere where it gets rejected
            if (!ide && blockEditor) {
                ide = blockEditor.target.parentThatIsA(IDE_Morph);
            }
            if (ide) {
                world.hand.grabOrigin = {
                    origin: ide.palette,
                    position: ide.palette.center()
                };

                this.scriptTarget().recordUserEdit(
                    'scripts',
                    'block',
                    'duplicate',
                    this.abstractBlockSpec()
                );
            }
        },
        'make a copy\nand pick it up'
    );
    if (this instanceof CommandBlockMorph && this.nextBlock()) {
        menu.addItem(
            (proc ? this.fullCopy() : this).thumbnail(0.5, 60),
            () => {
                var cpy = this.fullCopy(),
                    nb = cpy.nextBlock(),
                    ide = this.parentThatIsA(IDE_Morph),
                    blockEditor = this.parentThatIsA(BlockEditorMorph);
                if (nb) {nb.destroy(); }
                cpy.pickUp(world);
                if (!ide && blockEditor) {
                    ide = blockEditor.target.parentThatIsA(IDE_Morph);
                }
                if (ide) {
                    world.hand.grabOrigin = {
                        origin: ide.palette,
                        position: ide.palette.center()
                    };
                }
            },
            'only duplicate this block'
        );
        menu.addItem(
            'extract',
            'userExtractJustThis',
            'only grab this block'
        );
    }
    menu.addItem(
        "delete",
        'userDestroy'
    );
    if (isNil(this.comment)) {
        menu.addItem(
            "add comment",
            () => {
                var comment = new CommentMorph();
                this.comment = comment;
                comment.block = this;
                comment.layoutChanged();

                // Simulate drag/drop for better undo/redo behavior
                var scripts = this.parentThatIsA(ScriptsMorph),
                    ide = this.parentThatIsA(IDE_Morph),
                    blockEditor = this.parentThatIsA(BlockEditorMorph);
                if (!ide && blockEditor) {
                    ide = blockEditor.target.parentThatIsA(IDE_Morph);
                }
                if (ide) {
                    world.hand.grabOrigin = {
                        origin: ide.palette,
                        position: ide.palette.center()
                    };
                }
                scripts.clearDropInfo();
                scripts.lastDropTarget = { element: this };
                scripts.lastDroppedBlock = comment;
                scripts.recordDrop(world.hand.grabOrigin);
            }
        );
    }
    menu.addLine();
    menu.addItem(
        "script pic...",
        () => {
            var ide = this.parentThatIsA(IDE_Morph) ||
                    this.parentThatIsA(BlockEditorMorph).target.parentThatIsA(
                        IDE_Morph),
                xml = top instanceof PrototypeHatBlockMorph ?
                    ide.blocksLibraryXML(
                        [top.definition].concat(
                            top.definition.collectDependencies(
                                [],
                                [],
                                top.scriptTarget()
                            )
                        ),
                        null,
                        true
                    )
                    : top.toXMLString();
            ide.saveFileAs(
                embedMetadataPNG(top.scriptPic(), xml),
                'image/png',
                (ide.getProjectName() || localize('untitled')) + ' ' +
                    localize('script pic')
            );
        },
        'save a picture\nof this script'
    );
    if (top instanceof ReporterBlockMorph ||
        (!(top instanceof PrototypeHatBlockMorph) &&
            top.allChildren().some((any) => any.selector === 'doReport'))
    ) {
        if (!ThreadManager.prototype.disableClickToRun) {
            menu.addItem(
                "result pic...",
                () => top.exportResultPic(),
                'save a picture of both\nthis script and its result'
            );
        }
    }
    if (top instanceof PrototypeHatBlockMorph) {
        menu.addItem(
            "export...",
            () => top.exportBlockDefinition(),
            'including dependencies'
        );
    } else {
        menu.addItem(
            'export script',
            () => top.exportScript(),
            'download this script\nas an XML file'
        );
    }
    if (StageMorph.prototype.enableCodeMapping) {
        menu.addLine();
        menu.addItem(
            "code...",
            () => top.showBubble(top.toCode(), null, rcvr || top.scriptTarget())
        );
    }
    menu.addItem(
        "Lisp code...",
        () => top.showBubble(top.toLisp(4), null, rcvr || top.scriptTarget())
    );
    if (proc) {
        if (vNames.length) {
            menu.addLine();
            vNames.forEach(vn =>
                menu.addItem(
                    vn + '...',
                    () => proc.doShowVar(vn)
                )
            );
        }
        proc.homeContext.variables.names().forEach(vn => {
            if (!contains(vNames, vn)) {
                menu.addItem(
                    vn + '...',
                    () => proc.doShowVar(vn)
                );
            }
        });
        return menu;
    }
    if (contains(
        ['doBroadcast', 'doBroadcastAndWait', 'reportPoll', 'receiveMessage',
            'receiveOnClone', 'receiveGo'],
        this.selector
    )) {
        hasLine = true;
        menu.addLine();
        menu.addItem(
            (this.selector.indexOf('receive') === 0 ?
                "senders..." : "receivers..."),
            'showMessageUsers'
        );
    }
    if (this.parent.parentThatIsA(RingMorph)) {
        if (!hasLine) {menu.addLine(); }
        menu.addItem("unringify", 'unringify');
        menu.addItem("ringify", 'ringify');
        return menu;
    }
    if (this.parent instanceof ReporterSlotMorph
            || (this.parent instanceof CommandSlotMorph)
    ) {
        return menu;
    }
    if (!(top instanceof PrototypeHatBlockMorph)) {
        if (!hasLine) {menu.addLine(); }
        rcvr = rcvr || this.scriptTarget(true);
        if (rcvr && !rcvr.parentThatIsA(IDE_Morph).config.noRingify) {
            menu.addItem("ringify", 'ringify');
        }
    }
    if (StageMorph.prototype.enableCodeMapping) {
        menu.addLine();
        menu.addItem(
            'header mapping...',
            'mapToHeader'
        );
        menu.addItem(
            'code mapping...',
            'mapToCode'
        );
    }
    return menu;
};

BlockMorph.prototype.showMessageUsers = function () {
    // for blocks that send, broadcast or receive a message
    var ide = this.parentThatIsA(IDE_Morph) ||
            this.parentThatIsA(BlockEditorMorph)
                .target.parentThatIsA(IDE_Morph),
        users = this.messageUsers();

    ide.corral.frame.contents.children.concat(ide.corral.stageIcon).forEach(
        icon => {
            if (users.includes(icon.object)) {
                icon.flash();
            }
        }
    );
};


BlockMorph.prototype.messageUsers = function () {
    // for the following selectors:
    // ['doBroadcast', 'doBroadcastAndWait',
    // 'receiveMessage', 'receiveOnClone', 'receiveGo']

    var ide = this.parentThatIsA(IDE_Morph) ||
            this.parentThatIsA(BlockEditorMorph)
                .target.parentThatIsA(IDE_Morph),
        isSender = this.selector === 'reportPoll' ||
            this.selector.indexOf('doBroadcast') === 0,
        isReceiver = this.selector.indexOf('receive') === 0,
        getter = isReceiver ? 'allSendersOf' : 'allHatBlocksFor',
        inputs = this.inputs(),
        message, receiverSlot, receiverName, knownSenders;

    if (this.selector === 'receiveGo') {
        message = '__shout__go__';
    } else if (this.selector === 'receiveOnClone') {
        message = '__clone__init__';
    } else if (inputs[0] instanceof InputSlotMorph) {
        message = inputs[0].evaluate();
        if (isSender && message instanceof Array) {
            message = message[0];
        }
    }

    if (isSender) {
        receiverSlot = inputs[1].inputs()[0];
        if (receiverSlot instanceof InputSlotMorph) {
            receiverName = receiverSlot.evaluate();
            if (receiverName instanceof Array) { // ['all']
                receiverName = null;
            }
        }
    } else if (isReceiver) {
        receiverName = this.scriptTarget().name;
    }

    if (message !== '') {
        if (isReceiver) {
            knownSenders = ide.stage.globalBlocksSending(message, receiverName);
        }

        return ide.sprites.asArray().concat([ide.stage]).filter(sprite =>
            sprite[getter](message, receiverName, knownSenders).length
        );
    }
    return [];
};


BlockMorph.prototype.isSending = function (message, receiverName, known = []) {
    if (typeof message === 'number') {
        message = message.toString();
    }
    return this.allChildren().some(morph => {
        var inputs, event, receiverSlot, eventReceiver;
        if (morph.isCustomBlock &&
                morph.isGlobal &&
                    contains(known, morph.definition)
        ) {
            return true;
        }
        if (morph.selector && (morph.selector === 'reportPoll' ||
            morph.selector.indexOf('doBroadcast') === 0)
        ) {
            inputs = morph.inputs();
            event = inputs[0].evaluate();
            if (event instanceof Array) {
                event = event[0];
            }
            receiverSlot = inputs[1].inputs()[0];
            if (receiverSlot instanceof InputSlotMorph) {
                eventReceiver = receiverSlot.evaluate();
                if (eventReceiver instanceof Array) { // ['all']
                    eventReceiver = null;
                }
            }
            return (!eventReceiver || (receiverName === eventReceiver)) &&
                ((event === message) ||
                    (message instanceof Array &&
                        message[0] === 'any message' &&
                        event !== '__shout__go__'));
        }
        return false;
    });
};

BlockMorph.prototype.developersMenu = function () {
    var menu = BlockMorph.uber.developersMenu.call(this);
    menu.addLine();
    menu.addItem("delete block", 'deleteBlock');
    menu.addItem(
        "spec...",
        () => new DialogBoxMorph(
            this,
            this.userSetSpec,
            this
        ).prompt(
            menu.title + '\nspec',
            this.blockSpec,
            this.world()
        )
    );
    return menu;
};

BlockMorph.prototype.isChangeableTo = function (type) {
    // answer whether it's safe to change my type, e.g. from command to
    // reporter or from global to sprite-local.
    // valid types "command", "reporter" and "predicate".
    //
    // a block is considered "changeable" if
    // -------------------------------------
    // * it's a command & the target type isn't also a command & doesn't have a
    //   next block & is unattached (e.g. the only expression inside a context).
    //
    // * it's a reporter or a predicate & the target type is a command & is
    //   unattached (e.g. the only expression inside a function context).
    //
    // * it's a reporter or a predicate & the target type is also a reporter or
    //   a predicate the type can always be changed

    var typ = this.type();
    if (typ === type) {return true; }
    if (typ === 'command' || type === 'command') {
        return this.isUnattached();
    }
    return true;
};

BlockMorph.prototype.type = function () {
    // private
    return this instanceof CommandBlockMorph ? 'command'
        : (this.isPredicate ? 'predicate' : 'reporter');
};

BlockMorph.prototype.isUnattached = function () {
    // private
    return ((this.nextBlock && !this.nextBlock()) || !this.nextBlock) &&
        !(this.parent instanceof SyntaxElementMorph) &&
        !(this.parent instanceof ScriptsMorph);
};

BlockMorph.prototype.isInheritedVariable = function (shadowedOnly) {
    // private - only for variable getter template inside the palette
    if (this.isTemplate &&
            (this.selector === 'reportGetVar') &&
            (this.parent instanceof FrameMorph)) {
        return contains(
            this.scriptTarget().inheritedVariableNames(shadowedOnly),
            this.blockSpec
        );
    }
    return false;
};

BlockMorph.prototype.isTransientVariable = function () {
    // private - only for variable getter template inside the palette
    var varFrame = this.scriptTarget().variables.silentFind(this.blockSpec);
    return varFrame ? varFrame.vars[this.blockSpec].isTransient : false;
};

BlockMorph.prototype.toggleTransientVariable = function () {
    // private - only for variable getter template inside the palette
    var varFrame = this.scriptTarget().variables.silentFind(this.blockSpec);
    if (!varFrame) {return; }
    varFrame.vars[this.blockSpec].isTransient =
        !(varFrame.vars[this.blockSpec].isTransient);
};

BlockMorph.prototype.deleteBlock = function () {
    // delete just this one block, keep inputs and next block around
    var scripts = this.parentThatIsA(ScriptsMorph),
        nb = this.nextBlock ? this.nextBlock() : null,
        tobefixed,
        isindef;
    if (scripts) {
        if (nb) {
            scripts.add(nb);
        }
        this.inputs().forEach(inp => {
            if (inp instanceof BlockMorph) {
                scripts.add(inp);
            }
        });
    }
    if (this instanceof ReporterBlockMorph &&
			((this.parent instanceof BlockMorph)
            	|| (this.parent instanceof MultiArgMorph)
            	|| (this.parent instanceof ReporterSlotMorph))) {
        this.parent.revertToDefaultInput(this);
    } else { // CommandBlockMorph
        if (this.parent && this.parent.fixLayout) {
            tobefixed = this.parentThatIsA(ArgMorph);
        } else { // must be in a custom block definition
            isindef = true;
        }
    }
    this.destroy();
    if (isindef) {
        /*
            since the definition's body still points to this block
            even after it has been destroyed, mark it to be deleted
            later.
        */
        this.isCorpse = true;
    }
    if (tobefixed) {
        tobefixed.fixLayout();
    }
};

BlockMorph.prototype.ringify = function () {
    // wrap a Ring around me
    var ring, top, center,
        target = this.selectForEdit(); // copy-on-edit
    if (target !== this) {
        return this.ringify.call(target);
    }
    ring = new RingMorph();
    top = this.topBlock();
    center = top.fullBounds().center();
    if (this.parent === null) {return null; }
    top.fullChanged();
    if (this.parent instanceof SyntaxElementMorph) {
        if (this instanceof ReporterBlockMorph) {
            this.parent.replaceInput(this, ring, true); // don't vanish
            ring.embed(this, null, true); // don't vanish
        } else if (top) { // command or hat
            top.parent.add(ring);
            ring.embed(top);
            ring.setCenter(center);
        }
    } else {
        this.parent.add(ring);
        ring.embed(this);
        ring.setCenter(center);
    }
    this.fixBlockColor(null, true);
    top.fullChanged();
    this.scriptTarget().recordUserEdit(
        'scripts',
        'block',
        'ringify',
        this.abstractBlockSpec()
    );
};

BlockMorph.prototype.unringify = function () {
    // remove a Ring around me, if any
    var ring, top, center, scripts, block,
        target = this.selectForEdit(); // copy-on-edit
    if (target !== this) {
        return this.unringify.call(target);
    }
    ring = this.parent.parentThatIsA(RingMorph);
    top = this.topBlock();
    scripts = this.parentThatIsA(ScriptsMorph);
    if (ring === null) {return null; }
    block = ring.contents();
    center = ring.center();

    top.fullChanged();
    if (ring.parent instanceof SyntaxElementMorph) {
        if (block instanceof ReporterBlockMorph) {
            ring.parent.replaceInput(ring, block);
        } else if (scripts) {
            scripts.add(block);
            block.setFullCenter(center);
            block.moveBy(20);
            ring.parent.revertToDefaultInput(ring);
        }
    } else {
        ring.parent.add(block);
        block.setFullCenter(center);
        ring.destroy();
    }
    this.fixBlockColor(null, true);
    top.fullChanged();
    this.scriptTarget().recordUserEdit(
        'scripts',
        'block',
        'unringify',
        this.abstractBlockSpec()
    );
};

BlockMorph.prototype.relabel = function (alternativeSelectors) {
    // morph one block into another trying to keep the inputs in place
    // alternative Selector can either be a string representing
    // a block selector or a 2-item array containing a string and
    // an integer offset for restoring inputs
    var menu, oldInputs,
        target = this.selectForEdit(); // copy-on-edit
    if (target !== this) {
        return this.relabel.call(target, alternativeSelectors);
    }
    menu = new MenuMorph(this);
    oldInputs = this.inputs();
    alternativeSelectors.forEach(alternative => {
        var block, selector, offset;
        if (alternative instanceof Array) {
            selector = alternative[0];
            offset = -alternative[1];
        } else {
            selector = alternative;
            offset = 0;
        }
        block = SpriteMorph.prototype.blockForSelector(selector, true);
        block.restoreInputs(oldInputs, offset);
        block.fixBlockColor(null, true);
        block.addShadow(new Point(3, 3));
        menu.addItem(
            block.doWithAlpha(1, () => block.fullImage()),
            () => {
                var old = this.abstractBlockSpec();
                this.setSelector(selector, -offset);
                this.scriptTarget().recordUserEdit(
                    'scripts',
                    'block',
                    'relabel',
                    old,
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


BlockMorph.prototype.setSelector = function (aSelector, inputOffset = 0) {
    // private - used only for relabel()
    // input offset is optional and can be used to shift the inputs
    // to be restored
    var oldInputs = this.inputs(),
        scripts = this.parentThatIsA(ScriptsMorph),
        surplus,
        info,
        slots,
        i;
    info = SpriteMorph.prototype.blocks[aSelector];
    this.setCategory(info.category);
    this.selector = aSelector;
    this.setSpec(this.localizeBlockSpec(info.spec));
    this.defaults = info.defaults || [];

    // restore default values
    slots = this.inputs();
    if (slots[0] instanceof MultiArgMorph) {
        slots[0].setContents(this.defaults);
        slots[0].defaults = this.defaults;
    } else {
        for (i = 0; i < this.defaults.length; i += 1) {
            if (this.defaults[i] !== null && slots[i].setContents) {
                slots[i].setContents(this.defaults[i]);
            }
        }
    }

    // restore previous inputs
    surplus = this.restoreInputs(oldInputs, -inputOffset);
    this.fixLabelColor();
    this.fixLayout();

    // place surplus blocks on scipts
    if (scripts && surplus?.length) {
        surplus.forEach(blk => {
            blk.moveBy(10);
            scripts.add(blk);
        });
    }
};

BlockMorph.prototype.restoreInputs = function (oldInputs, offset = 0) {
    // private - used only for relabel()
    // try to restore my previous inputs when my spec has been changed
    // return an Array of left-over blocks, if any
    // optional offset parameter allows for shifting the range
    // of inputs to be restored
    var old, nb, i, src, trg,
        element = this,
        inputs = this.inputs(),
        leftOver = [];

    function preserveBlocksIn(slot) {
        if (slot instanceof ReporterBlockMorph) {
            leftOver.push(slot);
        } else if (slot instanceof CommandSlotMorph) {
            nb = slot.nestedBlock();
            if (nb) {
                leftOver.push(nb);
            }
        } else if (slot instanceof MultiArgMorph) {
            slot.inputs().forEach(inp => {
                if (inp instanceof ReporterBlockMorph) {
                    leftOver.push(inp);
                } else if (inp instanceof CommandSlotMorph) {
                    nb = inp.nestedBlock();
                    if (nb) {
                        leftOver.push(nb);
                    }
                }
            });
        }
    }

    // gather leading surplus blocks
    for (i = 0; i < offset; i += 1) {
        preserveBlocksIn(oldInputs[i]);
    }

    // special cases for relabelling to / from single variadic infix reporters
    src = oldInputs[0];
    trg = inputs[0];

    // 1.
    // both blocks have exactly one variadic slot, with the same slot spec but
    // different infixes, and not nessesarily matching numbers of expanded
    // slots.
    if (oldInputs.length === 1 &&
        (inputs.length === 1) &&
        src instanceof MultiArgMorph &&
        trg instanceof MultiArgMorph &&
        src.slotSpec === trg.slotSpec &&
        (src.infix !== trg.infix)
    ) {
        element = trg;
        oldInputs = src.inputs();
        while(element.inputs().length < oldInputs.length) {
            element.addInput();
        }
        inputs = element.inputs();
    }

    // 2.
    // this block has a single variadic infix slot which will hold all of the
    // old block inputs.
    else if (oldInputs.length &&
        (inputs.length === 1) &&
        trg instanceof MultiArgMorph &&
        !(src instanceof MultiArgMorph) &&
        !(src instanceof ArgLabelMorph)
    ) {
        element = trg;
        inputs = element.inputs();
    }

    // 3.
    // the old inputs are a single variadic infix slot whose inputs will be
    // distributed over this blocks non-variadic slots
    else if (oldInputs.length === 1 &&
        inputs.length &&
        src instanceof MultiArgMorph &&
        !(trg instanceof MultiArgMorph)
    ) {
        oldInputs = src.inputs();
    }

    // restore matching inputs in their original order
    inputs.forEach(inp => {
        old = oldInputs[offset];
        if (old instanceof ArgLabelMorph) {
            old = old.argMorph();
        }
        if (old instanceof RingMorph) {
            if (old.contents()) {
                element.replaceInput(inp, old.fullCopy());
            }
            // otherwise ignore the empty ring
        } else if (old instanceof ReporterBlockMorph) {
            if (inp instanceof TemplateSlotMorph || inp.isStatic) {
                leftOver.push(old);
            } else {
                element.replaceInput(inp, old.fullCopy());
            }
        } else if (old && inp instanceof InputSlotMorph) {
            // original - turns empty numberslots to 0:
            // inp.setContents(old.evaluate());
            // "fix" may be wrong b/c constants
            if (old.contents) {
                inp.setContents(old.contents().text);
                if (old.constant) {
                    inp.constant = old.constant;
                }
            }
        } else if (old instanceof CSlotMorph && inp instanceof CSlotMorph) {
            nb = old.nestedBlock();
            if (nb) {
                inp.nestedBlock(nb.fullCopy());
            }
        } else if (old instanceof MultiArgMorph &&
                inp instanceof MultiArgMorph &&
                (old.slotSpec === inp.slotSpec) &&
                old.infix === inp.infix) {
            element.replaceInput(inp, old.fullCopy());
        } else {
            preserveBlocksIn(old);
        }
        offset += 1;
    });

    // gather trailing surplus blocks
    for (offset; offset < oldInputs.length; offset += 1) {
        preserveBlocksIn(oldInputs[offset]);
    }
    element.cachedInputs = null;
    this.cachedInputs = null;
    return leftOver;
};

// BlockMorph helpscreens

BlockMorph.prototype.showHelp = function () {
    var myself = this,
        ide = this.parentThatIsA(IDE_Morph),
        pic = new Image(),
        dlg,
        help,
        def,
        comment,
        block,
        spec,
        ctx;

    if (this.isCustomBlock) {
        if (this.isGlobal) {
            spec = this.definition.selector || this.definition.helpSpec();
        } else {
            spec = this.scriptTarget().getMethod(this.blockSpec).helpSpec();
        }
    } else {
        spec = this.selector;
    }

    if (!ide) {
        dlg = this.parentThatIsA(DialogBoxMorph);
        if (dlg && isSnapObject(dlg.target)) {
            ide = dlg.target.parentThatIsA(IDE_Morph);
        }
    }

    pic.onload = function () {
        help = newCanvas(new Point(pic.width, pic.height), true); // nonRetina
        ctx = help.getContext('2d');
        ctx.drawImage(pic, 0, 0);
        new DialogBoxMorph().inform(
            'Help',
            null,
            myself.world(),
            help
        );
    };

    if (this.isCustomBlock) {
        def = this.isGlobal ? this.definition
                : this.scriptTarget().getMethod(this.blockSpec);
        comment = def.comment;
        if (comment) {
            block = def.blockInstance();
            block.refreshDefaults(def);
            comment = comment.fullCopy();
            comment.contents.parse();
            help = '';
            comment.contents.lines.forEach(line =>
                help = help + '\n' + line
            );
            new DialogBoxMorph().inform(
                'Help',
                help.substr(1),
                myself.world(),
                block.doWithAlpha(
                    1,
                    () => {
                        block.addShadow();
                        return block.fullImage();
                    }
                )
            );
            return;
        }
    }
    pic.src = ide.resourceURL('help', spec + '.png');
};

// BlockMorph exporting picture with result bubble

BlockMorph.prototype.exportResultPic = function () {
    var top = this.topBlock(),
        receiver = top.scriptTarget(),
        stage;
    if (top !== this) {return; }
    if (receiver) {
        stage = receiver.parentThatIsA(StageMorph);
        if (stage) {
            stage.threads.stopProcess(top);
            stage.threads.startProcess(top, receiver, false, true);
        }
    }
};

// BlockMorph exporting a script

BlockMorph.prototype.exportScript = function () {
    // assumes this is the script's top block
    var ide = this.parentThatIsA(IDE_Morph),
        blockEditor = this.parentThatIsA(BlockEditorMorph),
        xml;

    if (!ide && blockEditor) {
        ide = blockEditor.target.parentThatIsA(IDE_Morph);
    }
    if (!ide) {
        return;
    }

    xml = this.toXMLString();
    if (xml) {
        ide.saveXMLAs(
            xml,
            this.selector + ' script',
            false
        );
    }
};

BlockMorph.prototype.toXMLString = function (receiver) {
    // answer an xml string representation of this block and all the
    // following ones attached to it, including all dependencies.
    // specifying a receiver sprite is optional for cases where
    // the receiver sprite is not the currently edited one inside the IDE
    var ide = this.parentThatIsA(IDE_Morph) ||
            receiver?.parentThatIsA(IDE_Morph),
        blockEditor = this.parentThatIsA(BlockEditorMorph),
        isReporter = this instanceof ReporterBlockMorph,
        varNames = [],
        dependencies,
        localVarNames,
        globalData,
        localData;

    if (!ide && blockEditor) {
        ide = blockEditor.target.parentThatIsA(IDE_Morph);
    }
    if (!ide) {
        return;
    }

    // collect custom block definitions referenced in this script:
    dependencies = this.dependencies(false, receiver); // both global and local

    // collect variables referenced by included custom block definitions:
    dependencies.forEach(def =>
        def.dataDependencies().forEach(name => {
            if (!varNames.includes(name)) {
                varNames.push(name);
            }
        })
    );
    localData = (receiver || ide.currentSprite).variables.fork(varNames);
    localVarNames = localData.names(true); // include hidden
    varNames = varNames.filter(name => !localVarNames.includes(name));
    globalData = ide.globalVariables.fork(varNames);

    return '<script app="' +
        ide.serializer.app +
        '" version="' +
        ide.serializer.version +
        '">' +
        (dependencies.length ?
            ide.blocksLibraryXML(
                dependencies,
                null, // more categories
                false, // as file
                globalData,
                localData
            )
            : ''
        ) +
        (isReporter ? '<script>' : '') +
        ide.serializer.serialize(this) +
        (isReporter ? '</script>' : '') +
        '</script>';
};

BlockMorph.prototype.dependencies = function (onlyGlobal, receiver) {
    // answer an array containing all custom block definitions referenced
    // by this and the following blocks, optional parameter to constrain
    // to global definitions.
    // specifying a receiver sprite is optional for cases where
    // the receiver sprite is not the currently edited one inside the IDE
    // if a receiver is not specified  this method can only be called from
    // within the IDE because it needs to be able to determine the scriptTarget
    var dependencies = [],
        quasiPrims = SpriteMorph.prototype.quasiPrimitives(),
        rcvr = onlyGlobal ? null : (receiver || this.scriptTarget());
    this.forAllChildren(morph => {
        var def;
        if (morph.isCustomBlock) {
            if (!onlyGlobal || (onlyGlobal && morph.isGlobal)) {
                def = morph.isGlobal ? morph.definition
                    : rcvr.getMethod(morph.semanticSpec);
                if (!def.isBootstrapped()) {
                    [def].concat(def.collectDependencies(
                        quasiPrims,
                        [],
                        rcvr
                    )).forEach(
                        fun => {
                            if (!contains(dependencies, fun)) {
                                dependencies.push(fun);
                            }
                        }
                    );
                }
            }
        }
    });
    return dependencies;
};

// BlockMorph syntax analysis

BlockMorph.prototype.toLisp = function (indentation = 0) {
    return Process.prototype.toTextSyntax(
        this.components()
    ).encode(0, indentation);
};

BlockMorph.prototype.components = function (parameterNames = []) {
    if (this instanceof ReporterBlockMorph) {
        return this.syntaxTree(parameterNames);
    }
    var seq = new List(this.blockSequence(true)).map((block, i) =>
        block.syntaxTree(i < 1 ? parameterNames : [])
    );
    return seq.length() === 1 ? seq.at(1) : seq;
};

BlockMorph.prototype.syntaxTree = function (parameterNames) {
    var expr = this.fullCopy(),
        nb = expr.nextBlock ? expr.nextBlock() : null,
        inputs, parts;
    if (nb) {
        nb.destroy();
    }
    expr.fixBlockColor(null, true);
    inputs = expr.inputs();
    parts = new List([expr.reify()]);
    inputs.forEach(inp => {
        var val;
        if (inp instanceof BlockMorph) {
            if (inp instanceof RingMorph && inp.isEmptySlot()) {
                parts.add();
                return;
            }
            parts.add(inp.components());
            expr.revertToEmptyInput(inp);
        } else if (inp.isEmptySlot()) {
            parts.add();
        } else if (inp instanceof MultiArgMorph) {
            if (!inp.inputs().length) {
                parts.add();
            }
            inp.inputs().forEach((slot, i) => {
                var entry;
                if (slot instanceof BlockMorph) {
                    if (slot instanceof RingMorph && slot.isEmptySlot()) {
                        parts.add();
                        return;
                    }
                    parts.add(slot.components());
                } else if (slot.isEmptySlot()) {
                    parts.add();
                } else {
                    entry = slot.evaluate();
                    parts.add(entry instanceof BlockMorph ?
                        entry.components() : entry);
                }
                inp.revertToEmptyInput(slot);
            });
        } else if (inp instanceof ArgLabelMorph) {
            parts.add(inp.argMorph().components());
            expr.revertToEmptyInput(inp).collapseAll();
        } else {
            val = inp.evaluate();
            if (val instanceof Array) {
                val = '[' + val + ']';
            }
            if (inp instanceof ColorSlotMorph) {
                val = val.toString();
            }
            parts.add(val instanceof BlockMorph ? val.components() : val);
            expr.revertToEmptyInput(inp, true);
        }
    });
    parts.at(1).updateEmptySlots();
    if (expr.selector === 'reportGetVar') {
        parts.add(expr.blockSpec);
        expr.setSpec('\xa0'); // non-breaking space, appears blank
    }
    parameterNames.forEach(name => parts.add(name));
    return parts;
};

BlockMorph.prototype.equalTo = function (other) {
    // private - only to be called from a Context
    return this.constructor.name === other.constructor.name &&
        this.selector === other.selector &&
        this.blockSpec === other.blockSpec;
};

BlockMorph.prototype.copyWithInputs = function (inputs) {
    // private - only to be called from a Context
    var cpy = this.fullCopy(),
        slots = cpy.inputs(),
        dta = inputs.itemsArray().map(inp =>
            inp instanceof Context ?
                (inp.expression instanceof BlockMorph ?
                    inp.expression.fullCopy()
                    : inp.expression
                )
                : inp
        ),
        count = 0,
        dflt;

    function isOption(data) {
        return isString(data) &&
            data.length > 2 &&
            data[0] === '[' &&
            data[data.length - 1] === ']';
    }

    if (dta.length === 0) {
        return cpy.reify();
    }
    if (cpy.selector === 'reportGetVar' && (
        (dta.length === 1) || (cpy.blockSpec === '\xa0' && dta.length > 1))
    ) {
        cpy.setSpec(dta[0]);
        return cpy.reify(dta.slice(1));
    }

    // restore input slots
    slots.forEach(slt => {
        if (slt instanceof BlockMorph) {
            dflt = cpy.revertToEmptyInput(slt);
            if (dflt instanceof MultiArgMorph) {
                dflt.collapseAll();
            }
        } else if (slt instanceof MultiArgMorph) {
            slt.inputs().forEach(entry => {
                if (entry instanceof BlockMorph) {
                    slt.revertToEmptyInput(entry);
                }
            });
        }
    });

    // distribute inputs among the slots
    slots = cpy.inputs();
    slots.forEach((slot) => {
        var inp, i, cnt, sub;
        if (slot instanceof MultiArgMorph && dta[count] instanceof List) {
            // let the list's first item control the arity of the polyadic slot
            // fill with the following items in the list
            inp = dta[count];
            if (inp.length() === 0) {
                nop(); // ignore, i.e. leave slot as is
            } else {
                slot.collapseAll();
                for (i = 1; i <= inp.at(1); i += 1) {
                    cnt = inp.at(i + 1);
                    if (cnt instanceof List) {
                        cnt = Process.prototype.assemble(cnt);
                    }
                    if (cnt instanceof Context) {
                        sub = slot.addInput();
                        if (sub.nestedBlock) {
                            sub.nestedBlock(cnt.expression.fullCopy());
                        } else {
                            slot.replaceInput(
                                sub,
                                cnt.expression.fullCopy()
                            );
                        }
                    } else {
                        slot.addInput(cnt);
                    }
                }
            }
            count += 1;
        } else if (slot instanceof MultiArgMorph && slot.inputs().length) {
            // fill the visible slots of the polyadic input as if they were
            // permanent inputs each
            slot.inputs().forEach(entry => {
                inp = dta[count];
                if (inp instanceof BlockMorph) {
                    if (inp instanceof CommandBlockMorph && entry.nestedBlock) {
                        entry.nestedBlock(inp);
                    } else if (inp instanceof ReporterBlockMorph &&
                            (!entry.isStatic || entry instanceof RingMorph)) {
                        slot.replaceInput(entry, inp);
                    }
                } else {
                    if (inp instanceof List && inp.length() === 0) {
                        nop(); // ignore, i.e. leave slot as is
                    } else if (entry instanceof InputSlotMorph ||
                            entry instanceof TemplateSlotMorph ||
                            entry instanceof BooleanSlotMorph) {
                        entry.setContents(inp);
                    }
                }
                count += 1;
            });
        } else {
            // fill the visible slot, treat collapsed variadic slots as single
            // input (to be replaced by a reporter),
            // skip in case the join value is an empty list
            inp = dta[count];
            if (inp === undefined) {return; }
            if (inp instanceof BlockMorph) {
                if (inp instanceof CommandBlockMorph && slot.nestedBlock) {
                    slot.nestedBlock(inp);
                } else if (inp instanceof ReporterBlockMorph &&
                        (!slot.isStatic || slot instanceof RingMorph)) {
                    cpy.replaceInput(slot, inp);
                } else if (inp instanceof ReporterBlockMorph &&
                        slot.nestedBlock) {
                    slot.nestedBlock(inp);
                }
            } else {
                if (inp instanceof List && inp.length() === 0) {
                    nop(); // ignore, i.e. leave slot as is
                } else if (slot instanceof ColorSlotMorph) {
                    slot.setColor(Color.fromString(inp));
                } else if (slot instanceof InputSlotMorph) {
                    slot.setContents(isOption(inp) ? [inp.slice(1, -1)] : inp);
                } else if (slot instanceof TemplateSlotMorph ||
                        slot instanceof BooleanSlotMorph) {
                    slot.setContents(inp);
                }
            }
            count += 1;
        }
    });

    // create a function to return
    return cpy.reify(dta.slice(count));
};

BlockMorph.prototype.copyWithNext = function (next, parameterNames) {
    var expr = this.fullCopy(),
        top;
    if (this instanceof ReporterBlockMorph) {
        return expr.reify();
    }
    top = next.fullCopy().topBlock();
    if (top instanceof CommandBlockMorph) {
        expr.bottomBlock().nextBlock(top);
    }
    return expr.reify(parameterNames);
};

BlockMorph.prototype.reify = function (inputNames, comment) {
    // private - assumes that I've already been deep copied
    var context = new Context();
    context.expression = this;
    context.inputs = inputNames || [];
    context.emptySlots = this.markEmptySlots();
    context.comment = comment || this.comment?.text();
    return context;
};

BlockMorph.prototype.markEmptySlots = function () {
    // private - mark all empty slots with an identifier
    // and return the count
    var count = 0;

    this.allInputs().forEach(input =>
        delete input.bindingID
    );
    this.allEmptySlots().forEach(slot => {
        count += 1;
        if (slot instanceof MultiArgMorph) {
            slot.bindingID = Symbol.for('arguments');
        } else {
            slot.bindingID = count;
        }
    });
    return count;
};

// BlockMorph code mapping

/*
    code mapping lets you use blocks to generate arbitrary text-based
    source code that can be exported and compiled / embedded elsewhere,
    it's not part of Snap's evaluator and not needed for Snap itself
*/

BlockMorph.prototype.toCode = function () {
    return Process.prototype.reportMappedCode(this.reify());
};

BlockMorph.prototype.mapToHeader = function () {
    // open a dialog box letting the user map header code via the GUI
    var key = this.selector.substr(0, 5) === 'reify' ?
            'reify' : this.selector,
        block = this.codeDefinitionHeader(),
        help,
        pic;
    block.addShadow(new Point(3, 3));
    pic = block.doWithAlpha(1, () => block.fullImage());
    if (this.isCustomBlock) {
        help = 'Enter code that corresponds to the block\'s definition. ' +
            'Use the formal parameter\nnames as shown and <body> to ' +
            'reference the definition body\'s generated text code.';
    } else {
        help = 'Enter code that corresponds to the block\'s definition. ' +
            'Choose your own\nformal parameter names (ignoring the ones ' +
            'shown).';
    }
    new DialogBoxMorph(
        this,
        code => {
            if (this.isCustomBlock) {
                this.definition.codeHeader = code;
            } else {
                StageMorph.prototype.codeHeaders[key] = code;
            }
        },
        this
    ).promptCode(
        'Header mapping',
        this.isCustomBlock ?
            this.definition.codeHeader || ''
                 : StageMorph.prototype.codeHeaders[key] || '',
        this.world(),
        pic,
        help
    );
};

BlockMorph.prototype.mapToCode = function () {
    // open a dialog box letting the user map code via the GUI
    var key = this.selector.substr(0, 5) === 'reify' ?
            'reify' : this.selector,
        block = this.codeMappingHeader(),
        pic;
    block.addShadow(new Point(3, 3));
    pic = block.doWithAlpha(1, () => block.fullImage());
    new DialogBoxMorph(
        this,
        code => {
            if (this.isCustomBlock) {
                this.definition.codeMapping = code;
            } else {
                StageMorph.prototype.codeMappings[key] = code;
            }
        },
        this
    ).promptCode(
        'Code mapping',
        this.isCustomBlock ?
            this.definition.codeMapping || ''
                 : StageMorph.prototype.codeMappings[key] || '',
        this.world(),
        pic,
        'Enter code that corresponds to the block\'s operation ' +
            '(usually a single\nfunction invocation). Use <#n> to ' +
            'reference actual arguments as shown.'
    );
};

BlockMorph.prototype.mapHeader = function (aString, key) {
    // primitive for programatically mapping header code
    var sel = key || this.selector.substr(0, 5) === 'reify' ?
            'reify' : this.selector;
    if (aString) {
        if (this.isCustomBlock) {
            this.definition.codeHeader = aString;
        } else {
            StageMorph.prototype.codeHeaders[sel] = aString;
        }
    }
};

BlockMorph.prototype.mapCode = function (aString, key) {
    // primitive for programatically mapping code
    var sel = key || this.selector.substr(0, 5) === 'reify' ?
            'reify' : this.selector;
    if (aString) {
        if (this.isCustomBlock) {
            this.definition.codeMapping = aString;
        } else {
            StageMorph.prototype.codeMappings[sel] = aString;
        }
    }
};

BlockMorph.prototype.mappedCode = function (definitions) {
    var key = this.selector.substr(0, 5) === 'reify' ?
            'reify' : this.selector,
        code,
        codeLines,
        count = 1,
        header,
        headers,
        headerLines,
        body,
        bodyLines,
        defKey = this.isCustomBlock ? this.definition.spec : key,
        defs = definitions || {},
        parts = [];
    code = key === 'reportGetVar' ? this.blockSpec
            : this.isCustomBlock ? this.definition.codeMapping || ''
                    : StageMorph.prototype.codeMappings[key] || '';

    // map header
    if (key !== 'reportGetVar' && !defs.hasOwnProperty(defKey)) {
        defs[defKey] = null; // create the property for recursive definitions
        if (this.isCustomBlock) {
            header = this.definition.codeHeader || '';
            if (header.indexOf('<body') !== -1) { // replace with def mapping
                body = '';
                if (this.definition.body) {
                    body = this.definition.body.expression.mappedCode(defs);
                }
                bodyLines = body.split('\n');
                headerLines = header.split('\n');
                headerLines.forEach((headerLine, idx) => {
                    var prefix = '',
                        indent;
                    if (headerLine.trimLeft().indexOf('<body') === 0) {
                        indent = headerLine.indexOf('<body');
                        prefix = headerLine.slice(0, indent);
                    }
                    headerLines[idx] = headerLine.replace(
                        new RegExp('<body>'),
                        bodyLines.join('\n' + prefix)
                    );
                    headerLines[idx] = headerLines[idx].replace(
                        new RegExp('<body>', 'g'),
                        bodyLines.join('\n')
                    );
                });
                header = headerLines.join('\n');
            }
            defs[defKey] = header;
        } else {
            defs[defKey] = StageMorph.prototype.codeHeaders[defKey];
        }
    }

    codeLines = code.split('\n');
    this.inputs().forEach(input => {
        var mapped = input.mappedCode(defs);
        if (isNil(mapped)) {mapped = ''; }
        parts.push(mapped.toString());
    });
    parts.forEach(part => {
        var partLines = part.split('\n'),
            placeHolder = '<#' + count + '>',
            rx = new RegExp(placeHolder, 'g');
        codeLines.forEach((codeLine, idx) => {
            var prefix = '',
                indent;
            if (codeLine.trimLeft().indexOf(placeHolder) === 0) {
                indent = codeLine.indexOf(placeHolder);
                prefix = codeLine.slice(0, indent);
            }
            codeLines[idx] = codeLine.replace(
                new RegExp(placeHolder),
                partLines.join('\n' + prefix)
            );
            codeLines[idx] = codeLines[idx].replace(rx, partLines.join('\n'));
        });
        count += 1;
    });
    code = codeLines.join('\n');
    if (this.nextBlock && this.nextBlock()) { // Command
        code += ('\n' + this.nextBlock().mappedCode(defs));
    }
    if (!definitions) { // top-level, add headers
        headers = [];
        Object.keys(defs).forEach(each => {
            if (defs[each]) {
                headers.push(defs[each]);
            }
        });
        if (headers.length) {
            return headers.join('\n\n')
                + '\n\n'
                + code;
        }
    }
    return code;
};

BlockMorph.prototype.codeDefinitionHeader = function () {
    var block = this.isCustomBlock ? new PrototypeHatBlockMorph(this.definition)
            : SpriteMorph.prototype.blockForSelector(this.selector),
        hat = new HatBlockMorph(),
        count = 1;

    if (this.isCustomBlock) {return block; }
    block.inputs().forEach(input => {
        var part = new TemplateSlotMorph('#' + count);
        block.replaceInput(input, part);
        count += 1;
    });
    block.isPrototype = true;
    hat.setCategory("control");
    hat.setSpec('%s');
    hat.replaceInput(hat.inputs()[0], block);
    if (this.category === 'control') {
        hat.alternateBlockColor();
    }
    return hat;
};

BlockMorph.prototype.codeMappingHeader = function () {
    var block = this.isCustomBlock ? this.definition.blockInstance()
            : SpriteMorph.prototype.blockForSelector(this.selector),
        hat = new HatBlockMorph(),
        count = 1;

    block.inputs().forEach(input => {
        var part = new TemplateSlotMorph('<#' + count + '>');
        block.replaceInput(input, part);
        count += 1;
    });
    block.isPrototype = true;
    hat.setCategory("control");
    hat.setSpec('%s');
    hat.replaceInput(hat.inputs()[0], block);
    if (this.category === 'control') {
        hat.alternateBlockColor();
    }
    return hat;
};

BlockMorph.prototype.elementsAtLOC = function (definitions) {
    // return an Array indicating which syntax elements are codified at which
    // line of textual code applying the current mapping
    var key = this.selector.substr(0, 5) === 'reify' ?
            'reify' : this.selector,
        code,
        codeLines,
        count = 1,
        headers,
        defs = definitions || {},
        elementLOC,
        partsLOC = [],
        insertionIdx,
        i;

    code = key === 'reportGetVar' ? this.blockSpec
            : this.isCustomBlock ? this.definition.codeMapping || ''
                    : StageMorph.prototype.codeMappings[key] || '';

    codeLines = code.split('\n');
    elementLOC = codeLines.map(() => [this]);
    partsLOC = this.inputs().map(inp => inp.elementsAtLOC(defs) || []);
    insertionIdx = 0;

    partsLOC.forEach((partElements, partIdx) => {
        var placeHolder = '<#' + count + '>',
            rx = new RegExp(placeHolder, 'g');

        codeLines.forEach((codeLine, i) => {
            // for every match on each codeline splice in the corresponding
            // elements in the partsLOC
            // add the elements of the first partsLOC item to he codelines,
            // insert the following ones afterwards
            var matches = (codeLine.match(rx) || []).length;
            if (matches) {
                // merge the first line with the current code line's elements
                (partElements.shift() || []).forEach(each =>
                    elementLOC[i + insertionIdx].unshift(each)
                );

                // insert the following lines behind the current code line
                partElements.forEach(each => {
                    insertionIdx += 1;
                    elementLOC.splice(i + insertionIdx, 0, each);
                });
            }
        });
        count += 1;
    });

    if (this.nextBlock && this.nextBlock()) { // Command
        elementLOC.push.apply(elementLOC, this.nextBlock().elementsAtLOC());
    }

    // prerix with empty lines in case of headers:
    if (!definitions) { // top-level, add headers
        headers = this.mappedCode().split('\n').length - elementLOC.length;
        if (headers) {
            for (i = 0; i < headers; i += 1) {
            elementLOC.unshift([]);
            }
        }
    }
    return elementLOC;
};

// Variable refactoring

BlockMorph.prototype.refactorPaletteTemplate = function (everywhere) {
    // Rename all occurrences of the variable this block is holding,
    // taking care of its lexical scope depending whether the template
    // is marked as sprite-local or global.

    var oldName = this.instantiationSpec || this.blockSpec,
        cpy = this.fullCopy(),
        myself = this;

    function renameTo(newName) {
        newName = newName.trim();
        if (newName === '') {return; }
        // rename the following blocks in the lexical scope
        if (myself.scriptTarget().renameVariable(
            oldName,
            newName,
            !myself.isLocalVarTemplate,
            everywhere
        )) {
        // rename the template
            myself.changed();
            myself.setSpec(newName);
            myself.fixLabelColor();
            myself.changed();
        }
    }

    cpy.addShadow();
    new DialogBoxMorph(this, renameTo, this).prompt(
        'Variable name',
        oldName,
        this.world(),
        cpy.doWithAlpha(1, () => cpy.fullImage()), // pic
        InputSlotMorph.prototype.getVarNamesDict.call(this)
    );
};

BlockMorph.prototype.refactorInlineTemplate = function () {
    // Rename all occurrences of the variable this block is holding,
    // taking care of its lexical scope within this script.
    // Assuming this block to be in inline-template that defines
    // a local script variable (in a template slot), either
    // as upvar, ring parameter or part of a primitive that
    // uses template slots for defining local variables, such as
    // the "script variables" block itself.

    var oldName = this.instantiationSpec || this.blockSpec,
        cpy = this.fullCopy(),
        myself = this;

    function renameTo(newName) {
        // rename the template
        myself.changed();
        myself.setSpec(newName);
        myself.instantiationSpec = newName;
        if (myself.parent instanceof BlockInputFragmentMorph) {
            myself.parent.fragment.labelString = newName;
        }
        myself.fixLabelColor();
        myself.changed();
        // rename the following blocks in the lexical scope
        myself.refactorVariable(oldName, newName, true);
    }

    cpy.addShadow();
    new DialogBoxMorph(this, renameTo, this).prompt(
        'Variable name',
        oldName,
        this.world(),
        cpy.doWithAlpha(1, () => cpy.fullImage()), // pic
        InputSlotMorph.prototype.getVarNamesDict.call(this)
    );
};

BlockMorph.prototype.refactorVariable = function (name, newName, afterThis) {
    // rename all variable references to a given name within this script's
    // lexical scope to a new one.
    // Optional Boolean "afterThis" switch indicates whether the very first
    // - i.e. - this block should be ignored, because it is the template from
    // which refactoring happens.

    function rebind(block) {
        if (block.selector === 'reportGetVar') {
            block.changed();
            block.setSpec(newName);
            block.fixLabelColor();
            block.changed();
        } else {
            block.inputs().forEach(inp => {
                if (inp.choices === 'getVarNamesDict' &&
                        inp.evaluate() === name) {
                    inp.setContents(newName);
                }
            });
        }
    }

    this.scopeFor(name, afterThis).flat().forEach(block => rebind(block));
};

// BlockMorph thumbnail and script pic

BlockMorph.prototype.thumbnail = function (scale, clipWidth) {
    var nb = this.nextBlock(),
        fadeout = 12,
        ext,
        trgt,
        ctx,
        gradient;

    if (nb) {nb.isVisible = false; }
    ext = this.fullBounds().extent();
    trgt = newCanvas(new Point(
        clipWidth ? Math.min(ext.x * scale, clipWidth) : ext.x * scale,
        ext.y * scale
    ));
    ctx = trgt.getContext('2d');
    ctx.scale(scale, scale);
    ctx.drawImage(this.fullImage(), 0, 0);
    // draw fade-out
    if (clipWidth && ext.x * scale > clipWidth) {
        gradient = ctx.createLinearGradient(
            trgt.width / scale - fadeout,
            0,
            trgt.width / scale,
            0
        );
        gradient.addColorStop(0, 'transparent');
        gradient.addColorStop(1, 'black');
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = gradient;
        ctx.fillRect(
            trgt.width / scale - fadeout,
            0,
            trgt.width / scale,
            trgt.height / scale
        );
    }
    if (nb) {nb.isVisible = true; }
    return trgt;
};

BlockMorph.prototype.scriptPic = function () {
    // answer a canvas image that also includes comments
    var scr = this.fullImage(),
        fb = this.stackFullBounds(),
        pic = newCanvas(fb.extent()),
        ctx = pic.getContext('2d');

    this.allComments().forEach(comment =>
        ctx.drawImage(
            comment.fullImage(),
            comment.fullBounds().left() - fb.left(),
            comment.top() - fb.top()
        )
    );
    ctx.drawImage(scr, 0, 0);
    return pic;
};

BlockMorph.prototype.fullImage = function () {
    // answer a canvas image meant for (semi-) transparent blocks
    // that lets the background shine through
    var src, solid, pic, ctx;

    if (this.alpha === 1) {
        return BlockMorph.uber.fullImage.call(this);
    }
    this.forAllChildren(m => {
        if (m instanceof BlockMorph) {
            m.mouseLeaveBounds();
        }
    });
    src = BlockMorph.uber.fullImage.call(this);
    solid = this.doWithAlpha(1, () => BlockMorph.uber.fullImage.call(this));
    pic = newCanvas(this.fullBounds().extent());
    ctx = pic.getContext('2d');
    ctx.fillStyle = ScriptsMorph.prototype.getRenderColor().toString();
    ctx.fillRect(0, 0, pic.width, pic.height);
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(solid, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(src, 0, 0);
    return pic;
};

BlockMorph.prototype.clearAlpha = function () {
    this.forAllChildren(m => {
        if (m instanceof BlockMorph) {
            delete m.alpha;
        }
    });
};

// BlockMorph drawing

BlockMorph.prototype.render = function (ctx) {
    this.cachedClr = this.color.toString();
    this.cachedClrBright = this.bright();
    this.cachedClrDark = this.dark();

    if (MorphicPreferences.isFlat) {
        // draw the outline
        ctx.fillStyle = this.cachedClrDark;
        ctx.beginPath();
        this.outlinePath(ctx, 0);
        ctx.closePath();
        ctx.fill();

        // draw the inner filled shaped
        ctx.fillStyle = this.cachedClr;
        ctx.beginPath();
        this.outlinePath(ctx, this.flatEdge);
        ctx.closePath();
        ctx.fill();
    } else {
        // draw the flat shape
        ctx.fillStyle = this.cachedClr;
        ctx.beginPath();
        this.outlinePath(ctx, 0);
        ctx.closePath();
        ctx.fill();

        // add 3D-Effect:
        this.drawEdges(ctx);
    }

    // draw infinity / chain link icon if applicable
    if (this.isRuleHat()) {
        this.drawRuleIcon(ctx);
    }

    // draw location pin icon if applicable
    if (this.hasLocationPin()) {
        this.drawMethodIcon(ctx);
    }
};

BlockMorph.prototype.drawMethodIcon = function (ctx) {
    var ext = this.methodIconExtent(),
        w = ext.x,
        h = ext.y,
        r = w / 2,
        x = this.edge + this.labelPadding,
        y = (this.height() - h) / 2,
        isNormal =
            this.color === SpriteMorph.prototype.blockColorFor(this.category);

    if (this instanceof HatBlockMorph) {
        y = (this.height() - this.hatHeight + h) / 2;
    }
    if (this.isPredicate) {
        x = this.rounding;
    }
    ctx.fillStyle = isNormal ? this.cachedClrBright : this.cachedClrDark;

    // pin
    ctx.beginPath();
    ctx.arc(x + r, y + r, r, radians(-210), radians(30), false);
    ctx.lineTo(x + r, y + h);
    ctx.closePath();
    ctx.fill();

    // hole
    ctx.fillStyle = this.cachedClr;
    ctx.beginPath();
    ctx.arc(x + r, y + r, r * 0.4, radians(0), radians(360), false);
    ctx.closePath();
    ctx.fill();
};

BlockMorph.prototype.cSlots = function () {
    var result = [];
    this.parts().forEach(part => {
        if (part instanceof CSlotMorph) {
            result.push(part);
        } else if (part instanceof MultiArgMorph) {
            part.parts().forEach(slot => {
                if (slot instanceof CSlotMorph) {
                    result.push(slot);
                }
            });
        }
    });
    return result;
};

BlockMorph.prototype.hasLocationPin = function () {
	return (this.isCustomBlock && !this.isGlobal) || this.isLocalVarTemplate;
};

BlockMorph.prototype.isRuleHat = function () {
    return false;
};

// BlockMorph highlighting

BlockMorph.prototype.addHighlight = function (oldHighlight) {
    var isHidden = !this.isVisible,
        highlight;

    if (isHidden) {this.show(); }
    if (SyntaxElementMorph.prototype.alpha < 1) {
        this.clearAlpha();
    }
    highlight = this.highlight(
        oldHighlight ? oldHighlight.color : this.activeHighlight,
        this.activeBlur,
        this.activeBorder
    );
    this.addBack(highlight);
    this.fullChanged();
    if (isHidden) {this.hide(); }
    return highlight;
};

BlockMorph.prototype.addErrorHighlight = function () {
    var isHidden = !this.isVisible,
        highlight;

    if (isHidden) {this.show(); }
    this.removeHighlight();
    highlight = this.highlight(
        this.errorHighlight,
        this.activeBlur,
        this.activeBorder
    );
    this.addBack(highlight);
    this.fullChanged();
    if (isHidden) {this.hide(); }
    return highlight;
};

BlockMorph.prototype.removeHighlight = function () {
    var highlight = this.getHighlight();
    if (highlight !== null) {
        this.fullChanged();
        this.removeChild(highlight);
        this.afterglow = 0;
    }
    return highlight;
};

BlockMorph.prototype.toggleHighlight = function () {
    if (this.getHighlight()) {
        this.removeHighlight();
    } else {
        this.addHighlight();
    }
};

BlockMorph.prototype.highlight = function (color, blur, border) {
    var highlight = new BlockHighlightMorph(),
        fb = this.fullBounds(),
        edge = useBlurredShadows && !MorphicPreferences.isFlat ?
                blur : border;
    highlight.bounds.setExtent(fb.extent().add(edge * 2));
    highlight.holes = [highlight.bounds]; // make the highlight untouchable
    highlight.color = color;
    highlight.cachedImage = useBlurredShadows && !MorphicPreferences.isFlat ?
            this.highlightImageBlurred(color, blur)
                : this.highlightImage(color, border);
    highlight.setPosition(fb.origin.subtract(new Point(edge, edge)));
    return highlight;
};

BlockMorph.prototype.highlightImage = function (color, border) {
    var fb, img, hi, ctx, out;
    fb = this.fullBounds().extent();
    this.doWithAlpha(1, () => img = this.fullImage());

    hi = newCanvas(fb.add(border * 2));
    ctx = hi.getContext('2d');

    ctx.drawImage(img, 0, 0);
    ctx.drawImage(img, border, 0);
    ctx.drawImage(img, border * 2, 0);
    ctx.drawImage(img, border * 2, border);
    ctx.drawImage(img, border * 2, border * 2);
    ctx.drawImage(img, border, border * 2);
    ctx.drawImage(img, 0, border * 2);
    ctx.drawImage(img, 0, border);

    ctx.globalCompositeOperation = 'destination-out';
    ctx.drawImage(img, border, border);

    out = newCanvas(fb.add(border * 2));
    ctx = out.getContext('2d');
    ctx.drawImage(hi, 0, 0);
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = color.toString();
    ctx.fillRect(0, 0, out.width, out.height);

    return out;
};

BlockMorph.prototype.highlightImageBlurred = function (color, blur) {
    var fb, img, hi, ctx;
    fb = this.fullBounds().extent();
    this.doWithAlpha(1, () => img = this.fullImage());

    hi = newCanvas(fb.add(blur * 2));
    ctx = hi.getContext('2d');
    ctx.shadowBlur = blur;
    ctx.shadowColor = color.toString();
    ctx.drawImage(img, blur, blur);

    ctx.shadowBlur = 0;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.drawImage(img, blur, blur);
    return hi;
};

BlockMorph.prototype.getHighlight = function () {
    var highlights;
    highlights = this.children.slice(0).reverse().filter(child =>
        child instanceof BlockHighlightMorph
    );
    if (highlights.length !== 0) {
        return highlights[0];
    }
    return null;
};

BlockMorph.prototype.flashOutline = function (color, border) {
    this.removeHighlight();
    this.addBack(this.outline(color, border));
    this.fullChanged();
};

BlockMorph.prototype.outline = function (color, border) {
    var highlight = new BlockHighlightMorph(),
        fb = this.fullBounds(),
        edge = border;
    highlight.bounds.setExtent(fb.extent().add(edge * 2));
    highlight.color = color;
    highlight.cachedImage = this.highlightImage(color, border);
    highlight.setPosition(fb.origin.subtract(new Point(edge, edge)));
    return highlight;
};

// BlockMorph zebra coloring

BlockMorph.prototype.fixBlockColor = function (nearestBlock, isForced) {
    var nearest = nearestBlock,
        clr,
        cslot;

    if (!this.zebraContrast && !isForced) {
        return;
    }
    if (!this.zebraContrast && isForced) {
        return this.forceNormalColoring(true);
    }

    if (!nearest) {
        if (this.parent) {
            if (this.isPrototype) {
                nearest = null; // this.parent; // the PrototypeHatBlockMorph
            } else if (this instanceof ReporterBlockMorph) {
                nearest = this.parent.parentThatIsA(BlockMorph);
            } else { // command
                cslot = this.parentThatIsA(CommandSlotMorph, ReporterSlotMorph);
                if (cslot) {
                    nearest = cslot.parentThatIsA(BlockMorph);
                }
            }
        }
    }
    if (!nearest) { // top block
        clr = SpriteMorph.prototype.blockColorFor(this.category);
        if (!this.color.eq(clr)) {
            this.alternateBlockColor();
        }
    } else if (nearest.category === this.category) {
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

BlockMorph.prototype.forceNormalColoring = function () {
    var clr = SpriteMorph.prototype.blockColorFor(this.category);
    this.setColor(clr);
    this.setLabelColor(
        WHITE,
        clr.darker(this.labelContrast),
        MorphicPreferences.isFlat ? ZERO : this.embossing
    );
    this.fixChildrensBlockColor(true);
};

BlockMorph.prototype.alternateBlockColor = function () {
    var clr = SpriteMorph.prototype.blockColorFor(this.category);

    if (this.color.eq(clr)) {
        this.setColor(
            this.zebraContrast < 0 ? clr.darker(Math.abs(this.zebraContrast))
                : clr.lighter(this.zebraContrast),
            this.hasLabels() // silently
        );
    } else {
        this.setColor(clr, this.hasLabels()); // silently
    }
    this.fixLabelColor();
    this.fixChildrensBlockColor(true); // has issues if not forced
};

BlockMorph.prototype.ghost = function () {
    this.setColor(
        SpriteMorph.prototype.blockColorFor(this.category).lighter(35)
    );
};

BlockMorph.prototype.fixLabelColor = function () {
    if (this.zebraContrast > 0 && this.category) {
        var clr = SpriteMorph.prototype.blockColorFor(this.category);
        if (this.color.eq(clr)) {
            this.setLabelColor(
                WHITE,
                clr.darker(this.labelContrast),
                MorphicPreferences.isFlat ? null : this.embossing
            );
        } else {
            this.setLabelColor(
                BLACK,
                clr.lighter(this.zebraContrast)
                    .lighter(this.labelContrast * 2),
                MorphicPreferences.isFlat ? null : this.embossing.neg()
            );
        }
    }
};

BlockMorph.prototype.fixChildrensBlockColor = function (isForced) {
    this.children.forEach(morph => {
        if (morph instanceof CommandBlockMorph) {
            morph.fixBlockColor(null, isForced);
        } else if (morph instanceof SyntaxElementMorph) {
            morph.fixBlockColor(this, isForced);
            if (morph instanceof BooleanSlotMorph) {
                morph.fixLayout();
            }
        }
    });
};

BlockMorph.prototype.setCategory = function (aString) {
    this.category = aString;
    this.fixBlockColor();
};

BlockMorph.prototype.hasLabels = function () {
    return this.children.some(any => any instanceof StringMorph);
};

// BlockMorph copying

BlockMorph.prototype.fullCopy = function () {
    var ans = BlockMorph.uber.fullCopy.call(this);
    ans.removeHighlight();
    ans.isDraggable = true;
    if (this.instantiationSpec) {
        ans.setSpec(this.instantiationSpec);
    }
    ans.allChildren().filter(block => {
        if (block instanceof SyntaxElementMorph) {
            block.cachedInputs = null;
            if (block.isCustomBlock) {
                block.initializeVariables(block.variables.names());
            }
        }
        return !isNil(block.comment);
    }).forEach(block => {
        var cmnt = block.comment.fullCopy();
        block.comment = cmnt;
        cmnt.block = block;
    });
    ans.cachedInputs = null;
    return ans;
};

BlockMorph.prototype.reactToTemplateCopy = function () {
    if (this.isLocalVarTemplate) {
    	this.isLocalVarTemplate = null;
        this.fixLayout();
    }
    this.forceNormalColoring();
};

BlockMorph.prototype.hasBlockVars = function () {
    return this.anyChild(any =>
        any.isCustomBlock && any.variables.names().length
    );
};

BlockMorph.prototype.pickUp = function (wrrld) {
    // used when duplicating and grabbing a block via its context menu
    // position the duplicate's top-left corner at the mouse pointer
    var world = wrrld || this.world();
    this.setPosition(world.hand.position().subtract(this.rounding));
    world.hand.grab(this);
};

// BlockMorph events

BlockMorph.prototype.mouseClickLeft = function () {
    var top = this.topBlock(),
        receiver = top.scriptTarget(),
        shiftClicked = this.world().currentKey === 16,
        stage;
    if (shiftClicked && !this.isTemplate) {
        return this.selectForEdit().focus(); // enable copy-on-edit
    }
    if (top instanceof PrototypeHatBlockMorph) {
        return; // top.mouseClickLeft();
    }
    if (receiver) {
        stage = receiver.parentThatIsA(StageMorph);
        if (stage) {
            stage.threads.toggleProcess(top, receiver);
        }
    }
};

BlockMorph.prototype.focus = function () {
    var scripts = this.parentThatIsA(ScriptsMorph),
        world = this.world(),
        focus;
    if (!scripts || !ScriptsMorph.prototype.enableKeyboard) {return; }
    if (scripts.focus) {scripts.focus.stopEditing(); }
    world.stopEditing();
    focus = new ScriptFocusMorph(scripts, this);
    scripts.focus = focus;
    focus.getFocus(world);
    if (this instanceof HatBlockMorph) {
        focus.nextCommand();
    }
};

BlockMorph.prototype.activeProcess = function () {
    var top = this.topBlock(),
        receiver = top.scriptTarget(),
        stage;
    if (top instanceof PrototypeHatBlockMorph) {
        return null;
    }
    if (receiver) {
        stage = receiver.parentThatIsA(StageMorph);
        if (stage) {
            return stage.threads.findProcess(top, receiver);
        }
    }
    return null;
};

BlockMorph.prototype.mouseEnterBounds = function (dragged) {
    var rcvr, vName, dec;

    if (dragged && !MorphicPreferences.isTouchDevice) {return; }

    // slightly increase my opacity if block-fading is active
    if (this.alpha < 1) {
        this.alpha = Math.min(this.alpha + 0.2, 1);
        this.rerender();
    }

    if (Process.prototype.enableSingleStepping) {
        // highlight senders and receivers of message / broadcast blocks
        if (contains(
            ['doBroadcast', 'doBroadcastAndWait', 'receiveMessage',
                'receiveOnClone', 'receiveGo'],
            this.selector
        )) {
            this.showMessageUsers();
        }

        // highlight the lexical scope of a variable declaration when visible
        // stepping is turned on in the IDE.
        // Only applies to variable getters that serve as variable declarations
        // either in the blocks palette or in a template slot (upvar etc.)
        if (this.selector === 'reportGetVar' &&
            this.isTemplate &&
            !(this.parent instanceof SyntaxElementMorph)
        ) {
            rcvr = this.scriptTarget();
            rcvr.flashScope(
                this.instantiationSpec || this.blockSpec,
                !this.isLocalVarTemplate
            );
        } else {
            // highlight the variable declaration this block is referring to,
            // if it happens to be a variable accessor
            vName = this.getVarName();
            if (vName) {
                dec = this.rewind().find(elem =>
                    elem.selector === 'reportGetVar' &&
                    elem.isTemplate &&
                    (elem.instantiationSpec || elem.blockSpec) === vName
                );
                if (dec) {
                    dec.flash(this.activeHighlight.darker());
                } else {
                    rcvr = this.scriptTarget();
                    if (!rcvr.variables.allNames().includes(vName)) {
                        this.flash(new Color(255, 50, 50));
                    }
                }
            }
        }
    }
};

BlockMorph.prototype.mouseLeaveBounds = function (dragged) {
    var rcvr, vName, dec;

    if (SyntaxElementMorph.prototype.alpha < 1) {
        delete this.alpha;
        this.rerender();
    }

    if (Process.prototype.enableSingleStepping &&
            (!dragged || MorphicPreferences.isTouchDevice)
    ) {
        // highlight the lexical scope of a variable declaration when visible
        // stepping is turned on in the IDE.
        if (this.selector === 'reportGetVar' &&
            this.isTemplate &&
            !(this.parent instanceof SyntaxElementMorph)
        ) {
            rcvr = this.scriptTarget();
            rcvr.unflashScope(
                this.instantiationSpec || this.blockSpec,
                !this.isLocalVarTemplate
            );
        } else {
            vName = this.getVarName();
            if (vName) {
                dec = this.rewind().find(
                    elem => elem.selector === 'reportGetVar' &&
                    elem.isTemplate &&
                    (elem.instantiationSpec || elem.blockSpec) === vName
                );
                (dec || this).unflash();
            }
        }
    }
};

BlockMorph.prototype.mouseDownLeft = function (pos) {
    if (Process.prototype.enableSingleStepping) {
        // un-highhlight any scope-visualization
        // before possible picking me up
        this.mouseLeaveBounds();
    }
};

// BlockMorph dragging and dropping

BlockMorph.prototype.rootForGrab = function () {
    return this;
};

/*
    for demo purposes, allows you to drop arg morphs onto
    blocks and forces a layout update. This section has
    no relevance in end user mode.
*/

BlockMorph.prototype.wantsDropOf = function (aMorph) {
    // override the inherited method
    return (aMorph instanceof ArgMorph
        || aMorph instanceof StringMorph
        || aMorph instanceof TextMorph
    ) && !this.isTemplate;
};

BlockMorph.prototype.reactToDropOf = function (droppedMorph) {
    droppedMorph.isDraggable = false;
    droppedMorph.fixLayout();
    this.fixLayout();
    this.buildSpec();
};

BlockMorph.prototype.situation = function () {
    // answer a dictionary specifying where I am right now, so
    // I can slide back to it if I'm dropped somewhere else
    // NOTE: We can also add more key-value pairs to the situation
    // dictionary to support non-standard modes of user-interaction,
    // such as extracting single commands from within a stack
    // see recordDrop() and userExtractJustThis()
    if (!(this.parent instanceof TemplateSlotMorph)) {
        var scripts = this.parentThatIsA(ScriptsMorph);
        if (scripts) {
            return {
                origin: scripts,
                position: this.position().subtract(scripts.position())
            };
        }
    }
    return BlockMorph.uber.situation.call(this);
};

// BlockMorph sticky comments

BlockMorph.prototype.prepareToBeGrabbed = function (hand) {
    var wrld = hand ? hand.world : this.world(),
        trgt = this.scriptTarget(true);

    this.allInputs().forEach(input =>
        delete input.bindingID
    );
    this.allComments().forEach(comment =>
        comment.startFollowing(this, wrld)
    );

    if (trgt) {
        trgt.recordUserEdit(
            'scripts',
            'block',
            'grab',
            this.abstractBlockSpec()
        );
    }
};

BlockMorph.prototype.justDropped = function () {
    var trgt = this.scriptTarget(true);
    delete this.alpha;
    this.allComments().forEach(comment =>
        comment.stopFollowing()
    );

    if (trgt) {
        trgt.recordUserEdit(
            'scripts',
            'block',
            'drop',
            this.abstractBlockSpec()
        );
    }
};

BlockMorph.prototype.allComments = function () {
    return this.allChildren().filter(block =>
        !isNil(block.comment)
    ).map(block =>
        block.comment
    );
};

BlockMorph.prototype.destroy = function (justThis) {
    // private - use IDE_Morph.removeBlock() to first stop all my processes
    if (justThis) {
        if (!isNil(this.comment)) {
            this.comment.destroy();
        }
    } else {
        this.allComments().forEach(comment =>
            comment.destroy()
        );
    }
    BlockMorph.uber.destroy.call(this);
};

BlockMorph.prototype.stackHeight = function () {
    var fb = this.fullBounds(),
        commentsBottom = Math.max(this.allComments().map(comment =>
            comment.bottom()
        )) || this.bottom();
    return Math.max(fb.bottom(), commentsBottom) - fb.top();
};

BlockMorph.prototype.stackFullBounds = function () {
    var fb = this.fullBounds();
    this.allComments().forEach(comment =>
        fb.mergeWith(comment.bounds)
    );
    return fb;
};

BlockMorph.prototype.stackWidth = function () {
    var fb = this.fullBounds(),
        commentsRight = Math.max(this.allComments().map(comment =>
            comment.right()
        )) || this.right();
    return Math.max(fb.right(), commentsRight) - fb.left();
};

BlockMorph.prototype.snap = function () {
    var top = this.topBlock(),
        receiver,
        stage,
        ide;
    top.allComments().forEach(comment =>
        comment.align(top)
    );
    // fix highlights, if any
    if (this.getHighlight() && (this !== top)) {
        this.removeHighlight();
    }
    if (top.getHighlight()) {
        top.addHighlight(top.removeHighlight());
    }
    // register generic hat blocks
    if (this instanceof CustomHatBlockMorph ||
        this.selector.startsWith('receiveCondition')
    ) {
        receiver = top.scriptTarget();
        if (receiver) {
            stage = receiver.parentThatIsA(StageMorph);
            if (stage) {
                stage.enableCustomHatBlocks = true;
                stage.threads.pauseCustomHatBlocks = false;
                ide = stage.parentThatIsA(IDE_Morph);
                if (ide) {
                    ide.controlBar.stopButton.refresh();
                }
            }
        }
    }
};

// BlockMorph lexical variable scope analysis

BlockMorph.prototype.scopeFor = function (varName, afterThis) {
    // return an array of blocks within my lexical scope that access
    // the given variable name.
    // Optional Boolean "afterThis" switch indicates whether the very first
    // - i.e. - this block should be ignored, because it is the template whose
    // scope is being determined.

    return this.fullScopeFor(varName, afterThis).filter(elem =>
        elem instanceof BlockMorph && elem.isVariableAccessorFor(varName)
    );
};

BlockMorph.prototype.isVariableAccessorFor = function (varName) {
    // private
    if (this.selector === 'reportGetVar') {
        return this.blockSpec === varName;
    }
    return this.inputs().some(any =>
        any.choices === 'getVarNamesDict' &&
        any.evaluate() === varName
    );
};

BlockMorph.prototype.fullScopeFor = function (varName, afterThis) {
    // return an array of syntax elements within my lexical scope that can
    // access the given variable name.
    // Optional Boolean "afterThis" switch indicates whether the very first
    // - i.e. - this block should be ignored, because it is the template whose
    // scope is being determined.

    function select(opsArray) {
        var end = opsArray.findIndex(e =>
                e instanceof TemplateSlotMorph && e.contents() === varName),
            scope = [],
            i, elem;
        if (end < 0) {end = opsArray.length; }
        for (i = 0; i < end; i += 1) {
            elem = opsArray[i];
            if (elem instanceof Array) {
                scope.push(select(elem));
            } else {
                scope.push(elem);
            }
        }
        return scope;
    }

    return select(this.unwind().slice(afterThis ? 1 : 0)).flat(Infinity);
};

// BlockMorph op-sequence analysis

BlockMorph.prototype.unwind = function () {
    // return an array of blocks and input slots (roughly) mimicking my
    // sequence of operations, i.e. inside-out & left-to-right.
    // Lambda expressions branch off as array elements.

    var inp = this.inputs(),
        current = this,
        nxt;
    if (inp.length) {
        return inp[0].unwind();
    }
    if (this.nextBlock && !this.isPrototype) { // command
        nxt = this.nextBlock();
        if (nxt) {
            return [this].concat(nxt.unwind());
        }
        // find the nearest enclosing C-slot or Ring
        current = this.parentThatIsA(CommandSlotMorph, RingMorph);
        if (!current || current.isLambda || current instanceof RingMorph) {
            return [this];
        }
    }
    if (this.parent instanceof TemplateSlotMorph) {
        current = this.parent;
    }
    // reporter or multi-arg
    if (current.parent instanceof MultiArgMorph ||
            current.parent instanceof BlockMorph) {
        nxt = current.parent;
    } else if (current.parent instanceof ArgMorph) {
        nxt = current.parent.parentThatIsA(BlockMorph);
        current = current.parent;
    }
    if (nxt) {
        return [this].concat(nxt.unwindAfter(current));
    }
    return [this];
};

BlockMorph.prototype.unwindAfter = function (element) {
    // private
    var idx = this.inputs().indexOf(element),
        current = this,
        nxt;
    if (idx === this.inputs().length - 1) { // end of block
        if (this.nextBlock && !this.isPrototype) { // command
            nxt = this.nextBlock();
            if (nxt) {
                return [this].concat(nxt.unwind());
            }
            // find the nearest enclosing C-slot or Ring
            current = this.parentThatIsA(CommandSlotMorph, RingMorph);
            if (!current || current.isLambda || current instanceof RingMorph) {
                return [this];
            }
        }
        // reporter, multi-arg or embedded prototype
        if (this.parent instanceof TemplateSlotMorph) {
            current = this.parent;
        }
        // reporter or multi-arg
        if (current.parent instanceof MultiArgMorph ||
                current.parent instanceof BlockMorph) {
            nxt = current.parent;
        } else if (current.parent instanceof ArgMorph) {
            nxt = current.parent.parentThatIsA(BlockMorph);
            current = current.parent;
        }
        if (nxt) {
            return [this].concat(nxt.unwindAfter(current));
        }
        return [this];
    }
    return this.inputs()[idx + 1].unwind();
};

BlockMorph.prototype.rewind = function (scriptOnly = false) {
    // return an array of blocks and inputs roughly mimicking the visible
    // sequence of operations leading up to this block. Used to trace
    // variable accessors back to their nearest variable declaration within
    // lexical scope.
    // scriptOnly is optional, if set to <true> scanning stops at the script's
    // top block, excluding sprite-local and global variable declarations

    var current = this,
        trace = [],
        declarations,
        ide;

    function log(block) {
        if (trace.includes(block)) {return; }
        trace.push(block);
        block.inputs().slice(0).reverse().forEach(elem => {
            var nested;
            if (elem instanceof MultiArgMorph) {
                trace.push(elem);
                elem.inputs().slice(0).reverse().forEach(inp => {
                    if (inp instanceof TemplateSlotMorph) {
                        trace.push(inp.template());
                    } else if (inp instanceof BlockMorph) {
                        if (!(inp instanceof RingMorph)) {
                            log(inp);
                        }
                    } else if (inp instanceof CommandSlotMorph) {
                        if (!inp.isLambda) {
                            nested = inp.nestedBlock();
                            if (nested) {
                                nested.blockSequence().forEach(cmd => log(cmd));
                            }
                        }
                    } else {
                        trace.push(inp);
                    }
                });
            } else if (elem instanceof TemplateSlotMorph) {
                trace.push(elem.template());
            } else if (elem instanceof BlockMorph) {
                if (!(elem instanceof RingMorph)) {
                    log(elem);
                }
            } else if (elem instanceof CommandSlotMorph) {
                if (!elem.isLambda) {
                    nested = elem.nestedBlock();
                    if (nested) {
                        nested.blockSequence().forEach(cmd => log(cmd));
                    }
                }
            } else {
                trace.push(elem);
            }
        });
    }

    while (current instanceof BlockMorph) {
        log(current);
        current = current.parent?.parentThatIsA(BlockMorph);
    }

    if (!scriptOnly) {
        ide = this.scriptTarget().parentThatIsA(IDE_Morph);
        if (ide) {
            declarations = ide.palette.contents.children.filter(morph =>
                morph instanceof BlockMorph && morph.selector === 'reportGetVar'
            ).reverse();
            declarations.forEach(block => trace.push(block));
        }
    }

    return trace;
};
 
 BlockMorph.prototype.getVarName = function () {
    // return the name of the (first) variable accessed by this block or null
    // if it doesn't access any variable.
    var slot, name;
    if (this.isTemplate) {return null; }
    if (this.selector === 'reportGetVar') {
        return this.blockSpec || null;
    }
    slot = this.inputs().find(elem => elem.choices === 'getVarNamesDict');
    if (slot) {
        name = slot.evaluate();
        if (name instanceof Array) {return null; }
        return name || null;
    }
    return null;
 };
 
 // BlockMorph - editing as custom block
 
BlockMorph.prototype.editPrimitive = function () {
    var info = SpriteMorph.prototype.blocks[this.selector],
        rcvr = this.scriptTarget(),
        proc = new Process(null, rcvr.parentThatIsA(StageMorph)),
        def = SpriteMorph.prototype.customBlockDefinitionFor(this.selector),
        editor;
    proc.pushContext();
    if (info.src) {
        def.setBlockDefinition(proc.assemble(proc.parseCode(info.src)));
    }
    editor = new BlockEditorMorph(def, rcvr);
    editor.primitive = this.selector;
    editor.popUp();
    editor.changed();
};
 