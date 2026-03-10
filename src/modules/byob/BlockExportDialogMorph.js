// BlockExportDialogMorph ////////////////////////////////////////////////////

// BlockExportDialogMorph inherits from DialogBoxMorph:

BlockExportDialogMorph.prototype = new DialogBoxMorph();
BlockExportDialogMorph.prototype.constructor = BlockExportDialogMorph;
BlockExportDialogMorph.uber = DialogBoxMorph.prototype;

// BlockExportDialogMorph constants:

BlockExportDialogMorph.prototype.key = 'blockExport';

// BlockExportDialogMorph instance creation:

export function BlockExportDialogMorph(serializer, blocks, target) {
    this.init(serializer, blocks, target);
}

BlockExportDialogMorph.prototype.init = function (serializer, blocks, target) {
    // additional properties:
    this.serializer = serializer;
    this.blocks = blocks.slice(0);
    this.globalData = null; // forked global var frame with data dependencies
    this.localData = null; // forked local var frame with data dependencies
    this.globalVarNames = null;
    this.localVarNames = null;
    this.handle = null;

    // initialize inherited properties:
    BlockExportDialogMorph.uber.init.call(
        this,
        target, // target
        () => this.exportBlocks(),
        null // environment
    );

    // override inherited properites:
    this.labelString = 'Export blocks';
    this.createLabel();

    // determine data dependencies
    this.collectDataDependencies();

    // build contents
    this.buildContents();
};

BlockExportDialogMorph.prototype.collectDataDependencies = function () {
    var names = [];

    // collect names of all data dependencies
    this.blocks.forEach(def =>
        def.dataDependencies().forEach(name => {
            if (!names.includes(name)) {
                names.push(name);
            }
        })
    );

    // collect sprite-local data dependencies
    this.localData = this.target.currentSprite.variables.fork(names);
    this.localVarNames = this.localData.names(true).sort(); // include hidden

    // collect remaining global data dependencies
    names = names.filter(name => !this.localVarNames.includes(name));
    this.globalData = this.target.stage.globalVariables().fork(names);
    this.globalVarNames = this.globalData.names(true).sort(); // include hidden
};

BlockExportDialogMorph.prototype.buildContents = function () {
    var palette, x, y, block, checkBox, lastCat,
        padding = 4,
        bootstrapped = SpriteMorph.prototype.bootstrappedBlocks();

    // create plaette
    palette = new ScrollFrameMorph(
        null,
        null,
        SpriteMorph.prototype.sliderColor
    );
    palette.color = SpriteMorph.prototype.paletteColor;
    palette.padding = padding;
    palette.isDraggable = false;
    palette.acceptsDrops = false;
    palette.contents.acceptsDrops = false;

    // populate palette
    x = palette.left() + padding;
    y = palette.top() + padding;

    // - create selectors for global variables
    this.globalVarNames.forEach(vName => {
        block = SpriteMorph.prototype.variableBlock(vName);
        block.isDraggable = false;
        block.isTemplate = true;
        block.isToggleLabel = true; // mark as unrefreshable label
        checkBox = new ToggleMorph(
            'checkbox',
            this,
            () => {
                var idx = this.globalVarNames.indexOf(vName);
                if (idx > -1) {
                    this.globalVarNames.splice(idx, 1);
                } else {
                    this.globalVarNames.push(vName);
                }
            },
            null,
            () => contains(this.globalVarNames, vName),
            null,
            null,
            this.target ? block : block.fullImage()
        );
        checkBox.setPosition(new Point(
            x,
            y + (checkBox.top() - checkBox.toggleElement.top())
        ));
        palette.addContents(checkBox);
        y += checkBox.fullBounds().height() + padding;
    });
    y += padding;

    // - create selectors for local variables
    this.localVarNames.forEach(vName => {
        block = SpriteMorph.prototype.variableBlock(vName, true); // isLocal
        block.isDraggable = false;
        block.isTemplate = true;
        block.isToggleLabel = true; // mark as unrefreshable label
        checkBox = new ToggleMorph(
            'checkbox',
            this,
            () => {
                var idx = this.localVarNames.indexOf(vName);
                if (idx > -1) {
                    this.localVarNames.splice(idx, 1);
                } else {
                    this.localVarNames.push(vName);
                }
            },
            null,
            () => contains(this.localVarNames, vName),
            null,
            null,
            this.target ? block : block.fullImage()
        );
        checkBox.setPosition(new Point(
            x,
            y + (checkBox.top() - checkBox.toggleElement.top())
        ));
        palette.addContents(checkBox);
        y += checkBox.fullBounds().height() + padding;
    });
    y += padding;

    // - create selectors for blocks
    SpriteMorph.prototype.allCategories().forEach(category => {
        this.blocks.forEach(definition => {
            if (definition.category === category) {
                if (lastCat && (category !== lastCat)) {
                    y += padding;
                }
                lastCat = category;
                block = definition.templateInstance();
                block.isToggleLabel = true; // mark as unrefreshable label
                checkBox = new ToggleMorph(
                    'checkbox',
                    this,
                    () => {
                        var idx = this.blocks.indexOf(definition);
                        if (idx > -1) {
                            this.blocks.splice(idx, 1);
                        } else {
                            this.blocks.push(definition);
                        }
                        this.collectDependencies(bootstrapped);
                    },
                    null,
                    () => contains(this.blocks, definition),
                    null,
                    null,
                    this.target ? block : block.fullImage()
                );
                checkBox.setPosition(new Point(
                    x,
                    y + (checkBox.top() - checkBox.toggleElement.top())
                ));
                palette.addContents(checkBox);
                y += checkBox.fullBounds().height() + padding;
            }
        });
    });

    palette.scrollX(padding);
    palette.scrollY(padding);
    this.addBody(palette);

    this.addButton('ok', 'OK');
    this.addButton('cancel', 'Cancel');

    this.setExtent(new Point(220, 300));
    this.fixLayout();
};

BlockExportDialogMorph.prototype.popUp = function (wrrld) {
    var world = wrrld || this.target.world();
    if (world) {
        BlockExportDialogMorph.uber.popUp.call(this, world);
        this.handle = new HandleMorph(
            this,
            200,
            220,
            this.corner,
            this.corner
        );
    }
};

// BlockExportDialogMorph menu

BlockExportDialogMorph.prototype.userMenu = function () {
    var menu = new MenuMorph(this, 'select'),
        on = new SymbolMorph(
            'checkedBox',
            MorphicPreferences.menuFontSize * 0.75
        );
    menu.addItem('all', 'selectAll');
    menu.addItem('none', 'selectNone');
    if (this.blocks.some(any => any.isBootstrapped()) &&
        this.blocks.some(any => !any.isBootstrapped())
    ) {
        menu.addItem(
            [
                on,
                localize('primitives')
            ],
            'noPrims'
        );
    }
    return menu;
};

BlockExportDialogMorph.prototype.selectAll = function () {
    this.body.contents.children.forEach(checkBox => {
        if (!checkBox.state) {
            checkBox.trigger();
        }
    });
};

BlockExportDialogMorph.prototype.selectNone = function () {
    this.blocks = [];
    this.body.contents.children.forEach(checkBox => {
        checkBox.refresh();
    });
};

BlockExportDialogMorph.prototype.noPrims = function () {
    this.blocks = this.blocks.filter(def => !def.isBootstrapped());
    this.body.contents.children.forEach(checkBox => {
        checkBox.refresh();
    });
};

// BlockExportDialogMorph dependency management

BlockExportDialogMorph.prototype.collectDependencies = function () {
    // add dependencies to the blocks:
    this.dependencies().forEach(def => {
        if (!contains(this.blocks, def)) {
            this.blocks.push(def);
        }
    });
    this.collectDataDependencies();
    // refresh the checkmarks
    this.body.contents.children.forEach(checkBox => {
        checkBox.refresh();
    });
};

BlockExportDialogMorph.prototype.dependencies = function () {
    var deps = [];
    this.blocks.forEach(def => def.collectDependencies(
        SpriteMorph.prototype.quasiPrimitives(),
        deps,
        def.receiver
    ));
    return deps;
};

// BlockExportDialogMorph ops

BlockExportDialogMorph.prototype.exportBlocks = function () {
    var ide = this.world().children[0];

    if (this.blocks.length) {
        ide.saveXMLAs(
            ide.blocksLibraryXML(
                this.blocks,
                null,
                true, // as file
                this.globalData.fork(this.globalVarNames),
                this.localData.fork(this.localVarNames)
            ),
            (ide.getProjectName() || localize('untitled')) +
                ' ' +
                localize('blocks'
            )
        );
    } else {
        new DialogBoxMorph().inform(
            'Export blocks',
            'no blocks were selected',
            this.world()
        );
    }
};

// BlockExportDialogMorph layout

BlockExportDialogMorph.prototype.fixLayout
    = BlockEditorMorph.prototype.fixLayout;
