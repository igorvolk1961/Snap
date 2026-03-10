// MouseSensorMorph ////////////////////////////////////////////////////

// for demo and debuggin purposes only, to be removed later

var MouseSensorMorph;

// MouseSensorMorph inherits from BoxMorph:

MouseSensorMorph.prototype = new BoxMorph();
MouseSensorMorph.prototype.constructor = MouseSensorMorph;
MouseSensorMorph.uber = BoxMorph.prototype;

// MouseSensorMorph instance creation:

export function MouseSensorMorph(edge, border, borderColor) {
    this.init(edge, border, borderColor);
}

MouseSensorMorph.prototype.init = function (edge, border, borderColor) {
    MouseSensorMorph.uber.init.call(this);
    this.edge = edge || 4;
    this.border = border || 2;
    this.color = WHITE;
    this.borderColor = borderColor || BLACK;
    this.isTouched = false;
    this.upStep = 0.05;
    this.downStep = 0.02;
};

MouseSensorMorph.prototype.touch = function () {
    if (!this.isTouched) {
        this.isTouched = true;
        this.alpha = 0.6;

        this.step = () => {
            if (this.isTouched) {
                if (this.alpha < 1) {
                    this.alpha += this.upStep;
                }
            } else if (this.alpha > this.downStep) {
                this.alpha -= this.downStep;
            } else {
                this.alpha = 0;
                this.step = null;
            }
            this.changed();
        };
    }
};

MouseSensorMorph.prototype.unTouch = function () {
    this.isTouched = false;
};

MouseSensorMorph.prototype.mouseEnter = function () {
    this.touch();
};

MouseSensorMorph.prototype.mouseLeave = function () {
    this.unTouch();
};

MouseSensorMorph.prototype.mouseDownLeft = function () {
    this.touch();
};

MouseSensorMorph.prototype.mouseClickLeft = function () {
    this.unTouch();
};
