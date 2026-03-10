// BlockSymbolMorph //////////////////////////////////////////////////////////

/*
    I am a pictogram written on a block. I serve as a
    container for sharing typographic attributes among my instances.
    NOTE: I have an additional attribute ".isFading" that governs
    my behavior when fading out the blocks I'm embedded in
*/

// BlockSymbolMorph inherits from SymbolMorph:

BlockSymbolMorph.prototype = new SymbolMorph();
BlockSymbolMorph.prototype.constructor = BlockSymbolMorph;
BlockSymbolMorph.uber = SymbolMorph.prototype;

export function BlockSymbolMorph(name, size, color, shadowOffset, shadowColor) {
    this.init(name, size, color, shadowOffset, shadowColor);
}

BlockSymbolMorph.prototype.getRenderColor = function () {
    var block = this.parentThatIsA(BlockMorph) || this;
    if (IDE_Morph.prototype.isBright) {
        if (this.isFading) {
            return this.color.mixed(block.alpha, WHITE);
        }
        if (this.color.eq(WHITE)) {
            return block.alpha > 0.5 ? this.color
                : block.color.solid().darker(Math.max(block.alpha * 200, 0.1));
        }
        if (this.color.eq(BLACK)) {
            return block.alpha > 0.5 ? this.color
                : block.color.solid().darker(Math.max(block.alpha * 200, 0.1));
        }
        return this.color;
    }
    if (this.isFading) {
        return this.color.mixed(
            block.alpha,
            SpriteMorph.prototype.paletteColor
        );
    }
    if (this.color.eq(BLACK)) {
        return block.alpha > 0.5 ? this.color
            : block.color.solid().lighter(Math.max(block.alpha * 200, 0.1));
    }
    if (this.color.eq(WHITE)) {
        return block.alpha > 0.5 ? this.color
            : block.color.solid().lighter(Math.max(block.alpha * 200, 0.1));
    }
    return this.color;
};

BlockSymbolMorph.prototype.getShadowRenderColor =
    BlockLabelMorph.prototype.getShadowRenderColor;
