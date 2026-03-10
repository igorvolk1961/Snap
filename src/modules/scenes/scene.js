// Scene /////////////////////////////////////////////////////////

// I am a container for a Snap! stage, scene-global variables
// and its associated settings.
// I can be used as a slide in a presentation, a chapter in a narrative,
// a level in a game, etc.

// Scene instance creation:

function Scene(aStageMorph) {
    this.name = '';
    this.notes = '';
    this.globalVariables = aStageMorph ?
        aStageMorph.globalVariables() : new VariableFrame();
    this.stage = aStageMorph || new StageMorph(this.globalVariables);
    this.hasUnsavedEdits = false;
    this.unifiedPalette = false;
    this.showCategories = true;
    this.hideEmptyCategories = false;
    this.showPaletteButtons = true;
    this.role = null; // null (default), "template" or "tutorial"
    this.createdFromTemplate = false;
    this.template = null; // {name: str, version: str, hide: nested list}
    this.hideSprites = false;

    // cached IDE state
    this.sprites = new List();
    this.currentSprite = null;

    // global settings (shared)
    this.hiddenPrimitives = {};
    this.codeMappings = {};
    this.codeHeaders = {};
    this.customCategories = new Map(); // key: name, value: color
    this.blocks = SpriteMorph.prototype.primitiveBlocks();

    // global settings (copied)
    this.enableCodeMapping = false;
    this.enableInheritance = true;
    this.enableSublistIDs = false;
    this.enablePenLogging = false;
    this.useFlatLineEnds = false;
    this.enableLiveCoding = false;
    this.enableHyperOps = true;
    this.disableClickToRun = false;
    this.disableDraggingData = false;
    this.penColorModel = 'hsv'; // can also bei 'hsl'

    // for deserializing - do not persist
    this.spritesDict = {};
    this.targetStage = null;
    this.spriteIdx = null;

    // for undeleting sprites - do not persist
    this.trash = [];
}

Scene.prototype.initialize = function () {
    // initialize after deserializing
    // only to be called by store
    var objs = this.stage.children.filter(
        child => child instanceof SpriteMorph
    );
    objs.sort((x, y) => x.idx - y.idx);
    this.sprites = new List(objs);
    if (this.spriteIdx === null && this.sprites.length() > 0) {
        this.currentSprite = this.sprites.at(1);
    } else if (this.spriteIdx === 0) {
        this.currentSprite = this.stage;
    } else {
        this.currentSprite = this.sprites.at(this.spriteIdx) ||
            this.stage;
    }
    return this;
};

Scene.prototype.addDefaultSprite = function () {
    var sprite = new SpriteMorph(this.globalVariables);
    sprite.setPosition(
        this.stage.center().subtract(
            sprite.extent().divideBy(2)
        )
    );
    this.stage.add(sprite);
    this.sprites.add(sprite);
    this.currentSprite = sprite;
    return sprite;
};

// Scene - capturing global state locally:

Scene.prototype.captureGlobalSettings = function () {
    this.hiddenPrimitives = StageMorph.prototype.hiddenPrimitives;
    this.codeMappings = StageMorph.prototype.codeMappings;
    this.codeHeaders = StageMorph.prototype.codeHeaders;
    this.enableCodeMapping = StageMorph.prototype.enableCodeMapping;
    this.enableInheritance = StageMorph.prototype.enableInheritance;
    this.enableSublistIDs = StageMorph.prototype.enableSublistIDs;
    this.enablePenLogging = StageMorph.prototype.enablePenLogging;
    this.useFlatLineEnds = SpriteMorph.prototype.useFlatLineEnds;
    this.enableLiveCoding = Process.prototype.enableLiveCoding;
    this.enableHyperOps = Process.prototype.enableHyperOps;
    this.customCategories = SpriteMorph.prototype.customCategories;
    this.disableClickToRun = ThreadManager.prototype.disableClickToRun;
    this.disableDraggingData = SpriteMorph.prototype.disableDraggingData;
    this.penColorModel = SpriteMorph.prototype.penColorModel;
    this.blocks = SpriteMorph.prototype.blocks;
};

Scene.prototype.applyGlobalSettings = function () {
    Costume.prototype.maxDimensions = this.stage.dimensions;
    StageMorph.prototype.hiddenPrimitives = this.hiddenPrimitives;
    StageMorph.prototype.codeMappings = this.codeMappings;
    StageMorph.prototype.codeHeaders = this.codeHeaders;
    StageMorph.prototype.enableCodeMapping = this.enableCodeMapping;
    StageMorph.prototype.enableInheritance = this.enableInheritance;
    StageMorph.prototype.enableSublistIDs = this.enableSublistIDs;
    StageMorph.prototype.enablePenLogging = this.enablePenLogging;
    SpriteMorph.prototype.useFlatLineEnds = this.useFlatLineEnds;
    Process.prototype.enableLiveCoding = this.enableLiveCoding;
    Process.prototype.enableHyperOps = this.enableHyperOps;
    SpriteMorph.prototype.customCategories = this.customCategories;
    ThreadManager.prototype.disableClickToRun = this.disableClickToRun;
    SpriteMorph.prototype.disableDraggingData = this.disableDraggingData;
    SpriteMorph.prototype.penColorModel = this.penColorModel;
    SpriteMorph.prototype.blocks = this.blocks;
};

// Scene ops:

Scene.prototype.updateTrash = function () {
    this.trash = this.trash.filter(sprite => sprite.isCorpse);
};

Scene.prototype.stop = function (forGood) {
    var ide;
    if (this.stage.enableCustomHatBlocks || forGood) {
        this.stage.threads.pauseCustomHatBlocks = forGood ? true
            : !this.stage.threads.pauseCustomHatBlocks;
    } else {
        this.stage.threads.pauseCustomHatBlocks = false;
    }
    this.stage.stopAllActiveSounds();
    this.stage.threads.resumeAll(this.stage);
    this.stage.keysPressed = {};
    this.stage.runStopScripts();
    this.stage.threads.stopAll();
    if (this.stage.projectionSource) {
        this.stage.stopProjection();
    }
    this.stage.stopTalking();
    this.stage.children.forEach(morph => {
        if (morph.stopTalking) {
            morph.stopTalking();
        }
    });
    this.stage.removeAllClones();
    ide = this.stage.parentThatIsA(IDE_Morph);
    if (ide) {
        ide.controlBar.pauseButton.refresh();
        ide.controlBar.stopButton.refresh();
    }
};
