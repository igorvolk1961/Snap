// StagePickerItemMorph ////////////////////////////////////////////////////////

/*
    I am an option that can be clicked inside a StagePickerMorph.
*/

// StagePickerItemMorph inherits from MenuItemMorph:

StagePickerItemMorph.prototype = new MenuItemMorph();
StagePickerItemMorph.prototype.constructor = StagePickerItemMorph;
StagePickerItemMorph.uber = MenuItemMorph.prototype;

// StagePickerItemMorph instance creation:

export function StagePickerItemMorph(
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
    shortcut, // optional string, Morph, Canvas or tuple: [icon, string]
    scale
) {
    this.shortcutString = shortcut || null;
    this.shortcut = null;
    this.scale = scale || 1;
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
        doubleClickAction
    );

    this.highlightColor = SpriteMorph.prototype.blockColor.sensing.lighter(75);
    this.pressColor = SpriteMorph.prototype.blockColor.sensing.lighter(25);
    if (this.shortcut) {
        this.shortcut.setColor(SpriteMorph.prototype.blockColor.sensing);
    }
}

StagePickerItemMorph.prototype.createLabelString = function (string) {
    var lbl = new TextMorph(
        string,
        this.fontSize,
        this.fontStyle,
        this.labelBold,
        this.labelItalic
    );
    // reflow text boundaries
    lbl.setWidth(Math.min(
        lbl.width(),
        SpriteMorph.prototype.bubbleMaxTextWidth * this.scale * 2
    ));
    lbl.setColor(this.labelColor);
    return lbl;
};

// StagePickerItemMorph submenus:

StagePickerItemMorph.prototype.popUpSubmenu = function () {
    var menu = this.parentThatIsA(MenuMorph),
        stage = this.parentThatIsA(StageMorph),
        scroller;

    if (!(this.action instanceof MenuMorph)) {return; }
    this.action.createItems(menu.scale);
    this.action.setPosition(this.topRight().subtract(new Point(0, 5)));
    this.action.keepWithin(stage);
    if (this.action.items.length < 1 && !this.action.title) {return; }

    if (this.action.bottom() > stage.bottom()) {
        // scroll menu items if the menu is taller than the world
        scroller = this.action.scroll();
        this.action.bounds.corner.y = stage.bottom() - 2;
        scroller.setHeight(
            stage.bottom() - scroller.top() - this.action.edge - 2
        );
        scroller.adjustScrollBars();
     }
    
    menu.add(this.action);
    menu.submenu = this.action;
    this.action.fullChanged();
};
