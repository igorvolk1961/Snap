// CustomCommandBlockMorph accessing slots by their name //////////////

CustomCommandBlockMorph.prototype.inputSlotNamed = function (name) {
    var rcvr = this.scriptTarget(),
        def = this.isGlobal ? this.definition : rcvr.getMethod(this.blockSpec);
    return this.inputs()[def.inputNames().map(each =>
        each.toLowerCase()).indexOf(name.toLowerCase())];
};
