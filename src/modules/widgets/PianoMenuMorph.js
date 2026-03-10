// PianoMenuMorph //////////////////////////////////////////////////////
/* 
    I am a menu that looks like a piano keyboard.
*/

// PianoMenuMorph inherits from MenuMorph

PianoMenuMorph.prototype = new MenuMorph();
PianoMenuMorph.prototype.constructor = PianoMenuMorph;
PianoMenuMorph.uber = MenuMorph.prototype;

// PianoMenuMorph instance creation:

export function PianoMenuMorph(target, environment, fontSize, soundType) {
    this.init(target, environment, fontSize, soundType);
}

PianoMenuMorph.prototype.init = function (
    target,
    environment,
    fontSize,
    soundType, // number 1 - 4: 'sine', 'square', 'sawtooth' or 'triangle'
    visibleOctaves
) {
    var choices, key;
    this.soundType = soundType;
    PianoMenuMorph.uber.init.call(this, target, null, environment, fontSize);
    if (isNil(visibleOctaves)) {
        visibleOctaves = 2;
    }
    this.visibleOctaves = visibleOctaves;
    this.octave = 4 - (3 % this.visibleOctaves);
    choices = {
        'C' : 1,
        'D' : 3,
        'C#' : 2,
        'E' : 5,
        'Eb' : 4,
        'F' : 6,
        'G' : 8,
        'F#' : 7,
        'A' : 10,
        'G#' : 9,
        'B' : 12,
        'Bb' : 11,
    };
    for (var octave = 0; octave < this.visibleOctaves; octave++) {
        for (key in choices) {
            if (Object.prototype.hasOwnProperty.call(choices, key)) {
                this.addItem(key, choices[key] + (12 * octave));
            }
        }
    }
    this.addItem('C', choices.C + (12 * this.visibleOctaves));
};

PianoMenuMorph.prototype.createItems = function () {
    var item,
        fb,
        x,
        y,
        label,
        blackkey,
        key,
        keycolor,
        keywidth,
        keyheight,
        keyposition;

    this.children.forEach(m => m.destroy());
    this.children = [];
    if (!this.isListContents) {
        this.edge = MorphicPreferences.isFlat ? 3 : 5;
        this.border = MorphicPreferences.isFlat ? 1 : 2;
    }
    this.color = WHITE;
    this.borderColor = new Color(60, 60, 60);
    this.bounds.setExtent(ZERO);

    x = this.left() + 1;
    y = this.top() + (this.fontSize * 1.5) + 2;
    label = new StringMorph('', this.fontSize);
    this.items.forEach(tuple => {
        blackkey = tuple[0].length > 1;
        key = new BoxMorph(1, 1);
        if (blackkey) {
            keycolor = BLACK;
            keywidth = this.fontSize; // 9;
            keyheight = this.fontSize * 2.5;
            keyposition = new Point(x + 2 - (this.fontSize * 2), y);
        } else {
            keycolor = WHITE;
            keywidth = this.fontSize * 1.5;
            keyheight = this.fontSize * 4;
            keyposition = new Point(x + 1, y);
            x += keywidth - 1;
        }
        key.setColor(keycolor);
        key.setWidth(keywidth);
        key.setHeight(keyheight);
        item = new PianoKeyMorph(
            this.target,
            tuple[1],
            [key, tuple[0]],
            this.fontSize || MorphicPreferences.menuFontSize,
            MorphicPreferences.menuFontName,
            this.environment,
            tuple[2], // bubble help hint
            tuple[3], // color
            tuple[4], // bold
            tuple[5], // italic
            tuple[6], // doubleclick action
            label     // String to change
        );
        item.setPosition(keyposition);
        this.add(item);
    });
    fb = this.fullBounds();
    label.setPosition(new Point((fb.width() / 2) - this.fontSize * 1.6, 2));
    this.add(label);

    var downOctave = new ArrowMorph(
        'left',
        fontHeight(this.fontSize),
        Math.max(Math.floor(this.fontSize / 6), 1)
    );
    downOctave.setPosition(new Point(5, 3));
    downOctave.mouseClickLeft = () => this.octaveDown();
    this.add(downOctave);

    var upOctave = new ArrowMorph(
        'right',
        fontHeight(this.fontSize),
        Math.max(Math.floor(this.fontSize / 6), 1)
    );
    upOctave.setPosition(new Point(fb.width() - upOctave.width() - 2, 3));
    upOctave.mouseClickLeft = () => this.octaveUp();
    this.add(upOctave);

    fb = this.fullBounds();
    this.bounds.setExtent(fb.extent().add(2));
};

// PianoMenuMorph keyboard selecting a key:

PianoMenuMorph.prototype.select = function(aPianoKeyItem) {
    this.unselectAllItems();
    aPianoKeyItem.mouseEnter();
    this.selection = aPianoKeyItem;
    this.world.keyboardFocus = this;
    this.hasFocus = true;
};

PianoMenuMorph.prototype.unselectAllItems = function () {
    this.children.forEach(item => {
        if (item instanceof MenuItemMorph) {
            item.mouseLeave();
        }
    });
    this.changed();
};

PianoMenuMorph.prototype.selectKey = function (midiNum, octave) {
    var key,
        note,
        visibleOctave;
    
    if (isNil(midiNum)) {
        return;
    }

    if (isNil(octave)) {
        octave = Math.floor((midiNum / 12) - 1);
        var octaveIndex = (octave + 1) % this.visibleOctaves;

        visibleOctave = octave - octaveIndex;
        note = (midiNum % 12) + 1 + (12 * octaveIndex);
    } else {
        note = ((midiNum - 1) % (12 * this.visibleOctaves)) + 1;
        visibleOctave = this.octave;
    }

    this.octave = visibleOctave;
    
    key = detect(
        this.children,
        each => each.pitch === note
    );
    if (key) {
        this.select(key);
    } else {
        this.selectKey(1, this.octave);
    }
};

// PianoMenuMorph keyboard navigation & entry:

PianoMenuMorph.prototype.processKeyDown = function (event) {
    // console.log(event.keyCode);
    switch (event.keyCode) {
    case 13: // 'enter'
    case 32: // 'space'
        if (this.selection) {
            this.selection.mouseClickLeft();
        }
        return;
    case 27: // 'esc'
        return this.destroy();
    case 37: // 'left arrow'
    case 40: // 'down arrow'
    case 189: // -
        return event.shiftKey ?
            this.octaveDown()
            : this.selectDown();
    case 38: // 'up arrow'
    case 39: // 'right arrow'
    case 187: // +
    case 220: // #
        return event.shiftKey ?
            this.octaveUp()
            : this.selectUp();
    default:
        switch(event.key) {
        case 'c':
            return this.selectKey(1, this.octave);
        case 'C':
            return this.selectKey(13, this.octave);
        case 'd':
            return this.selectKey(3, this.octave);
        case 'D':
            return this.selectKey(15, this.octave);
        case 'e':
            return this.selectKey(5, this.octave);
        case 'E':
            return this.selectKey(17, this.octave);
        case 'f':
            return this.selectKey(6, this.octave);
        case 'F':
            return this.selectKey(18, this.octave);
        case 'g':
            return this.selectKey(8, this.octave);
        case 'G':
            return this.selectKey(20, this.octave);
        case 'a':
            return this.selectKey(10, this.octave);
        case 'A':
            return this.selectKey(22, this.octave);
        case 'b':
        case 'h':
            return this.selectKey(12, this.octave);
        case 'B':
        case 'H':
            return this.selectKey(24, this.octave);
        default:
            nop();
        }
    }
};

PianoMenuMorph.prototype.selectUp = function () {
    this.selectKey(
        this.selection ?
            Math.min(this.selection.action + 1, 143)
            : 1
    );
};

PianoMenuMorph.prototype.selectDown = function () {
    this.selectKey(
        this.selection ?
            Math.max(this.selection.action - 1, 0)
            : 1
    );
};

PianoMenuMorph.prototype.octaveUp = function () {
    this.octave += this.visibleOctaves;
    this.octave = Math.min(this.octave, 10 - (11) % this.visibleOctaves);

    if (this.selection) {
        this.selection.mouseEnter();
    }
};

PianoMenuMorph.prototype.octaveDown = function () {
    this.octave -= this.visibleOctaves;
    this.octave = Math.max(-1, this.octave);

    if (this.selection) {
        this.selection.mouseEnter();
    }
};

PianoMenuMorph.prototype.destroy = function () {
    this.children.forEach(key => {
        if (key.note) {
            key.note.stop();
        }
    });
    PianoMenuMorph.uber.destroy.call(this);
};

