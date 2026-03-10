// HatBlockMorph ///////////////////////////////////////////////////////

/*
    I am a script's top most block. I can attach command blocks at my
    bottom, but not on top.

*/

// HatBlockMorph inherits from CommandBlockMorph:

HatBlockMorph.prototype = new CommandBlockMorph();
HatBlockMorph.prototype.constructor = HatBlockMorph;
HatBlockMorph.uber = CommandBlockMorph.prototype;

// HatBlockMorph instance creation:

export function HatBlockMorph() {
    this.init();
}

HatBlockMorph.prototype.init = function () {
    // additional property for generic hat block variations
    this.isLoaded = null; // for hat blocks with event-semantics

    HatBlockMorph.uber.init.call(this);
    this.bounds.setExtent(new Point(120, 36).multiplyBy(this.scale));
    this.fixLayout();
    this.rerender();
};

// HatBlockMorph enumerating:

HatBlockMorph.prototype.blockSequence = function (forSyntax) {
    // override my inherited method so that I am not part of my sequence
    var result;
    if (forSyntax) {
        return HatBlockMorph.uber.blockSequence.call(this);
    }
    if (this.isCustomBlock || this.selector.startsWith('receiveCondition')) {
        return this;
    }
    result = HatBlockMorph.uber.blockSequence.call(this);
    result.shift();
    return result;
};

// HatBlockMorph accessing:

HatBlockMorph.prototype.isCustomBlockSpecific = function () {
    return this.selector === 'receiveSlotEvent';
};

HatBlockMorph.prototype.isRuleHat = function () {
    return this.selector === 'receiveCondition';
};

// HatBlockMorph drawing:

HatBlockMorph.prototype.outlinePath = function(ctx, inset) {
    var indent = this.corner * 2 + this.inset,
        bottom = this.height() - this.corner,
        bottomCorner = this.height() - this.corner * 2,
        radius = Math.max(this.corner - inset, 0),
        s = this.hatWidth,
        h = this.hatHeight,
        r = ((4 * h * h) + (s * s)) / (8 * h),
        a = degrees(4 * Math.atan(2 * h / s)),
        sa = a / 2,
        sp = Math.min(s * 1.7, this.width() - this.corner),
        pos = this.position();


    // top arc:
    ctx.moveTo(inset, h + this.corner);
    ctx.arc(
        s / 2,
        r,
        r,
        radians(-sa - 90),
        radians(-90),
        false
    );
    ctx.bezierCurveTo(
        s,
        0,
        s,
        h,
        sp,
        h
    );

    // top right:
    ctx.arc(
        this.width() - this.corner,
        h + this.corner,
        radius,
        radians(-90),
        radians(-0),
        false
    );

    // C-Slots
    this.cSlots().forEach(slot => {
        slot.outlinePath(ctx, inset, slot.position().subtract(pos));
    });

    // bottom right:
    ctx.arc(
        this.width() - this.corner,
        bottomCorner,
        radius,
        radians(0),
        radians(90),
        false
    );

    if (!this.isStop()) {
        ctx.lineTo(this.width() - this.corner, bottom - inset);
        ctx.lineTo(this.corner * 3 + this.inset + this.dent, bottom - inset);
        ctx.lineTo(indent + this.dent, bottom + this.corner - inset);
        ctx.lineTo(indent, bottom + this.corner - inset);
        ctx.lineTo(this.corner + this.inset, bottom - inset);
    }

    // bottom left:
    ctx.arc(
        this.corner,
        bottomCorner,
        radius,
        radians(90),
        radians(180),
        false
    );
};

HatBlockMorph.prototype.drawLeftEdge = function (ctx) {
    var shift = this.edge * 0.5,
        gradient = ctx.createLinearGradient(0, 0, this.edge, 0);

    gradient.addColorStop(0, this.cachedClrBright);
    gradient.addColorStop(1, this.cachedClr);

    ctx.lineWidth = this.edge;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    ctx.strokeStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(shift, this.hatHeight + shift);
    ctx.lineTo(shift, this.height() - this.corner * 2 - shift);
    ctx.stroke();
};

HatBlockMorph.prototype.drawRightEdge = function (ctx) {
    var shift = this.edge * 0.5,
        x = this.width(), y,
        cslots = this.cSlots(),
        gradient;

    gradient = ctx.createLinearGradient(x - this.edge, 0, x, 0);
    gradient.addColorStop(0, this.cachedClr);
    gradient.addColorStop(1, this.cachedClrDark);

    ctx.lineWidth = this.edge;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    ctx.strokeStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(x - shift, this.corner + this.hatHeight + shift);
    if (cslots.length) {
        cslots.forEach(slot => {
            y = slot.top() - top;
            ctx.lineTo(x - shift, y);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(x - shift, y + slot.height());
        });
    }
    ctx.lineTo(x - shift, this.height() - this.corner * 2);
    ctx.stroke();
};

HatBlockMorph.prototype.drawTopDentEdge = nop;

HatBlockMorph.prototype.drawTopLeftEdge = function (ctx) {
    var shift = this.edge * 0.5,
        s = this.hatWidth,
        h = this.hatHeight,
        r = ((4 * h * h) + (s * s)) / (8 * h),
        a = degrees(4 * Math.atan(2 * h / s)),
        sa = a / 2,
        sp = Math.min(s * 1.7, this.width() - this.corner),
        gradient;

    gradient = ctx.createRadialGradient(
        s / 2,
        r,
        r - this.edge,
        s / 2,
        r,
        r
    );
    gradient.addColorStop(1, this.cachedClrBright);
    gradient.addColorStop(0, this.cachedClr);

    ctx.lineWidth = this.edge;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    ctx.strokeStyle = gradient;
    ctx.beginPath();
    ctx.arc(
        Math.round(s / 2),
        r,
        r - shift,
        radians(-sa - 90),
        radians(-90),
        false
    );
    ctx.moveTo(s / 2, shift);
    ctx.bezierCurveTo(
        s,
        shift,
        s,
        h + shift,
        sp,
        h + shift
    );
    ctx.lineTo(this.width() - this.corner, h + shift);
    ctx.stroke();
};

BlockMorph.prototype.drawRuleIcon = function (ctx) {
    var h = this.hatHeight * 0.8,
        l = Math.max(h / 4, 1),
        r = h / 2,
        x = (this.hatWidth - h * 1.75) * 0.55,
        y = h / 2,
        isNormal =
            this.color === SpriteMorph.prototype.blockColorFor(this.category);

    ctx.lineWidth = l;
    // ctx.strokeStyle = color.toString();
    ctx.strokeStyle = isNormal ? this.cachedClrBright : this.cachedClrDark;

    // left arc
    ctx.beginPath();
    ctx.arc(x + r, y + r, r - l / 2, radians(60), radians(360), false);
    ctx.stroke();

    // right arc
    ctx.beginPath();
    ctx.arc(
        x + r * 3 - l,
        y + r,
        r - l / 2,
        radians(-120),
        radians(180), false
    );
    ctx.stroke();
};
