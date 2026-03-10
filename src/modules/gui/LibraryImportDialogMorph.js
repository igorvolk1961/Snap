// LibraryImportDialogMorph ///////////////////////////////////////////
// I am preview dialog shown before importing a library.
// I inherit from a DialogMorph but look similar to
// ProjectDialogMorph, and BlockImportDialogMorph

LibraryImportDialogMorph.prototype = new DialogBoxMorph();
LibraryImportDialogMorph.prototype.constructor = LibraryImportDialogMorph;
LibraryImportDialogMorph.uber = DialogBoxMorph.prototype;

// LibraryImportDialogMorph instance creation:

export function LibraryImportDialogMorph(ide, librariesData) {
    this.init(ide, librariesData);
}

LibraryImportDialogMorph.prototype.init = function (ide, librariesData) {
    // additional properties
    this.isLoadingLibrary = false;
    this.originalCategories = null;
    this.captureOriginalCategories();

    // initialize inherited properties:
    LibraryImportDialogMorph.uber.init.call(
        this,
        this, // target
        null, // function
        null  // environment
    );

    this.ide = ide;
    this.key = 'importLibrary';
    this.action = 'importLibrary';

    // [{name: , fileName: , description:, categories:, searchData:}]
    this.librariesData = librariesData;
    this.filteredLibrariesList = this.librariesData;

    // I contain a cached version of the libaries I have displayed,
    // because users may choose to explore a library many times before
    // importing.
    this.libraryCache = new Map(); // fileName: { blocks: [], palette: {} }

    this.handle = null;
    this.filterField = null;
    this.listField = null;
    this.palette = null;
    this.notesText = null;
    this.notesField = null;

    this.labelString = 'Import library';
    this.createLabel();

    this.buildContents();
};

LibraryImportDialogMorph.prototype.captureOriginalCategories = function () {
    this.originalCategories = new Map();
    SpriteMorph.prototype.customCategories.forEach((color, name) =>
        this.originalCategories.set(name, color)
    );
};

LibraryImportDialogMorph.prototype.buildContents = function () {
    this.addBody(new Morph());
    this.body.color = this.color;
    this.buildFilterField();

    this.initializePalette();
    this.initializeLibraryDescription();
    this.installLibrariesList();

    this.addButton('ok', 'Import');
    this.addButton('cancel', 'Cancel');

    this.setExtent(new Point(500, 500));
    this.fixLayout();
};

// LibraryImportDialogMorph filter field

LibraryImportDialogMorph.prototype.buildFilterField = function () {
    var myself = this;

    function librarySearcText({name, description, categies, searchData}) {
        return [name, description, categies, searchData].join(' ').toLowerCase();
    }

    this.filterField = new InputFieldMorph('');
    this.magnifyingGlass = new SymbolMorph(
        'magnifyingGlass',
        this.filterField.height(),
        this.titleBarColor.darker(50)
    );

    this.body.add(this.magnifyingGlass);
    this.body.add(this.filterField);

    this.filterField.reactToInput = function (evt) {
        var text = this.getValue().toLowerCase();

        myself.filteredLibrariesList =
            myself.librariesData.filter(library =>
                librarySearcText(library).indexOf(text) > -1);

        if (myself.filteredLibrariesList.length === 0) {
            myself.filteredLibrariesList.push({
                name: localize('(no matches)'),
                fileName: null,
                description: null
            });
        }

        myself.clearDetails();
        myself.installLibrariesList();
        myself.fixListFieldItemColors();
        myself.listField.adjustScrollBars();
        myself.listField.scrollY(myself.listField.top());
        myself.fixLayout();
    };
};

LibraryImportDialogMorph.prototype.initializePalette = function () {
    // I will display a scrolling list of blocks.
    if (this.palette) {this.palette.destroy(); }

    this.palette = new ScrollFrameMorph(
        null,
        null,
        SpriteMorph.prototype.sliderColor
    );
    this.palette.color = SpriteMorph.prototype.paletteColor;
    this.palette.padding = 4;
    this.palette.isDraggable = false;
    this.palette.acceptsDrops = false;
    this.palette.contents.acceptsDrops = false;

    this.body.add(this.palette);
};

LibraryImportDialogMorph.prototype.initializeLibraryDescription = function () {
    if (this.notesField) {this.notesField.destroy(); }

    this.notesField = new ScrollFrameMorph();
    this.notesField.fixLayout = nop;

    this.notesField.edge = InputFieldMorph.prototype.edge;
    this.notesField.fontSize = InputFieldMorph.prototype.fontSize;
    this.notesField.typeInPadding = InputFieldMorph.prototype.typeInPadding;
    this.notesField.contrast = InputFieldMorph.prototype.contrast;
    this.notesField.render = InputFieldMorph.prototype.render;
    this.notesField.drawRectBorder = InputFieldMorph.prototype.drawRectBorder;

    this.notesField.acceptsDrops = false;
    this.notesField.contents.acceptsDrops = false;

    this.notesText = new TextMorph('');

    this.notesField.isTextLineWrapping = true;
    this.notesField.padding = 3;
    this.notesField.setContents(this.notesText);
    this.notesField.setHeight(100);

    this.body.add(this.notesField);
};

LibraryImportDialogMorph.prototype.installLibrariesList = function () {
    if (this.listField) {this.listField.destroy(); }

    this.listField = new ListMorph(
        this.filteredLibrariesList,
        element => element.name,
        null,
        () => this.importLibrary(),
        '~', // separator
        false // verbatim
    );

    this.fixListFieldItemColors();

    this.listField.fixLayout = nop;
    this.listField.edge = InputFieldMorph.prototype.edge;
    this.listField.fontSize = InputFieldMorph.prototype.fontSize;
    this.listField.typeInPadding = InputFieldMorph.prototype.typeInPadding;
    this.listField.contrast = InputFieldMorph.prototype.contrast;
    this.listField.render = InputFieldMorph.prototype.render;
    this.listField.drawRectBorder = InputFieldMorph.prototype.drawRectBorder;

    this.listField.action = ({name, fileName, description}) => {
        if (isNil(name) || isNil(fileName)) {return; }

        this.notesText.text = localize(description) || '';
        this.notesText.rerender();
        this.notesField.contents.adjustBounds();

        if (this.hasCached(fileName)) {
            this.displayBlocks(fileName);
        } else {
            this.showMessage(`${localize('Loading')}\n${localize(name)}`);
            this.ide.getURL(
                this.ide.resourceURL('libraries', fileName),
                libraryXML => {
                    let serializer = this.ide.serializer,
                        palette = serializer.parse(
                            libraryXML
                        ).childNamed('palette');
                    this.cacheLibrary(
                        fileName,
                        serializer.loadBlocks(libraryXML, null, true),
                        palette ? serializer.loadPalette(palette) : {}
                    );
                    this.displayBlocks(fileName);
                }
            );
        }
    };

    this.body.add(this.listField);
    this.fixLayout();
};

LibraryImportDialogMorph.prototype.popUp = function () {
    var world = this.ide.world();
    if (world) {
        LibraryImportDialogMorph.uber.popUp.call(this, world);
        this.handle = new HandleMorph(
            this,
            500,
            500,
            this.corner,
            this.corner
        );
    }
};

LibraryImportDialogMorph.prototype.destroy = function () {
    LibraryImportDialogMorph.uber.destroy.call(this);
    if (!this.isLoadingLibrary) {
        SpriteMorph.prototype.customCategories = this.originalCategories;
    }
};

LibraryImportDialogMorph.prototype.fixListFieldItemColors =
    ProjectDialogMorph.prototype.fixListFieldItemColors;

LibraryImportDialogMorph.prototype.clearDetails = function () {
    this.notesText.text = '';
    this.notesText.rerender();
    this.notesField.contents.adjustBounds();
    this.initializePalette();
};

LibraryImportDialogMorph.prototype.fixLayout = function () {
    var titleHeight = fontHeight(this.titleFontSize) + this.titlePadding * 2,
        thin = this.padding / 2,
        inputField = this.filterField;

    if (this.body) {
        this.body.setPosition(this.position().add(new Point(
            this.padding,
            titleHeight + this.padding
        )));
        this.body.setExtent(new Point(
            this.width() - this.padding * 2,
            this.height()
                - this.padding * 4 // top, bottom, filterfield, button padding
                - titleHeight
                - this.buttons.height()
        ));

        if (this.magnifyingGlass) {
            this.magnifyingGlass.setTop(inputField.top());
            this.magnifyingGlass.setLeft(this.body.left());
        }

        inputField.setWidth(
            this.body.width() - this.padding - this.magnifyingGlass.width()
        );
        inputField.setLeft(this.magnifyingGlass.left() + this.padding * 2);
        inputField.setTop(this.body.top());

        this.listField.setLeft(this.body.left());
        this.listField.setWidth(240);

        this.listField.setTop(inputField.bottom() + this.padding);
        this.listField.setHeight(
            this.body.height() - inputField.height()
        );
        this.listField.contents.children[0].adjustWidths();

        this.notesField.setExtent(new Point(
            this.body.width() - this.listField.width() - thin,
            100
        ));
        this.palette.setExtent(new Point(
            this.body.width() - this.listField.width() - thin,
            this.body.height() -
                this.filterField.height() -
                this.notesField.height() -
                thin
        ));

        this.palette.setPosition(this.listField.topRight().add(
            new Point(thin, 0)
        ));
        this.notesField.setPosition(this.palette.bottomLeft().add(
            new Point(0, thin)
        ));
    }

    if (this.label) {
        this.label.setCenter(this.center());
        this.label.setTop(
            this.top() + (titleHeight - this.label.height()) / 2
        );
    }

    if (this.buttons) {
        this.buttons.fixLayout();
        this.buttons.setCenter(this.center());
        this.buttons.setBottom(this.bottom() - this.padding);
    }

    this.removeShadow();
    this.addShadow();
};

// Library Cache Utilities.
LibraryImportDialogMorph.prototype.hasCached = function (key) {
    return this.libraryCache.hasOwnProperty(key);
};

LibraryImportDialogMorph.prototype.cacheLibrary = function (
    key,
    blocks,
    palette
) {
    this.libraryCache.set(key, { blocks, palette });
};

LibraryImportDialogMorph.prototype.cachedLibrary = function (key) {
    return this.libraryCache.get(key).blocks;
};

LibraryImportDialogMorph.prototype.cachedPalette = function (key) {
    return this.libraryCache.get(key).palette;
};

LibraryImportDialogMorph.prototype.importLibrary = function () {
    if (!this.listField.selected) {return; }

    var ide = this.ide,
        selectedLibrary = this.listField.selected.fileName,
        libraryName = this.listField.selected.name;

    // restore captured user-blocks categories
    SpriteMorph.prototype.customCategories = this.originalCategories;

    /*
    // importing previously cached blocks is disabled because
    // of customized primitives, which aren't installed for caching
    // to prevent polluting the project's palette
    // code retained for reference, -jens (01/2025)

    if (this.hasCached(selectedLibrary)) {
        this.cachedLibrary(selectedLibrary).forEach(def => {
            def.receiver = ide.stage;
            ide.stage.globalBlocks.push(def);
            ide.stage.replaceDoubleDefinitionsFor(def);
        });
        this.cachedPalette(selectedLibrary).forEach((value, key) =>
            SpriteMorph.prototype.customCategories.set(key, value)
        );
        ide.showMessage(`${localize('Imported')} ${libraryName}`, 2);
    } else {
        ide.showMessage(`${localize('Loading')} ${libraryName}`);
        ide.getURL(
            ide.resourceURL('libraries', selectedLibrary),
            libraryText => {
                ide.droppedText(libraryText, libraryName);
                this.isLoadingLibrary = true;
            }
        );
    }
    */

    ide.showMessage(`${localize('Loading')} ${libraryName}`);
    ide.getURL(
        ide.resourceURL('libraries', selectedLibrary),
        libraryText => {
            ide.droppedText(libraryText, libraryName);
            this.isLoadingLibrary = true;
        }
    );
};

LibraryImportDialogMorph.prototype.displayBlocks = function (libraryKey) {
    var x, y, blockImage, blockContainer, text,
        padding = 4,
        libraryBlocks = this.cachedLibrary(libraryKey),
        blocksByCategory = new Map(
            SpriteMorph.prototype.allCategories().map(cat => [cat, []])
        );

    // populate palette, grouped by categories.
    this.initializePalette();
    x = this.palette.left() + padding;
    y = this.palette.top();

    libraryBlocks.global.concat(libraryBlocks.local).forEach(definition => {
        if (!definition.isHelper) {
            blocksByCategory.get(definition.category).push(definition);
        }
    });

    blocksByCategory.forEach((blocks, category) => {
        if (blocks.length > 0) {
            text = SpriteMorph.prototype.categoryText(category);
            text.setPosition(new Point(x, y));
            this.palette.addContents(text);
            y += text.fullBounds().height() + padding;
        }

        blocks.forEach(definition => {
            blockImage = definition.templateInstance().fullImage();
            blockContainer = new Morph();
            blockContainer.isCachingImage = true;
            blockContainer.bounds.setWidth(blockImage.width);
            blockContainer.bounds.setHeight(blockImage.height);
            blockContainer.cachedImage = blockImage;
            blockContainer.setPosition(new Point(x, y));
            this.palette.addContents(blockContainer);

            y += blockContainer.fullBounds().height() + padding;
        });
    });

    this.palette.scrollX(padding);
    this.palette.scrollY(padding);
    this.fixLayout();
};

LibraryImportDialogMorph.prototype.showMessage = function (msgText) {
    var msg = new MenuMorph(null, msgText);
    this.initializePalette();
    this.fixLayout();
    msg.popUpCenteredInWorld(this.palette.contents);
};
