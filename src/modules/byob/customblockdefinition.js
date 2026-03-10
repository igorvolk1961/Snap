// CustomBlockDefinition ///////////////////////////////////////////////

// CustomBlockDefinition instance creation:

function CustomBlockDefinition(spec, receiver) {
    this.body = null; // a Context (i.e. a reified top block)
    this.scripts = [];
    this.category = null;
    this.isGlobal = false;
    this.type = 'command';
    this.spec = spec || '';
    this.declarations = new Map();
        //  key: inputName
        //  value: [
        //      type,
        //      default,
        //      options,
        //      isReadOnly,
        //      isIrreplaceable,
        //      separator,
        //      collapse,
        //      expand,
        //      initialSlots,
        //      minSlots,
        //      maxSlots
        //  ]
    this.variableNames = [];
    this.comment = null;
    this.isHelper = false;
    this.spaceAbove = false; // support grouping templates in the palette
    this.codeMapping = null; // generate text code
    this.codeHeader = null; // generate text code
    this.translations = {}; // format: {lang : spec}

    // data type annotations, optional strong typing support
    this.reports = null; // optional return type declaration, e.g. 'number'
    this.enforceTypes = false;

    // allow libraries to overload primitives with global custom blocks
    this.selector = null;
    this.primitive = null;

    // allow hat blocks to distinguish between "events" (default) and "rules"
    this.semantics = null;

    // don't serialize (not needed for functionality):
    this.receiver = receiver || null; // for serialization only (pointer)
    this.editorDimensions = null; // a rectangle, last bounds of the editor
    this.cachedIsRecursive = null; // for automatic yielding
    this.cachedTranslation = null; // for localized block specs

	// transient - for "wishes"
 	this.storedSemanticSpec = null;
}

// CustomBlockDefinition instantiating blocks

CustomBlockDefinition.prototype.blockInstance = function (storeTranslations) {
    var block;
    if (this.type === 'command') {
        block = new CustomCommandBlockMorph(this);
    } else if (this.type === 'hat') {
        block = new CustomHatBlockMorph(this);
    } else {
        block = new CustomReporterBlockMorph(
            this,
            this.type === 'predicate'
        );
    }
    block.isDraggable = true;
    if (storeTranslations) { // only for "wishes"
    	block.storedTranslations = this.translationsAsText();
    }
    return block;
};

CustomBlockDefinition.prototype.templateInstance = function () {
    var block;
    block = this.blockInstance();
    block.refreshDefaults(this);
    block.isDraggable = false;
    block.isTemplate = true;
    return block;
};

CustomBlockDefinition.prototype.prototypeInstance = function () {
    var block, slot;

    // make a new block instance and mark it as prototype
    if (this.type === 'command') {
        block = new CustomCommandBlockMorph(this, true);
    } else if (this.type === 'hat') {
        block = new CustomHatBlockMorph(this, true);
    } else {
        block = new CustomReporterBlockMorph(
            this,
            this.type === 'predicate',
            true
        );
    }

    // assign slot declarations to prototype inputs
    block.parts().forEach(part => {
        if (part instanceof BlockInputFragmentMorph) {
            slot = this.declarations.get(part.fragment.labelString);
            if (slot) {
                part.fragment.type = slot[0];
                part.fragment.defaultValue = slot[1];
                part.fragment.options = slot[2];
                part.fragment.isReadOnly = slot[3] || false;
                part.fragment.isIrreplaceable = slot[4] || false;
                part.fragment.separator = slot[5] || null;
                part.fragment.collapse = slot[6] || null;
                part.fragment.expand = slot[7] || null;
                part.fragment.initialSlots = slot[8] || 0;
                part.fragment.minSlots = slot[9] || 0;
                part.fragment.maxSlots = slot[10] || 0;
            }
        }
    });

    return block;
};

// CustomBlockDefinition duplicating

CustomBlockDefinition.prototype.copyAndBindTo = function (sprite, headerOnly) {
    var c = copy(this);

    delete c[XML_Serializer.prototype.idProperty];
    c.receiver = sprite; // only for (kludgy) serialization

    // copy declarations
    c.declarations = new Map();
    for (var [key, val] of this.declarations) {
        c.declarations.set(key, val);
    }

    if (headerOnly) { // for serializing inherited method signatures
        c.body = null;
        return c;
    }
    if (c.body) {
        c.body = Process.prototype.reify.call(
            null,
            this.body.expression,
            new List(this.inputNames())
        );
        c.body.outerContext = null;
    }

    // deep copy scripts
    c.scripts = this.scripts.map(each => each instanceof CommentMorph ?
        each : each.fullCopy());

    return c;
};

// CustomBlockDefinition accessing

CustomBlockDefinition.prototype.blockSpec = function () {
	if (this.storedSemanticSpec) {
 		return this.storedSemanticSpec; // for "wishes"
 	}

    var ans = [],
        parts = this.parseSpec(this.spec),
        spec;
    parts.forEach(part => {
        if (part[0] === '%' && part.length > 1) {
            spec = this.typeOf(part.slice(1));
        } else if (part === '$nl') {
            spec = '%br';
        } else {
            spec = part;
        }
        ans.push(spec);
        ans.push(' ');
    });
    return ''.concat.apply('', ans).trim();
};

CustomBlockDefinition.prototype.helpSpec = function () {
    var ans = [],
        parts = this.parseSpec(this.spec);
    parts.forEach(part => {
        if (part[0] !== '%') {
            ans.push(part);
        }
    });
    return ''.concat.apply('', ans).replace(/\?/g, '');
};

CustomBlockDefinition.prototype.typeOf = function (inputName) {
    if (this.declarations.has(inputName)) {
        return this.declarations.get(inputName)[0];
    }
    return '%s';
};

CustomBlockDefinition.prototype.defaultValueOf = function (inputName) {
    var def;
    if (this.declarations.has(inputName)) {
        def = this.declarations.get(inputName)[1];
        if (isString(def)) {
            if (def.length > 2 && def.startsWith('$_') && !def.includes('\n')) {
                // selector - can be translated later
                return [def.slice(2)];
            }
            return this.selector ? localize(def) : def;
        }
        return def;
    }
    return '';
};

CustomBlockDefinition.prototype.defaultValueOfInputIdx = function (idx) {
    var inputName = this.inputNames()[idx];
    return this.defaultValueOf(inputName);
};

CustomBlockDefinition.prototype.dropDownMenuOfInputIdx = function (idx) {
    var inputName = this.inputNames()[idx];
    return this.dropDownMenuOf(inputName);
};

CustomBlockDefinition.prototype.isReadOnlyInputIdx = function (idx) {
    var inputName = this.inputNames()[idx];
    return this.isReadOnlyInput(inputName);
};

CustomBlockDefinition.prototype.inputOptionsOfIdx = function (idx) {
    var inputName = this.inputNames()[idx];
    return this.inputOptionsOf(inputName);
};

CustomBlockDefinition.prototype.isIrreplaceableInputIdx = function (idx) {
    var inputName = this.inputNames()[idx];
    return this.isIrreplaceableInput(inputName);
};

CustomBlockDefinition.prototype.separatorOfInputIdx = function (idx) {
    var inputName = this.inputNames()[idx];
    return this.separatorOfInput(inputName);
};

CustomBlockDefinition.prototype.collapseOfInputIdx = function (idx) {
    var inputName = this.inputNames()[idx];
    return this.collapseOfInput(inputName);
};

CustomBlockDefinition.prototype.expandOfInputIdx = function (idx) {
    var inputName = this.inputNames()[idx];
    return this.expandOfInput(inputName);
};

CustomBlockDefinition.prototype.initialSlotsOfInputIdx = function (idx) {
    var inputName = this.inputNames()[idx];
    return this.initialSlotsOfInput(inputName);
};

CustomBlockDefinition.prototype.minSlotsOfInputIdx = function (idx) {
    var inputName = this.inputNames()[idx];
    return this.minSlotsOfInput(inputName);
};

CustomBlockDefinition.prototype.maxSlotsOfInputIdx = function (idx) {
    var inputName = this.inputNames()[idx];
    return this.maxSlotsOfInput(inputName);
};

CustomBlockDefinition.prototype.dropDownMenuOf = function (inputName) {
    var options, fname;
    if (this.declarations.has(inputName)) {
        options = this.declarations.get(inputName)[2];
        if (options && isString(options)) {
            if (options.startsWith('§_')) {
                fname = options.slice(2);
                if (contains(
                    [
                        'dynamicMenu',
                        'messagesMenu',
                        'messagesReceivedMenu', // for backward (5.0.0 - 5.0.3) support
                        'objectsMenu',
                        'costumesMenu',
                        'soundsMenu',
                        'getVarNamesDict',
                        'pianoKeyboardMenu',
                        'directionDialMenu',
                        'angleDialMenu',
                        'destinationsMenu',
                        'locationMenu',
                        'typesMenu',
                        'objectsMenuWithSelf',
                        'clonablesMenu',
                        'clonablesMenuWithTurtle',
                        'collidablesMenu',
                        'keysMenu',
                        'gettablesMenu',
                        'attributesMenu',
                        'audioMenu',
                        'scenesMenu',
                        'primitivesMenu',
                        'extensionsMenu',
                        'inputSlotsMenu'
                    ],
                    fname
                ) || fname.indexOf('ext_') === 0) {
                    return fname;
                }
            }
            return this.parseChoices(options);
        }
    }
    return null;
};

CustomBlockDefinition.prototype.parseChoices = function (string) {
    var dict = {},
        stack = [dict],
        params, body, key, val;
    if (string.match(/^function\s*\(.*\)\s*{.*\n/)) {
        // It's a JS function definition.
        // Let's extract its params and body, and return a Function out of them.
        params = string.match(/^function\s*\((.*)\)/)[1].split(',');
        body = string.split('\n').slice(1,-1).join('\n');
        return Function.apply(null, params.concat([body]));
    }
    string.split('\n').forEach(line => {
        var pair = line.split('=');
        if (pair[0] === '}') {
            stack.pop();
            dict = stack[stack.length - 1];
        } else if (pair[1] === '{') {
            dict = {};
            stack[stack.length - 1][pair[0]] = dict;
            stack.push(dict);
        } else {
            // support translating custom drop-downs by prefixing items w/ "$_"
            key = pair[0];
            if (isString(key) && key.length > 2 && key.startsWith('$_')) {
                key = localize(key.slice(2));
            }
            val = pair[1];
            if (isString(val) && val.length > 2 && val.startsWith('$_')) {
                val = [val.slice(2)];
            }
            if (isNil(val)) {
                if (key === '~') {
                    key = '~'.repeat(
                        Object.keys(dict).filter(each => each.startsWith('~')
                    ).length + 1);
                }
                dict[key] = key;
            } else {
                dict[key] = val;
            }
        }
    });
    return dict;
};

CustomBlockDefinition.prototype.encodeChoices = function (list) {
    // answer a string representing a parseable dropdown menu for an input slot
    var encode = (dta) => dta instanceof List ?
            encodeList(dta) : dta.toString(),
        encodeList = (dta) => dta.length() === 2 ? encodePair(dta)
            : dta.itemsArray().reduce(
                (a, b) => encode(a) + '\n' + encode(b)),
        encodePair = (dta) => encode(dta.at(1)) + '=' +
            (dta.at(2) instanceof List ?
                encodeSub(dta.at(2))
                : encode(dta.at(2))),
        encodeSub = (dta) => '{\n' + encode(dta) + '\n}';

    if (list.isEmpty()) {
        return '';
    }
    return list.itemsArray().reduce((a, b) => encode(a) + '\n' + encode(b));
};

CustomBlockDefinition.prototype.decodeChoices = function (choices) {
    // answer a (nested) List representing the input slot dropdown menu
    if (isNil(choices)) {return null; }
    var list = new List(),
        key;
    for (key in choices) {
        if (Object.prototype.hasOwnProperty.call(choices, key)) {
            if (key[0] === '~') {
                list.add(key[0]);
            } else if (choices[key] instanceof Object &&
                    !(choices[key] instanceof Array) &&
                    (typeof choices[key] !== 'function')) {
                list.add(new List([key, this.decodeChoices(choices[key])]));
            } else if (choices[key] instanceof Array &&
                    isString(choices[key][0])) {
                list.add(new List([key, '$_' + choices[key][0]]));
            } else if (choices[key] instanceof Array &&
                    choices[key][0] instanceof Object &&
                    typeof choices[key][0] !== 'function') {
                list.add(new List([key, this.decodeChoices(choices[key][0])]));
            } else {
                list.add(choices[key] === key ? key
                    : new List([key, choices[key]])
                );
            }
        }
    }
    return list;
};

CustomBlockDefinition.prototype.menuSearchWords = function () {
    // return a single string containing words that can be searched for
    // inside my dropdown menus
    var terms = [];
    this.inputNames().forEach(slot => {
        var menu = this.dropDownMenuOf(slot);
        if (menu) {
            if (isString(menu)) { // special menu, translates its values
                if (typeof InputSlotMorph.prototype[menu] === 'function') {
                    // catch typos in extension menus
                    menu = InputSlotMorph.prototype[menu](true);
                    terms.push(
                        Object.values(menu).map(entry => {
                            if (isNil(entry)) {return ''; }
                            if (entry instanceof Array) {
                                return localize(entry[0]);
                            }
                            return entry.toString();
                        }).join(' ')
                    );
                }
            } else { // assume a dictionary, take its keys
                terms.push(Object.keys(menu).join(' '));
            }
        }
    });
    return terms.join(' ').toLowerCase();
};

CustomBlockDefinition.prototype.isReadOnlyInput = function (inputName) {
    return this.declarations.has(inputName) &&
        this.declarations.get(inputName)[3] === true;
};

CustomBlockDefinition.prototype.isIrreplaceableInput = function (inputName) {
    return this.declarations.has(inputName) &&
        this.declarations.get(inputName)[4] === true;
};

CustomBlockDefinition.prototype.separatorOfInput = function (inputName) {
    if (this.declarations.has(inputName)) {
        return this.declarations.get(inputName)[5] || null;
    }
    return null;
};

CustomBlockDefinition.prototype.collapseOfInput = function (inputName) {
    if (this.declarations.has(inputName)) {
        return this.declarations.get(inputName)[6] || null;
    }
    return null;
};

CustomBlockDefinition.prototype.expandOfInput = function (inputName) {
    if (this.declarations.has(inputName)) {
        return this.declarations.get(inputName)[7] || null;
    }
    return null;
};

CustomBlockDefinition.prototype.initialSlotsOfInput = function (inputName) {
    if (this.declarations.has(inputName)) {
        return this.declarations.get(inputName)[8] || null;
    }
    return null;
};

CustomBlockDefinition.prototype.minSlotsOfInput = function (inputName) {
    if (this.declarations.has(inputName)) {
        return this.declarations.get(inputName)[9] || null;
    }
    return null;
};

CustomBlockDefinition.prototype.maxSlotsOfInput = function (inputName) {
    if (this.declarations.has(inputName)) {
        return this.declarations.get(inputName)[10] || null;
    }
    return null;
};

CustomBlockDefinition.prototype.inputOptionsOf = function (inputName) {
    return [
        this.dropDownMenuOf(inputName),
        this.isReadOnlyInput(inputName)
    ];
};

CustomBlockDefinition.prototype.inputNames = function () {
    var vNames = [],
        parts = this.parseSpec(this.spec);
    parts.forEach(part => {
        if (part[0] === '%' && part.length > 1) {
            vNames.push(part.slice(1));
        }
    });
    return vNames;
};

CustomBlockDefinition.prototype.parseSpec = function (spec) {
    // private
    var parts = [], word = '', i, quoted = false, c;
    for (i = 0; i < spec.length; i += 1) {
        c = spec[i];
        if (c === "'") {
            quoted = !quoted;
        } else if (c === ' ' && !quoted) {
            parts.push(word);
            word = '';
        } else {
            word = word.concat(c);
        }
    }
    parts.push(word);
    return parts;
};

CustomBlockDefinition.prototype.isDirectlyRecursive = function () {
    var myspec;
    if (this.cachedIsRecursive !== null) {
        return this.cachedIsRecursive;
    }
    if (!this.body) {
        this.cachedIsRecursive = false;
    } else {
        myspec = this.blockSpec();
        this.cachedIsRecursive = this.body.expression.anyChild(
            function (morph) {
                return morph.isCustomBlock &&
                    morph.blockSpec === myspec;
            }
        );
    }
    return this.cachedIsRecursive;
};

CustomBlockDefinition.prototype.setPrimitive = function (prim) {
    if (isString(prim) &&
            !Object.keys(SpriteMorph.prototype.blocks).includes(prim)) {
        // console.warn('attempted to set unlisted primitive:', prim);
        return;
    }
    this.primitive = prim;
};

// CustomBlockDefinition localizing

CustomBlockDefinition.prototype.localizedSpec = function () {
    if (this.selector) {
        return BlockMorph.prototype.localizeBlockSpec(this.blockSpec());
    }
	if (this.cachedTranslation) {
        return this.cachedTranslation;
    }

	var loc = this.translations[SnapTranslator.language],
		sem = this.blockSpec(),
        locParts,
  		inputs,
    	i = -1;

	function isInput(str) {
    	return (str.length > 1) && (str[0] === '%');
 	}

    if (isNil(loc)) {return sem; }
    inputs = BlockMorph.prototype.parseSpec(sem).filter(str => isInput(str));
	locParts = BlockMorph.prototype.parseSpec(loc);

	// perform a bunch of sanity checks on the localized spec
	if (locParts.some(str => isInput(str)) ||
 			(locParts.filter(str => str === '_').length !== inputs.length)
    ) {
 		this.cachedTranslation = sem;
    } else {
		// substitute each input place holder with its semantic spec part
		locParts = locParts.map(str => {
			if (str === '_') {
  				i += 1;
  				return inputs[i];
  			}
    		return str;
		});
 		this.cachedTranslation = locParts.join(' ');
   	}
  	return this.cachedTranslation;
};

CustomBlockDefinition.prototype.abstractBlockSpec = function () {
	// answer the semantic block spec substituting each input
 	// with an underscore
    return BlockMorph.prototype.parseSpec(this.blockSpec()).map(str =>
        str === '%br' ? '$nl' : (str.length > 1 && (str[0]) === '%') ? '_' : str
    ).join(' ');
};

CustomBlockDefinition.prototype.translationsAsText = function () {
	var txt = '';
	Object.keys(this.translations).forEach(lang =>
 		txt += (lang + ':' + this.translations[lang] + '\n')
    );
    return txt;
};

CustomBlockDefinition.prototype.updateTranslations = function (text) {
	var lines = text.split('\n').filter(txt => txt.length);
	this.translations = {};
 	lines.forEach(txt => {
  		var idx = txt.indexOf(':'),
    		key = txt.slice(0, idx).trim(),
      		val = txt.slice(idx + 1).trim();
    	if (idx) {
     		this.translations[key] = val;
     	}
    });
};

// CustomBlockDefinition API

CustomBlockDefinition.prototype.setBlockLabel = function (abstractSpec) {
    // private - only to be called from a Process that also does housekeeping
    // abstract block specs replace the inputs with underscores,
    // e.g. "move _ steps", "say _", "_ + _"
    var parts = abstractSpec.split(' ').filter(each =>
            each.length && each !== ' '),
        count = parts.filter(each => each === '_').length,
        inputNames = this.inputNames(),
        spec = '',
        idx = 0;

    if (!inputNames.length && count) {
        // add generic inputNames to match the number of label placeholders
        this.addInputs(count);
        inputNames = this.inputNames();
    }

    if (count !== inputNames.length) {
        throw new Error('expecting the number of inputs to match');
    }
    parts.forEach(part => {
        if (part === '_') {
            spec += inputNames[idx] ? '%\'' + inputNames[idx] + '\' ' : '';
            idx += 1;
        } else {
            spec += (part + ' ');
        }
    });
    this.spec = spec.trim();
};

CustomBlockDefinition.prototype.setBlockDefinition = function (aContext) {
    // private - only to be called from a Process that also does housekeeping
    var oldInputs = this.inputNames(),
        newInputs = aContext.inputs,
        declarations = this.declarations,
        parts = [],
        body = aContext,
        idx = 0,
        reportBlock,
        spec;

    // remove excess inputs or add missing ones
    this.addInputs(newInputs.length - oldInputs.length);
    spec = this.abstractBlockSpec();
    oldInputs = this.inputNames();

    // change the input names in the spec to those of the given context
    parts = spec.split(' ').filter(each => each.length && each !== ' ');
    spec = '';
    parts.forEach(part => {
        if (part === '_') {
            spec += newInputs[idx] ? '%\'' + newInputs[idx] + '\' ' : '';
            idx += 1;
        } else {
            spec += (part + ' ');
        }
    });
    this.spec = spec.trim();

    // change the input names in the slot declarations to those of the context
    // copy declarations
    this.declarations = new Map();
    for (var [key, val] of declarations) {
        this.declarations.set(newInputs[oldInputs.indexOf(key)], val);
    }

    // associate / disassociate the definition with a primitive
    if (body.expression?.selector === 'doPrimitive' &&
        body.expression.inputs()[0].value
    ) {
        this.setPrimitive(body.expression.inputs()[1].contents().text || null);
    } else {
        this.primitive = null;
    }

    // replace the definition body with the given context
    if (!body.expression || body.expression instanceof Array) {
        this.body = null;
        return;
    } else if (body.expression instanceof ReporterBlockMorph) {
        // turn reporter epressions into a command stack with "report"
        body = copy(aContext);
        reportBlock = SpriteMorph.prototype.blockForSelector('doReport');
        reportBlock.replaceInput(
            reportBlock.inputs()[0],
            body.expression.fullCopy()
        );
        body.expression = reportBlock;
    }
    this.body = body;
};

CustomBlockDefinition.prototype.addInputs = function (count) {
    // private - only to be called from a Process that also does housekeeping
    var inputNames, i;

    if (count === 0) {
        return;
    } else if (count < 0) {
        return this.removeInputs(-count);
    }

    inputNames = this.inputNames();

    // create gensyms
    for (i = 0; i < count; i += 1) {
        inputNames.push(this.gensym(inputNames));
    }

    // add gensyms to the spec
    this.spec = this.parseSpec(this.spec).concat(
        inputNames.slice(-count).map(str => '%' + str)
    ).join(' ').trim();

    // add slot declarations for the gensyms
    inputNames.slice(-count).forEach(name =>
        this.declarations.set(name, ['%s'])
    );
};

CustomBlockDefinition.prototype.removeInputs = function (count) {
    // private - only to be called from a Process that also does housekeeping
    var surplus = this.inputNames().slice(-count);

    // remove the surplus input names from the spec
    this.spec = this.parseSpec(this.spec).filter(str =>
        !(str.length > 1 && (str[0]) === '%' && surplus.includes(str.slice(1)))
    ).join(' ').trim();

    // remove the surplus input names from the slot declarations
    surplus.forEach(name => this.declarations.delete(name));
};

CustomBlockDefinition.prototype.gensym = function (existing) {
    var count = 1;
    while (contains(existing, '#' + count)) {
        count += 1;
    }
    return '#' + count;
};

// CustomBlockDefinition picturing

CustomBlockDefinition.prototype.scriptsPicture = function () {
    return this.scriptsModel().scriptsPicture();
};

CustomBlockDefinition.prototype.sortedElements = function () {
    return this.scriptsModel().sortedElements();
};

CustomBlockDefinition.prototype.scriptsModel = function () {
    // answer a restored scripting area for the sake
    // of creating script pictures
    var scripts, proto, block, comment, template;

    scripts = new ScriptsMorph();
    scripts.cleanUpMargin = 10;
    proto = new PrototypeHatBlockMorph(this);
    proto.setPosition(scripts.position().add(10));
    if (this.comment !== null) {
        comment = this.comment.fullCopy();
        proto.comment = comment;
        comment.block = proto;
    }
    if (this.body !== null) {
        proto.nextBlock(this.body.expression.fullCopy());
    }
    scripts.add(proto);
    proto.fixBlockColor(null, true);
    this.scripts.forEach(element => {
        block = element.fullCopy();
        block.setPosition(scripts.position().add(element.position()));
        scripts.add(block);
        if (block instanceof BlockMorph) {
            block.allComments().forEach(comment =>
                comment.align(block)
            );
        }
    });
    proto.allComments().forEach(comment =>
        comment.align(proto)
    );
    template = proto.parts()[0];
    template.fixLayout();
    template.forceNormalColoring();
    template.fixBlockColor(proto, true);
    scripts.fixMultiArgs();
    return scripts;
};

// CustomBlockDefinition purging deleted blocks

CustomBlockDefinition.prototype.purgeCorpses = function () {
    // remove blocks that have been marked for deletion
    if (this.body && this.body.expression.isCorpse) {
        this.body = null;
    }
    this.scripts = this.scripts.filter(topBlock =>
        !topBlock.isCorpse
    );
};

// CustomBlockDefinition dependencies

CustomBlockDefinition.prototype.collectDependencies = function (
    excluding,
    result,
    localReceiver // optional when exporting sprite-local blocks
) {
    if (!this.isGlobal && !localReceiver) {
        throw new Error('cannot collect dependencies for local\n' +
            'custom blocks of an unspecified sprite');
    }
    excluding.push(this);
    this.scripts.concat(
        this.body ? [this.body.expression] : []
    ).forEach(script => {
        script.forAllChildren(morph => {
            var def;
            if (morph.isCustomBlock) {
                def = morph.isGlobal ? morph.definition
                    : localReceiver.getMethod(morph.blockSpec);
                if (!contains(excluding, def) && !contains(result, def)) {
                    result.push(def);
                    def.collectDependencies(
                        excluding,
                        result,
                        localReceiver
                    );
                }
            }
        });
    });
    return result;
};

CustomBlockDefinition.prototype.isSending = function (message, receiverName) {
    return this.scripts.concat(
        this.body ? [this.body.expression] : []
    ).some(script => script instanceof BlockMorph &&
        script.isSending(message, receiverName)
    );
};

CustomBlockDefinition.prototype.dataDependencies = function () {
    // return an array of variable names referenced in this custom block
    // definition which are not declared here.
    // only scan the body, not any unconnected other scripts
    var names = [],
        inputNames;
    if (this.body) {
        inputNames = this.inputNames();
        this.body.expression.forAllChildren(morph => {
            var vName,
                dec;
            if (morph instanceof BlockMorph) {
                vName = morph.getVarName();
                if (vName) {
                    dec = morph.rewind(true).find(elem =>
                        elem.selector === 'reportGetVar' &&
                        elem.isTemplate &&
                        (elem.instantiationSpec || elem.blockSpec) === vName
                    );
                    if (!dec &&
                            !this.variableNames.includes(vName) &&
                            !inputNames.includes(vName) &&
                            !names.includes(vName)
                    ) {
                        names.push(vName);
                    }
                }
            }
        });
    }
    return names.sort();
};

// CustomBlockDefinition - migrating primitive inputs to custom declared ones

CustomBlockDefinition.prototype.declarationFor = function (spec) {
    // Private - answer a new Array representing the settings of the input
    // label part specified by the given inputSpec, so former primitive
    // blocks in the block dictionary can be turned into custom blocks with
    // the same look & feel.
    // The Array slots represent the following fields:
    //
    //      0:  type
    //      1:  default
    //      2:  options
    //      3:  isReadOnly
    //      4:  isIrreplaceable
    //      5:  separator (multi)
    //      6:  collapse (multi)
    //      7:  expand (multi)
    //      8:  initial slots (multi)
    //      9:  minSlots (multi)
    //      10: maxSlots (multi)
    //

    var part = SyntaxElementMorph.prototype.labelPart(spec),
        decl = new Array(11),
        options;

    // type
    decl[0] = Process.prototype.slotSpec(
        Process.prototype.slotType(
            part instanceof RingMorph ?
                // cannot access the slot spec because we don't have a block
                // so we use this hack for rings instead
                ('crp'.indexOf(part.blockSpec[2]) + 6).toString()
                : (part instanceof MultiArgMorph &&
                        part.slotSpec instanceof Array ?
                    part.slotSpec
                    : part.getSpec())
        )
    );

    // default - must be queried from the blocks dictionary of primitives
    // decl[1]

    // options
    options = part instanceof InputSlotMorph ?
        (isString(part.choices) ?
            '§_' + part.choices
            : this.decodeChoices(part.choices))
        : '';
    if (!(options instanceof List)) {
        options = new List([options]);
    }
    decl[2] = this.encodeChoices(options);

    // isReadOnly
    decl[3] = part instanceof InputSlotMorph ? part.isReadOnly : true;

    // isIrreplaceable
    decl[4] = part.isStatic;

    // separator
    decl[5] = part instanceof MultiArgMorph ? part.infix : '' ;

    // collapse
    decl[6] = part instanceof MultiArgMorph ? part.collapse : '';

    // expands
    decl[7] = part instanceof MultiArgMorph ?
        (part.labelText instanceof Array ?
            part.labelText.map(item => item.replaceAll('\n', ' ')).join('\n')
            : (part.labelText || '').replaceAll('\n', ' '))
        : '';

    // initial slots
    decl[8] = part instanceof MultiArgMorph ? part.initialSlots : '';

    // min slots
    decl[9] = part instanceof MultiArgMorph ? part.minInputs : '';

    // max slots
    decl[10] = part instanceof MultiArgMorph ? part.maxInputs : '';

    return decl;
};

// CustomBlockDefinition bootstrapping - overload primitives

CustomBlockDefinition.prototype.bootstrap = function (actor) {
    var rcvr = actor || this.receiver,
        stage, ide, idx;
    if (this.isGlobal && this.selector) {
        SpriteMorph.prototype.blocks[this.selector].definition = this;
        if (rcvr) {
            stage = rcvr.parentThatIsA(StageMorph);
            idx = stage.globalBlocks.indexOf(this);
            if (idx !== -1) {
                stage.globalBlocks.splice(idx, 1);
            }
            ide = rcvr.parentThatIsA(IDE_Morph);
            if (ide) {
                ide.flushBlocksCache();
                ide.refreshEmptyCategories();
                ide.refreshPalette(true);
            }
            rcvr.recordUserEdit(
                'palette',
                'custom block',
                'bootstrap',
                this.selector
            );
        }
    }
};

CustomBlockDefinition.prototype.unBootstrap = function (actor) {
    var rcvr = actor || this.receiver,
        stage, ide;
    if (this.isBootstrapped()) {
        delete SpriteMorph.prototype.blocks[this.selector].definition;
        if (rcvr) {
            stage = rcvr.parentThatIsA(StageMorph);
            stage.globalBlocks.push(this);
            ide = rcvr.parentThatIsA(IDE_Morph);
            if (ide) {
                // ide.flushPaletteCache();
                ide.flushBlocksCache();
                ide.refreshEmptyCategories();
                ide.refreshPalette(true);
            }
            rcvr.recordUserEdit(
                'palette',
                'custom block',
                'un-bootstrap',
                this.selector
            );
        }
    }
};

CustomBlockDefinition.prototype.isBootstrapped = function () {
    return this.isGlobal && this.selector &&
        SpriteMorph.prototype.blocks[this.selector]?.definition === this;
};

CustomBlockDefinition.prototype.isQuasiPrimitive = function () {
    return this.isBootstrapped() &&
        (this.primitive === this.selector ||
            this.selector === 'reportHyperZip') &&
        this.codeMapping !== null;
};
