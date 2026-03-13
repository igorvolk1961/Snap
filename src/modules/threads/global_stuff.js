// Global stuff ////////////////////////////////////////////////////////

/*global ArgMorph, BlockMorph, CommandBlockMorph, CommandSlotMorph, Morph, ZERO,
MultiArgMorph, Point, ReporterBlockMorph, SyntaxElementMorph, contains, Costume,
degrees, detect, nop, radians, ReporterSlotMorph, CSlotMorph, RingMorph, Sound,
IDE_Morph, ArgLabelMorph, localize, XML_Element, hex_sha512, TableDialogMorph,
StageMorph, SpriteMorph, StagePrompterMorph, Note, modules, isString, copy, Map,
isNil, WatcherMorph, List, ListWatcherMorph, alert, console, TableMorph, BLACK,
TableFrameMorph, ColorSlotMorph, isSnapObject, newCanvas, Symbol, SVG_Costume,
SnapExtensions, AlignmentMorph, TextMorph, Cloud, HatBlockMorph, InputSlotMorph,
StagePickerMorph, CustomBlockDefinition, CommentMorph, BooleanSlotMorph, Color,
CustomHatBlockMorph*/

/*jshint esversion: 11, bitwise: false, evil: true*/

modules.threads = '2026-March-02';

export let ThreadManager;
export let Process;
export let Context;
export let Variable;
export let VariableFrame;
export let JSCompiler;

const NONNUMBERS = [true, false, ''];

(function () {
    // "zum Schneckengang verdorben, was Adlerflug geworden wäre"
    // collecting edge-cases that somebody complained about
    // on Github. Folks, take it easy and keep it fun, okay?
    // Shit like this is patently ugly and slows Snap down. Tnx!
    for (var i = 9; i <= 13; i += 1) {
        NONNUMBERS.push(String.fromCharCode(i));
    }
    NONNUMBERS.push(String.fromCharCode(160));
})();

export function snapEquals(a, b) {
    // nil
    if (isNil(a) || isNil(b)) {
        return a === b;
    }

    // lists, functions and blocks
    if (a.equalTo || b.equalTo) {
        if (a.constructor.name === b.constructor.name) {
            return a.equalTo(b);
        }
        return false;
    }

    // colors (points, rectangles)
    if (a.eq || b.eq) {
        if (a.constructor.name === b.constructor.name) {
            return a.eq(b, true); // observe alpha
        }
        return false;
    }

    // selectors (translatable text)
    if (a instanceof Array) {
        return snapEquals(a[0], b);
    }
    if (b instanceof Array) {
        return snapEquals(a, b[0]);
    }

    var x = +a,
        y = +b;

    // check for special values before coercing to numbers
    if (isNaN(x) || isNaN(y) ||
            [a, b].some(any => contains(NONNUMBERS, any) ||
                  (isString(any) && (any.indexOf(' ') > -1)))
    ) {
        x = a;
        y = b;
    }

    // handle text comparison case-insensitive.
    if (isString(x) && isString(y)) {
        if (Process.prototype.isCaseInsensitive) {
            return x.toLowerCase() === y.toLowerCase();
        }
    }

    return x === y;
}

export function invoke(
    action, // a BlockMorph or a Context, a reified ("ringified") block
    contextArgs, // optional List of arguments for the context, or null
    receiver, // sprite or environment, optional for contexts
    timeout, // msecs
    timeoutErrorMsg, // string
    suppressErrors, // bool
    callerProcess, // optional for JS-functions
    returnContext // bool
) {
    // execute the given block or context synchronously without yielding.
    // Apply context (not a block) to a list of optional arguments.
    // Receiver (sprite, stage or  environment), timeout etc. are optional.
    // If a timeout (in milliseconds) is specified, abort execution
    // after the timeout has been reached and throw an error.
    // SuppressErrors (bool) if non-timeout errors occurring in the
    // block are handled elsewhere.
    // This is highly experimental.
    // Caution: Kids, do not try this at home!
    // Use ThreadManager::startProcess with a callback instead

    var proc = new Process(),
        deadline = (timeout ? Date.now() + timeout : null);

    if (action instanceof Context) {
        if (receiver) { // optional
            action = proc.reportContextFor(action, receiver);
        }
        proc.initializeFor(action, contextArgs || new List());
    } else if (action instanceof BlockMorph) {
        proc.topBlock = action;
        if (receiver) {
            proc.homeContext = new Context();
            proc.homeContext.receiver = receiver;
            if (receiver.variables) {
                proc.homeContext.variables.parentFrame = receiver.variables;
            }
        } else {
            throw new Error('expecting a receiver but getting ' + receiver);
        }
        proc.context = new Context(
            null,
            action.blockSequence(),
            proc.homeContext
        );
    } else if (action.evaluate) {
        return action.evaluate();
    } else if (action instanceof Function) {
        return action.apply(
            receiver,
            contextArgs.itemsArray().concat(callerProcess)
        );
    } else {
        throw new Error('expecting a block or ring but getting ' + action);
    }
    if (suppressErrors) {
        proc.isCatchingErrors = false;
    }
    while (proc.isRunning()) {
        if (deadline && (Date.now() > deadline)) {
            throw (new Error(
                localize(
                    timeoutErrorMsg ||
                        "a synchronous Snap! script has timed out")
                )
            );
        }
        proc.runStep(deadline);
    }
    return returnContext ? proc.homeContext : proc.homeContext.inputs[0];
}
