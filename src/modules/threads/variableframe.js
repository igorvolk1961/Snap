// VariableFrame ///////////////////////////////////////////////////////

function VariableFrame(parentFrame, owner) {
    this.vars = {};
    this.parentFrame = parentFrame || null;
    this.owner = owner || null;
}

VariableFrame.prototype.toString = function () {
    return 'a VariableFrame {' + this.names() + '}';
};

VariableFrame.prototype.copy = function () {
    var frame = new VariableFrame(this.parentFrame);
    this.names().forEach(vName =>
        frame.addVar(vName, this.getVar(vName))
    );
    return frame;
};

VariableFrame.prototype.fullCopy = function () {
    var frame;
    if (this.parentFrame) {
        frame = new VariableFrame(this.parentFrame.fullCopy());
    } else {
        frame = new VariableFrame();
    }
    frame.vars = copy(this.vars);
    return frame;
};

// Variable Frame forking and merging for libraries

VariableFrame.prototype.fork = function (names = []) {
    // answer a copy that only has entries for the given array of variable names
    // and only has values for primitive data.
    // used for including data dependencies in libraries.
    var frame = new VariableFrame();
    this.names(true).forEach(vName => {
        var v, val, typ;
        if (names.includes(vName)) {
            v = this.vars[vName];
            if (v.isTransient) {
                val = '';
            } else {
                typ = Process.prototype.reportTypeOf(v.value);
                if (['text', 'number', 'Boolean'].includes(typ) ||
                    (v.value instanceof List &&
                        (v.value.canBeCSV() || v.value.canBeJSON()))
                ) {
                    val = v.value;
                } else {
                    val = '';
                }
            }
            frame.vars[vName] = new Variable(val, v.isTransient, v.isHidden);
        }
    });
    return frame;
};

VariableFrame.prototype.merge = function (otherFrame) {
    // add another frame's variables overwriting existing values and
    // settings (transient, hidden) if any. Merge only replaces and
    // adds to the frame, does not delete any entries.
    // used for handling data dependencies in libraries.
    otherFrame.names(true).forEach(vName =>
        this.vars[vName] = otherFrame.vars[vName]
    );
};

// Variable Frame ops

VariableFrame.prototype.root = function () {
    if (this.parentFrame) {
        return this.parentFrame.root();
    }
    return this;
};

VariableFrame.prototype.find = function (name) {
    // answer the closest variable frame containing
    // the specified variable. otherwise throw an exception.
    var frame = this.silentFind(name);
    if (frame) {return frame; }
    this.variableError(name);
};

VariableFrame.prototype.silentFind = function (name) {
    // answer the closest variable frame containing
    // the specified variable. Otherwise return null.
    if (this.vars[name] instanceof Variable) {
        return this;
    }
    if (this.parentFrame) {
        if (this.parentFrame instanceof List) {
            return this.parentFrame;
        }
        return this.parentFrame.silentFind(name);
    }
    return null;
};

VariableFrame.prototype.setVar = function (name, value, sender) {
    // change the specified variable if it exists
    // else throw an error, because variables need to be
    // declared explicitly (e.g. through a "script variables" block),
    // before they can be accessed.
    // if the found frame is inherited by the sender sprite
    // shadow it (create an explicit one for the sender)
    // before setting the value ("create-on-write")

    var frame = this.find(name);
    if (frame) {
        if (frame instanceof List) { // OOP 2.0
            frame.lookup(name, () => this.variableError(name));
            frame.bind(name, value);
            return;
        }
        if (sender instanceof SpriteMorph &&
                (frame.owner instanceof SpriteMorph) &&
                (sender !== frame.owner)) {
            sender.shadowVar(name, value);
        } else {
            frame.vars[name].value = value;
        }
    }
};

VariableFrame.prototype.changeVar = function (name, delta, sender) {
    // change the specified variable if it exists
    // else throw an error, because variables need to be
    // declared explicitly (e.g. through a "script variables" block,
    // before they can be accessed.
    // if the found frame is inherited by the sender sprite
    // shadow it (create an explicit one for the sender)
    // before changing the value ("create-on-write")

    var frame = this.find(name),
        value,
        newValue;
    if (frame) {
        if (frame instanceof List) { // OOP 2.0
            value = frame.lookup(name, () => this.variableError(name));
            // only hypermutate if the attribute is not inherited
            if (value instanceof List && frame.hasKey(name)) {
                Process.prototype.hyperChangeBy(value, delta);
                return;
            }
            newValue = isNaN(parseFloat(value)) ? delta
                : Process.prototype.reportSum(value, delta);
            frame.bind(name, newValue);
            return;
        }
        value = frame.vars[name].value;
        if (value instanceof List) {
            Process.prototype.hyperChangeBy(value, delta);
            return; // do not shadow in this case (problematic, experimental)
        }
        newValue = !(value instanceof List) && isNaN(parseFloat(value)) ? delta
            : Process.prototype.reportSum(value, delta);
        if (sender instanceof SpriteMorph &&
                (frame.owner instanceof SpriteMorph) &&
                (sender !== frame.owner)) {
            sender.shadowVar(name, newValue);
        } else {
            frame.vars[name].value = newValue;
        }
    }
};

VariableFrame.prototype.getVar = function (name, proc) {
    var frame = this.silentFind(name),
        value;

    if (frame) {
        if (frame instanceof List) { // OOP 2.0
            value = frame.lookup(
                name,
                proc ?
                    () => proc.blockReceiver().globalVariables().getVar(name)
                    : () => this.variableError(name)
            );
            if (value instanceof Context) {
                value = Process.prototype.reportContextFor(value, frame);
            }
            return value;
        }
        value = frame.vars[name].value;
        return (value === 0 ? 0
                : value === false ? false
                        : value === '' ? ''
                            : value || 0); // don't return null
    }
    if (typeof name === 'number') {
        // empty input with a Binding-ID called without an argument
        return '';
    }
    if (proc?.isSilentVar) {
        // don't throw an error inside a user-scripted dynamic dropdown etc.
        // instead return an empty list, because this is the basis for ADTs
        return new List();
    }
    this.variableError(name);
};

VariableFrame.prototype.addVar = function (name, value) {
    this.vars[name] = new Variable(value === 0 ? 0
              : value === false ? false
                       : value === '' ? '' : value || 0);
};

VariableFrame.prototype.deleteVar = function (name) {
    var frame = this.find(name);
    if (frame) {
        delete frame.vars[name];
    }
};

VariableFrame.prototype.variableError = Process.prototype.variableError;

// VariableFrame tools

VariableFrame.prototype.names = function (includeHidden) {
    var each, names = [];
    for (each in this.vars) {
        if (Object.prototype.hasOwnProperty.call(this.vars, each)) {
            if (!this.vars[each].isHidden || includeHidden) {
                names.push(each);
            }
        }
    }
    return names;
};

VariableFrame.prototype.allNamesDict = function (upTo, includeHidden) {
	// "upTo" is an optional parent frame at which to stop, e.g. globals
    var dict = {}, current = this;

    function addKeysToDict(srcDict, trgtDict) {
        var eachKey;
        for (eachKey in srcDict) {
            if (Object.prototype.hasOwnProperty.call(srcDict, eachKey)) {
                if (!srcDict[eachKey].isHidden || includeHidden) {
                    trgtDict[eachKey] = eachKey;
                }
            }
        }
    }

    while (current && (current !== upTo)) {
        addKeysToDict(current.vars, dict);
        current = current.parentFrame;
    }
    return dict;
};

VariableFrame.prototype.allNames = function (upTo, includeHidden) {
/*
    only show the names of the lexical scope, hybrid scoping is
    reserved to the daring ;-)
	"upTo" is an optional parent frame at which to stop, e.g. globals
*/
    var answer = [], each, dict = this.allNamesDict(upTo, includeHidden);

    for (each in dict) {
        if (Object.prototype.hasOwnProperty.call(dict, each)) {
            answer.push(each);
        }
    }
    return answer;
};
