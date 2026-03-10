// ThreadManager ///////////////////////////////////////////////////////

function ThreadManager() {
    this.processes = [];
    this.halos = [];
    this.wantsToPause = false; // single stepping support
}

ThreadManager.prototype.pauseCustomHatBlocks = false;
ThreadManager.prototype.disableClickToRun = false;
ThreadManager.prototype.afterglow = 5;

ThreadManager.prototype.toggleProcess = function (block, receiver) {
    if (this.disableClickToRun) {
        return;
    }
    var active = this.findProcess(block, receiver);
    if (active) {
        active.stop();
    } else {
        return this.startProcess(
            block,
            receiver,
            null,
            null,
            null,
            true, // isClicked
            null,
            null,
            this.clickFrameFor(block) // for upvars declared inside hat blocks
        );
    }
};

ThreadManager.prototype.startProcess = function (
    block,
    receiver,
    isThreadSafe,
    exportResult, // bool
    callback,
    isClicked,
    rightAway,
    atomic, // special option used (only) for "onStop" scripts
    variables, // optional variable frame, used for WHEN hats
    noHalo,
    genericCondition,
    silentVars // for dynamic, user-scripted widgets, ignores missing variables
) {
    var top = block.topBlock(),
        active = this.findProcess(top, receiver),
        newProc;
    if (active) {
        if (isThreadSafe) {
            return active;
        }
        active.stop();
        active.canBroadcast = true; // broadcasts to fire despite reentrancy
        this.removeTerminatedProcesses();
    }
    newProc = new Process(top, receiver, callback, isClicked);
    newProc.exportResult = exportResult;
    newProc.isClicked = isClicked || false;
    newProc.isAtomic = atomic || false;
    newProc.isGenericCondition = genericCondition || false;
    newProc.isSilentVar = silentVars || false;

    // in case an optional variable frame has been passed,
    // copy it into the new outer context.
    // Relevance: When a predicate inside a generic WHEN hat block
    // publishes an upvar, this code makes the upvar accessible
    // to the script attached to the WHEN hat
    if (variables instanceof VariableFrame) {
        Object.keys(variables.vars).forEach(vName =>
            newProc.context.outerContext.variables.vars[vName] =
                variables.vars[vName]
        );
    }

    // in case the optional variable frame is an InputList,
    // evaluate all inputs and then copy them into the new
    // outer context
    else if (variables instanceof InputList) {
        newProc.pushContext(variables);
    }

    // show a highlight around the running stack
    if (!noHalo) {
        this.highlight(newProc);
    }

    this.processes.push(newProc);
    if (rightAway) {
        newProc.runStep();
    }
    return newProc;
};

ThreadManager.prototype.highlight = function (aProcess, adjustCount = 0) {
    // show a highlight around the running stack
    // if there are more than one active processes
    // for a block, display the thread count
    // next to it
    var top = aProcess.topBlock,
        glow = top.getHighlight();
    if (glow) {
        glow.threadCount = this.processesForBlock(top).length + 1 + adjustCount;
        glow.updateReadout();
    } else if (aProcess.isRunning()) {
        top.addHighlight();
    }
    aProcess.wantsHalo = false;
};

ThreadManager.prototype.stopAll = function (excpt) {
    // excpt is optional
    this.processes.forEach(proc => {
        if (proc !== excpt) {
            proc.stop();
        }
    });
};

ThreadManager.prototype.stopAllForReceiver = function (rcvr, excpt) {
    // excpt is optional
    this.processes.forEach(proc => {
        if (proc.homeContext.receiver === rcvr && proc !== excpt) {
            proc.stop();
            if (rcvr.isTemporary) {
                proc.isDead = true;
            }
        }
    });
};

ThreadManager.prototype.stopAllForBlock = function (aTopBlock) {
    this.processesForBlock(aTopBlock, true).forEach(proc =>
        proc.stop()
    );
};

ThreadManager.prototype.stopProcess = function (block, receiver) {
    var active = this.findProcess(block, receiver);
    if (active) {
        active.stop();
    }
};

ThreadManager.prototype.pauseAll = function (stage) {
    this.processes.forEach(proc => proc.pause());
    if (stage) {
        stage.pauseAllActiveSounds();
    }
};

ThreadManager.prototype.isPaused = function () {
    return detect(
        this.processes,
        proc => proc.isPaused
    ) !== null;
};

ThreadManager.prototype.resumeAll = function (stage) {
    this.processes.forEach(proc => proc.resume());
    if (stage) {
        stage.resumeAllActiveSounds();
    }
};

ThreadManager.prototype.step = function (skipAnimations) {
    // run each process until it gives up control, skipping processes
    // for sprites that are currently picked up, then filter out any
    // processes that have been terminated.
    // answer <true> if any process is animated or none are left

    var animating = false,
        skipped = 0,
        isInterrupted;
    if (Process.prototype.enableSingleStepping) {
        this.processes.forEach(proc => {
            if (proc.isInterrupted) {
                if (proc.wantsHalo) { this.highlight(proc, -1); }
                proc.runStep();
                isInterrupted = true;
            } else {
                proc.lastYield = Date.now();
            }
        });
        this.wantsToPause = (Process.prototype.flashTime > 0.5);
        if (isInterrupted) {
            if (this.wantsToPause) {
                this.pauseAll();
            }
            return true;
        }
    }

    this.processes.forEach(proc => {
        if (proc.isAnimated && skipAnimations) {
            skipped += 1;
        } else if (!proc.homeContext.receiver?.isPickedUp() && !proc.isDead) {
            if (proc.wantsHalo) { this.highlight(proc, -1); }
            proc.runStep();
            animating = animating || proc.isAnimated;
        }
    });
    this.removeTerminatedProcesses();
    return animating || (this.processes.length - skipped < 1);
};

ThreadManager.prototype.removeTerminatedProcesses = function () {
    // and un-highlight their scripts
    var remaining = [],
        count;
    this.processes.forEach(proc => {
        var result,
            glow;
        if ((!proc.isRunning() && !proc.errorFlag) || proc.isDead) {
            if (proc.topBlock instanceof BlockMorph) {
                proc.unflash();
                // adjust the thread count indicator, if any
                count = this.processesForBlock(proc.topBlock).length;
                if (count) {
                    glow = proc.topBlock.getHighlight() ||
                        proc.topBlock.addHighlight();
                    glow.threadCount = count;
                    glow.updateReadout();
                } else {
                    // afterglow the script for a couple of frames
                    // was: proc.topBlock.removeHighlight();
                    if (!proc.isGenericCondition ||
                        proc.hasFiredGenericCondition
                    ) {
                        if (proc.hasFiredGenericCondition &&
                            !proc.topBlock.getHighlight()
                        ) {
                            proc.topBlock.addHighlight();
                        }
                        proc.topBlock.afterglow = this.afterglow;
                        if (!this.halos.includes(proc.topBlock)) {
                            this.halos.push(proc.topBlock);
                        }
                    }
                }
            }
            if (proc.prompter) {
                proc.prompter.destroy();
                if (proc.homeContext.receiver.stopTalking) {
                    proc.homeContext.receiver.stopTalking();
                }
            }
            if (proc.topBlock instanceof ReporterBlockMorph ||
                    proc.isShowingResult || proc.exportResult) {
                result = proc.homeContext.inputs[0];
                if (proc.onComplete instanceof Function) {
                    proc.onComplete(result);
                } else {
                    if (result instanceof List) {
                        if (result.isADT()) {
                            // compute the ADT's dynamic view
                            proc.pushContext();
                            proc.homeContext.inputs.pop();
                            proc.evaluate(
                                proc.reportListItem('_morph', result)
                            );
                            remaining.push(proc);
                        } else {
                            proc.topBlock.showBubble(
                                result.isTable() ?
                                        new TableFrameMorph(
                                            new TableMorph(result)
                                        )
                                        : new ListWatcherMorph(result),
                                proc.exportResult,
                                proc.receiver
                            );
                        }
                    } else {
                        proc.topBlock.showBubble(
                            result,
                            proc.exportResult,
                            proc.receiver
                        );
                    }
                }
            } else if (proc.onComplete instanceof Function) {
                proc.onComplete(proc.homeContext.inputs[0]);
            }
        } else {
            remaining.push(proc);
        }
    });
    this.processes = remaining;
};

ThreadManager.prototype.stepHalos = function () {
    var remaining = [];
    this.halos.forEach(block => {
        block.afterglow -= 1;
        if (block.afterglow < 1) {
            block.removeHighlight();
        } else {
            remaining.push(block);
        }
    });
    this.halos = remaining;
};

ThreadManager.prototype.findProcess = function (block, receiver) {
    var top = block.topBlock();
    return detect(
        this.processes,
        each => each.topBlock === top && (each.receiver === receiver)
    );
};

ThreadManager.prototype.processesForBlock = function (block, only) {
    var top = only ? block : block.topBlock();
    return this.processes.filter(each =>
        each.topBlock === top &&
            each.isRunning() &&
                !each.isDead
    );
};

ThreadManager.prototype.toggleSingleStepping = function () {
    Process.prototype.enableSingleStepping =
        !Process.prototype.enableSingleStepping;
    if (!Process.prototype.enableSingleStepping) {
        this.processes.forEach(proc => {
            if (!proc.isPaused) {
                proc.unflash();
            }
        });
    }
};

ThreadManager.prototype.clickFrameFor = function (block) {
    // private - answer a variable frame or null containing upvar declarations
    // in certain hat blocks if the user manually clicks on them
    var name, frame;
    if (block instanceof HatBlockMorph) {
        if (block.selector === 'receiveKey' ||
                block.selector === 'receiveMessage') {
            name = block.inputs()[1].evaluate()[0];
            if (name) {
                frame = new VariableFrame();
                frame.addVar(name, '');
                return frame;
            }
        }
    }
    return null;
};
