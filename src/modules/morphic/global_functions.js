// Global Functions ////////////////////////////////////////////////////

export function nop() {
    // do explicitly nothing
    return null;
}

export function localize(string) {
    // override this function with custom localizations
    return string;
}

export function isNil(thing) {
    return thing === undefined || thing === null;
}

export function contains(list, element) {
    // answer true if element is a member of list
    return list.indexOf(element) !== -1;
}

export function detect(list, predicate) {
    // answer the first element of list for which predicate evaluates
    // true, otherwise answer null
    var i, size = list.length;
    for (i = 0; i < size; i += 1) {
        if (predicate.call(null, list[i])) {
            return list[i];
        }
    }
    return null;
}

export function sizeOf(object) {
    // answer the number of own properties
    var size = 0, key;
    for (key in object) {
        if (Object.prototype.hasOwnProperty.call(object, key)) {
            size += 1;
        }
    }
    return size;
}

export function isString(target) {
    return typeof target === 'string' || target instanceof String;
}

export function isObject(target) {
    return target !== null &&
        (typeof target === 'object' || target instanceof Object);
}

export function radians(degrees) {
    return degrees * Math.PI / 180;
}

export function degrees(radians) {
    return radians * 180 / Math.PI;
}

export function fontHeight(height) {
    var minHeight = Math.max(height, MorphicPreferences.minimumFontHeight);
    return minHeight * 1.2; // assuming 1/5 font size for ascenders
}

export function isWordChar(aCharacter) {
    // can't use \b or \w because they ignore diacritics
    return aCharacter.match(/[A-zÀ-ÿ0-9]/);
}

export function isURLChar(aCharacter) {
    return aCharacter.match(/[A-z0-9./:?&_+%-]/);
}

export function isURL(text) {
    return /^https?:\/\//.test(text);
}

export function newCanvas(extentPoint, nonRetina, recycleMe) {
    // answer a new empty instance of Canvas, don't display anywhere
    // nonRetina - optional Boolean "false"
    // by default retina support is automatic
    // optional existing canvas to be used again, unless it is marked as
    // being shared among Morphs (dataset property "morphicShare")
    var canvas, ext;
    nonRetina = nonRetina || false;
    if (extentPoint) {
        ext = extentPoint.ceil();
    } else {
        ext = recycleMe ? new Point(recycleMe.width, recycleMe.height)
            : new Point();
    }
    if (recycleMe &&
        !recycleMe.dataset.morphicShare &&
        (recycleMe.isRetinaEnabled || false) !== nonRetina &&
        ext.x === recycleMe.width && ext.y === recycleMe.height
    ) {
        canvas = recycleMe;
        canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
        return canvas;
    } else {
        canvas = document.createElement('canvas');
        canvas.width = ext.x;
        canvas.height = ext.y;
    }
    if (nonRetina && canvas.isRetinaEnabled) {
        canvas.isRetinaEnabled = false;
    }
    return canvas;
}

export function copyCanvas(aCanvas) {
    // answer a deep copy of a canvas element respecting its retina status
    var c;
    if (aCanvas && aCanvas.width && aCanvas.height) {
        c = newCanvas(
            new Point(aCanvas.width, aCanvas.height),
            !aCanvas.isRetinaEnabled
        );
        c.getContext("2d").drawImage(aCanvas, 0, 0);
        return c;
    }
    return aCanvas;
}

export function getMinimumFontHeight() {
    // answer the height of the smallest font renderable in pixels
    var str = 'I',
        size = 50,
        canvas = document.createElement('canvas'),
        ctx,
        maxX,
        data,
        x,
        y;
    canvas.width = size;
    canvas.height = size;
    ctx = canvas.getContext('2d');
    ctx.font = '1px serif';
    maxX = ctx.measureText(str).width;
    ctx.fillStyle = 'black';
    ctx.textBaseline = 'bottom';
    ctx.fillText(str, 0, size);
    for (y = 0; y < size; y += 1) {
        for (x = 0; x < maxX; x += 1) {
            data = ctx.getImageData(x, y, 1, 1);
            if (data.data[3] !== 0) {
                return size - y + 1;
            }
        }
    }
    return 0;
}

export function getDocumentPositionOf(aDOMelement) {
    // answer the relative coordinates of a DOM element in the viewport
    var rect = aDOMelement.getBoundingClientRect(),
    scrollLeft = window.pageXOffset || document.documentElement.scrollLeft,
    scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    return {x: rect.left + scrollLeft, y:rect.top + scrollTop};
}

export function copy(target) {
    // answer a shallow copy of target
    var value, c, property, keys, l, i;
    if (typeof target !== 'object') {
        return target;
    }
    value = target.valueOf();
    if (target !== value) {
        return new target.constructor(value);
    }
    if (target instanceof target.constructor &&
            target.constructor !== Object) {
        c = Object.create(target.constructor.prototype);
        keys = Object.keys(target);
        for (l = keys.length, i = 0; i < l; i += 1) {
            property = keys[i];
            if (target[property] instanceof HTMLCanvasElement) {
                // tag canvas elements as being shared,
                // so the next time when rerendering a Morph
                // instead of recycling the shared canvas a
                // new unshared one get created
                // see newCanvas() function
                target[property].dataset.morphicShare = 'true';
            }
            c[property] = target[property];
        }
    } else {
        c = {};
        for (property in target) {
            c[property] = target[property];
        }
    }
    return c;
}

export function embedMetadataPNG(aCanvas, aString) {
    var embedTag = MorphicPreferences.pngPayloadMarker,
        crc32 = (str, crc) => {
            let table = [...Array(256).keys()].map(it =>
                [...Array(8)].reduce((cc) =>
                (cc & 1) ? (0xedb88320 ^ (cc >>> 1)) : (cc >>> 1), it)
                );
            crc = [...str].reduce(
                (crc, ch) => (crc >>> 8) ^ table[(crc ^ ch.charCodeAt(0)) & 0xff],
                (crc ? crc = 0 : crc) ^ (-1) // (crc ||= 0) ^ (-1)
            );
            return ( crc ^ (-1) ) >>> 0;
        },
        arr2Str = (arr) =>
            arr.reduce((res, byte) => res + String.fromCharCode(byte), ''),
        int2BStr = (val) =>
            arr2Str(Array.from(new Uint8Array(new Uint32Array( [val] ).buffer)).reverse()),
        buildChunk = (data) => {
            let res = "iTXt" + data;
            return int2BStr(data.length) + res + int2BStr(crc32(res));
        },
        parts = aCanvas.toDataURL("image/png").split(","),
        bPart = atob(parts[1]).split(""),
        newChunk = buildChunk(
            "Snap!_SRC\0\0\0\0\0" +
            embedTag +
            encodeURIComponent(aString) +
            embedTag
        );
    try {
        bPart = bPart.slice(0, -12).concat( newChunk.split(""), bPart.slice( -12));
        parts[1] = btoa(bPart.join(""));
    } catch (err) {
        console.log(err);
    }
    return parts.join(',');
}