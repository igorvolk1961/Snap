// PianoKeyMorph ///////////////////////////////////////////////////////

PianoKeyMorph.prototype = new MenuItemMorph();
PianoKeyMorph.prototype.constructor = PianoKeyMorph;
PianoKeyMorph.uber = MenuItemMorph.prototype;

export function PianoKeyMorph(
    target,
    action,
    labelString, // can also be a Morph or a Canvas or a tuple: [icon, string]
    fontSize,
    fontStyle,
    environment,
    hint,
    color,
    bold,
    italic,
    doubleClickAction, // optional when used as list morph item
    label
) {
    this.init(
        target,
        action,
        labelString,
        fontSize,
        fontStyle,
        environment,
        hint,
        color,
        bold,
        italic,
        doubleClickAction,
        label
    );
    this.feedback = label;
}

PianoKeyMorph.prototype.init = function (
    target,
    action,
    labelString,
    fontSize,
    fontStyle,
    environment,
    hint,
    color,
    bold,
    italic,
    doubleClickAction,
    label
) {
    // additional "note" property for sound output:
    this.note = new Note(action);
    this.pitch = action;
    PianoKeyMorph.uber.init.call(
        this,
        target,
        action,
        labelString,
        fontSize,
        fontStyle,
        environment,
        hint,
        color,
        bold,
        italic,
        doubleClickAction,
        label
    );
};

PianoKeyMorph.prototype.createLabel = function () {
    var icon;
    if (this.label !== null) {
        this.label.destroy();
    }

    // assume its pattern is: [icon, string]
    this.label = new Morph();
    icon = this.createIcon(this.labelString[0]);
    this.label.add(icon);
    this.bounds.setExtent(icon.extent());
    this.label.bounds = this.position().extent(this.label.extent());
    this.label.bounds.setExtent(ZERO);
    this.add(this.label);
};

PianoKeyMorph.prototype.mouseEnter = function () {
    var piano = this.parentThatIsA(PianoMenuMorph),
        soundType = piano ? piano.soundType : 1,
        octave = Math.floor((this.action - 1) / 12),
        octaveOffset = 0;
        
    if (piano) {
        piano.unselectAllItems();
        piano.selection = this;
        piano.world.keyboardFocus = piano;
        piano.hasFocus = true;
        
        octave = piano.octave;
    }
    octaveOffset = Math.floor((this.pitch - 1) / 12);
    this.action = (this.pitch - 1) + (12 * (octave + 1));
    this.note.pitch = this.action;
    
    this.label.children[0].hide();
    this.userState = 'highlight';
    this.rerender();
    this.feedback.text = `${this.labelString[1]}${octave + octaveOffset} (${this.action})`;
    this.feedback.fixLayout();
    this.note.play(soundType);
    setTimeout(
        () => this.note.stop(true),
        400
    );
};

PianoKeyMorph.prototype.mouseLeave = function () {
    this.note.stop(true);
    this.label.children[0].show();
    this.userState = 'normal';
    this.rerender();
};
