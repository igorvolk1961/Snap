// Global settings /////////////////////////////////////////////////////

/*global modules, contains, SpriteMorph, isNil*/

/*jshint esversion: 6*/

// Global stuff

modules.locale = '2026-February-27';

var Localizer;
var SnapTranslator = new Localizer();

function localize(string) {
    return SnapTranslator.translate(string);
}

// wrapping a string inside an Array supports lazy translation

function display(data) {
    if (isNil(data)) {
        return '';
    }
    if (data instanceof Array && !isNil(data[0])) {
        return '«' + localize(data[0].toString()) + '»';
    }
    if (data.toString) {
        return data.toString();
    }
    return '';
}

function option(data) {
    return data instanceof Array ? data[0] : data;
}
