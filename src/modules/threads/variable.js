// Variable /////////////////////////////////////////////////////////////////

function Variable(value, isTransient, isHidden) {
    this.value = value;
    this.isTransient = isTransient || false; // prevent value serialization
    this.isHidden = isHidden || false; // not shown in the blocks palette
}

Variable.prototype.toString = function () {
    return 'a ' + (this.isTransient ? 'transient ' : '') +
        (this.isHidden ? 'hidden ' : '') +
        'Variable [' + this.value + ']';
};

Variable.prototype.copy = function () {
    return new Variable(this.value, this.isTransient, this.isHidden);
};
