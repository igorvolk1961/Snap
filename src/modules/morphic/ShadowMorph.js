// ShadowMorph /////////////////////////////////////////////////////////

// ShadowMorph inherits from Morph:

ShadowMorph.prototype = new Morph();
ShadowMorph.prototype.constructor = ShadowMorph;
ShadowMorph.uber = Morph.prototype;

// ShadowMorph instance creation:

export function ShadowMorph() {
    this.init();
}

ShadowMorph.prototype.init = function () {
    ShadowMorph.uber.init.call(this);
    this.isCachingImage = true;
};

ShadowMorph.prototype.topMorphAt = function () {
    return null;
};
