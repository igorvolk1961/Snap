// CustomCommandBlockMorph events /////////////////////////////////////

CustomCommandBlockMorph.prototype.fireSlotEditedEvent= function (slot) {
    var rcvr = this.scriptTarget(),
        def = this.isGlobal ? this.definition
            : rcvr.getMethod(this.blockSpec),
        names = def.inputNames(),
        inputName = names[this.inputs().indexOf(slot)],
        scripts = def.scripts.filter(each =>
            each.selector === 'receiveSlotEvent' &&
                each.inputs()[0].evaluate() === inputName &&
                each.inputs()[1].evaluateOption() === 'edited'),
        stage = rcvr.parentThatIsA(StageMorph),
        vars;

    // fully evaluate the block's inputs, including embedded reporters, if any
    vars = new InputList(this, names);

    // evaluate the scripts concurrently
    scripts.forEach(script =>
        stage.threads.startProcess(
            script,
            rcvr,
            null, // threadsafe
            null, // export result
            null, // callback
            null, // clicked
            null, // right away
            null, // atomic
            vars
        )
    );
};
