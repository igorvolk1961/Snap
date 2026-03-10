// SceneAlbumMorph ///////////////////////////////////////////////////////

// I am a watcher on a project's scenes list

// SceneAlbumMorph inherits from ScrollFrameMorph

SceneAlbumMorph.prototype = new ScrollFrameMorph();
SceneAlbumMorph.prototype.constructor = SceneAlbumMorph;
SceneAlbumMorph.uber = ScrollFrameMorph.prototype;

// SceneAlbumMorph instance creation:

export function SceneAlbumMorph(anIDE, sliderColor) {
    this.init(anIDE, sliderColor);
}

SceneAlbumMorph.prototype.init = function (anIDE, sliderColor) {
    // additional properties
    this.ide = anIDE;
    this.scene = anIDE.scene;
    this.version = null;

    // initialize inherited properties
    SceneAlbumMorph.uber.init.call(this, null, null, sliderColor);

    // configure inherited properties
    // this.fps = 2; // commented out to make scrollbars more responsive
    this.updateList();
    this.updateSelection();
};

// SceneAlbumMorph updating

SceneAlbumMorph.prototype.updateList = function () {
    var x = this.left() + 5,
        y = this.top() + 5,
        padding = 4,
        oldPos = this.contents.position(),
        icon;

    this.changed();

    this.contents.destroy();
    this.contents = new FrameMorph(this);
    this.contents.acceptsDrops = false;
    this.contents.reactToDropOf = (icon) => {
        this.reactToDropOf(icon);
    };
    this.addBack(this.contents);

    this.ide.scenes.asArray().forEach((scene, i) => {
        icon = new SceneIconMorph(scene);
        if (i < 1) {
            icon.isDraggable = false; // project scene cannot be rearranged
        }
        icon.setPosition(new Point(x, y));
        this.addContents(icon);
        y = icon.bottom() + padding;
    });
    this.version = this.ide.scenes.lastChanged;

    this.contents.setPosition(oldPos);
    this.adjustScrollBars();
    this.changed();

    this.updateSelection();
};

SceneAlbumMorph.prototype.updateSelection = function () {
    this.scene = this.ide.scene;
    this.contents.children.forEach(function (morph) {
        if (morph.refresh) {
            morph.refresh();
        }
    });
};

// SceneAlbumMorph stepping

SceneAlbumMorph.prototype.step = function () {
    if (this.version !== this.ide.scenes.lastChanged) {
        this.updateList();
    }
    if (this.scene !== this.ide.scene) {
        this.updateSelection();
    }
};

// Wardrobe ops

SceneAlbumMorph.prototype.removeSceneAt = function (idx) {
    this.ide.scenes.remove(idx);
    this.updateList();
};

// SceneAlbumMorph drag & drop

SceneAlbumMorph.prototype.wantsDropOf = function (morph) {
    return morph instanceof SceneIconMorph;
};

SceneAlbumMorph.prototype.reactToDropOf = function (icon) {
    var idx = 0,
        scene = icon.object,
        top = icon.top();
    icon.destroy();
    this.contents.children.forEach(item => {
        if (item instanceof SceneIconMorph && item.top() < top - 4) {
            idx += 1;
        }
    });
    idx = Math.max(idx, 1); // the project scene cannot the rearranged
    this.ide.scenes.add(scene, idx + 1);
    this.updateList();
    icon.mouseClickLeft(); // select
};
