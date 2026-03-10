// VectorPaintCanvasMorph //////////////////////////

VectorPaintCanvasMorph.prototype = new PaintCanvasMorph();
VectorPaintCanvasMorph.prototype.constructor = VectorPaintCanvasMorph;
VectorPaintCanvasMorph.uber = PaintCanvasMorph.prototype;

function VectorPaintCanvasMorph (shift) {
    this.init(shift);
}

VectorPaintCanvasMorph.prototype.init = function (shift) {
    VectorPaintCanvasMorph.uber.init.call(this, shift);
    this.isCachingImage = true;
    this.pointBuffer = [];
    this.currentTool = 'brush';
    this.settings = {
        primaryColor: new Color(0, 0, 0, 0),
        secondaryColor: new Color(0, 0, 0, 255),
        lineWidth: 3
    };
};

VectorPaintCanvasMorph.prototype.calculateCanvasCenter = function () {
    var canvasBounds = this.bounds;

    // Can't use canvasBounds.center(), it rounds down.
    return new Point(
            (canvasBounds.width()) / 2,
            (canvasBounds.height()) / 2);
};

VectorPaintCanvasMorph.prototype.updateAutomaticCenter = function () {
    var editor = this.parentThatIsA(VectorPaintEditorMorph),
        shapeBounds = editor.getBounds(editor.shapes),
        relativePosition;

    if (this.automaticCrosshairs && shapeBounds) {
        relativePosition = shapeBounds.origin.subtract(this.bounds.origin);
        this.rotationCenter =
            (new Point(
                    (shapeBounds.width()) / 2,
                    (shapeBounds.height()) / 2)).add(relativePosition);
    } else if (this.automaticCrosshairs) {
        this.calculateCanvasCenter();
    }
};

VectorPaintCanvasMorph.prototype.clearCanvas = function () {
    var editor = this.parentThatIsA(VectorPaintEditorMorph);
    editor.updateHistory();
    editor.shapes = [];
    editor.clearSelection();
    this.mask.getContext('2d').clearRect(
        0,
        0,
        this.bounds.width(),
        this.bounds.height()
    );
    this.redraw = true;
};

VectorPaintCanvasMorph.prototype.toolChanged = function (tool) {
    var editor = this.parentThatIsA(VectorPaintEditorMorph);
    VectorPaintCanvasMorph.uber.toolChanged.call(this, tool);

    if (editor.currentShape && editor.currentShape.isPolygon) {
        editor.currentShape.close();
        editor.currentShape.drawOn(this);
        editor.shapes.push(editor.currentShape);
    }

    if (tool === 'crosshairs') {
        editor.clearSelection();
        editor.currentShape = new Crosshair(this.rotationCenter, this);
        editor.currentShape.drawOn(this);
        this.automaticCrosshairs = false;
    } else if (tool === 'pipette' && editor.selection) {
        return;
    } else {
        editor.clearSelection();
        editor.currentShape = null;
    }
};

VectorPaintCanvasMorph.prototype.drawNew = function () {
    var myself = this,
        editor = this.parentThatIsA(VectorPaintEditorMorph),
        canvas = newCanvas(this.extent(), false, this.cachedImage);

    this.merge(this.background, canvas);
    this.merge(this.paper, canvas);

    if (editor) {
        editor.shapes.forEach(function(each) {
            myself.merge(each.image, canvas);
        });

        if (editor.currentShape) {
            this.merge(editor.currentShape.image, canvas);
        }
    }

    this.cachedImage = canvas;
    this.drawFrame();
};

VectorPaintCanvasMorph.prototype.render =
    VectorPaintCanvasMorph.prototype.drawNew;

VectorPaintCanvasMorph.prototype.step = function () {
    if (this.redraw) {
        this.drawNew();
        this.changed();
        this.redraw = false;
    }
};

VectorPaintCanvasMorph.prototype.mouseMove = function (pos) {
    var editor = this.parentThatIsA(VectorPaintEditorMorph),
        primaryColor = this.settings.primaryColor,
        secondaryColor = this.settings.secondaryColor,
        borderWidth = this.settings.lineWidth,
        selectionCorner,
        oppositeCorner;

    if (this.currentTool === 'paintbucket') {
        return;

    } else if (editor.currentShape && editor.currentShape.isSelection
            && !editor.selecting) {

        selectionCorner = editor.currentShape.cornerAt(pos);

        if (editor.resizing || editor.moving) {
            editor.dragSelection(pos);
        } else if (selectionCorner) {
            oppositeCorner = editor.currentShape.cornerOppositeTo(
                selectionCorner
            );
            editor.currentShape = new VectorSelection(
                oppositeCorner,
                selectionCorner
            );
            editor.currentShape.drawOn(this);
            editor.resizing = true;
            document.body.style.cursor = 'move';
        } else if (editor.currentShape.containsPoint(pos)) {
            editor.moving = true;
            document.body.style.cursor = 'move';
        }

    } else if (!editor.currentShape || editor.currentShape.isSelection
            && !editor.selecting) {
        this.beginShape(borderWidth, primaryColor, secondaryColor, pos);
        editor.currentShape.drawOn(this);
    } else {
        editor.currentShape.update(pos, editor.shift);
        editor.currentShape.drawOn(this);
    }
};

VectorPaintCanvasMorph.prototype.mouseEnter = function () {
    if (this.currentTool === 'selection') {
        document.body.style.cursor = 'crosshair';
    } else {
        document.body.style.cursor = 'default';
    }
};

VectorPaintCanvasMorph.prototype.mouseLeave = function () {
    document.body.style.cursor = 'default';
};

VectorPaintCanvasMorph.prototype.mouseClickLeft = function (pos) {
    var editor = this.parentThatIsA(VectorPaintEditorMorph),
        shape = editor.currentShape;

    if (shape) {
        if (shape.isPolygon && !shape.isFreeHand) {
            shape.points.push(shape.points[shape.points.length - 1].copy());
        } else if (shape.isPolygon) {
            shape.close();
            shape.drawOn(this);
            editor.shapes.push(shape);
            editor.currentShape = null;
        } else if (shape.isSelection) {
            if (editor.selecting) {
                shape.destination = pos;
                this.selectInside(shape);
                editor.selecting = false;
            } else if (editor.moving || editor.resizing) {
                editor.moving = false;
                editor.resizing = false;
                this.updateSelection();
            } else {
                this.selectAtPoint(pos);
            }
        } else if (shape.isCrosshair) {
            this.rotationCenter = pos.subtract(this.bounds.origin);
        } else {
            shape.update(pos, editor.shift);
            editor.shapes.push(shape);
            editor.currentShape = null;
        }
    } else if (this.currentTool === 'selection') {
        this.selectAtPoint(pos);
    }

    editor.lastDragPosition = null;
    this.mouseEnter();
    editor.updateHistory();
};

VectorPaintCanvasMorph.prototype.mouseDoubleClick = function (pos) {
    var editor = this.parentThatIsA(VectorPaintEditorMorph),
        shape = editor.currentShape;

    if (shape && shape.isPolygon) {
        shape.close(); // if it applies
        shape.drawOn(this);
        editor.shapes.push(shape);
        editor.currentShape = null;
        editor.updateHistory();
    }
};

VectorPaintCanvasMorph.prototype.beginShape = function (
    borderWidth,
    primaryColor,
    secondaryColor,
    pos
) {
    switch (this.currentTool) {
        case 'brush':
            this.beginPolygon( // unclosed, freehanded
                borderWidth,
                secondaryColor,
                null,
                pos,
                false,
                true
            );
            break;
        case 'line':
            this.beginLine(borderWidth, secondaryColor, pos);
            break;
        case 'rectangle':
            this.beginRectangle(borderWidth, secondaryColor, primaryColor, pos);
            break;
        case 'ellipse':
            this.beginEllipse(borderWidth, secondaryColor, primaryColor, pos);
            break;
        case 'polygon':
            this.beginPolygon( // closed, point-based
                borderWidth,
                secondaryColor,
                primaryColor,
                pos,
                true,
                false
            );
            break;
        case 'closedBrush':
            this.beginPolygon( // closed, freehanded
                borderWidth,
                secondaryColor,
                primaryColor,
                pos,
                true,
                true
            );
            break;
        case 'selection':
            this.beginSelection(pos);
            break;
        // pipette is defined in PaintCanvasMorph >> toolButton
    }
};

VectorPaintCanvasMorph.prototype.beginPolygon = function (
    borderWidth,
    borderColor,
    fillColor,
    origin,
    isClosed,
    isFreeHand
) {
    var editor = this.parentThatIsA(VectorPaintEditorMorph);
    editor.currentShape = new VectorPolygon(
        borderWidth,
        borderColor,
        fillColor,
        [origin],
        isClosed,
        isFreeHand
    );
};

VectorPaintCanvasMorph.prototype.beginLine = function (
    borderWidth,
    borderColor,
    origin
) {
    var editor = this.parentThatIsA(VectorPaintEditorMorph);
    editor.currentShape = new VectorLine(
        borderWidth,
        borderColor,
        origin,
        origin
    );
};

VectorPaintCanvasMorph.prototype.beginRectangle = function (
    borderWidth,
    borderColor,
    fillColor,
    origin
) {
    var editor = this.parentThatIsA(VectorPaintEditorMorph);
    editor.currentShape = new VectorRectangle(
        borderWidth,
        borderColor,
        fillColor,
        origin,
        origin
    );
};

VectorPaintCanvasMorph.prototype.beginEllipse = function (
    borderWidth,
    borderColor,
    fillColor,
    origin
) {
    var editor = this.parentThatIsA(VectorPaintEditorMorph);
    editor.currentShape = new VectorEllipse(
        borderWidth,
        borderColor,
        fillColor,
        origin,
        origin
    );
};

VectorPaintCanvasMorph.prototype.beginSelection = function (origin) {
    var editor = this.parentThatIsA(VectorPaintEditorMorph);
    editor.currentShape = new VectorSelection(origin, origin);
    editor.selecting = true;
};

VectorPaintCanvasMorph.prototype.selectInside = function (selectionShape) {
    // I find and select all shapes contained inside
    // the bounds of selectionShape
    var selectionBounds = selectionShape.bounds(),
        editor = this.parentThatIsA(VectorPaintEditorMorph);

    editor.selection = editor.shapes.filter(function (eachShape) {
        return selectionBounds.containsRectangle(eachShape.bounds());
    });

    if (editor.selection.length > 0) {
        selectionBounds = editor.getBounds(editor.selection);
        selectionShape.origin = selectionBounds.topLeft();
        selectionShape.destination = selectionBounds.bottomRight();
        selectionShape.drawOn(this);
    } else {
        editor.currentShape = null;
        this.redraw = true;
    }
};

VectorPaintCanvasMorph.prototype.selectAtPoint = function (position) {
    // I find and select the topmost shape at position
    var editor = this.parentThatIsA(VectorPaintEditorMorph),
        shape = this.shapeAt(position),
        bounds,
        index;

    if (shape) {
        if (editor.shift) {
            index = editor.selection.indexOf(shape);
            if (index > -1) {
                editor.selection.splice(index, 1);
            } else {
                editor.selection.push(shape);
            }
        } else {
            editor.selection = [ shape ];
        }
        bounds = editor.getBounds(editor.selection);
    }

    if (bounds) {
        editor.currentShape = new VectorSelection(
            bounds.topLeft(),
            bounds.bottomRight()
        );
        editor.currentShape.drawOn(this);
    } else {
        editor.clearSelection();
    }
};

VectorPaintCanvasMorph.prototype.selectShapes = function (shapes) {
    var editor = this.parentThatIsA(VectorPaintEditorMorph),
        bounds;

    if (shapes.length > 0) {
        bounds = editor.getBounds(shapes);
        editor.selection = shapes;
        editor.currentShape = new VectorSelection(
            bounds.topLeft(),
            bounds.bottomRight()
        );
        editor.currentShape.drawOn(this);
    }
};

VectorPaintCanvasMorph.prototype.updateSelection = function () {
    var editor = this.parentThatIsA(VectorPaintEditorMorph);
    this.selectShapes(editor.selection);
};

VectorPaintCanvasMorph.prototype.shapeAt = function (position) {
    var editor = this.parentThatIsA(VectorPaintEditorMorph);
    return detect(
        editor.shapes.slice().reverse(),
        function (shape) {
            return shape.containsPoint(position);
        });
};

VectorPaintCanvasMorph.prototype.pasteAt = function (position) {
    var editor = this.parentThatIsA(VectorPaintEditorMorph),
        myself = this,
        clipboard = editor.clipboard,
        delta,
        copies = [];

    if (clipboard.length > 0) {
        // Each shape is positioned according to the difference between
        // the first shape's original position and the paste position
        delta = position.subtract(clipboard[0].bounds().origin);
    }

    clipboard.forEach(function (shape) {
        var copy = shape.copy();
        copy.moveBy(delta);
        editor.selection.push(copy);
        editor.shapes.push(copy);
        copy.drawOn(myself);
        copies.push(copy);
    });

    if (copies.length > 0) {
        this.selectShapes(copies);
        editor.updateHistory();
    }
};

VectorPaintCanvasMorph.prototype.floodfill = function (sourcepoint) {
    var editor = this.parentThatIsA(VectorPaintEditorMorph),
        shape = this.shapeAt(sourcepoint.add(this.position()));

    if (shape) {
        shape.setColor(
            editor.shift ?
                this.settings.secondaryColor
                    : this.settings.primaryColor, editor.shift
        );
        shape.drawOn(this);
    }
};

