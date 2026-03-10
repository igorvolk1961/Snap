// InputList ////////////////////////////////////////////////////////////////

function InputList(block, names = []) {
    this.block = block;
    this.names = names;
    this.selector = 'mergeVariables';
}

InputList.prototype.inputs = function () {
    return this.block.inputs();
};
