// JSCompiler ////////////////////////////////////////////////////////////////

/*
    *** don't use same JSCompiler object multiple times ***
    Compile simple reporters
    with either only explicit formal parameters or a specified number of
    implicit formal parameters mapped to empty input slots
    *** highly experimental and heavily under construction ***
*/

function JSCompiler(aProcess, outerScope) {
    this.process = aProcess;
    this.source = null; // a context
    this.paramCount = 0;
    this.params = 0;
    this.gensymArgIndexes = new Map();
    this.scope = new Map();
    if (outerScope == null) {
        this.scope.depth = 0;
        this.scope.outerScope = null;
        return;
    }
    this.scope.depth = 1 + outerScope.depth;
    this.scope.outerScope = outerScope;
}

JSCompiler.prototype.toString = () => 'a JSCompiler';

JSCompiler.prototype.gensymForVar = function (varName, argIndex) {
    // argIndex -1 for script variables
    var gensym = this.getGensym(varName), oldArgIndex;
    if (gensym == null) {
        gensym = '_' + this.scope.depth + '_' + this.scope.size;
        this.scope.set(varName, gensym);
        this.gensymArgIndexes.set(gensym, argIndex);
        return gensym;
    }
    oldArgIndex = this.gensymArgIndexes.get(gensym);
    if (oldArgIndex == null || oldArgIndex < argIndex) {
        this.gensymArgIndexes.set(gensym, argIndex);
    }
    return gensym;
};

JSCompiler.prototype.getGensym = function (varName) {
    var scope = this.scope, gensym;
    while (null == (gensym = scope.get(varName)) &&
        null != (scope = scope.outerScope));
    return gensym;
};

JSCompiler.prototype.functionHead = function () {
    var str1 = 'var ', str2 = '';
    this.gensymArgIndexes.forEach((argIndex, gensym) => {
        if (argIndex === -1) {
            str1 += gensym + '=0,';
            return;
        }
        str2 += ',' + argIndex + ':' + gensym;
    });
    str1 += 'proc=params.pop();\n';
    if (this.params) {
        str1 += 'while(' + this.params + '>params.length)params.push(0);\n';
    }
    if (str2) {
        str1 += 'var{' + str2.substring(1) + '}=params;\n';
    }
    return str1;
};

JSCompiler.prototype.compileFunction = function () {
    return window.eval(this.compileFunctionBody.apply(this, arguments));
};

JSCompiler.prototype.findEmptySlot = function findEmptySlot(m) {
    if (m.isEmptySlot != null && m.isEmptySlot()) {
        return true;
    }
    if (m instanceof RingMorph) {
        // don't look in rings (they are not current scope)
        return false;
    }
    m = m.children;
    var i = m.length;
    while (i) {
        if (findEmptySlot(m[--i])) {
            return true;
        }
    }
    return false;
};

JSCompiler.prototype.compileFunctionBody = function (
    aContext,
    implicitParamCount
) {
    var block = aContext.expression,
        parameters = aContext.inputs,
        hasEmptySlots,
        code;

    if (block instanceof Array) {
        throw new Error('can\'t compile empty ring');
    }

    this.source = aContext;
    if (implicitParamCount === '' || isNil(implicitParamCount)) {
        this.implicitParams = 1;
    } else {
        this.implicitParams = Math.floor(implicitParamCount);
        if (!(this.implicitParams > 0 && this.implicitParams < 128)) {
            // use 1 if implicitParamCount doesn't make sense
            this.implicitParams = 1;
        }
    }

    // scan for empty input slots
    hasEmptySlots = this.findEmptySlot(block);

    // translate formal parameters into gensyms
    if (parameters.length) {
        // test for conflicts
        if (hasEmptySlots) {
            throw new Error(
                'compiling does not yet support\n' +
                'mixing explicit formal parameters\n' +
                'with empty input slots'
            );
        }
        // map explicit formal parameters
        this.params = parameters.length;
        parameters.forEach(this.gensymForVar, this);
    } else if (hasEmptySlots) {
        this.params = this.implicitParams;
    }

    // compile using gensyms
    if (block instanceof CommandBlockMorph) {
        code = this.compileSequence(block) + 'return "";\n';
    } else {
        code = 'return ' + this.compileExpression(block) + ';\n';
    }
    return '(function func(...params){\n' + this.functionHead() + code + '})';
};

JSCompiler.prototype.compileExpression = function (block) {
    var selector = block.selector,
        inputs = block.inputs(),
        target,
        args;

    // first check for special forms and infix operators
    switch (selector) {
    case 'reportVariadicOr':
        return this.compileInfix('||', inputs[0].inputs());
    case 'reportVariadicAnd':
        return this.compileInfix('&&', inputs[0].inputs());
    case 'reportIfElse':
        return '(' +
            this.compileInput(inputs[0]) +
            ' ? ' +
            this.compileInput(inputs[1]) +
            ' : ' +
            this.compileInput(inputs[2]) +
            ')';
    case 'evaluateCustomBlock':
        throw new Error(
            'compiling does not yet support\n' +
            'custom blocks'
        );
    // special evaluation primitives
    case 'doRun':
    case 'evaluate':
        return 'invoke(' + this.compileInput(inputs[0]) + ',' +
            this.compileInput(inputs[1]) +
            ',proc.blockReceiver(),null,null,null,proc,null)';
    // special command forms
    case 'doDeclareVariables':
        block = '';
        inputs[0].inputs().forEach(x => {
            block += this.gensymForVar(x.children[0].blockSpec, -1) + '=';
        });
        return block + '0';
    case 'reportGetVar':
        target = this.getGensym(block = block.blockSpec);
        if (target == null) {
            // redirect var to process
            return 'proc.getVarNamed("' + this.escape(block) + '")';
        }
        return target;
    case 'doSetVar':
        if (inputs[0] instanceof ArgMorph) {
            target = this.getGensym(inputs[0].evaluate());
            if (target != null) {
                return target + ' = ' + this.compileInput(inputs[1]);
            }
        }
        // redirect var to process
        return 'proc.setVarNamed(' +
            this.compileInput(inputs[0]) +
            ', ' +
            this.compileInput(inputs[1]) +
            ')';
    case 'doChangeVar':
        if (inputs[0] instanceof ArgMorph) {
            target = this.getGensym(inputs[0].evaluate());
            if (target != null) {
                return target + ' -=- ' + this.compileInput(inputs[1]);
            }
        }
        // redirect var to process
        return 'proc.incrementVarNamed(' +
            this.compileInput(inputs[0]) +
            ', ' +
            this.compileInput(inputs[1]) +
            ')';
    case 'doReport':
        return 'return ' + this.compileInput(inputs[0]);
    case 'doIf':
        return 'if (' +
            this.compileInput(inputs[0]) +
            ') {\n' +
            this.compileSequence(inputs[1].evaluate()) +
            '}' +
            this.compileElseIf(inputs[2]);
    case 'doIfElse':
        return 'if (' +
            this.compileInput(inputs[0]) +
            ') {\n' +
            this.compileSequence(inputs[1].evaluate()) +
            '} else {\n' +
            this.compileSequence(inputs[2].evaluate()) +
            '}';
    case 'doWarp':
        // synchronous javascript is already like warp
        return this.compileSequence(inputs[0].evaluate());
    case 'reportBoolean':
    case 'reportNewList':
        return this.compileInput(inputs[0]);
    case 'reportEnvironment':
        return 'func';
    default:
        target = this.process[selector] ? this.process
            : (this.source.receiver || this.process.receiver);
        args = this.compileInputs(inputs);
        if (isSnapObject(target)) {
            return 'proc.blockReceiver().' + selector + '(' + args + ')';
        } else {
            return 'proc.' + selector + '(' + args + ')';
        }
    }
};

JSCompiler.prototype.compileElseIf = function (multiArg) {
    return (multiArg.inputs().map((slot, i) => i % 2 === 0 ?
        ' else if (' + this.compileInput(slot) + ') '
        : '{\n' + this.compileSequence(slot.evaluate()) + '}'
    ).join(''));
};

JSCompiler.prototype.compileSequence = function (commandBlock) {
    if (commandBlock == null) return '';
    commandBlock = commandBlock.blockSequence();
    var l = commandBlock.length, i = 0, body = '';
    while (l > i) {
        body += this.compileExpression(commandBlock[i++]) + ';\n';
    }
    return body;
};

JSCompiler.prototype.compileInfix = function (operator, inputs) {
    return inputs.map(each =>
        this.compileInput(each)).join(' ' + operator + ' ');
};

JSCompiler.prototype.compileInputs = function (array) {
    var args = '';
    array.forEach(inp => {
        if (args) {
            args += ', ';
        }
        args += this.compileInput(inp);
    });
    return args;
};

JSCompiler.prototype.compileInput = function (inp) {
    var value, type;

    if (inp.isEmptySlot && inp.isEmptySlot()) {
        // implicit formal parameter
        if (this.implicitParams > 1) {
            if (this.paramCount < this.implicitParams) {
                return 'params[' + this.paramCount++ + ']';
            }
            throw new Error(
                localize('expecting') + ' ' + this.implicitParams + ' '
                    + localize('input(s), but getting') + ' '
                    + this.paramCount
            );
        }
        return 'params[0]';
    }
    if (inp instanceof RingMorph) {
        inp = inp.children;
        return new JSCompiler(this.process,this.scope).compileFunctionBody({
            'expression': inp[0].children[0],
            'inputs': inp[1].inputs().map(x => x.children[0].blockSpec),
            'receiver': this.source.receiver
        }, '');
    }
    if (inp instanceof MultiArgMorph) {
        return 'new List([' + this.compileInputs(inp.inputs()) + '])';
    }
    if (inp instanceof ArgLabelMorph) {
        return this.compileInput(inp.argMorph());
    }
    if (inp instanceof ArgMorph) {
        // literal - evaluate inline
        value = inp.evaluate();
        type = this.process.reportTypeOf(value);
        switch (type) {
        case 'number':
        case 'Boolean':
            return '' + value;
        case 'text':
            // escape and enclose in double quotes
            return '"' + this.escape(value) + '"';
        case 'list':
            return 'new List([' + this.compileInputs(value) + '])';
        default:
            if (value instanceof Array) {
                return '["' + this.escape(value[0]) + '"]';
            }
            throw new Error(
                'compiling does not yet support\n' +
                'inputs of type\n' +
                 type
            );
        }
    }
    if (inp instanceof BlockMorph) {
        return this.compileExpression(inp);
    }
    throw new Error(
        'compiling does not yet support\n' +
        'input slots of type\n' +
        inp.constructor.name
    );
};

JSCompiler.prototype.escape = string => {
    // make sure string is a string
    string += '';
    var len = string.length, i = 0, char, escaped = '', safe_chars =
        ' abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!#$' +
        "%&'()*+,-./:;<=>?@[]^_`{|}~";
    while (len > i) {
        char = string.charAt(i++);
        if (safe_chars.indexOf(char) === -1) {
            escaped += '\\u' + (char.charCodeAt(0) | 0x10000)
                .toString(16).substring(1);
        } else {
            escaped += char;
        }
    }
    return escaped;
};
