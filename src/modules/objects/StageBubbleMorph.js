// StageBubbleMorph ////////////////////////////////////////////////////////

/*
    I am a stage's scaleable speech bubble. I rely on SpriteMorph
    for my preferences settings and quasi-inherit from SpriteBubbleMorph
*/

// StageBubbleMorph inherits from SpeechBubbleMorph:

StageBubbleMorph.prototype = new SpeechBubbleMorph();
StageBubbleMorph.prototype.constructor = StageBubbleMorph;
StageBubbleMorph.uber = SpeechBubbleMorph.prototype;

// StageBubbleMorph instance creation:

export function StageBubbleMorph(data, stage) {
    this.init(data, stage);
}

StageBubbleMorph.prototype.init = function (data, stage) {
    var sprite = SpriteMorph.prototype;
    this.stage = stage;
    this.scale = stage ? stage.scale : 1;
    this.data = data;
    this.bubbleFontColor = BLACK;
    this.bubbleFontSize = sprite.bubbleFontSize;
    this.bubbleFontIsBold = false; // sprite.bubbleFontIsBold;
    this.bubbleCorner = sprite.bubbleCorner;
    this.bubbleBorder = sprite.bubbleBorder;
    this.bubblePadding = this.bubbleCorner / 2;
    this.maxTextWidth = stage.dimensions.x - sprite.bubbleCorner;
    this.bubbleFontAlignment = 'left';

    StageBubbleMorph.uber.init.call(
        this,
        this.data,
        sprite.bubbleColor,
        null,
        null,
        sprite.bubbleBorderColor,
        null,
        null, // isThought
        true // no shadow
    );

    this.isCachingImage = true;
    this.rerender();
};

// StageBubbleMorph contents formatting

StageBubbleMorph.prototype.dataAsMorph =
    SpriteBubbleMorph.prototype.dataAsMorph;

// StageBubbleMorph scaling

StageBubbleMorph.prototype.setScale = SpriteBubbleMorph.prototype.setScale;

// StageBubbleMorph layout:

StageBubbleMorph.prototype.fixLayout = SpriteBubbleMorph.prototype.fixLayout;

StageBubbleMorph.prototype.adjustDimensions = function () {
    this.bounds.setWidth(this.contentsMorph.width()
        + (this.padding ? this.padding * 2 : this.edge * 2));
    this.bounds.setHeight(this.contentsMorph.height()
        + this.edge
        + this.border * 2);
};

StageBubbleMorph.prototype.outlinePath = BoxMorph.prototype.outlinePath;
