// Context /////////////////////////////////////////////////////////////

/*
    A Context describes the state of a Process.

    Each Process has a pointer to a Context containing its
    state. Whenever the Process yields control, its Context
    tells it exactly where it left off.

    structure:

    parentContext   the Context to return to when this one has
                    been evaluated.
    outerContext    the Context holding my lexical scope
    expression      SyntaxElementMorph, an array of blocks to evaluate,
                    null or a String denoting a selector, e.g. 'doYield'
    origin          the object of origin, only used for serialization
    receiver        the object to which the expression applies, if any
    variables       the current VariableFrame, if any
    inputs          an array of input values computed so far
                    (if expression is a    BlockMorph)
    pc              the index of the next block to evaluate
                    (if expression is an array)
    isContinuation  flag for marking a transient continuation context
    startTime       time when the context was first evaluated
    startValue      initial value for interpolated operations
    activeAudio     audio buffer for interpolated operations, don't persist
    activeNote      audio oscillator for interpolated ops, don't persist
    activeSends		forked processes waiting to be completed
    isCustomBlock   marker for return ops
    isCustomCommand marker for interpolated blocking reporters (reportURL)
    emptySlots      caches the number of empty slots for reification
    tag             string or number to optionally identify the Context,
                    as a "return" target (for the "stop block" primitive)
    isFlashing      flag for single-stepping
    accumulator     slot for collecting data from reentrant visits
*/

function Context(
    parentContext,
    expression,
    outerContext,
    receiver
) {
    this.outerContext = outerContext || null;
    this.parentContext = parentContext || null;
    this.expression = expression || null;
    this.receiver = receiver || null;
    this.origin = receiver || null; // only for serialization
    this.variables = new VariableFrame();
    if (this.outerContext) {
        this.variables.parentFrame = this.outerContext.variables;
        this.receiver = this.outerContext.receiver;
    }
    this.inputs = [];
    this.pc = 0;
    this.comment = null;
    this.isContinuation = false;
    this.startTime = null;
    this.activeSends = null;
    this.activeAudio = null;
    this.activeNote = null;
    this.isCustomBlock = false; // marks the end of a custom block's stack
    this.isCustomCommand = null; // used for ignoring URL reporters' results
    this.emptySlots = 0; // used for block reification
    this.tag = null;  // lexical catch-tag for custom blocks
    this.isFlashing = false; // for single-stepping
    this.accumulator = null;
    this.version = null; // for oberservers, don't serialize
}

Context.prototype.toString = function () {
    var expr = this.expression;
    if (expr instanceof Array) {
        if (expr.length > 0) {
            expr = '[' + expr[0] + ']';
        }
    }
    return 'Context >> ' + expr + ' ' + this.variables;
};

Context.prototype.changed = function () {
    // notify observers about a change of my state
    this.version = Date.now();
};

Context.prototype.image = function () {
    var ring = this.toBlock();
    return ring.doWithAlpha(1, () => ring.fullImage());
};

Context.prototype.toBlock = function () {
    var ring = new RingMorph(),
        block,
        cmt,
        cont;

    if (this.comment) {
        cmt = new CommentMorph(this.comment);
        cmt.block = ring;
        ring.comment = cmt;
    }

    if (this.expression instanceof Morph) {
        block = this.expression.fullCopy();

        // replace marked call/cc block with empty slot
        if (this.isContinuation) {
            cont = detect(
                block.allInputs(),
                inp => inp.bindingID === 1
            );
            if (cont) {
                block.revertToDefaultInput(cont, true);
            }
        }
        ring.embed(block, this.inputs);
        ring.clearAlpha();
        return ring;
    }
    if (this.expression instanceof Array) {
        block = this.expression[this.pc].fullCopy();
        if (block instanceof RingMorph && !block.contents()) { // empty ring
            return block;
        }
        ring.embed(block, this.isContinuation ? [] : this.inputs);
        return ring;
    }

    // otherwise show an empty ring
    ring.color = SpriteMorph.prototype.blockColor.other;
    ring.setSpec('%rr %ringparms');

    // also show my inputs, unless I'm a continuation
    if (!this.isContinuation) {
        this.inputs.forEach(inp =>
            ring.parts()[1].addInput(inp)
        );
    }
    return ring;
};

Context.prototype.toUserBlock = function () {
    var ring = this.toBlock(),
        block = ring.contents();
    if (!block || ring.inputNames().length) {
        return ring;
    }
    return block;
};

// Context continuations:

Context.prototype.rawContinuation = function (isReporter) {
    var cont;
    if (this.expression instanceof Array) {
        return this;
    }
    if (this.parentContext) {
        return this.parentContext;
    }
    cont = new Context(
        null,
        isReporter ? 'expectReport' : 'popContext'
    );
    cont.isContinuation = true;
    return cont;
};

Context.prototype.continuation = function (isReporter) {
    // retained for legacy compatibility for deprecated run/cc and call/cc
    var cont;
    if (this.expression instanceof Array) {
        cont = this;
    } else if (this.parentContext) {
        cont = this.parentContext;
    } else {
        cont = new Context(
            null,
            isReporter ? 'expectReport' : 'popContext'
        );
        cont.isContinuation = true;
        return cont;
    }
    cont = cont.copyForContinuation();
    cont.tag = null;
    cont.isContinuation = true;
    return cont;
};

Context.prototype.copyForContinuation = function () {
    var cpy = copy(this),
        cur = cpy,
        isReporter = !(this.expression instanceof Array ||
            isString(this.expression));
    if (isReporter) {
        cur.prepareContinuationForBinding();
        while (cur.parentContext) {
            cur.parentContext = copy(cur.parentContext);
            cur = cur.parentContext;
            cur.inputs = [];
        }
    }
    return cpy;
};

Context.prototype.copyForContinuationCall = function () {
    var cpy = copy(this),
        cur = cpy,
        isReporter = !(this.expression instanceof Array ||
            isString(this.expression));
    if (isReporter) {
        this.expression = this.expression.fullCopy();
        this.inputs = [];
        while (cur.parentContext) {
            cur.parentContext = copy(cur.parentContext);
            cur = cur.parentContext;
            cur.inputs = [];
        }
    }
    return cpy;
};

Context.prototype.prepareContinuationForBinding = function () {
    var pos = this.inputs.length,
        slot;
    this.expression = this.expression.fullCopy();
    slot = this.expression.inputs()[pos];
    if (slot) {
        this.inputs = [];
        // mark slot containing the call/cc reporter with an identifier
        slot.bindingID = 1;
        // and remember the number of detected empty slots
        this.emptySlots = 1;
    }
};

// Context accessing:

Context.prototype.addInput = function (input) {
    this.inputs.push(input);
};

// Context music

Context.prototype.stopMusic = function () {
    if (this.activeNote) {
        this.activeNote.stop();
        this.activeNote = null;
    }
};

// Context single-stepping:

Context.prototype.lastFlashable = function () {
    // for single-stepping when pausing
    if (this.expression instanceof SyntaxElementMorph &&
            !(this.expression instanceof CommandSlotMorph)) {
        return this;
    } else if (this.parentContext) {
        return this.parentContext.lastFlashable();
    }
    return null;
};

// Context debugging

Context.prototype.stackSize = function () {
    if (!this.parentContext) {
        return 1;
    }
    return 1 + this.parentContext.stackSize();
};

Context.prototype.isInCustomBlock = function () {
    if (this.isCustomBlock) {
        return true;
    }
    if (this.parentContext) {
        return this.parentContext.isInCustomBlock();
    }
    return false;
};

// Context syntax analysis

Context.prototype.components = function () {
    var expr = this.expression;
    if (expr && expr.components) {
        expr = expr.components(this.inputs.slice());
    } else {
        expr = new Context();
        expr.inputs = this.inputs.slice();
    }
    return expr instanceof Context ? new List([expr]) : expr;
};

Context.prototype.equalTo = function (other) {
    var c1 = this.components(),
        c2 = other.components();
    if (this.emptyOrEqual(c1.cdr(), c2.cdr())) {
        if (this.expression && this.expression.length === 1 &&
                other.expression && other.expression.length === 1) {
            return snapEquals(this.expression[0], other.expression[0]);
        }
        return snapEquals(this.expression, other.expression);
    }
    return false;
};

Context.prototype.emptyOrEqual = function (list1, list2) {
    // private - return TRUE if both lists are either equal
    // or only contain empty items
    return list1.equalTo(list2) || (
        list1.itemsArray().every(item => !item) &&
        list2.itemsArray().every(item => !item)
    );
};

Context.prototype.copyWithInputs = function (inputs) {
    return this.expression ?
        this.expression.copyWithInputs(inputs)
        : this;
};

Context.prototype.copyWithNext = function (next) {
    return this.expression.copyWithNext(next.expression, this.inputs.slice());
};

Context.prototype.updateEmptySlots = function () {
    this.emptySlots = this.expression.markEmptySlots();
};
