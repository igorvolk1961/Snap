// SyntaxElementMorph //////////////////////////////////////////////////

// I am the ancestor of all blocks and input slots

// SyntaxElementMorph inherits from Morph:

SyntaxElementMorph.prototype = new Morph();
SyntaxElementMorph.prototype.constructor = SyntaxElementMorph;
SyntaxElementMorph.uber = Morph.prototype;

// SyntaxElementMorph preferences settings:

/*
    the following settings govern the appearance of all syntax elements
    (blocks and slots) where applicable:

    outline:

        corner      - radius of command block rounding
        rounding    - radius of reporter block rounding
        edge        - width of 3D-ish shading box
        hatHeight   - additional top space for hat blocks
        hatWidth    - minimum width for hat blocks
        rfBorder    - pixel width of reification border (grey outline)
        minWidth    - minimum width for any syntax element's contents

    jigsaw shape:

        inset       - distance from indentation to left edge
        dent        - width of indentation bottom

    paddings:

        bottomPadding   - adds to the width of the bottom most c-slot
        cSlotPadding    - adds to the width of the open "C" in c-slots
        typeInPadding   - adds pixels between text and edge in input slots
        labelPadding    - adds left/right pixels to block labels

    label:

        labelFontName       - <string> specific font family name
        labelFontStyle      - <string> generic font family name, cascaded
        fontSize            - duh
        embossing           - <Point> offset for embossing effect
        labelWidth          - column width, used for word wrapping
        labelWordWrap       - <bool> if true labels can break after each word
        dynamicInputLabels  - <bool> if true inputs can have dynamic labels

    snapping:

        feedbackMinHeight   - height of white line for command block snaps
        minSnapDistance     - threshold when commands start snapping
        reporterDropFeedbackPadding  - increases reporter drop feedback

    color gradients:

        contrast        - <percent int> 3D-ish shading gradient contrast
        labelContrast   - <percent int> 3D-ish label shading contrast
        activeHighlight - <Color> for stack highlighting when active
        errorHighlight  - <Color> for error highlighting
        activeBlur      - <pixels int> shadow for blurred activeHighlight
        activeBorder    - <pixels int> unblurred activeHighlight
        rfColor         - <Color> for reified outlines and slot backgrounds
*/

SyntaxElementMorph.prototype.contrast = 65;

SyntaxElementMorph.prototype.setScale = function (num) {
    var scale = Math.min(Math.max(num, 1), 25);
    this.scale = scale;
    this.corner = 3 * scale;
    this.rounding = 9 * scale;
    this.edge = scale;
    this.flatEdge = scale * 0.5;
    this.jag = 5 * scale;
    this.inset = 6 * scale;
    this.hatHeight = 12 * scale;
    this.hatWidth = 70 * scale;
    this.rfBorder = 3 * scale;
    this.minWidth = 0;
    this.dent = 8 * scale;
    this.bottomPadding = 3 * scale;
    this.cSlotPadding = 4 * scale;
    this.typeInPadding = scale;
    this.labelPadding = 4 * scale;
    this.labelFontName = 'Verdana';
    this.labelFontStyle = 'sans-serif';
    this.fontSize = 10 * scale;
    this.embossing = new Point(
        -1 * Math.max(scale / 2, 1),
        -1 * Math.max(scale / 2, 1)
    );
    this.labelWidth = 450 * scale;
    this.labelWordWrap = true;
    this.dynamicInputLabels = true;
    this.feedbackMinHeight = 5;
    this.minSnapDistance = 20;
    this.reporterDropFeedbackPadding = 10 * scale;
    this.labelContrast = 25;
    this.activeHighlight = new Color(153, 255, 213);
    this.errorHighlight = new Color(173, 15, 0);
    this.activeBlur = 20;
    this.activeBorder = 4;
    this.rfColor = new Color(120, 120, 120);
};

SyntaxElementMorph.prototype.setScale(1);
SyntaxElementMorph.prototype.isCachingInputs = false;
SyntaxElementMorph.prototype.alpha = 1;

// SyntaxElementMorph label part specs:

SyntaxElementMorph.prototype.labelParts = {
    /*
        Input slots

        type: 'input'
        tags: 'numeric numstring alphanum read-only unevaluated landscape
               static'
        menu: dictionary or selector
        react: selector
        value: string, number or Array for localized strings / constants
    */
    '%s': {
        type: 'input'
    },
    '%n': {
        type: 'input',
        tags: 'numeric'
    },
    '%ns': {
        type: 'input',
        tags: 'numstring'
    },
    '%txt': {
        type: 'input',
        tags: 'landscape'
    },
    '%anyUE': {
        type: 'input',
        tags: 'unevaluated'
    },
    '%dir': {
        type: 'input',
        tags: 'numeric',
        menu: {
            '§_dir': null,
            '(90) right' : 90,
            '(-90) left' : -90,
            '(0) up' : 0,
            '(180) down' : 180,
            'random' : ['random']
        }
    },
    '%note': {
        type: 'input',
        tags: 'numeric',
        menu: 'pianoKeyboardMenu'
    },
    '%inst': {
        type: 'input',
        tags: 'numeric',
        menu: {
            '(1) sine' : 1,
            '(2) square' : 2,
            '(3) sawtooth' : 3,
            '(4) triangle' : 4
        }
    },
    '%prim': {
        type: 'input',
        tags: 'read-only static',
        menu: 'primitivesMenu'
    },
    '%ext': {
        type: 'input',
        tags: 'read-only static',
        menu: 'extensionsMenu'
    },
    '%audio': {
        type: 'input',
        tags: 'read-only static',
        menu: 'audioMenu'
    },
    '%aa': { // audio attributes
        type: 'input',
        tags: 'read-only static',
        menu: {
            'name' : ['name'],
            'duration' : ['duration'],
            'length' : ['length'],
            'number of channels' : ['number of channels'],
            'sample rate' : ['sample rate'],
            'samples' : ['samples']
        }
    },
    '%img': { // image attributes
        type: 'input',
        tags: 'read-only static',
        menu: {
            'name' : ['name'],
            'width' : ['width'],
            'height' : ['height'],
            'pixels' : ['pixels'],
            'colors' : ['colors']
        }
    },
    '%imgsource': {
        type: 'input',
        tags: 'read-only',
        menu: {
            'pen trails': ['pen trails'],
            'stage image': ['stage image']
        }
    },
    '%rate': {
        type: 'input',
        tags: 'numeric',
        menu: {
            '22.05 kHz' : 22050,
            '44.1 kHz' : 44100,
            '48 kHz' : 48000,
            '88.2 kHz' : 88200,
            '96 kHz' : 96000
        }
    },
    '%interaction': {
        type: 'input',
        tags: 'read-only static',
        menu: {
            'clicked' : ['clicked'],
            'pressed' : ['pressed'],
            'dropped' : ['dropped'],
            'mouse-entered' : ['mouse-entered'],
            'mouse-departed' : ['mouse-departed'],
            'scrolled-up' : ['scrolled-up'],
            'scrolled-down' : ['scrolled-down'],
            'stopped' : ['stopped']
        }
    },
    '%dates': {
        type: 'input',
        tags: 'read-only static',
        menu: {
            'year' : ['year'],
            'month' : ['month'],
            'date' : ['date'],
            'day of week' : ['day of week'],
            'hour' : ['hour'],
            'minute' : ['minute'],
            'second' : ['second'],
            'time in milliseconds' : ['time in milliseconds']
        }
    },
    '%delim': {
        type: 'input',
        menu: {
            'letter' : ['letter'],
            'word' : ['word'],
            'line' : ['line'],
            'tab' : ['tab'],
            'cr' : ['cr'],
            'csv' : ['csv'],
            'json' : ['json'],
            '~' : null,
            'blocks' : ['blocks']
        }
    },
    '%ida': {
        type: 'input',
        tags: 'alphanum',
        menu: {
            '1' : 1,
            last : ['last'],
            '~' : null,
            all : ['all'],
            parent : ['parent']
        }
    },
    '%idx': {
        type: 'input',
        tags: 'alphanum',
        menu: {
            '1' : 1,
            last : ['last'],
            random : ['random'],
            '~' : null,
            parent : ['parent']
        }
    },
    '%ix': {
        type: 'input',
        tags: 'numeric',
        menu: {
            '1' : 1,
            last : ['last'],
            random : ['random'],
            '~' : null,
            all : ['all'],
        }
    },
    '%la': {
        type: 'input',
        tags: 'read-only static',
        menu: {
            'length' : ['length'],
            // 'size' : ['size'],
            'rank' : ['rank'],
            'dimensions' : ['dimensions'],
            'flatten' : ['flatten'],
            'columns' : ['columns'],
            // 'transpose' : ['transpose'],
            'uniques' : ['uniques'],
            'distribution' : ['distribution'],
            'sorted' : ['sorted'],
            'shuffled' : ['shuffled'],
            'reverse' : ['reverse'],
            // '\u03a3' : ['\u03a3'], // Greek capital Sigma, sum of all numbers
            '~' : null,
            'text' : ['text'],
            'lines' : ['lines'],
            'csv' : ['csv'],
            'json' : ['json']
        }
    },
    '%ta': {
        type: 'input',
        tags: 'read-only static',
        menu: {
            'length' : ['length'],
            'lower case' : ['lower case'],
            'upper case' : ['upper case']
        }
    },
    '%mlfunc': {
        type: 'input',
        tags: 'read-only static',
        menu: {
            'append' : ['append'],
            'cross product' : ['cross product']
        }
    },
    '%dim': {
        type: 'input',
        tags: 'numeric',
        menu: {
            current : ['current']
        }
    },
    '%rel': {
        type: 'input',
        tags: 'read-only',
        menu: {
            'distance' : ['distance'],
            'direction' : ['direction'],
            'ray length' : ['ray length']
        }
    },
    '%loc': {
        type: 'input',
        tags: 'read-only',
        menu: 'locationMenu'
    },
    '%rcv': {
        type: 'input',
        tags: 'read-only',
        menu: 'receiversMenu',
        value: ['all']
    },
    '%spr': {
        type: 'input',
        tags: 'read-only',
        menu: 'objectsMenu'
    },
    /* // currently unused - drawing on the stage draws on the pen trails layer
    '%srf': {
        type: 'input',
        tags: 'read-only',
        menu: 'surfacesMenu'
    },
    */
    '%self': {
        type: 'input',
        tags: 'read-only',
        menu: 'objectsMenuWithSelf'
    },
    '%edit' : {
        type: 'input',
        tags: 'read-only',
        menu: 'userEditMenu',
        value: ['anything']
    },
    '%col': { // collision detection
        type: 'input',
        tags: 'read-only',
        menu: 'collidablesMenu'
    },
    '%dst': { // distance measuring
        type: 'input',
        tags: 'read-only',
        menu: 'destinationsMenu'
    },
    '%cln': { // clones
        type: 'input',
        tags: 'read-only',
        menu: 'clonablesMenu'
    },
    '%clntrtl': { // clones with turtle
        type: 'input',
        tags: 'read-only',
        menu: 'clonablesMenuWithTurtle'
    },
    '%get': { // sprites, parts, specimen, clones
        type: 'input',
        tags: 'read-only static',
        menu: 'gettablesMenu'
    },
    '%cst': {
        type: 'input',
        tags: 'read-only',
        menu: 'costumesMenu'
    },
    '%eff': {
        type: 'input',
        tags: 'read-only static',
        menu: {
            color: ['color'],
            saturation: ['saturation'],
            brightness : ['brightness'],
            ghost: ['ghost'],
            fisheye: ['fisheye'],
            whirl: ['whirl'],
            pixelate: ['pixelate'],
            mosaic: ['mosaic'],
            negative : ['negative']
            // duplicate: ['duplicate'],
            // comic: ['comic'],
            // confetti: ['confetti']
        }
    },
    '%env': {
        type: 'input',
        tags: 'read-only static',
        menu: {
            script: ['script'],
            caller: ['caller'],
            continuation: ['continuation'],
            '~' : null,
            inputs : ['inputs'],
            object : ['object']
        }
    },
    '%snd': {
        type: 'input',
        tags: 'read-only',
        menu: 'soundsMenu'
    },
    '%key': {
        type: 'input',
        tags: 'read-only',
        menu: 'keysMenu'
    },
    '%keyHat': {
        type: 'input',
        tags: 'read-only static',
        menu: 'keysMenu',
        react: 'updateEventUpvar'
    },
    '%msg': {
        type: 'input',
        tags: 'read-only',
        menu: 'messagesMenu'
    },
    '%msgHat': {
        type: 'input',
        tags: 'read-only static',
        menu: 'messagesReceivedMenu'
    },
    '%msgSend': {
        type: 'input',
        menu: 'eventsMenu'
    },
    '%menu': {
        type: 'input',
        tags: 'read-only static',
        menu: 'menuSelectorsMenu'
    },
    '%inputSlot': {
        type: 'input',
        tags: 'read-only static',
        menu: 'inputSlotsMenu'
    },
    '%slotEvent': {
        type: 'input',
        tags: 'read-only static',
        menu: {
            menu : ['menu'],
            edited : ['edited'],
            expand : ['expand']
        }
    },
    '%att': {
        type: 'input',
        tags: 'read-only',
        menu: 'attributesMenu'
    },
    '%fun': {
        type: 'input',
        tags: 'read-only static',
        menu: {
            abs : ['abs'],
            // '\u2212' : ['\u2212'], // minus-sign
            neg : ['neg'],
            sign : ['sign'],
            ceiling : ['ceiling'],
            floor : ['floor'],
            sqrt : ['sqrt'],
            sin : ['sin'],
            cos : ['cos'],
            tan : ['tan'],
            asin : ['asin'],
            acos : ['acos'],
            atan : ['atan'],
            ln : ['ln'],
            log : ['log'],
            lg : ['lg'],
            'e^' : ['e^'],
            '10^' : ['10^'],
            '2^' : ['2^'],
            'σ' : ['sigmoid'],
            // '∂σ' : ['sigmoid\''],
            id: ['id'],
        }
    },
    '%layer': {
        type: 'input',
        tags: 'read-only static',
        menu: {
            front : ['front'],
            back : ['back']
        }
    },
    '%clrdim': {
        type: 'input',
        tags: 'read-only static',
        menu: {
            hue : ['hue'],
            saturation : ['saturation'],
            brightness : ['brightness'],
            transparency : ['transparency'],
            '~' : null,
            'r-g-b(-a)' : ['r-g-b(-a)']
        }
    },
    '%color': {
        type: 'input',
        tags: 'read-only static',
        menu: {
            hue : ['hue'],
            saturation : ['saturation'],
            brightness : ['brightness'],
            transparency : ['transparency'],
            '~' : null,
            'h-s-b-t' : ['h-s-b-t'],
            'r-g-b-a' : ['r-g-b-a']
        }
    },
    '%pen': {
        type: 'input',
        tags: 'read-only static',
        menu: {
            size : ['size'],
            color : ['color'],
            '~' : null,
            hue : ['hue'],
            saturation : ['saturation'],
            brightness : ['brightness'],
            transparency : ['transparency'],
            '~~' : null,
            'r-g-b-a' : ['r-g-b-a']
        }
    },
    '%asp': { // aspect
        type: 'input',
        tags: 'read-only static',
        menu: {
            color : ['color'],
            '~' : null,
            hue : ['hue'],
            saturation : ['saturation'],
            brightness : ['brightness'],
            transparency : ['transparency'],
            'r-g-b-a' : ['r-g-b-a'],
            '~~' : null,
            sprites : ['sprites'],
        }
    },
    '%msk': {
        type: 'input',
        tags: 'read-only static',
        menu: {
            paint : ['paint'],
            erase : ['erase'],
            '~' : null,
            overdraw : ['overdraw']
        }
    },
    '%txtfun': {
        type: 'input',
        tags: 'read-only static',
        menu: {
            'select' : ['select'],
            'unselect' : ['unselect'],
            'encode URI' : ['encode URI'],
            'decode URI' : ['decode URI'],
            'encode URI component' : ['encode URI component'],
            'decode URI component' : ['decode URI component'],
            'XML escape' : ['XML escape'],
            'XML unescape' : ['XML unescape'],
            'JS escape' : ['JS escape'],
            'hex sha512 hash' : ['hex sha512 hash']
        }
    },
    '%stopChoices': {
        type: 'input',
        tags: 'read-only static',
        menu: {
            'all' : ['all'],
            'all scenes' : ['all scenes'],
            'this script' : ['this script'],
            'this block' : ['this block'],
            'all but this script' : ['all but this script'],
            'other scripts in sprite' : ['other scripts in sprite']
        }
    },
    '%setting': {
        type: 'input',
        tags: 'read-only static',
        menu: {
            'turbo mode' : ['turbo mode'],
            'case sensitivity' : ['case sensitivity'],
            'flat line ends' : ['flat line ends'],
            'log pen vectors' : ['log pen vectors'],
            'video capture' : ['video capture'],
            'mirror video' : ['mirror video']
        }
    },
    '%typ': {
        type: 'input',
        // tags: 'read-only static',
        menu: 'typesMenu'
    },
    '%mapValue': {
        type: 'input',
        tags: 'read-only static',
        menu: {
            String : ['String'],
            Number : ['Number'],
            'true' : ['true'],
            'false' : ['false']
        }
    },
    '%var': {
        type: 'input',
        tags: 'read-only static', // if "static" is removed, enable auto-ringify
        menu: 'getVarNamesDict'
    },
    '%hyperVar': {
        type: 'input',
        tags: 'read-only',
        menu: 'getVarNamesDict'
    },
    '%shd': {
        type: 'input',
        tags: 'read-only',
        menu: 'shadowedVariablesMenu'
    },

    // code mapping

    '%codeKind': {
        type: 'input',
        tags: 'read-only',
        menu: {
            code : ['code'],
            header : ['header']
        }
    },
    '%codeListPart': {
        type: 'input',
        tags: 'read-only',
        menu: {
            'list' : ['list'],
            'item' : ['item'],
            'delimiter' : ['delimiter']
        }
    },
    '%codeListKind': {
        type: 'input',
        tags: 'read-only',
        menu: {
            'collection' : ['collection'],
            'variables' : ['variables'],
            'parameters' : ['parameters']
        }
    },
    '%scn': {
        type: 'input',
        tags: 'read-only',
        menu: 'scenesMenu'
    },

    // video

    '%vid': {
        type: 'input',
        tags: 'read-only static',
        menu: {
            'snap': ['snap'],
            'motion': ['motion'],
            'direction': ['direction']
        }
    },

    // block

    '%block': {
        type: 'input',
        tags: 'read-only', // was also 'static'
        menu: {
            'label': ['label'],
            'definition': ['definition'],
            'primitive' : ['primitive'],
            'comment': ['comment'],
            'category': ['category'],
            'custom?': ['custom?'],
            'global?': ['global?'],
            'expression': ['expression'],
            'type': ['type'],
            'scope': ['scope'],
            'selector': ['selector'],
            'slots': ['slots'],
            '~' : null,
            'defaults': ['defaults'],
            'menus' : ['menus'],
            'editables' : ['editables'],
            'replaceables' : ['replaceables'],
            '~~' : null,
            'separators' : ['separators'],
            'collapses' : ['collapses'],
            'expands' : ['expands'],
            'initial slots' : ['initial slots'],
            'min slots' : ['min slots'],
            'max slots' : ['max slots'],
            'translations' : ['translations']
        }
    },
    '%byob': {
        type: 'input',
        tags: 'read-only static',
        menu: {
            'label': ['label'],
            'definition': ['definition'],
            'primitive' : ['primitive'],
            'comment': ['comment'],
            'category': ['category'],
            'type': ['type'],
            'scope': ['scope'],
            'selector': ['selector'],
            'slots': ['slots'],
            '~' : null,
            'defaults': ['defaults'],
            'menus' : ['menus'],
            'editables' : ['editables'],
            'replaceables' : ['replaceables'],
            '~~' : null,
            'separators' : ['separators'],
            'collapses' : ['collapses'],
            'expands' : ['expands'],
            'initial slots' : ['initial slots'],
            'min slots' : ['min slots'],
            'max slots' : ['max slots'],
            'translations' : ['translations']
        }
    },

    /*
        type: 'text entry'
        tags: 'monospace'
    */
    '%mlt': {
        type: 'text entry',
    },
    '%code': {
        type: 'text entry',
        tags: 'monospace'
    },

    /*
        type: 'boolean'
        tags: 'unevaluated static'
    */
    '%b': {
        type: 'boolean'
    },
    '%boolUE': {
        type: 'boolean',
        tags: 'unevaluated'
    },
    '%bool': {
        type: 'boolean',
        tags: 'static'
    },

    /*
        type: 'slot'
        kind: 'object', ''
    */
    '%obj': {
        type: 'slot',
        kind: 'object'
    },
    '%l': {
        type: 'slot',
        kind: 'list'
    },

    /*
        type: 'symbol'
        name: string
        color: a color, default is WHITE
        scale: float (factor of fontSize) default is 1
        tags: 'static fading protected' (protected = no zebra coloring)
    */
    '$turtle': {
        type: 'symbol',
        name: 'turtle',
        scale: 1.2
    },
    '$turtleOutline': {
        type: 'symbol',
        name: 'turtleOutline',
        tags: 'protected'
    },
    '$pipette': {
        type: 'symbol',
        name: 'pipette',
        tags: 'protected'
    },
    '$clockwise': {
        type: 'symbol',
        name: 'turnRight',
        scale: 1.5
    },
    '$counterclockwise': {
        type: 'symbol',
        name: 'turnLeft',
        scale: 1.5
    },
    '$greenflag': {
        type: 'symbol',
        name: 'flag',
        color: new Color(0, 200, 0),
        scale: 1.5,
        tags: 'protected'
    },
    '$blitz': {
        type: 'symbol',
        name: 'flash'
    },
    '$list': {
        type: 'symbol',
        name: 'list'
    },
    '$pause': {
        type: 'symbol',
        name: 'pause',
        color: new Color(255, 220, 0),
        tags: 'protected'
    },
    '$loopArrow': {
        type: 'symbol',
        name: 'loop',
        scale: 0.7,
        tags: 'fading'
    },

    /*
        type: 'c'
        tags: 'loop static lambda'
        spec: a spec string
    */
    '%c': {
        type: 'c',
        tags: 'static'
    },
    '%cs': {
        type: 'c',
        tags: 'lambda'
    },
    '%ca': {
        type: 'c',
        tags: 'loop lambda'
    },
    '%cl': {
        type: 'c',
        tags: 'static lambda'
    },
    '%cla': {
        type: 'c',
        tags: 'static lambda loop'
    },
    '%loop': {
        type: 'c',
        tags: 'static loop'
    },

    /*
        type: 'command slot' // currently unused, retained for compatibility
    */
    '%cmd': {
        type: 'command slot'
    },

    /*
        type: 'ring'
        tags: 'static'
        selector: 'reifyScript', 'reifyReporter', 'reifyPredicate'
        spec: a spec string
    */
    '%cmdRing': {
        type: 'ring',
        selector: 'reifyScript',
        spec: '%rc %ringparms'
    },
    '%repRing': {
        type: 'ring',
        tags: 'static',
        selector: 'reifyReporter',
        spec: '%rr %ringparms'
    },
    '%predRing': {
        type: 'ring',
        tags: 'static',
        selector: 'reifyPredicate',
        spec: '%rp %ringparms'
    },

    /*
        type: 'ring slot'
        tags: 'static',
        kind: 'command', 'reporter', 'predicate'

    */
    '%rc': {
        type: 'ring slot',
        tags: 'static',
        kind: 'command'
    },
    '%rr': {
        type: 'ring slot',
        tags: 'static',
        kind: 'reporter'
    },
    '%rp': {
        type: 'ring slot',
        tags: 'static',
        kind: 'predicate'
    },

    /*
        type: 'template'
        label: string
    */
    '%t': {
        type: 'template',
        label: '\xa0' // non-breaking space, appears blank
    },
    '%upvar': {
        type: 'template',
        label: '\xa0' // non-breaking space, appears blank
    },
    '%parameter': {
        type: 'template',
        label: '\xa0' // non-breaking space, appears blank
    },

    // other single types
    '%clr': {
        type: 'color'
    },
    '%adt': {
        type: 'adt'
    },
    '%br': {
        type: 'break'
    },
    '%inputName': {
        type: 'variable',
    },

    // specialized variadic inputs
    /*
        type: 'multi'
        slots: a slot spec string
        label: (optional)
        infix: (optional)
        collapse: (optional) alternative label to "Input list"
        tags: 'widget' // doesn't count as "empty" slot implicit parameter
        min: (optional) number of minimum inputs) or zero
        max: (optional) number of maximum inputs) or zero
        defaults: (optional) number of visible slots to begin with or zero
        dflt: (optional) array with default value(s)
        group: (optional) a block spec describing a group of inputs with labels
    */
    '%inputs': {
        type: 'multi',
        slots: '%s',
        label: 'with inputs',
        tags: 'widget'
    },
    '%send': {
        type: 'multi',
        slots: ['%msgSend', '%s'],
        label: ['and send', 'with data'],
        tags: 'static widget',
        max: 2
    },
    '%receive': {
        type: 'multi',
        slots: ['%rcv', '%s'],
        label: ['to', 'with data'],
        tags: 'static widget',
        max: 2
    },
    '%survey': {
        type: 'multi',
        slots: ['%rcv', '%s'],
        label: ['from', 'with data'],
        tags: 'static widget',
        max: 2
    },
    '%hsbt': {
        type: 'multi',
        slots: '%n',
        label: ['hue', 'saturation', 'brightness', 'transparency'],
        dflt: [0, 100, 100, '0'], // last zero needs to be a string to show up
        defaults: 1,
        max: 4
    },
    '%scriptVars': {
        type: 'multi',
        slots: '%t',
        tags: 'widget',
        min: 1
    },
    '%blockVars': {
        type: 'multi',
        slots: '%t',
        label: 'block variables',
        tags: 'widget'
    },
    '%message': {
        type: 'multi',
        slots: '%t',
        tags: 'widget',
        max: 1
    },
    '%keyName': {
        type: 'multi',
        slots: '%t',
        tags: 'widget',
        max: 1
    },
    '%parms': {
        type: 'multi',
        slots: '%t',
        label: 'Input Names:',
        tags: 'widget'
    },
    '%ringparms': {
        type: 'multi',
        slots: '%t',
        label: 'input names:'
    },
    '%words': {
        type: 'multi',
        slots: '%s',
        defaults: 2
    },
    '%lists': {
        type: 'multi',
        slots: '%l',
        defaults: 2
    },
    '%nums': {
        type: 'multi',
        slots: '%n',
        defaults: 2
    },
    '%exp': {
        type: 'multi',
        slots: '%s',
        defaults: 1,
        tags: 'static widget'
    },
    '%sum': {
        type: 'multi',
        slots: '%n',
        min: 2,
        infix: '+',
        collapse: 'sum'
    },
    '%product': {
        type: 'multi',
        slots: '%n',
        min: 2,
        infix: '\u00D7',
        collapse: 'product'
    },
    '%min': {
        type: 'multi',
        slots: '%n',
        min: 2,
        infix: 'min',
        collapse: 'minimum'
    },
    '%max': {
        type: 'multi',
        slots: '%n',
        min: 2,
        infix: 'max',
        collapse: 'maximum'
    },
    '%all': {
        type: 'multi',
        slots: '%b',
        min: 2,
        infix: 'and',
        collapse: 'all'
    },
    '%any': {
        type: 'multi',
        slots: '%b',
        min: 2,
        infix: 'or',
        collapse: 'any'
    },
    '%all<': {
        type: 'multi',
        slots: '%s',
        min: 2,
        infix: '<',
        collapse: 'all <'
    },
    '%all>': {
        type: 'multi',
        slots: '%s',
        min: 2,
        infix: '>',
        collapse: 'all >'
    },
    '%all<=': {
        type: 'multi',
        slots: '%s',
        min: 2,
        infix: '\u2264',
        collapse: 'all \u2264'
    },
    '%all>=': {
        type: 'multi',
        slots: '%s',
        min: 2,
        infix: '\u2265',
        collapse: 'all \u2265'
    },
    '%all=': {
        type: 'multi',
        slots: '%s',
        min: 2,
        infix: '=',
        collapse: 'all ='
    },
    '%all!=': {
        type: 'multi',
        slots: '%s',
        min: 2,
        infix: '\u2260',
        collapse: 'neighbors \u2260'
    },
    '%all==': {
        type: 'multi',
        slots: '%s',
        min: 2,
        infix: 'identical to',
        collapse: 'all identical'
    },
    '%elseif': {
        type: 'multi',
        group: 'else if %b %cs',
        dflt: [true, null],
        tags: 'static widget'
    }
};

// SyntaxElementMorph instance creation:

export function SyntaxElementMorph() {
    this.init();
}

SyntaxElementMorph.prototype.init = function () {
    this.cachedClr = null;
    this.cachedClrBright = null;
    this.cachedClrDark = null;
    this.cachedNormalColor = null; // for single-stepping
    this.isStatic = false; // if true, I cannot be exchanged

    SyntaxElementMorph.uber.init.call(this);

    this.defaults = [];
    this.cachedInputs = null;
    delete this.alpha;
};

// SyntaxElementMorph accessing:

SyntaxElementMorph.prototype.parts = function () {
    // answer my non-crontrol submorphs
    var nb = null;
    if (this.nextBlock) { // if I am a CommandBlock or a HatBlock
        nb = this.nextBlock();
    }
    return this.children.filter(child =>
        (child !== nb) &&
            !(child instanceof ShadowMorph) &&
                !(child instanceof BlockHighlightMorph)
    );
};

SyntaxElementMorph.prototype.inputs = function () {
    // answer my arguments and nested reporters
    if (isNil(this.cachedInputs) || !this.isCachingInputs) {
        this.cachedInputs = this.parts().filter(part =>
            part instanceof SyntaxElementMorph
        );
    }
    // this.debugCachedInputs();
    return this.cachedInputs;
};

SyntaxElementMorph.prototype.debugCachedInputs = function () {
    // private - only used for manually debugging inputs caching
    var realInputs, i;
    if (!isNil(this.cachedInputs)) {
        realInputs = this.parts().filter(part =>
            part instanceof SyntaxElementMorph
        );
    }
    if (this.cachedInputs.length !== realInputs.length) {
        throw new Error('cached inputs size do not match: ' +
            this.constructor.name);
    }
    for (i = 0; i < realInputs.length; i += 1) {
        if (this.cachedInputs[i] !== realInputs[i]) {
            throw new Error('cached input does not match: ' +
                this.constructor.name +
                ' #' +
                i +
                ' ' +
                this.cachedInputs[i].constructor.name +
                ' != ' +
                realInputs[i].constructor.name);
        }
    }
};

SyntaxElementMorph.prototype.allBlocks = function () {
    // answer blocks of all children
    return this.allChildren().slice(0).reverse().filter(child =>
        child instanceof BlockMorph);
};

SyntaxElementMorph.prototype.freeInputSlots = function () { //
    // answer the free input slots, including slots inside variadic ones
    var slots = [];
    this.inputs().forEach(m => {
        if (m instanceof ArgMorph) {
            slots.push(m);
            if (m instanceof MultiArgMorph) {
                slots = slots.concat(m.freeInputSlots());
            }
        }
    });
    return slots;
};

SyntaxElementMorph.prototype.allInputs = function () {
    // answer arguments and nested reporters of all children
    return this.allChildren().slice(0).reverse().filter(child =>
        (child instanceof ArgMorph) ||
            (child instanceof ReporterBlockMorph &&
                child !== this)
    );
};

SyntaxElementMorph.prototype.allEmptySlots = function () {
    // answer empty input slots of all children excluding myself,
    // but omit those in nested rings (lambdas) and JS-Function primitives.
    // Used by the evaluator when binding implicit formal parameters
    // to empty input slots
    var empty = [];
    if (!(this instanceof RingMorph) &&
            // disregard custom C-slots, because they should be treated as
            // rings. Commented out for now...
            // !(this instanceof CSlotMorph && !this.isStatic) &&
            (this.selector !== 'reportJSFunction')) {
        this.children.forEach(morph => {
            if (morph.isEmptySlot && morph.isEmptySlot()) {
                empty.push(morph);
            } else if (morph.allEmptySlots) {
                empty = empty.concat(morph.allEmptySlots());
            }
        });
    }
    return empty;
};

SyntaxElementMorph.prototype.tagExitBlocks = function (stopTag, isCommand) {
    // tag 'report' and 'stop this block' blocks of all children including
    // myself, with either a stopTag (for "stop" blocks) or an indicator of
    // being inside a command block definition, but omit those in nested
    // rings (lambdas. Used by the evaluator when entering a procedure
    if (this.selector === 'doReport') {
        this.partOfCustomCommand = isCommand;
    } else if (this.selector === 'doStopThis') {
        this.exitTag = stopTag;
    } else {
        if (!(this instanceof RingMorph)) {
            this.children.forEach(morph => {
                if (morph.tagExitBlocks) {
                    morph.tagExitBlocks(stopTag, isCommand);
                }
            });
        }
    }
};

SyntaxElementMorph.prototype.replaceInput = function (oldArg, newArg) {
    var scripts = this.parentThatIsA(ScriptsMorph),
        replacement = newArg,
        idx = this.children.indexOf(oldArg),
        i = 0;

    // try to find the ArgLabel embedding the newArg,
    // used for the undrop() feature
    if (idx === -1 && newArg instanceof MultiArgMorph) {
        this.children.forEach(morph => {
            if (morph instanceof ArgLabelMorph &&
                morph.argMorph() === oldArg
            ) {
                idx = i;
            }
            i += 1;
        });
    }

    if (oldArg.cachedSlotSpec) {oldArg.cachedSlotSpec = null; }
    if (newArg.cachedSlotSpec) {newArg.cachedSlotSpec = null; }

    this.changed();
    if (newArg.parent) {
        newArg.parent.removeChild(newArg);
    }
    if (oldArg instanceof MultiArgMorph) {
        oldArg.inputs().forEach(inp => // preserve nested reporters
            oldArg.replaceInput(inp, new InputSlotMorph())
        );
        if ((this.dynamicInputLabels || oldArg.collapse) &&
                newArg instanceof ReporterBlockMorph) {
            replacement = new ArgLabelMorph(newArg, oldArg.collapse);
        }
    }
    replacement.parent = this;
    this.children[idx] = replacement;
    if (oldArg instanceof ReporterBlockMorph && scripts &&
        !oldArg.isPrototype
    ) {
        if (!(oldArg instanceof RingMorph)
                || (oldArg instanceof RingMorph && oldArg.contents())) {
            scripts.add(oldArg);
            oldArg.moveBy(replacement.extent());
            oldArg.fixBlockColor();
        }
    }
    if (replacement instanceof MultiArgMorph
            || replacement instanceof ArgLabelMorph
            || replacement.constructor === CommandSlotMorph) {
        replacement.fixLayout();
        if (this.fixLabelColor) { // special case for variadic continuations
            this.fixLabelColor();
        }
    } else {
        this.fixLayout();
    }
    this.cachedInputs = null;
};

SyntaxElementMorph.prototype.revertToDefaultInput = function (arg, noValues) {
    var deflt = this.revertToEmptyInput(arg),
        inp = this.inputs().indexOf(deflt),
        def, rcvr;
    if (noValues || inp < 0) {
        return deflt;
    }
    if (this instanceof BlockMorph) {
        if (this.isCustomBlock) {
            def = this.isGlobal ? this.definition
                    : this.scriptTarget().getMethod(this.blockSpec);
            if (!noValues &&
                (deflt instanceof InputSlotMorph ||
                deflt instanceof BooleanSlotMorph ||
                deflt instanceof ADT_SlotMorph ||
                deflt instanceof ColorSlotMorph)
            ) {
                deflt.setContents(
                    def.defaultValueOfInputIdx(inp)
                );
            }
        }
    } else if (this instanceof MultiArgMorph && this.parent.isCustomBlock) {
        if (this.parent.isGlobal) {
            def = this.parent.definition;
        } else {
            rcvr = this.parent.scriptTarget(true);
            if (rcvr) {
                def = rcvr.getMethod(this.parent.blockSpec);
            }
        }
        // if (def && deflt instanceof InputSlotMorph && !deflt.isUnevaluated) {
        if (def && deflt instanceof InputSlotMorph && !deflt.isUnevaluated) {
            deflt.setChoices.apply(
                deflt,
                def.inputOptionsOfIdx(this.parent.inputs().indexOf(this))
            );
        } else if (deflt instanceof ADT_SlotMorph) {
            deflt.setContents(this.defaultValue);
        }
    }
    if (deflt instanceof MultiArgMorph && !inp) {
        // first - and only - input is variadic
        deflt.setContents(this.defaults);
        deflt.defaults = this.defaults;
    } else if (!isNil(this.defaults[inp])) {
        deflt.setContents(this.defaults[inp]);
        if (deflt instanceof MultiArgMorph) {
            deflt.defaults = this.defaults[inp];
        }
    } else if (this instanceof MultiArgMorph &&
            this.defaultValue instanceof Array
    ) {
        deflt.setContents(this.defaultValue[inp]);
    }
    return deflt;
};

SyntaxElementMorph.prototype.revertToEmptyInput = function (arg) {
    var idx = this.parts().indexOf(arg),
        inp = this.inputs().indexOf(arg),
        deflt = new InputSlotMorph(),
        rcvr, def;

    if (idx !== -1) {
        if (this instanceof BlockMorph) {
            deflt = this.labelPart(this.parseSpec(this.blockSpec)[idx]);
            if (this.isCustomBlock) {
                if (this.isGlobal) {
                    def = this.definition;
                } else {
                    rcvr = this.scriptTarget(true);
                    if (rcvr) {
                        def = rcvr.getMethod(this.blockSpec);
                    }
                }
                if (def) {
                    if (deflt instanceof ArgMorph &&
                            !(deflt instanceof TemplateSlotMorph)) {
                        deflt.isStatic = def.isIrreplaceableInputIdx(inp);
                        deflt.canBeEmpty = !deflt.isStatic;
                    }
                    if (deflt instanceof InputSlotMorph ||
                        deflt instanceof MultiArgMorph
                    ) {
                        deflt.setChoices.apply(
                            deflt,
                            def.inputOptionsOfIdx(inp)
                        );
                    } else if (deflt instanceof MultiArgMorph) {
                        deflt.setInfix(def.separatorOfInputIdx(inp));
                        deflt.setCollapse(def.collapseOfInputIdx(inp));
                        deflt.setExpand(def.expandOfInputIdx(inp));
                        deflt.setDefaultValue(def.defaultValueOfInputIdx(inp));
                        deflt.setInitialSlots(def.initialSlotsOfInputIdx(inp));
                        deflt.setMinSlots(def.minSlotsOfInputIdx(inp));
                        deflt.setMaxSlots(def.maxSlotsOfInputIdx(inp));
                    }
                }
            }
        } else if (this instanceof MultiArgMorph) {
            deflt = this.labelPart(this.slotSpecFor(inp));
            if (this.parent.isCustomBlock) {
                if (this.parent.isGlobal) {
                    def = this.parent.definition;
                } else {
                    rcvr = this.parent.scriptTarget(true);
                    if (rcvr) {
                        def = rcvr.getMethod(this.parent.blockSpec);
                    }
                }
                if (def && deflt instanceof InputSlotMorph &&
                    !deflt.isUnevaluated
                ) {
                    deflt.setChoices.apply(
                        deflt,
                        def.inputOptionsOfIdx(
                            this.parent.inputs().indexOf(this)
                        )
                    );
                }
            }
        } else if (this instanceof ReporterSlotMorph) {
            deflt = this.emptySlot();
        }
    }
    if (deflt.icon || deflt instanceof BooleanSlotMorph) {
        deflt.fixLayout();
    }
    this.replaceInput(arg, deflt);
    if (deflt instanceof MultiArgMorph) {
        if (deflt.initialSlots) {
            deflt.collapseAll();
            deflt.expandTo(deflt.initialSlots);
        }
        deflt.refresh();
    } else if (deflt instanceof RingMorph) {
        deflt.fixBlockColor();
    }
    this.cachedInputs = null;
    return deflt;
};

SyntaxElementMorph.prototype.isLocked = function () {
    // answer true if I can be exchanged by a dropped reporter
    return this.isStatic;
};

// SyntaxElementMorph enumerating:

SyntaxElementMorph.prototype.topBlock = function () {
    if (this.parent && this.parent.topBlock) {
        return this.parent.topBlock();
    }
    return this;
};

// SyntaxElementMorph reachable variables

SyntaxElementMorph.prototype.getVarNamesDict = function () {
    var block = this.parentThatIsA(BlockMorph),
        rcvr,
        tempVars = [],
        dict;

    if (!block) {
        return {};
    }
    rcvr = block.scriptTarget();
    block.allParents().forEach(morph => {
        var proto;
        if (morph instanceof BlockEditorMorph) {
            proto = morph.body.contents.children.find(child =>
                child instanceof PrototypeHatBlockMorph);
            if (proto) {
                morph = proto;
            }
        }
        if (morph instanceof PrototypeHatBlockMorph) {
            tempVars.push.apply(
                tempVars,
                morph.variableNames()
            );
            tempVars.push.apply(
                tempVars,
                morph.inputs()[0].inputFragmentNames()
            );
        } else if (morph instanceof BlockMorph) {
            morph.inputs().forEach(inp => {
                inp.allChildrenExcept(each =>
                    // exclude declarations inside rings
                    each instanceof RingMorph
                ).forEach(child => {
                    if (child instanceof TemplateSlotMorph) {
                        tempVars.push(child.contents());
                    } else if (child instanceof MultiArgMorph) {
                        child.children.forEach(m => {
                            if (m instanceof TemplateSlotMorph) {
                                tempVars.push(m.contents());
                            }
                        });
                    }
                });
            });
        }
    });
    if (rcvr) {
        dict = rcvr.variables.allNamesDict();
        tempVars.forEach(name =>
            dict[name] = name
        );
        if (block.selector === 'doSetVar') {
            // add settable object attributes
            dict['~'] = null;
            dict.my = [{// wrap the submenu into a 1-item array to translate it
                'anchor' : ['my anchor'],
                'parent' : ['my parent'],
                'name' : ['my name'],
                'temporary?' : ['my temporary?'],
                'dangling?' : ['my dangling?'],
                'draggable?' : ['my draggable?'],
                'rotation style' : ['my rotation style'],
                'rotation x' : ['my rotation x'],
                'rotation y' : ['my rotation y'],
                'scripts' : ['my scripts']

            }];
            if (this.world().currentKey === 16) { // shift
                dict.my[0]['~'] = null; // don't forget we're inside an array...
                dict.my[0]['microphone modifier'] = ['microphone modifier'];
            }
        }
        return dict;
    }
    return {};
};

// SyntaxElementMorph copy-on-write support:

SyntaxElementMorph.prototype.selectForEdit = function () {
    var scripts = this.parentThatIsA(ScriptsMorph),
        ide = this.parentThatIsA(IDE_Morph),
        rcvr = ide ? ide.currentSprite : null,
        selected;
    if (scripts && rcvr && rcvr.inheritsAttribute('scripts')) {
        // copy on write:
        this.selectionID = true;
        rcvr.shadowAttribute('scripts');
        selected = detect(
            rcvr.scripts.allChildren(),
            m => m.selectionID
        );
        delete this.selectionID;
        delete selected.selectionID;
        return selected;
    }
    return this;
};

// SyntaxElementMorph drag & drop:

SyntaxElementMorph.prototype.reactToGrabOf = function (grabbedMorph) {
    var topBlock = this.topBlock(),
        affected;
    if (grabbedMorph instanceof CommandBlockMorph) {
        affected = this.parentThatIsA(CommandSlotMorph, ReporterSlotMorph);
        if (affected) {
            affected.fixLayout();
        }
    }
    if (topBlock) {
        topBlock.allComments().forEach(comment =>
            comment.align(topBlock)
        );
        if (topBlock.getHighlight()) {
            topBlock.addHighlight(topBlock.removeHighlight());
        }
    }
};

// SyntaxElementMorph 3D - border color rendering:

SyntaxElementMorph.prototype.bright = function () {
    return this.color.lighter(this.contrast).toString();
};

SyntaxElementMorph.prototype.dark = function () {
    return this.color.darker(this.contrast).toString();
};

// SyntaxElementMorph color changing:

SyntaxElementMorph.prototype.setColor = function (aColor) {
    var block;
    if (aColor) {
        if (!this.color.eq(aColor)) {
            block = this.parentThatIsA(BlockMorph);
            this.color = aColor;
            this.children.forEach(morph => {
                if (block && (morph instanceof StringMorph ||
                        morph instanceof SymbolMorph)) {
                    morph.shadowColor = block.color.darker(
                        block.labelContrast
                    );
                    morph.rerender();
                } else if (morph instanceof CommandSlotMorph) {
                    morph.setColor(aColor);
                }
            });
            if (block) {block.fixLabelColor(); }
            this.rerender();
        }
    }
};

SyntaxElementMorph.prototype.setLabelColor = function (
    textColor,
    shadowColor,
    shadowOffset
) {
    this.children.forEach(morph => {
        if (morph instanceof StringMorph && !morph.isProtectedLabel) {
            morph.shadowOffset = shadowOffset || morph.shadowOffset;
            morph.shadowColor = shadowColor || morph.shadowColor;
            morph.setColor(textColor);
        } else if (morph instanceof MultiArgMorph
                || morph instanceof ArgLabelMorph
                || morph instanceof ADT_SlotMorph
                || (morph instanceof SymbolMorph && !morph.isProtectedLabel)
                || (morph instanceof InputSlotMorph
                    && morph.isReadOnly)) {
            morph.setLabelColor(textColor, shadowColor, shadowOffset);
        } else if (morph.isLoop) { // C-shaped slot with loop arrow symbol
            morph.loop().setLabelColor(textColor, shadowColor, shadowOffset);
        }
    });
};

SyntaxElementMorph.prototype.flash = function (aColor) {
    if (!this.cachedNormalColor) {
        this.cachedNormalColor = this.color;
        this.setColor(aColor || this.activeHighlight);
    }
};

SyntaxElementMorph.prototype.unflash = function () {
    if (this.cachedNormalColor) {
        var clr = this.cachedNormalColor;
        this.cachedNormalColor = null;
        this.setColor(clr);
    }
};

SyntaxElementMorph.prototype.doWithAlpha = function (alpha, callback) {
    var current = SyntaxElementMorph.prototype.alpha,
        result;
    SyntaxElementMorph.prototype.alpha = alpha;
    result = callback();
    SyntaxElementMorph.prototype.alpha = current;
    return result;
};

// SyntaxElementMorph zebra coloring

SyntaxElementMorph.prototype.fixBlockColor = function (
    nearestBlock,
    isForced
) {
    this.children.forEach(morph => {
        if (morph instanceof SyntaxElementMorph) {
            morph.fixBlockColor(nearestBlock, isForced);
        }
    });
};

// SyntaxElementMorph label parts:

SyntaxElementMorph.prototype.labelPart = function (spec) {
    var info = this.labelParts[spec],
        part, tokens, cnts, i;
    if (((info && Object.hasOwn(info, 'type')) ||
        (spec[0] === '%' && spec.length > 1)) &&
        (this.selector !== 'reportGetVar' ||
            (['$turtleOutline', '$pipette'].includes(spec) &&
                this.isObjInputFragment()
            )
        )
    ) {
        // check for variable multi-arg-slot:
        if ((spec.length > 5) && (spec.slice(0, 5) === '%mult')) {
            part = new MultiArgMorph(spec.slice(5));
            part.initialSlots = 1;
            part.addInput();
            return part;
        }
        // check for input group multi-arg-slot:
        if ((spec.length > 6) && (spec.slice(0, 6) === '%group')) {
            tokens = spec.slice(7).split('%').map(each => '%' + each);
            part = new MultiArgMorph(tokens);
            part.groupInputs = tokens.length;
            return part;
        }

        // single-arg and specialized multi-arg slots:

        // look up the spec
        if (!info || !Object.hasOwn(info, 'type')) {
            throw new Error('label part spec not found: "' + spec + '"');
        }

        // create the morph
        switch (info.type) {
        case 'input':
            part = new InputSlotMorph(null, null, info.menu);
            part.onSetContents = info.react || null;
            break;
        case 'text entry':
            part = new TextSlotMorph();
            break;
        case 'slot':
            part = new ArgMorph(info.kind);
            break;
        case 'boolean':
            part = new BooleanSlotMorph();
            break;
        case 'symbol':
            part = new BlockSymbolMorph(info.name);
            part.size = this.fontSize * (info.scale || 1);
            part.color = info.color || WHITE;
            part.shadowColor = this.color.darker(this.labelContrast);
            part.shadowOffset = MorphicPreferences.isFlat ?
                    ZERO : this.embossing;
            part.fixLayout();
            break;
        case 'c':
            part = new CSlotMorph();
            break;
        case 'command slot':
            part = new CommandSlotMorph();
            break;
        case 'ring':
            part = new RingMorph();
            part.color = SpriteMorph.prototype.blockColor.other;
            part.selector = info.selector;
            part.setSpec(info.spec);
            part.isDraggable = true;
            break;
        case 'ring slot':
            switch (info.kind) {
            case 'command':
                part = new RingCommandSlotMorph();
                break;
            case 'reporter':
                part = new RingReporterSlotMorph();
                break;
            case 'predicate':
                part = new RingReporterSlotMorph(true);
                break;
            default:
                throw new Error('unknown ring kind: "' + info.kind + '"');
            }
            break;
        case 'template':
            part = new TemplateSlotMorph(info.label);
            break;
        case 'color':
            part = new ColorSlotMorph();
            break;
        case 'adt':
            part = new ADT_SlotMorph();
            break;
        case 'break':
            part = new Morph();
            part.setExtent(ZERO);
            part.isBlockLabelBreak = true;
            part.getSpec = () => '%br';
            break;
        case 'variable':
            part = new TemplateSlotMorph(info.label);
            part = new ReporterBlockMorph();
            part.category = 'variables';
            part.color = SpriteMorph.prototype.blockColor.variables;
            part.setSpec(localize('Input name'));
            break;
        case 'multi':
            part = new MultiArgMorph(
                info.slots,
                info.label,
                info.min || 0,
                spec,
                null, null, null, null, null,
                info.infix,
                info.collapse,
                info.dflt,
                info.group
            );
            part.setMaxSlots(info.max);
            part.initialSlots = Math.max( // this needs some fixing
                part.initialSlots,
                isNil(info.min) ? 0 : +info.min,
                isNil(info.defaults) ? 0 : +info.defaults
            );
            for (i = 0; i < info.defaults || 0; i += 1) {
                part.addInput();
            }
            break;
        default:
            throw new Error('unknown label part type: "' + info.type + '"');
        }

        // apply the tags
        // ---------------
        // input: numeric, numstring, alphanum, read-only, unevaluated,
        //        landscape, static
        // text entry: monospace
        // boolean: unevaluated, static
        // symbol: static, fading, protected
        // c: loop, static, lambda
        // command slot: (none)
        // ring: static
        // ring slot: static
        // template: (none)
        // color: static
        // break: (none)
        // variable: (none)
        // multi: widget

        if (info.tags) {
            info.tags.split(' ').forEach(tag => {
                if (tag) {
                    switch (tag) {
                    case 'numeric':
                        part.isNumeric = true;
                        break;
                    case 'alphanum':
                        part.isNumeric = true;
                        part.isAlphanumeric = true;
                        break;
                    case 'numstring':
                        part.isNumeric = true;
                        part.evaluateAsString = true;
                        break;
                    case 'read-only':
                        part.isReadOnly = true;
                        if (!MorphicPreferences.isFlat) {
                            // addjust initial dimensions
                            cnts = part.contents();
                            cnts.shadowOffset = new Point(1, 1);
                            cnts.fixLayout();
                        }
                        break;
                    case 'unevaluated':
                        part.isUnevaluated = true;
                        break;
                    case 'static':
                        part.isStatic = true;
                        break;
                    case 'landscape':
                        part.minWidth = part.height() * 1.7;
                        break;
                    case 'monospace':
                        part.contents().fontName = 'monospace';
                        part.contents().fontStyle = 'monospace';
                        break;
                    case 'fading':
                        part.isFading = true;
                        break;
                    case 'protected':
                        part.isProtectedLabel = true;
                        break;
                    case 'loop':
                        part.isLoop = true;
                        part.add(this.labelPart('$loopArrow'));
                        break;
                    case 'lambda':
                        part.isLambda = true;
                        break;
                    case 'widget':
                        part.canBeEmpty = false;
                        break;
                    default:
                        throw new Error(
                            'unknown label part tag: "' + tag + '"'
                        );
                    }
                }
            });
            part.fixLayout();
        }

        // apply the default value
        // -----------------------
        // only for input slots and Boolean inputs,
        // and only for rare exceptions where we cannot
        // specify the default values in the block specs,
        // e.g. for expandable "reeiver" slots in "broadcast"

        if (!isNil(info.value)) {
            part.setContents(info.value);
        }

    } else if (spec[0] === '$' &&
            spec.length > 1 &&
            this.selector !== 'reportGetVar') {

        // allow GUI symbols as label icons
        // usage: $symbolName[-size-r-g-b], size and color values are optional
        // If there isn't a symbol under that name, it just styles whatever is
        // after "$", so you can add unicode icons to your blocks, for example
        // ☺️
        tokens = spec.slice(1).split('-');
        if (!contains(SymbolMorph.prototype.names, tokens[0])) {
            part = new StringMorph(tokens[0]);
            part.fontName = this.labelFontName;
            part.fontStyle = this.labelFontStyle;
            part.fontSize = this.fontSize * (+tokens[1] || 1);
        } else {
            part = new BlockSymbolMorph(tokens[0]);
            part.size = this.fontSize * (+tokens[1] || 1.2);
        }
        part.color = new Color(
            +tokens[2] === 0 ? 0 : +tokens[2] || 255,
            +tokens[3] === 0 ? 0 : +tokens[3] || 255,
            +tokens[4] === 0 ? 0 : +tokens[4] || 255
        );
        part.isProtectedLabel = tokens.length > 2; // zebra colors
        part.shadowColor = this.color.darker(this.labelContrast);
        part.shadowOffset = MorphicPreferences.isFlat ?
                ZERO : this.embossing;
        part.fixLayout();
    } else {
        part = new BlockLabelMorph(
            spec, // text
            this.fontSize, // fontSize
            this.labelFontStyle, // fontStyle
            true, // bold
            false, // italic
            false, // isNumeric
            MorphicPreferences.isFlat ?
                    ZERO : this.embossing, // shadowOffset
            this.color.darker(this.labelContrast), // shadowColor
            WHITE, // color
            this.labelFontName // fontName
        );

    }
    return part;
};

SyntaxElementMorph.prototype.isObjInputFragment = function () {
    // private - for displaying a symbol in a variable block template
    return (this.selector === 'reportGetVar') &&
        (this.getSlotSpec() === '%t') &&
        (['%obj', '%clr'].includes(this.parent.fragment.type));
};

// SyntaxElementMorph layout:

SyntaxElementMorph.prototype.fixLayout = function () {
    var nb,
        parts = this.parts(),
        pos = this.position(),
        x = 0,
        y,
        lineHeight = 0,
        maxX = 0,
        blockWidth = this.minWidth,
        blockHeight,
        l = [],
        lines = [],
        space = this.isPrototype ?
                1 : Math.floor(fontHeight(this.fontSize) / 3),
        ico = this instanceof BlockMorph && this.hasLocationPin() ?
        	this.methodIconExtent().x + space : 0,
        bottomCorrection,
        rightCorrection = 0,
        rightMost,
        hasLoopCSlot = false,
        hasLoopArrow = false;

    if ((this instanceof MultiArgMorph) && (this.slotSpec !== '%cs')) {
        blockWidth += this.arrows().width();
    } else if (this instanceof ReporterBlockMorph) {
        blockWidth += (this.rounding * 2) + (this.edge * 2);
    } else {
        blockWidth += (this.corner * 4)
            + (this.edge * 2)
            + (this.inset * 3)
            + this.dent;
    }

    if (this.nextBlock) {
        nb = this.nextBlock();
    }

    // determine lines
    parts.forEach(part => {
        if ((part instanceof CSlotMorph) ||
            (part instanceof MultiArgMorph && part.slotSpec.includes('%cs'))
        ) {
            if (l.length > 0) {
                lines.push(l);
                lines.push([part]);
                l = [];
                x = 0;
            } else {
                lines.push([part]);
            }
        } else if (this.isVertical() && !(part instanceof FrameMorph)) {
            // variadic ring-inputs are arranged vertically
            // except the arrows for expanding and collapsing them
            if (l.length > 0) {
                lines.push(l);
            }
            if (part.isVisible) { // ignore hidden collapse labels
                l = [part];
                x = part.fullBounds().width() + space;
            }
        } else {
            if (part.isVisible) {
                x += part.fullBounds().width() + space;
            }
            if ((x > this.labelWidth) || part.isBlockLabelBreak) {
                if (l.length > 0) {
                    lines.push(l);
                    l = [];
                    x = part.fullBounds().width() + space;
                }
            }
            l.push(part);
            if (part.isBlockLabelBreak) {
                x = 0;
            }
        }
    });
    if (l.length > 0) {
        lines.push(l);
    }

    // distribute parts on lines
    if (this instanceof CommandBlockMorph) {
        y = this.top() + this.corner + this.edge;
        if (this instanceof HatBlockMorph) {
            y += this.hatHeight;
        }
    } else if (this instanceof ReporterBlockMorph) {
        y = this.top() + (this.edge * 2);
    } else if (this instanceof MultiArgMorph
            || this instanceof ArgLabelMorph) {
        y = this.top();
        if (this.slotSpec === '%cs' && this.inputs().length > 0) {
            y -= this.rounding;
        }
    }
    lines.forEach(line => {
        if (hasLoopCSlot) {
            hasLoopArrow = true;
            hasLoopCSlot = false;
        }
        x = this.left() + ico + this.edge + this.labelPadding;
        if (this instanceof RingMorph) {
            x = this.left() + space; //this.labelPadding;
        } else if (this.isPredicate) {
            x = this.left() + ico + this.rounding;
        } else if (this instanceof MultiArgMorph ||
            this instanceof ArgLabelMorph
        ) {
            x = this.left();
        }
        y += lineHeight;
        lineHeight = 0;
        line.forEach(part => {
            if (part.isLoop) {
                hasLoopCSlot = true;
            }
            if (part instanceof CSlotMorph) {
                x -= this.labelPadding;
                if (this.isPredicate) {
                    x = this.left() + ico + this.rounding;
                }
                part.setColor(this.color);
                part.setPosition(new Point(x, y));
                lineHeight = part.height();
            } else if (part instanceof MultiArgMorph &&
                    (part.slotSpec.includes('%cs'))
            ) {
                if (this.isPredicate) {
                    x += this.corner;
                }
                part.setPosition(new Point(x, y));
                lineHeight = part.height();
                maxX = Math.max(
                    maxX,
                    Math.max(...part.children.filter(each =>
                        each.isVisible &&
                        !(each instanceof CSlotMorph)
                    ).map(each => each.right()))
                );
            } else {
                part.setPosition(new Point(x, y));
                if (!part.isBlockLabelBreak) {
                    if (part.slotSpec === '%c' || part.slotSpec === '%loop') {
                        x += part.width();
                    } else if (part.isVisible) {
                        x += part.fullBounds().width() + space;
                    }
                }
                maxX = Math.max(maxX, x);
                lineHeight = Math.max(
                    lineHeight,
                    part instanceof StringMorph ?
                            part.rawHeight() : part.height()
                );
            }
        });

    // adjust label row below a loop-arrow C-slot to accomodate the loop icon
    if (hasLoopArrow) {
        x += this.fontSize * 1.5;
        maxX = Math.max(maxX, x);
        hasLoopArrow = false;
    }

    // center parts vertically on each line:
        line.forEach(part => {
            part.moveBy(new Point(
                0,
                Math.floor((lineHeight - part.height()) / 2)
            ));
        });
    });

    // determine my height:
    y += lineHeight;
    if (this.children.some(any => any instanceof CSlotMorph)) {
        bottomCorrection = this.bottomPadding;
        rightMost = this.inputs()[this.inputs().length - 1];
        if (rightMost instanceof MultiArgMorph) {
            bottomCorrection = -this.bottomPadding;
            if (rightMost.slotSpec.includes('%cs')) {
                if (rightMost.inputs().length) {
                    bottomCorrection -= this.bottomPadding;
                } else {
                    bottomCorrection += this.bottomPadding  / 4;
                }
            }
        }
        if (this instanceof ReporterBlockMorph && !this.isPredicate) {
            bottomCorrection = Math.max(
                this.bottomPadding,
                this.rounding - this.bottomPadding
            );
        }
        y += bottomCorrection;
    }
    if (this instanceof CommandBlockMorph) {
        blockHeight = y - this.top() + (this.corner * 2);
    } else if (this instanceof ReporterBlockMorph) {
        blockHeight = y - this.top() + (this.edge * 2);
    } else if (this instanceof MultiArgMorph
            || this instanceof ArgLabelMorph) {
        blockHeight = y - this.top();
    }

    // determine my width:
    if (this.isPredicate) {
        blockWidth = Math.max(
            blockWidth,
            maxX - this.left() + this.rounding
        );
        rightCorrection = space;
    } else if ((this instanceof MultiArgMorph && this.slotSpec !== '%cs')
            || this instanceof ArgLabelMorph) {
        blockWidth = Math.max(
            blockWidth,
            maxX - this.left() - space
        );
    } else {
        blockWidth = Math.max(
            blockWidth,
            maxX - this.left() + this.labelPadding - this.edge
        );
        rightCorrection = space;
    }

    // adjust right padding if rightmost input has arrows
    rightMost = parts[parts.length - 1];
    if (rightMost instanceof MultiArgMorph && rightMost.isVisible &&
            (lines.length === 1)) {
        blockWidth -= rightCorrection;
    }

    // adjust width to hat width
    if (this instanceof HatBlockMorph) {
        blockWidth = Math.max(blockWidth, this.hatWidth * 1.5);
    }

    // set my extent (silently, because we'll redraw later anyway):
    this.bounds.setWidth(blockWidth);
    this.bounds.setHeight(blockHeight);

    // adjust CSlots and collect holes
    this.holes = [];
    parts.forEach(part => {
        var adjustMultiWidth = 0;
        if (part instanceof CSlotMorph ||
            (part.slotSpec && part.slotSpec.includes('%cs'))
        ) {
            if (this.isPredicate) {
                part.bounds.setWidth(
                    blockWidth -
                        ico -
                        this.rounding -
                        this.inset -
                        this.corner
                );
                adjustMultiWidth = this.corner;
            } else {
                part.bounds.setWidth(blockWidth - this.edge - ico);
                adjustMultiWidth = this.corner + this.edge;
            }
            if (part.fixLoopLayout) {
                part.fixLoopLayout();
            }
        }
        if (part instanceof MultiArgMorph && part.slotSpec.includes('%cs')) {
            part.inputs().filter(each =>
                each instanceof CSlotMorph
            ).forEach(slot =>
                slot.bounds.setWidth(
                    part.right() - slot.left() - adjustMultiWidth
                )
            );
        }
        part.fixHolesLayout();
        this.holes.push.apply(
            this.holes,
            part.holes.map( hole =>
                hole.translateBy(part.position().subtract(pos))
            )
        );
    });

    // position next block:
    if (nb) {
        nb.setPosition(
            new Point(
                this.left(),
                this.bottom() - (this.corner)
            )
        );
    }

    // find out if one of my parents needs to be fixed
    if (this instanceof BlockMorph && this.parent && this.parent.fixLayout) {
        this.parent.fixLayout();
        this.parent.changed();
        if (this.parent instanceof SyntaxElementMorph) {
            return;
        }
    }

    this.fixHighlight();
};

SyntaxElementMorph.prototype.fixHighlight = function () {
    var top = this.topBlock();
    if (top.getHighlight && top.getHighlight()) {
        top.addHighlight(top.removeHighlight());
    }
};

SyntaxElementMorph.prototype.methodIconExtent = function () {
    // answer the span of the icon for the "local method" indicator
    var ico = this.fontSize * 1.2;
    return this.hasLocationPin() ? new Point(ico * 0.66, ico)
    		: new Point(0, 0);
};

SyntaxElementMorph.prototype.isVertical = function () {
    // control layout rule of variadic inputs, default is false
    return false;
};

// SyntaxElementMorph evaluating:

SyntaxElementMorph.prototype.evaluate = function () {
    // responsibility of my children, default is to answer null
    return null;
};

SyntaxElementMorph.prototype.isEmptySlot = function () {
    // responsibility of my children, default is to answer false
    return false;
};

// SyntaxElementMorph speech bubble feedback:

SyntaxElementMorph.prototype.showBubble = function (value, exportPic, target) {
    var bubble,
        txt,
        img,
        morphToShow,
        isClickable = true,
        ide = this.parentThatIsA(IDE_Morph) || target.parentThatIsA(IDE_Morph),
        anchor = this,
        pos = this.rightCenter().add(new Point(2, 0)),
        sf = this.parentThatIsA(ScrollFrameMorph),
        wrrld = this.world() || target.world(),
        maxHeight,
        scroller;

    async function writeClipboardText(text, ide) {
        try {
            await navigator.clipboard.writeText(text);
            ide.showMessage('copied to clipboard', 1, true);
        } catch (error) {
            ide.showMessage(error.message, 2, true);
        }
    }

    if ((value === undefined) || !wrrld) {
        return null;
    }
    if (value instanceof ListWatcherMorph) {
        morphToShow = value;
        morphToShow.update(true);
        morphToShow.step = value.update;
        morphToShow.isDraggable = false;
        morphToShow.expand(this.parentThatIsA(ScrollFrameMorph).extent());
        isClickable = true;
    } else if (value instanceof TableFrameMorph) {
        morphToShow = value;
        morphToShow.isDraggable = false;
        morphToShow.expand(this.parentThatIsA(ScrollFrameMorph).extent());
        isClickable = true;
    } else if (value instanceof Morph) {
        if (isSnapObject(value)) {
            img = value.thumbnail(new Point(40, 40));
            morphToShow = new Morph();
            morphToShow.isCachingImage = true;
            morphToShow.bounds.setWidth(img.width);
            morphToShow.bounds.setHeight(img.height);
            morphToShow.cachedImage = img;
            morphToShow.version = value.version;
            morphToShow.step = function () {
                if (this.version !== value.version) {
                    img = value.thumbnail(new Point(40, 40));
                    this.cachedImage = img;
                    this.version = value.version;
                    this.changed();
                }
            };
        } else if (value.isCustomSwatch) {
            morphToShow = value;
        } else {
            img = value.fullImage();
            morphToShow = new Morph();
            morphToShow.isCachingImage = true;
            morphToShow.bounds.setWidth(img.width);
            morphToShow.bounds.setHeight(img.height);
            morphToShow.cachedImage = img;
            if (value instanceof BlockMorph) {
                // support blocks to be dragged out of result bubbles:
                morphToShow.isDraggable =
                    !SpriteMorph.prototype.disableDraggingData;

                morphToShow.selectForEdit = function () {
                    var script = value.fullCopy(),
                        prepare = script.prepareToBeGrabbed;

                    script.prepareToBeGrabbed = function (hand) {
                        prepare.call(this, hand);
                        hand.grabOrigin = {
                            origin: ide.palette,
                            position: ide.palette.center()
                        };
                        this.prepareToBeGrabbed = prepare;
                    };

                    script.setPosition(this.position());
                    return script;
                };
            }
        }
    } else if (value instanceof Costume) {
        img = value.thumbnail(new Point(40, 40));
        morphToShow = new Morph();
        morphToShow = new Morph();
        morphToShow.isCachingImage = true;
        morphToShow.bounds.setWidth(img.width);
        morphToShow.bounds.setHeight(img.height);
        morphToShow.cachedImage = img;

        // support costumes to be dragged out of result bubbles:
        morphToShow.isDraggable = !SpriteMorph.prototype.disableDraggingData;

        morphToShow.selectForEdit = function () {
            var cst = value.copy(),
                icon,
                prepare;

            cst.name = ide.currentSprite.newCostumeName(cst.name);
            icon = new CostumeIconMorph(cst);
            prepare = icon.prepareToBeGrabbed;

            icon.prepareToBeGrabbed = function (hand) {
                hand.grabOrigin = {
                    origin: ide.palette,
                    position: ide.palette.center()
                };
                this.prepareToBeGrabbed = prepare;
            };

            icon.setCenter(this.center());
            return icon;
        };

        // support exporting costumes directly from result bubbles:
        morphToShow.userMenu = function () {
            var menu = new MenuMorph(this);
            menu.addItem(
                'export',
                () => {
                    if (value instanceof SVG_Costume) {
                        // don't show SVG costumes in a new tab (shows text)
                        ide.saveFileAs(
                            value.contents.src,
                            'text/svg',
                            value.name
                        );
                    } else { // rasterized Costume
                        ide.saveCanvasAs(value.contents, value.name);
                    }
                }
            );
            return menu;
        };

    } else if (value instanceof Sound) {
        morphToShow = new SymbolMorph('notes', 30);

        // support sounds to be dragged out of result bubbles:
        morphToShow.isDraggable = !SpriteMorph.prototype.disableDraggingData;

        morphToShow.selectForEdit = function () {
            var snd = value.copy(),
                icon,
                prepare;

            snd.name = ide.currentSprite.newSoundName(snd.name);
            icon = new SoundIconMorph(snd);
            prepare = icon.prepareToBeGrabbed;

            icon.prepareToBeGrabbed = function (hand) {
                hand.grabOrigin = {
                    origin: ide.palette,
                    position: ide.palette.center()
                };
                this.prepareToBeGrabbed = prepare;
            };

            icon.setCenter(this.center());
            return icon;
        };

        // support exporting sounds directly from result bubbles:
        morphToShow.userMenu = function () {
            var menu = new MenuMorph(this);
            menu.addItem(
                'export',
                () => ide.saveAudioAs(value.audio, value.name)
            );
            return menu;
        };

    } else if (value instanceof Context) {
        img = value.image();
        morphToShow = new Morph();
        morphToShow.isCachingImage = true;
        morphToShow.bounds.setWidth(img.width);
        morphToShow.bounds.setHeight(img.height);
        morphToShow.cachedImage = img;
        morphToShow.version = value.version;
        morphToShow.step = function () {
            if (this.version !== value.version) {
                img = value.image();
                this.cachedImage = img;
                this.version = value.version;
                this.changed();
            }
        };

        // support blocks to be dragged out of result bubbles:
        morphToShow.isDraggable = !SpriteMorph.prototype.disableDraggingData;

        morphToShow.selectForEdit = function () {
            var script = value.toUserBlock(),
                prepare = script.prepareToBeGrabbed;

            script.prepareToBeGrabbed = function (hand) {
                prepare.call(this, hand);
                hand.grabOrigin = {
                    origin: ide.palette,
                    position: ide.palette.center()
                };
                this.prepareToBeGrabbed = prepare;
            };

            script.setPosition(this.position());
            return script;
        };
    } else if (typeof value === 'boolean') {
        morphToShow = SpriteMorph.prototype.booleanMorph.call(
            null,
            value
        );
    } else if (value instanceof Color) {
        morphToShow = SpriteMorph.prototype.colorSwatch(
            value,
            this.fontSize * 1.4
        );
    } else if (isString(value)) {
        // shorten the string, commented out because we now scroll it
        // txt  = value.length > 500 ? value.slice(0, 500) + '...' : value;
        txt  = value;
        maxHeight = ide.height() / 2;
        morphToShow = new TextMorph(
            txt,
            this.fontSize
        );

        if (morphToShow.height() > maxHeight) { // scroll
            scroller = new ScrollFrameMorph();
            scroller.acceptsDrops = false;
            scroller.contents.acceptsDrops = false;
            scroller.bounds.setWidth(morphToShow.width());
            scroller.bounds.setHeight(maxHeight);
            scroller.addContents(morphToShow);
            scroller.color = new Color(0, 0, 0, 0);
            morphToShow = scroller;
        }
        
        // support exporting text / numbers directly from result bubbles:
        morphToShow.userMenu = function () {
            var menu = new MenuMorph(this);
            menu.addItem(
                'export',
                () => ide.saveFileAs(
                    value,
                    'text/plain;charset=utf-8',
                    localize('data')
                )
            );
            menu.addItem(
                'copy',
                () => writeClipboardText(value, ide)
            );
            return menu;
        };
    } else {
        return this.showBubble(
            display(value),
            exportPic,
            target
        );
    }
    if (ide && (ide.currentSprite !== target)) {
        if (target instanceof StageMorph) {
            anchor = ide.corral.stageIcon;
        } else if (target) {
        	if (target.isTemporary) {
         		target = detect(
					target.allExemplars(),
     				each => !each.isTemporary
         		);
     		}
            anchor = detect(
                ide.corral.frame.contents.children,
                icon => icon.object === target
            );
        } else {
        	target = ide;
        }
        pos = anchor.center();
    }
    bubble = new SpeechBubbleMorph(
        morphToShow,
        null,
        Math.max(this.rounding - 2, 6),
        0
    );
    bubble.popUp(
        wrrld,
        pos,
        isClickable
    );
    if (exportPic) {
        this.exportPictureWithResult(bubble);
    }
    if (anchor instanceof SpriteIconMorph) {
        bubble.keepWithin(ide.corral);
    } else if (sf) {
        bubble.keepWithin(sf);
    }

    // let the bubble follow the anchor (e.g. when scrolling the scripts pane)
    // but keep it within its context area and prevent it from disappearing
    // out of view

    bubble.step = () => {
        var pos, area;

        if (ide && (ide.currentSprite !== target)) {
            pos = anchor.center();
        } else {
            pos = anchor.rightCenter().subtract(new Point(-2, bubble.height()));
        }

        if (anchor instanceof SpriteIconMorph) {
            area = ide.corral;
        } else {
            area = (sf ? sf : wrrld);
        }

        bubble.setPosition(pos);
        bubble.keepWithin(area);
    };
};

SyntaxElementMorph.prototype.exportPictureWithResult = function (aBubble) {
    if (this.removeHighlight) {this.removeHighlight(); }
    var ide = this.parentThatIsA(IDE_Morph) ||
            this.parentThatIsA(BlockEditorMorph).target.parentThatIsA(
                IDE_Morph
            ),
        scr = this.fullImage(),
        bub = aBubble.fullImage(),
        taller = Math.max(0, bub.height - scr.height),
        pic = newCanvas(new Point(
            scr.width + bub.width + 2,
            scr.height + taller
        )),
        ctx = pic.getContext('2d');
    ctx.drawImage(scr, 0, pic.height - scr.height);
    ctx.drawImage(bub, scr.width + 2, 0);
    // request to open pic in new window.

    ide.saveFileAs(
        embedMetadataPNG(pic, this.toXMLString()),
        'image/png',
        (ide.getProjectName() || localize('untitled')) + ' ' +
            localize('script pic')
    );
};

// SyntaxElementMorph code mapping

/*
    code mapping lets you use blocks to generate arbitrary text-based
    source code that can be exported and compiled / embedded elsewhere,
    it's not part of Snap's evaluator and not needed for Snap itself
*/

SyntaxElementMorph.prototype.mappedCode = function (definitions) {
    var result = this.evaluate();
    if (result instanceof BlockMorph) {
        return result.mappedCode(definitions);
    }
    return result;
};

SyntaxElementMorph.prototype.elementsAtLOC = function (definitions) {
    // return an Array indicating which syntax elements are codified at which
    // line of textual code applying the current mapping
    var result = this.evaluate();
    if (result instanceof BlockMorph) {
        return result.elementsAtLOC(definitions);
    }
    return [[this]];
};
