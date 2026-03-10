// List ////////////////////////////////////////////////////////////////

/*
    I am a dynamic array data structure for SNAP!
    My index starts with 1

    I am a "smart" hybrid list, because I can be used as both a linked
    list and as a dynamic array

    public interface:

    setters (linked):
    -----------------
    cons                    - answer a new list with the given item in front
    cdr                     - answer all but the first element

    setters (arrayed):
    ------------------
    add(element, index)     - insert the element before the given slot,
    put(element, index)     - overwrite the element at the given slot
    remove(index)           - remove the given slot, shortening the list
    clear()                 - remove all elements

    getters (all hybrid):
    ---------------------
    length()                - number of slots
    at(index)               - element present in specified slot
    contains(element)       - <bool>
    isEmpty()               - <bool>
    indexOf(element)        - index of element's first occurrence, 0 if none

    conversion:
    -----------
    asArray()               - answer me as JavaScript array, convert to arrayed
    itemsArray()            - answer a JavaScript array shallow copy of myself
    asText()                - answer my elements (recursively) concatenated
    asCSV()                 - answer a csv-formatted String of myself
    asJSON()                - answer a json-formatted String of myself

    utility:
    ---------
    map(callback)           - answer an arrayed copy applying a JS func to all
    deepMap(callback)       - same as map for all atomic elements

    matrix ops (arrayed)
    --------------------
    size()                  - count the number of all atomic elements
    rank()                  - answer the number of my dimensions
    shape()                 - answer a list of the max size for each dimension
    width()                 - answer the maximum length of my columns, if any
    flatten()               - answer a concatenated list of columns and atoms
    ravel()                 - answer a flat list of all atoms in all sublists
    columns()               - answer a 2D list with rows turned into columns
    transpose()             - answer the matrix transpose over all dimensions
    reversed()              - answer a reversed shallow copy of the list
    ssum()                  - answer the sum of all number leafs
    reshape()               - answer a new list formatted to the given dimensions.
    crossproduct()          - answer a new list of all possible sublist tuples
    query()                 - answer a part of a list or multidimensionel struct
    slice()                 - same as query() turning negative indices into slices

    analysis:
    ---------
    distribution()          - answer the occurrence count for each element

*/

// List instance creation:

function List(array) {
    this.type = null; // for UI lists, such as costumes, sounds, sprites
    this.contents = array || [];
    this.first = null;
    this.rest = null;
    this.isLinked = false;
    this.lastChanged = Date.now();
}

// List global preferences

List.prototype.enableTables = true;
List.prototype.enableWrapping = false;

// List printing

List.prototype.toString = function () {
    return 'a List [' + this.length() + ' elements]';
};

// List updating:

List.prototype.changed = function () {
    this.lastChanged = Date.now();
};

// Linked List ops:

List.prototype.cons = function (car, cdr) {
    var answer = new List();
    if (!(cdr instanceof List || isNil(cdr))) {
        throw new Error("cdr isn't a list: " + cdr);
    }
    answer.first = isNil(car) ? null : car;
    answer.rest = cdr || null;
    answer.isLinked = true;
    return answer;
};

List.prototype.cdr = function () {
    var result, i;
    if (this.isLinked) {
        return this.rest || new List();
    }
    if (this.contents.length < 2) {
        return new List();
    }

    result = new List();
    for (i = this.contents.length; i > 1; i -= 1) {
        result = this.cons(this.at(i), result);
    }
    return result;
};

// List array setters:

List.prototype.add = function (element, index) {
    // insert the element before the given slot index,
    // if no index is specifed, append the element
    var idx = isNil(index) ? this.length() + 1 : this.wrapIndex(index),
        obj = isNil(element) ? null : element;

    this.becomeArray();
    this.contents.splice(idx - 1, 0, obj);
    this.changed();
};

List.prototype.put = function (element, index) {
    // exchange the element at the given slot for another
    var idx = this.wrapIndex(index),
        data = element === 0 ? 0
            : element === false ? false
                    : element || null;

    this.becomeArray();
    if (idx < 1 || idx > this.contents.length) {
        return;
    }
    this.contents[idx - 1] = data;
    this.changed();
};

List.prototype.remove = function (index) {
    // remove the given slot, shortening the list
    this.becomeArray();
    this.contents.splice(this.wrapIndex(index) - 1, 1);
    this.changed();
};

List.prototype.clear = function () {
    this.contents = [];
    this.first = null;
    this.rest = null;
    this.isLinked = false;
    this.changed();
};

// List utilities

List.prototype.map = function (callback) {
    return new List(
        this.itemsArray().map(callback)
    );
};

List.prototype.deepMap = function (callback) {
    return this.map(item => item instanceof List ?
        item.deepMap(callback)
            : callback(item));
};

List.prototype.wrapIndex = function (num) {
    var idx = Math.round(+num || 0),
        mod = (a, b) => ((+a % +b) + (+b)) % +b;
    return this.enableWrapping ?
        mod(idx - 1, this.length()) + 1
        : idx;
};

// List getters (all hybrid):

List.prototype.length = function () {
    if (this.isLinked) {
        var pair = this,
            result = 0;
        while (pair && pair.isLinked) {
            result += 1;
            pair = pair.rest;
        }
        return result + (pair ? pair.contents.length : 0);
    }
    return this.contents.length;
};

List.prototype.at = function (index) {
    var value,
        idx = this.wrapIndex(index),
        pair = this;
    while (pair.isLinked) {
        if (idx > 1) {
            pair = pair.rest;
            idx -= 1;
        } else {
            return idx < 1 ? '' : pair.first;
        }
    }
    value = pair.contents[idx - 1];
    return isNil(value) ? '' : value;
};

List.prototype.contains = function (element) {
    var pair = this;
    while (pair.isLinked) {
        if (snapEquals(pair.first, element)) {
            return true;
        }
        pair = pair.rest;
    }
    // in case I'm arrayed
    return pair.contents.some(any => snapEquals(any, element));
};

List.prototype.isEmpty = function () {
    if (this.isLinked) {
        return isNil(this.first);
    }
    return !this.contents.length;
};

List.prototype.indexOf = function (element) {
    var pair = this,
        idx = 1,
        i, len;
    while (pair.isLinked) {
        if (snapEquals(pair.first, element)) {
            return idx;
        }
        pair = pair.rest;
        idx += 1;
    }
    // in case I'm arrayed
    len = pair.contents.length;
    for (i = 0; i < len; i += 1) {
        if (snapEquals(pair.contents[i], element)) {
            return idx + i;
        }
    }
    return 0;
};

// List key-value accessing (experimental in v8.1):

List.prototype.lookup = function (key, ifNone = '') {
    // look up the value of a given key, return optional ifNone value,
    // which can also be a niladic callback, or an empty string
    var rec, parent;
    if (parseFloat(key) === +key) { // treat as numerical index
        return this.at(key);
    }
    rec = this.itemsArray().find(elem => elem instanceof List &&
        elem.length() > 0 &&
        snapEquals(elem.at(1), key));
    if (rec) {
        return rec.length() > 2 ? rec.cdr() : rec.at(2);
    }
    if (snapEquals(key, '...')) {
        if (typeof ifNone === 'function') {
            return ifNone();
        }
        return ifNone;
    }
    parent = this.lookup('...');
    if (parent instanceof List) {
        return parent.lookup(key, ifNone);
    } else if (isSnapObject(parent)) {
        Process.prototype.assertAlive(parent);
        return parent.variables.getVar(key);
    }
    return typeof ifNone === 'function' ? ifNone() : ifNone;
};

List.prototype.hasKey = function (key) {
    // look up if the given key is present and not inherited
    var rec;
    if (parseFloat(key) === +key) { // treat as numerical index
        return true;
    }
    rec = this.itemsArray().find(elem => elem instanceof List &&
        elem.length() > 0 &&
        snapEquals(elem.at(1), key));
    return !isNil(rec);
};

List.prototype.bind = function (key, value) {
    if (parseFloat(key) === +key) { // treat as numerical index
        return this.put(value, key);
    }
    if (key instanceof List) {
        return; // cannot use lists as key because of hyperization
    }
    this.add(new List([key, value]), this.forget(key) + 1);
};

List.prototype.forget = function (key) {
    // remove all records indicated by the key
    // and return the index of the first match, if any
    var idx = 0,
        match = this.length(),
        query = rec =>
            snapEquals(rec, key) || (
                rec instanceof List &&
                rec.length() === 2 &&
                snapEquals(rec.at(1), key)
            );

    if (parseFloat(key) === +key) { // treat as numerical index
        this.remove(key);
        return key;
    }
    while (idx > -1) {
        idx = this.itemsArray().findIndex(query);
        if (idx > -1) {
            match = Math.min(match, idx);
            this.remove(idx + 1);
        }
    }
    return match;
};

// List table (2D) accessing (for table morph widget):

List.prototype.isTable = function () {
    return this.enableTables && (this.length() > 100 || this.cols() > 1);
};

List.prototype.isADT = function () {
    return this.lookup('_morph') instanceof Context;
};

List.prototype.get = function (col, row) {
    var r, len, cols;
    if (!col) {
        if (!row) {return [this.length()]; }
        if (row > this.rows()) {return null; }
        return this.rowName(row);
    } else if (!row) {
        if (this.cols() === 1) {return localize('items'); }
        return this.colName(col);
    }
    r = this.at(row);

    // encode "orphaned" as arrays and overshooting ones as Variables
    if (r instanceof List) {
        len = r.length();
        cols = this.cols();
        if (col > len) {
            return null;
        } else if (cols === 1 && len > 1) {
            return [r];
        } else if (col >= cols && len > cols) { // overshooting
            return new Variable(r.at(col));
        }
        return r.at(col);
    }
    if (col === 1 && row <= this.rows()) {
        return [r];
    }
    return null;
};

List.prototype.rows = function () {
    return this.length();
};

List.prototype.cols = function () {
    // scan the first 10 rows for the maximun width
    var len = Math.min(10, this.length()),
        count = 1,
        r, i;

    for (i = 1; i <= len; i += 1) {
        r = this.at(i);
        if (r instanceof List) {
            count = Math.max(count, r.length());
        }
    }
    return count;
};

List.prototype.colName = function (col) {
    if (col > this.cols()) {return null; }
    return String.fromCharCode(64 + ((col % 26) || 26)).repeat(
        Math.floor((col - 1) / 26) + 1
    );
};

List.prototype.rowName = function (row) {
    return row;
};

List.prototype.columnNames = function () {
    return [];
};

List.prototype.recordNames = function () {
    return [];
};

List.prototype.version = function (startRow, rows, startCol, cols) {
    var l = Math.min(startRow + rows, this.length()),
        v = this.lastChanged,
        r,
        i;
    for (i = startRow; i <= l; i += 1) {
        r = this.at(i);
        if (r instanceof Costume) {
            v = Math.max(v, r.version);
        } else if (r instanceof List) {
            v = Math.max(v, r.version(startCol, cols));
        } else {
            v = Math.max(v, r.lastChanged ? r.lastChanged : 0);
        }
    }
    return v;
};

// List matrix operations and utilities

List.prototype.query = function (indices) {
    // assumes a 2D argument list where each slot represents
    // the indices to select from a dimension
    // e.g. [rows, columns, planes]
    var first, rank, dim, select;
    if (indices.isEmpty()) {
        return this.map(e => e);
    }
    rank = indices.quickRank();
    if (rank === 1) {
        return indices.map(i => this.lookup(i));
    }
    if (rank > 2) {
        return indices.map(i => this.query(i));
    }
    dim = indices.length();
    if (dim > 10) {
        throw new Error('too many dimensions (' + dim + ')?');
    }
    first = indices.at(1);
    if (first instanceof List) {
        select = first.isEmpty() ?
            this.range(1, this.length())
                : first;
    } else {
        select = new List([first]);
    }
    return select.map(i => this.lookup(i)).map(e => {
        let rest = indices.cdr();
        return e instanceof List ? e.query(rest)
            : (rest.isEmpty() ? e
                : new List([e]).query(rest));
    });
};

List.prototype.slice = function (indices) {
    // EXPERIMENTAL - NOT IN USE.
    // assumes a 2D argument list where each slot represents
    // the indices to select from a dimension
    // e.g. [rows, columns, planes]
    //
    // slicing spec:
    // positive integers represent single indices,
    // negative integes and zero represent slices starting at the
    // index following the last specified positive integer up to / down to
    // my length offset by the negative / zero integer
    //
    // Currently unused and NOT part of the ITEM OF primitivie in
    // production Snap, because negative indices are used in exercises and
    // curriculum activities relying on them returning zero / empty values
    // rather than wrapped ones, e.g. when creating a "reverb" or "echo"
    // effect from sound samples.
    //
    // to be revisited in the future, perhaps as seperate primitive.
    // -Jens

    var first, select;
    if (indices.isEmpty()) {
        return this.map(e => e);
    }
    if (indices.rank() === 1) {
        return this.rangify(indices).map(i => this.at(i));
    }
    first = indices.at(1);
    if (first instanceof List) {
        select = first.isEmpty() ?
            this.range(1, this.length())
                : this.rangify(first);
    } else {
        select = this.rangify(new List([first]));
    }
    return select.map(i => this.at(i)).map(
            e => e instanceof List? e.slice(indices.cdr()) : e
    );
};

List.prototype.rangify = function (indices) {
    // EXPERIMENTAL - NOT IN USE.
    // private - answer a list of indices with zero and negative integers
    // replaced by slices of consecutive indices ranging from the next
    // index following the last specified single index up / down to
    // my length offset by the negative / zero index.
    var result = [],
        len = this.length(),
        current = 0,
        start, end;
    indices.itemsArray().forEach(idx => {
        idx = +idx;
        if (idx > 0) {
            result.push(idx);
            current = idx;
        } else {
            end = len + idx;
            if (current !== end) {
                start = current < end ? current + 1 : current - 1;
                this.range(start, end).itemsArray().forEach(
                    num => result.push(num)
                );
            }
        }
    });
    return new List(result);
};

List.prototype.range = function (start, end) {
    // private - answer a list of integers from start to the given end
    return new List([...Array(Math.abs(end - start) + 1)].map((e, i) =>
        start < end ? start + i : start - i
    ));
};

List.prototype.items = function (indices) {
    // deprecated. Same as query() above, except in reverse order.
    // e.g. [planes, columns, rows]

    // This. This is it. The pinnacle of my programmer's life.
    // After days of roaming about my house and garden,
    // of taking showers and rummaging through the fridge,
    // of strumming the charango and the five ukuleles
    // sitting next to my laptop on my desk,
    // and of letting my mind wander far and wide,
    // to come up with this design, always thinking
    // "What would Brian do?".
    // And look, Ma, it's turned out all beautiful! -jens

    return makeSelector(
        this.rank(),
        indices.cdr(),
        makeLeafSelector(indices.at(1))
    )(this);

    function makeSelector(rank, indices, next) {
        if (rank === 1) {
            return next;
        }
        return makeSelector(
            rank - 1,
            indices.cdr(),
            makeBranch(
                indices.at(1) || new List(),
                next
            )
        );
    }

    function makeBranch(indices, next) {
        return function(data) {
            if (indices.isEmpty()) {
                return data.map(item => next(item));
            }
            return indices.map(idx => next(data.at(idx)));
        };
    }

    function makeLeafSelector(indices) {
        return function (data) {
            if (indices.isEmpty()) {
                return data.map(item => item);
            }
            return indices.map(idx => data.at(idx));
        };
    }
};

List.prototype.size = function () {
    // count the number of all atomic elements
    var count = 0;
    this.deepMap(() => count += 1);
    return count;
};

List.prototype.ravel = function () {
    // answer a flat list containing all atomic elements in all sublists
    var all = [];
    this.deepMap(atom => all.push(atom));
    return new List(all);
};

List.prototype.ssum = function () {
    // answer the sum of all number leafs
    var ss = 0;
    this.deepMap(leaf => ss += (+leaf || 0));
    return ss;
};

List.prototype.rank = function () {
    // answer the number of my dimensions
    // traverse the whole structure for irregularly shaped nested lists
    var rank = 1,
        len = this.length(),
        item, i;

    for (i = 1; i <= len; i += 1) {
        item = this.at(i);
        if (item instanceof List) {
            rank = Math.max(rank, 1 + item.rank());
        }
    }
    return rank;
};

List.prototype.quickRank = function () {
    // answer the number of my dimensions
    // only look at the first item of each dimension,
    // assuming regularly shaped nested lists
    var item = this.at(1);
    return item instanceof List ? item.quickRank() + 1 : 1;
};

List.prototype.firstAtom = function () {
    // answer the first non-list value in my sublists,
    // only look at the first item of each dimension,
    // assuming regularly shaped nested lists
    var item = this.at(1);
    return item instanceof List ? item.firstAtom() : item;
};

List.prototype.shape = function () {
    // answer a list of the maximum size for each dimension
    var dim,
        rank = this.rank(),
        shp = new List([this.length()]),
        max, items, i, len;
    for (dim = 2; dim <= rank; dim += 1) {
        max = 0;
        items = this.getDimension(dim);
        len = items.length();
        for (i = 1; i <= len; i += 1) {
            max = Math.max(max, items.at(i).length());
        }
        shp.add(max);
    }
    return shp;
};

List.prototype.quickShape = function () {
    // answer a list of each dimension's size
    // only look at the first item of each dimension,
    // assuming regularly shaped nested lists
    var shp = [],
        item = this;
    while (item instanceof List) {
        shp.push(item.length());
        item = item.at(1);
    }
    return new List(shp);
};

List.prototype.getDimension = function (rank = 0) {
    // private - answer a list of all elements of the specified rank
    if (rank < 1) {return new List(); }
    if (rank === 1) {
        return this.map(item => item);
    }
    if (rank === 2) {
        return new List(this.itemsArray().filter(item => item instanceof List));
    }
    return new List(
        this.getDimension(rank - 1).flatten().itemsArray().filter(
            value => value instanceof List
        )
    );
};

List.prototype.width = function () {
    // private - answer the maximum length of my direct sub-lists (columns),
    // if any
    var i, item,
        width = 0,
        len = this.length();
    for (i = 1; i <= len; i += 1) {
        item = this.at(i);
        width = Math.max(width, item instanceof List ? item.length() : 0);
    }
    return width;
};

List.prototype.flatten = function () {
    // answer a new list that concatenates my direct sublists (columns)
    // and atomic elements
    var flat = [];
    this.itemsArray().forEach(item => {
        if (item instanceof List) {
            item.itemsArray().forEach(value => flat.push(value));
        } else {
            flat.push(item);
        }
    });
    return new List(flat);
};

List.prototype.transpose = function () {
    if (this.quickRank() > 2) {
        return this.strideTranspose();
    }
    return this.columns();
};

List.prototype.columns = function () {
    // answer a 2D list where each item has turned into a row,
    // convert atomic items into lists,
    // fill ragged columns with atomic values, if any, or empty cells

    var col, src, i,
        width = Math.max(this.width(), 1),
        table = [];

    // convert atomic items into rows
    src = this.map(row =>
        row instanceof List ? row : new List(new Array(width).fill(row))
    );

    // define the mapper function
    col = (tab, c) => tab.map(row => row.at(c));

    // create the transform
    for (i = 1; i <= width; i += 1) {
        table.push(col(src, i));
    }
    return new List(table);
};

List.prototype.reshape = function (dimensions) {
    // answer a new list formatted to fit the given dimensions.
    // truncate excess elements, if any.
    // pad with (repetitions of) existing elements
    var src = this.ravel().itemsArray(),
        dim = this.fillDimensionsFor(dimensions, src.length),
        i = 0,
        size, trg;

    // if no dimensions, report a scalar
    if (dim.isEmpty()) {return src[0]; }

    size = Math.ceil(
        dim.itemsArray().reduce((a, b) => Math.ceil(a) * Math.ceil(b))
    );
    if (size === Infinity) {return new List(); }

    // make sure the items count matches the specified target dimensions
    if (size < src.length) {
        // truncate excess elements from the source
        trg = src.slice(0, size);
    } else {
        if (size > src.length && dim.length() > 2 && size > 1000000) {
            // limit usage of reshape to grow to a maximum size of 1MM rows
            // in higher dimensions to prevent accidental dimension overflow
            throw new Error('exceeding the size limit for reshape');
        }
        // pad the source by repeating its existing elements
        trg = src.slice();
        while (trg.length < size) {
            if (i >= src.length) {
                i = 0;
            }
            trg.push(src[i]);
            i += 1;
        }
    }

    // fold the doctored source into the specified dimensions
    return new List(trg).folded(dim);
};

List.prototype.fillDimensionsFor = function (dimensions, leafCount) {
    // private - answer a copy of the dimensions list with all zeroish
    // values adjusted to accomodate the given overall leaf count from
    // left to right, e.g. for leaf count of 10 the given dimensions
    // (0,3) become (4,3)
    var product, factor,
        already = -1;
    if (dimensions.contains(0) ||
        dimensions.contains('') ||
        dimensions.contains(false)
    ) {
        product = dimensions.itemsArray().reduce((a, b) =>
            Math.max(a, 1) * Math.max(b, 1));
        factor = Math.ceil(leafCount / Math.max(product, 1));
        return dimensions.map(each =>
            each ? each : (already++ ? factor : 1));
    }
    return dimensions;
};

List.prototype.folded = function (dimensions) {
    // private
    var len = dimensions.length(),
        trg = this,
        i;
    if (len < 2) {
        return this.map(e => e);
    }
    for (i = len; i > 1; i -= 1) {
        trg = trg.asChunksOf(Math.ceil(dimensions.at(i)));
    }
    return trg;
};

List.prototype.asChunksOf = function (size) {
    // private
    var trg = new List(),
        len = this.length(),
        sub, i;
    for (i = 0; i < len; i += 1) {
        if (i % size === 0) {
            sub = new List();
            trg.add(sub);
        }
        sub.add(this.at(i + 1));
    }
    return trg;
};

List.prototype.crossproduct = function () {
    // expects myself to be a list of lists.
    // answers a new list of all possible tuples
    // with one item from each of my sublists
    var result = new List(),
        len = this.length(),
        lengths = this.map(each => each.length()),
        size = lengths.itemsArray().reduce((a, b) => a * b),
        i, k, row, factor;

    // limit crossproduct to a maximum size of 1MM rows
    // to guard against accidental memory overflows in Chrome
    if (size > 1000000) {
        throw new Error('exceeding the size limit for cross product');
    }

    for (i = 1; i <= size; i += 1) {
        row = new List();
        factor = 1;
        for (k = 1; k <= len; k += 1) {
            row.add(
                this.at(k).at(
                    ((Math.ceil(i / ((size / lengths.at(k)) * factor)) - 1) %
                        lengths.at(k)) + 1
                )
            );
            factor /= lengths.at(k);
        }
        result.add(row);
    }
    return result;
};

List.prototype.strideTranspose = function () {
    // private - transpose a matric of rank > 2
    // thanks, Brian!
    var oldShape = this.shape(),
        newShape = oldShape.reversed(),
        oldSizes = new List([1]),
        newSizes = new List([1]),
        oldFlat = this.ravel(),
        newFlat = new List(new Array(oldFlat.length())),
        product = 1,
        i;

    function newIndex(old, os, ns) {
        var foo;
        if (os.isEmpty()) {
            return 0;
        }
        foo = Math.floor(old / ns.at(1));
        return foo * os.at(1) + newIndex(
            old % ns.at(1),
            os.cdr(),
            ns.cdr()
        );
    }

    for (i = oldShape.length(); i > 1; i -= 1) {
        product *= oldShape.at(i);
        newSizes.add(product, 1);
    }
    product = 1;
    for (i = 1; i <= oldShape.length() - 1; i += 1) {
        product *= oldShape.at(i);
        oldSizes.add(product);
    }
    for (i = 1; i <= oldFlat.length(); i += 1) {
        newFlat.put(
            oldFlat.at(i),
            newIndex(i-1, oldSizes, newSizes)+1
        );
    }
    return newFlat.reshape(newShape);
};

List.prototype.reversed = function () {
    // only for arrayed lists
    return new List(this.itemsArray().slice().reverse());
};

// List analysis

List.prototype.distribution = function () {
    // return a table representing a dictionary indicating the occurrence count
    // of each unique elements
    // note: for compound data this method uses identity rather than equality
    var dict = new Map(),
        data = this.itemsArray(),
        len = data.length,
        isNum = thing => parseFloat(thing) === +thing,
        item, i;
    for (i = 0; i < len; i += 1) {
        item = isNum(data[i]) ? data[i].toString() : data[i];
        if (dict.has(item)) {
            dict.set(item, dict.get(item) + 1);
        } else {
            dict.set(item, 1);
        }
    }
    return new List([...dict].sort((a, b) => b[1] - a[1])
        .map(pair => new List(pair))
    );
};

// List conversion:

List.prototype.asArray = function () {
    // for use in the evaluator
    this.becomeArray();
    return this.contents;
};

List.prototype.itemsArray = function () {
    // answer an array containing my elements
    // don't convert linked lists to arrays
    if (this.isLinked) {
        var next = this,
            result = [],
            i;
        while (next && next.isLinked) {
            result.push(next.first);
            next = next.rest;
        }
        if (next) {
            for (i = 1; i <= next.contents.length; i += 1) {
                result.push(next.at(i));
            }
        }
        return result;
    }
    return this.contents;
};

List.prototype.asText = function () {
    var result = '',
        length,
        element,
        pair = this,
        i;
    while (pair.isLinked) {
        element = pair.first;
        if (element instanceof List) {
            result = result.concat(element.asText());
        } else {
            element = isNil(element) ? '' : element.toString();
            result = result.concat(element);
        }
        pair = pair.rest;
    }
    length = pair.length();
    for (i = 1; i <= length; i += 1) {
        element = pair.at(i);
        if (element instanceof List) {
            result = result.concat(element.asText());
        } else {
            element = isNil(element) ? '' : element.toString();
            result = result.concat(element);
        }
    }
    return result;
};

List.prototype.becomeArray = function () {
    if (this.isLinked) {
        this.contents = this.itemsArray();
        this.isLinked = false;
        this.first = null;
        this.rest = null;
    }
};

List.prototype.becomeLinked = function () {
    var i, stop, tail = this;
    if (!this.isLinked) {
        stop = this.length();
        for (i = 0; i < stop; i += 1) {
            tail.first = this.contents[i];
            if (i < stop) {
                tail.rest = new List();
                tail.isLinked = true;
                tail = tail.rest;
            }
        }
        this.contents = [];
        this.isLinked = true;
    }
};

List.prototype.asCSV = function () {
    // RFC 4180
    // Caution, no error catching!
    // this method assumes that the list.canBeCSV()

    var items = this.itemsArray(),
        rows = [];

    function encodeCell(atomicValue) {
        var string = isNil(atomicValue) ? '' : atomicValue.toString(),
            cell;
        if (string.indexOf('\"') ===  -1 &&
                (string.indexOf('\n') === -1) &&
                (string.indexOf('\,') === -1)) {
            return string;
        }
        cell = ['\"'];
        Array.from(string).forEach(letter => {
            cell.push(letter);
            if (letter === '\"') {
                cell.push(letter);
            }
        });
        cell.push('\"');
        return cell.join('');
    }

    if (items.some(any => any instanceof List)) {
        // 2-dimensional table
        items.forEach(item => {
            if (item instanceof List) {
                rows.push(item.itemsArray().map(encodeCell).join(','));
            } else {
                rows.push(encodeCell(item));
            }
        });
        return rows.join('\n');
    }
    // single row
    return items.map(encodeCell).join(',');
};

List.prototype.asJSON = function () {
    // Caution, no error catching!
    // this method assumes that the list.canBeJSON()

    function objectify(list) {
        var items = list.itemsArray(),
            obj = {};
        if (canBeObject(items)) {
            items.forEach(pair => {
                var value = pair.length() === 2 ? pair.at(2) : undefined;
                obj[pair.at(1)] = (value instanceof List ?
                    objectify(value) : value);
            });
            return obj;
        }
        return items.map(element => element instanceof List ?
            objectify(element) : numberize(element)
        );
    }

    function numberize(token) {
        if (isString(token) && parseFloat(token) === +token) {
            return +token;
        }
        return token;
    }

    function canBeObject(array) {
        // try to determine whether the contents of a list
        // might be better represented as dictionary/object
        // than as array
        var keys;
        if (array.every(
            element => element instanceof List && (element.length() === 2)
        )) {
            keys = array.map(each => each.at(1));
            return keys.every(each => isString(each) && isUniqueIn(each, keys));
        }
        return false;
    }

    function isUniqueIn(element, array) {
        return array.indexOf(element) === array.lastIndexOf(element);
    }

    return JSON.stringify(objectify(this), null, 4);
};

List.prototype.canBeTXT = function () {
    return this.itemsArray().every(item =>
        isString(item) || (typeof item === 'number')
    );
};

List.prototype.asTXT = function () {
    // Caution, no error catching!
    // this method assumes that the list.canBeTXT()
    return this.itemsArray().join('\n');
};

List.prototype.canBeWords = function (already = []) {
    return this.itemsArray().every(item =>
        isString(item) ||
        (typeof item === 'number') ||
        (item instanceof List &&
            !already.includes(item) &&
            item.canBeWords(already.concat([item]))) // detect circularity
    );
};

List.prototype.asWords = function () {
    // recursively join all leaf items with spaces between.
    // Caution, no error catching!
    // this method assumes that the list.canBeWords()
    return this.itemsArray().map(each =>
        each instanceof List ? each.asWords() : each.toString().trim()
    ).filter(word => word.length).join(' ');
};

List.prototype.asTable = function (columnNamesList) {
    // experimental - create an internal table object with a specifiable
    // list of column names to be displayed in a table view
    // currently unused - not needed except for Shriram's tables extension
    var dim = this.quickShape(),
        table = new Table(dim.at(2), dim.at(1));
    table.setRows(
        this.itemsArray().map(row => row.itemsArray()),
        columnNamesList.itemsArray()
    );
    return table;
};

// List to blocks parsing and encoding, highly experimental for v10

List.prototype.parse = function (string) {
    var stream = new ReadStream(string);
    stream.upTo('(');
    stream.skip();
    this.parseStream(stream);
};

List.prototype.parseStream = function (stream) {
    var item = '',
        quoted = false,
        ch, child;
    while (!stream.atEnd()) {
        ch = stream.next();
        if (ch === ';' && !quoted) { // comment
            stream.upTo('\n');
        } else if (ch === '(' && !quoted) {
            child = new List();
            child.parseStream(stream);
            this.add(child);
        } else if ((ch === ')' || !ch.trim().length) && !quoted) {
            if (item.length) {
                if (snapEquals(item, 'nil')) {
                    item = '';
                }
                this.add(item);
                item = '';
            }
            if (ch === ')') {
                return;
            }
        } else if (ch === '"') {
            quoted = !quoted;
            if (!quoted) {
                if (!item.length) {
                    this.add('');
                } else if (snapEquals(item, 'nil')) {
                    this.add(item);
                }
            }
        } else if (ch === '\\') {
            item += stream.next();
        } else {
            item += ch;
        }
    }
};

List.prototype.encode = function (level = 0, indent = 4) {
    var str = '(',
        len = this.length(),
        hasBranch = false,
        item,
        i;
    for (i = 1; i <= len; i += 1) {
        item = this.at(i);
        if (item instanceof List && !(item.at(1) instanceof List)) {
            hasBranch = true;
        }
        str += this.encodeItem(item, level, indent);
        if (i < len) {
            str += ' ';
        }
    }
    str += hasBranch && indent ?
        '\n' + this.indentation(level, indent) + ')'
        : ')';
    return str;
};

List.prototype.encodeItem = function (data, level = 0, indent = 4) {
    if (data instanceof List) {
        if (!(data.at(1) instanceof List) && indent) {
            return '\n' +
                this.indentation(level + 1, indent) +
                data.encode(level + 1, indent);
        }
        return data.encode(level, indent);
    }
    return isString(data) ? this.escape(data)
        : (typeof data === 'boolean' ? this.encodeBoolean(data) : data);
};

List.prototype.escape = function (string) {
    var str = '',
        quoted = false,
        len = string.length,
        i, ch;
    if (string.trim().length && 'tf'.includes(string.toLowerCase())) {
        return '\\' + string;
    } else if (snapEquals(string, 'nil')) {
        return '"' + string + '"';
    }
    for (i = 0; i < len; i += 1) {
        ch = string[i];
        if (ch === '"' || (ch === ';')) {
            ch = '\\' + ch;
        } else if (!ch.trim().length || '()'.includes(ch)) {
            if (!quoted) {
                str = '"' + str;
                quoted = true;
            }
        }
        str += ch;
    }
    return quoted ? str + '"' : str || 'nil';
};

List.prototype.encodeBoolean = function (data) {
    return (data === true) ? 't' : 'f';
};

List.prototype.indentation = function (level = 0, amount = 4) {
    return new Array(level * amount + 1).join(' ') || '';
};

// List testing

List.prototype.equalTo = function (other) {
    var myself = this, it = other, i, j, loopcount;
    if (!(other instanceof List)) {
        return false;
    }

    while (myself.isLinked && it.isLinked) {
        if (!snapEquals(myself.first, it.first)) {
            return false;
        }
        myself = myself.rest;
        it = it.rest;
    }

    if (it.isLinked) {
        i = it;
        it = myself;
        myself = i;
    }

    j = 0;
    while (myself.isLinked) {
        if (!snapEquals(myself.first, it.contents[j])) {
            return false;
        }
        myself = myself.rest;
        j += 1;
    }

    i = 0;
    if (myself.contents.length !== (it.contents.length - j)) {
        return false;
    }

    loopcount = myself.contents.length;
    while (loopcount > 0) {
        loopcount -= 1;
        if (!snapEquals(myself.contents[i], it.contents[j])) {
            return false;
        }
        i += 1;
        j += 1;
    }
    return true;
};

List.prototype.canBeCSV = function () {
    return this.itemsArray().every(value =>
        (!isNaN(+value) && typeof value !== 'boolean') ||
            isString(value) ||
            (value instanceof List && value.hasOnlyAtomicData())
    );
};

List.prototype.canBeJSON = function (already = []) {
    return this.itemsArray().every(value => !isNaN(+value) ||
        isString(value) ||
        value === true ||
        value === false ||
        (value instanceof List &&
            !already.includes(value) &&
            value.canBeJSON(already.concat([value]))) // detect circularity
    );
};

List.prototype.hasOnlyAtomicData = function () {
    return this.itemsArray().every(value =>
        (!isNaN(+value) && typeof value !== 'boolean') || isString(value)
    );
};

// List-to-block

List.prototype.blockify = function (limit = 500, count = [0]) {
    var block = SpriteMorph.prototype.blockForSelector('reportNewList'),
        slots = block.inputs()[0],
        len = this.length(),
        bool,
        i, value;

    block.isDraggable = true;
    slots.removeInput();

    // fill the slots with the data
    for (i = 0; i < len && count[0] < limit; i += 1) {
        value = this.at(i + 1);
        if (value instanceof List) {
            slots.replaceInput(
                slots.addInput(),
                value.blockify(limit, count)
            );
        } else if (typeof value === 'boolean') {
            bool = SpriteMorph.prototype.blockForSelector('reportBoolean');
            bool.inputs()[0].setContents(value);
            bool.isDraggable = true;
            slots.replaceInput(
                slots.addInput(),
                bool
            );
        } else {
            slots.addInput(value);
        }
        count[0] += 1;
    }

    slots.fixBlockColor(null, true);
    return block;
};
