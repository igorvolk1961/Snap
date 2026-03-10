// PaletteHandleMorph ////////////////////////////////////////////////////////

// I am a horizontal resizing handle for a blocks palette
// I pseudo-inherit many things from StageHandleMorph

// PaletteHandleMorph inherits from Morph:

PaletteHandleMorph.prototype = new Morph();
PaletteHandleMorph.prototype.constructor = PaletteHandleMorph;
PaletteHandleMorph.uber = Morph.prototype;

// PaletteHandleMorph instance creation:

export function PaletteHandleMorph(target) {
    this.init(target);
}

PaletteHandleMorph.prototype.init = function (target) {
    this.target = target || null;
    this.offset = null;
    this.userState = 'normal';
    HandleMorph.uber.init.call(this);
    this.color = IDE_Morph.prototype.isBright ?
            IDE_Morph.prototype.backgroundColor : new Color(190, 190, 190);
    this.isDraggable = false;
    this.setExtent(new Point(12, 50));
};

// PaletteHandleMorph drawing:

PaletteHandleMorph.prototype.render =
    StageHandleMorph.prototype.render;

PaletteHandleMorph.prototype.renderOn =
    StageHandleMorph.prototype.renderOn;

// PaletteHandleMorph layout:

PaletteHandleMorph.prototype.fixLayout = function () {
    if (!this.target) {return; }
    var ide = this.target.parentThatIsA(IDE_Morph);
    this.setTop(this.target.top() + 10);
    this.setRight(this.target.right());
    if (ide) {ide.add(this); } // come to front
};

// PaletteHandleMorph events:

PaletteHandleMorph.prototype.mouseEnter
    = StageHandleMorph.prototype.mouseEnter;

PaletteHandleMorph.prototype.mouseLeave
    = StageHandleMorph.prototype.mouseLeave;

PaletteHandleMorph.prototype.mouseDownLeft = function (pos) {
    this.offset = this.right() - pos.x;
    this.lockMouseFocus();
};

PaletteHandleMorph.prototype.mouseMove = function (pos) {
    var ide = this.target.parentThatIsA(IDE_Morph),
        cnf = ide.config,
        border = cnf.border || 0,
        newPos = pos.x + this.offset;
    ide.paletteWidth = Math.min(
        Math.max(
            200, newPos - ide.left() - border * 2),
            cnf.noSprites ?
                ide.width() - border * 2
                : ide.stageHandle.left() -
                    ide.spriteBar.tabBar.width()
    );
    ide.setExtent(ide.world().extent());
};

PaletteHandleMorph.prototype.mouseDoubleClick = function () {
    this.target.parentThatIsA(IDE_Morph).setPaletteWidth(200);
};
