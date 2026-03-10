// IDE_Morph ///////////////////////////////////////////////////////////

// I am SNAP's top-level frame, the Editor window

// IDE_Morph inherits from Morph:

IDE_Morph.prototype = new Morph();
IDE_Morph.prototype.constructor = IDE_Morph;
IDE_Morph.uber = Morph.prototype;

// IDE_Morph preferences settings and skins

IDE_Morph.prototype.isBright = false;

IDE_Morph.prototype.setDefaultDesign = function () { // skeuomorphic
    MorphicPreferences.isFlat = false;
    IDE_Morph.prototype.scriptsPaneTexture = this.scriptsTexture();
    SyntaxElementMorph.prototype.contrast = 65;
    DialogBoxMorph.prototype.corner = 12;
    DialogBoxMorph.prototype.padding = 14;
};

IDE_Morph.prototype.setFlatDesign = function () {
    MorphicPreferences.isFlat = true;
    IDE_Morph.prototype.scriptsPaneTexture = null;
    SyntaxElementMorph.prototype.contrast = 20;
    DialogBoxMorph.prototype.corner = 8;
    DialogBoxMorph.prototype.padding = 10;
};

IDE_Morph.prototype.setDefaultTheme = function () { // dark
    IDE_Morph.prototype.isBright = false;

    PushButtonMorph.prototype.outlineColor = new Color(30, 30, 30);
    PushButtonMorph.prototype.outlineGradient = false;

    SpriteMorph.prototype.paletteColor = new Color(30, 30, 30);
    SpriteMorph.prototype.paletteTextColor = new Color(230, 230, 230);
    StageMorph.prototype.paletteTextColor
        = SpriteMorph.prototype.paletteTextColor;
    StageMorph.prototype.paletteColor = SpriteMorph.prototype.paletteColor;
    SpriteMorph.prototype.sliderColor
        = SpriteMorph.prototype.paletteColor.lighter(30);

    IDE_Morph.prototype.buttonContrast = 30;
    IDE_Morph.prototype.backgroundColor = new Color(10, 10, 10);
    IDE_Morph.prototype.frameColor = SpriteMorph.prototype.paletteColor;

    IDE_Morph.prototype.groupColor
        = SpriteMorph.prototype.paletteColor.lighter(5);
    IDE_Morph.prototype.sliderColor = SpriteMorph.prototype.sliderColor;
    IDE_Morph.prototype.buttonLabelColor = WHITE;
    IDE_Morph.prototype.tabColors = [
        IDE_Morph.prototype.groupColor.darker(50),
        IDE_Morph.prototype.groupColor.darker(25),
        IDE_Morph.prototype.groupColor
    ];
    IDE_Morph.prototype.rotationStyleColors = IDE_Morph.prototype.tabColors;
    IDE_Morph.prototype.appModeColor = BLACK;
    IDE_Morph.prototype.padding = 1;

    SpriteIconMorph.prototype.labelColor
        = IDE_Morph.prototype.buttonLabelColor;
    CostumeIconMorph.prototype.labelColor
        = IDE_Morph.prototype.buttonLabelColor;
    SoundIconMorph.prototype.labelColor
        = IDE_Morph.prototype.buttonLabelColor;
    TurtleIconMorph.prototype.labelColor
        = IDE_Morph.prototype.buttonLabelColor;
    SceneIconMorph.prototype.labelColor
        = IDE_Morph.prototype.buttonLabelColor;

    DialogBoxMorph.prototype.color = PushButtonMorph.prototype.color;

    ScriptsMorph.prototype.feedbackColor = WHITE;
};

IDE_Morph.prototype.setBrightTheme = function () {
    IDE_Morph.prototype.isBright = true;

    PushButtonMorph.prototype.outlineColor = new Color(255, 255, 255);
    PushButtonMorph.prototype.outlineGradient = true;

    SpriteMorph.prototype.paletteColor = WHITE;
    SpriteMorph.prototype.paletteTextColor = new Color(70, 70, 70);
    StageMorph.prototype.paletteTextColor
        = SpriteMorph.prototype.paletteTextColor;
    StageMorph.prototype.paletteColor = SpriteMorph.prototype.paletteColor;
    SpriteMorph.prototype.sliderColor = SpriteMorph.prototype.paletteColor;

    IDE_Morph.prototype.buttonContrast = 30;
    IDE_Morph.prototype.backgroundColor = new Color(220, 220, 230);
    IDE_Morph.prototype.frameColor = new Color(240, 240, 245);

    IDE_Morph.prototype.groupColor = WHITE;
    IDE_Morph.prototype.sliderColor = SpriteMorph.prototype.sliderColor;
    IDE_Morph.prototype.buttonLabelColor = new Color(70, 70, 70);
    IDE_Morph.prototype.tabColors = [
        IDE_Morph.prototype.frameColor,
        IDE_Morph.prototype.frameColor.lighter(50),
        IDE_Morph.prototype.groupColor
    ];
    IDE_Morph.prototype.rotationStyleColors = IDE_Morph.prototype.tabColors;
    IDE_Morph.prototype.appModeColor = IDE_Morph.prototype.frameColor;
    IDE_Morph.prototype.padding = 1;

    SpriteIconMorph.prototype.labelColor
        = IDE_Morph.prototype.buttonLabelColor;
    CostumeIconMorph.prototype.labelColor
        = IDE_Morph.prototype.buttonLabelColor;
    SoundIconMorph.prototype.labelColor
        = IDE_Morph.prototype.buttonLabelColor;
    TurtleIconMorph.prototype.labelColor
        = IDE_Morph.prototype.buttonLabelColor;
    SceneIconMorph.prototype.labelColor
        = IDE_Morph.prototype.buttonLabelColor;

    DialogBoxMorph.prototype.color = IDE_Morph.prototype.frameColor;

    ScriptsMorph.prototype.feedbackColor = new Color(153, 255, 213);
};

IDE_Morph.prototype.scriptsTexture = function () {
    var pic = newCanvas(new Point(100, 100)), // bigger scales faster
        ctx = pic.getContext('2d'),
        i;
    for (i = 0; i < 100; i += 4) {
        ctx.fillStyle = this.frameColor.toString();
        ctx.fillRect(i, 0, 1, 100);
        ctx.fillStyle = this.groupColor.lighter(2).toString();
        ctx.fillRect(i + 1, 0, 1, 100);
        ctx.fillRect(i + 3, 0, 1, 100);
        ctx.fillStyle = this.groupColor.darker(2).toString();
        ctx.fillRect(i + 2, 0, 1, 100);
    }
    return pic;
};

IDE_Morph.prototype.setDefaultTheme();
IDE_Morph.prototype.setDefaultDesign();

// IDE_Morph instance creation:

export function IDE_Morph(config = {}) {
    this.init(config);
}

/*
    Configuring the IDE for specialized uses, e.g. as DSL inside another IDE
    can be achieved by passing in an optional configuration dictionary when
    creating an instance. This is still very much under construction. Currently
    the following options are available:

        noAutoFill      bool, do not let the IDE fill the whole World canvas
        path            str, path to additional resources (translations)
        load:           str, microworld file name (xml)
        onload:         callback, called when the microworld is loaded
        design:         str, currently "flat" (bright) or "classic" (dark)
        border:         num, pixels surrounding the IDE, default is none (zero)
        lang:           str, translation to be used, e.g. "de" for German
        mode:           str, currently "presentation" or "edit"
        hideControls:   bool, hide/show the tool bar
        hideCategories: bool, hide/show the palette block category buttons
        hideProjectName:bool, hide/show the project title in the tool bar
        noProjectItems: bood, hide/show project specific menu items
        noDefaultCat:   bool, hide/show the buit-in bloc category buttons
        noSpriteEdits:  bool, hide/show the corral & sprite controls/menus
        noSprites:      bool, hide/show the stage, corral, sprite editor
        noPalette:      bool, hide/show the palette including the categories
        noImports:      bool, disable/allow importing files via drag&drop
        noOwnBlocks:    bool, hider/show "make a block" and "make a category"
        noRingify:      bool, disable/enable "ringify"/"unringify" in ctx menu
        noUserSettings: bool, disable/enable persistent user preferences
        noDevWarning:   bool, ignore development version incompatibility warning
        noExitWarning:  bool, do not show a browser warning when closing the IDE
                                with unsaved changes
        preserveTitle:  bool, do not set the tab title dynamically to reflect
                                the current Snap! version
        zoom:           num, global zoom factor, e.g. 1.25
        blocksZoom:     num, zoom factor for blocks, e.g. 1.5
        blocksFade:     num, fading percentage for blocks, e.g. 85
        zebra:          num, contrast percentage for nesting same-color blocks

    Note that such configurations will not affect the user's own preference
    settings, e.g. configuring the blocks zoom or language will not overwrite
    the user's own settings which are kept in localstorage.
*/

IDE_Morph.prototype.init = function (config) {
    // global font setting
    MorphicPreferences.globalFontFamily = 'Helvetica, Arial';

    // additional properties:
    this.cloud = new Cloud();
    this.cloudMsg = null;
    this.source = null;
    this.serializer = new SnapSerializer();
    this.config = config;
    this.version = Date.now(); // for outside observers

    // restore saved user preferences
    this.userLanguage = null; // user language preference for startup
    this.applySavedSettings();

    // scenes
    this.scenes = new List([new Scene()]);
    this.scene = this.scenes.at(1);
    this.isAddingScenes = false;
    this.isAddingNextScene = false;

    // tutorial scene(s)
    this.tutorial = null; // active dialog box or tutorial pane, if any

    // editor
    this.globalVariables = this.scene.globalVariables;
    this.currentSprite = this.scene.addDefaultSprite();
    this.sprites = this.scene.sprites;
    this.currentCategory = this.scene.unifiedPalette ? 'unified' : 'motion';
    this.currentTab = 'scripts';

    // logoURL is disabled because the image data is hard-copied
    // to avoid tainting the world canvas
    // this.logoURL = this.resourceURL('src', 'snap_logo_sm.png');

    this.logo = null;
    this.controlBar = null;
    this.categories = null;
    this.palette = null;
    this.paletteHandle = null;
    this.spriteBar = null;
    this.spriteEditor = null;
    this.stage = null;
    this.stageHandle = null;
    this.corralBar = null;
    this.corral = null;

    this.embedPlayButton = null;
    this.embedOverlay = null;
    this.isEmbedMode = false;

    this.isAutoFill = !config.noAutoFill;
    this.isAppMode = false;
    this.isSmallStage = false;
    this.filePicker = null;

    // incrementally saving projects to the cloud is currently unused
    // and needs to be extended to work with scenes before reactivation
    this.hasChangedMedia = false;

    this.isAnimating = true;
    this.paletteWidth = 200; // initially same as logo width
    this.stageRatio = 1; // for IDE animations, e.g. when zooming
    this.performerMode = false;
    this.performerScale = 1;

    this.wasSingleStepping = false; // for toggling to and from app mode

    this.loadNewProject = false; // flag when starting up translated
    this.shield = null;

    this.savingPreferences = true; // for bh's infamous "Eisenbergification"

    this.bulkDropInProgress = false; // for handling multiple file-drops
    this.cachedSceneFlag = null; // for importing multiple scenes at once
    this.isImportingLocalFile = false; // for handling imports of smart pics

    // initialize inherited properties:
    IDE_Morph.uber.init.call(this);

    // override inherited properites:
    this.color = this.backgroundColor;

    // initialize the primitive blocks dictionary
    SpriteMorph.prototype.initBlocks();

    // turn all primitives into custom blocks
    // under construction, commented out for now
    // SpriteMorph.prototype.customizeBlocks();
    // this.bootstrapCustomizedPrimitives();
};

IDE_Morph.prototype.openIn = function (world) {
    var hash, myself = this;

    window.onmessage = function (event) {
        // make the API accessible from outside an iframe
        var ide = myself;
        if (!isNil(event.data.selector)) {
            window.top.postMessage(
                {
                    selector: event.data.selector,
                    response: ide[event.data.selector].apply(
                        ide,
                        event.data.params
                    )
                },
                '*'
            );
        }
    };

    function initUser(username) {
        sessionStorage.username = username;
        myself.controlBar.cloudButton.refresh();
        if (username) {
            myself.source = 'cloud';
            if (!myself.cloud.verified) {
                new DialogBoxMorph().inform(
                    'Unverified account',
                    'Your account is still unverified.\n' +
                    'Please use the verification link that\n' +
                    'was sent to your email address when you\n' +
                    'signed up.\n\n' +
                    'If you cannot find that email, please\n' +
                    'check your spam folder. If you still\n' +
                    'cannot find it, please use the "Resend\n' +
                    'Verification Email..." option in the cloud\n' +
                    'menu.',
                    world,
                    myself.cloudIcon(null, new Color(0, 180, 0))
                );
            }
        }
    }

    this.buildPanes();
    world.add(this);
    this.applySavedMagnification();
    // this.applySavedStageScale(); // commented out for now
    world.userMenu = this.userMenu;

    // override SnapCloud's user message with Morphic
    this.cloud.message = (string) => {
        var m = new MenuMorph(null, string),
            intervalHandle;
        m.popUpCenteredInWorld(world);
        intervalHandle = setInterval(() => {
            m.destroy();
            clearInterval(intervalHandle);
        }, 2000);
    };

    // prevent non-DialogBoxMorphs from being dropped
    // onto the World in user-mode
    world.reactToDropOf = (morph) => {
        if (!(morph instanceof DialogBoxMorph ||
        		(morph instanceof MenuMorph))) {
            if (world.hand.grabOrigin) {
                morph.slideBackTo(world.hand.grabOrigin);
            } else {
                world.hand.grab(morph);
            }
        }
    };

    this.reactToWorldResize(world.bounds);

    function applyFlags(dict) {
        if (dict.noCloud) {
            myself.cloud.disable();
        }
        if (dict.embedMode) {
            myself.setEmbedMode();
        }
        if (dict.editMode || myself.config.noSprites) {
            myself.toggleAppMode(false);
        } else {
            myself.toggleAppMode(true);
        }
        if (!dict.noRun) {
            autoRun();
        }
        if (dict.hideControls) {
            myself.controlBar.hide();
            window.noExitWarning = true;
        }
        if (dict.noExitWarning) {
            window.noExitWarning = true;
        }
        if (dict.blocksZoom) {
            myself.savingPreferences = false;
            myself.setBlocksScale(Math.max(1,Math.min(dict.blocksZoom, 12)));
            myself.savingPreferences = true;
        }

        // only force my world to get focus if I'm not in embed mode
        // to prevent the iFrame from involuntarily scrolling into view
        if (!myself.isEmbedMode) {
            world.worldCanvas.focus();
        }
    }

    function autoRun () {
        // if we're going to run the project anyway, remove the embed
        // overlay in case we're in embedMode
        if (myself.embedOverlay) {
            myself.embedPlayButton.destroy();
            myself.embedOverlay.destroy();
        }
        // wait until all costumes and sounds are loaded
        if (isLoadingAssets()) {
            myself.world().animations.push(
                new Animation(nop, nop, 0, 200, nop, autoRun)
            );
        } else {
            myself.runScripts();
        }
    }

    function isLoadingAssets() {
        return myself.sprites.asArray().concat([myself.stage]).some(any =>
            (any.costume ? any.costume.loaded !== true : false) ||
            any.costumes.asArray().some(each => each.loaded !== true) ||
            any.sounds.asArray().some(each => each.loaded !== true)
        );
    }

    // dynamic notifications from non-source text files
    // has some issues, commented out for now
    /*
    this.cloudMsg = getURL('https://snap.berkeley.edu/cloudmsg.txt');
    motd = getURL('https://snap.berkeley.edu/motd.txt');
    if (motd) {
        this.inform('Snap!', motd);
    }
    */

    function interpretUrlAnchors() {
        var dict, idx;

        if (location.hash.substr(0, 6) === '#open:') {
            hash = location.hash.substr(6);
            if (hash.charAt(0) === '%'
                    || hash.search(/\%(?:[0-9a-f]{2})/i) > -1) {
                hash = decodeURIComponent(hash);
            }
            if (contains(
                    ['project', 'blocks', 'sprites', 'snapdata'].map(each =>
                        hash.substr(0, 8).indexOf(each)
                    ),
                    1
                )) {
                this.droppedText(hash);
            } else if (hash.match(/\.(png|gif|svg|jpe?g|tiff)$/i)) {
                // Import an image, which could contain embedded scripts
                fetch(hash).then(res => res.blob()).then(blob => {
                    let pic = new Image(),
                        imgURL = URL.createObjectURL(blob),
                        dataMarker = MorphicPreferences.pngPayloadMarker;

                    pic.src = imgURL;
                    pic.onload = (async () => {
                        let buff = new Uint8Array(await blob.arrayBuffer()),
                            strBuff = buff.reduce((acc, b) =>
                                acc + String.fromCharCode(b), ""),
                            hasImportanbleCode = (txt) =>
                                txt.match(
                                    /^<(blocks|block|script|sprite)/i
                                ),
                            embeddedData, canvas;

                            if (strBuff.includes(dataMarker)) {
                            embeddedData = decodeURIComponent(
                                strBuff.split(dataMarker)[1]
                            );
                            if (hasImportanbleCode(embeddedData)) {
                                return this.rawOpenScriptString(
                                    embeddedData,
                                    true
                                );
                            }
                        } else {
                            canvas = newCanvas(
                                new Point(pic.width, pic.height),
                                true
                            );
                            canvas.getContext('2d').drawImage(pic, 0, 0);
                            this.droppedImage(canvas, decodeURIComponent(hash));
                        }
                    })();
                });
            } else {
                idx = hash.indexOf("&");
                if (idx > 0) {
                    dict = myself.cloud.parseDict(hash.substr(idx));
                    dict.editMode = true;
                    hash = hash.slice(0, idx);
                    applyFlags(dict);
                }
                this.shield = new Morph();
                this.shield.alpha = 0;
                this.shield.setExtent(this.parent.extent());
                this.parent.add(this.shield);
                this.showMessage('Fetching project...');

                this.getURL(
                    hash,
                    projectData => {
                        var msg;
                        this.nextSteps([
                            () => msg = this.showMessage('Opening project...'),
                            () => {
                                if (projectData.indexOf('<snapdata') === 0) {
                                    this.rawOpenCloudDataString(projectData);
                                } else if (
                                    projectData.indexOf('<project') === 0
                                ) {
                                    this.rawOpenProjectString(projectData);
                                } else if (
                                    projectData.indexOf('<blocks') === 0
                                ) {
                                    this.rawOpenBlocksString(
                                        projectData,
                                        null, // name, optional
                                        true  // silently
                                    );
                                }
                                this.hasChangedMedia = true;
                            },
                            () => {
                                this.shield.destroy();
                                this.shield = null;
                                msg.destroy();
                                this.toggleAppMode(false);
                            }
                        ]);
                    }
                );
            }
       } else if (location.hash.substr(0, 5) === '#run:') {
            dict = '';
            hash = location.hash.substr(5);

            //decoding if hash is an encoded URI
            if (hash.charAt(0) === '%'
                    || hash.search(/\%(?:[0-9a-f]{2})/i) > -1) {
                hash = decodeURIComponent(hash);
            }
            idx = hash.indexOf("&");

            // supporting three URL cases

            // xml project
            if (hash.substr(0, 8) === '<project') {
                this.rawOpenProjectString(
                    hash.slice(0,hash.indexOf('</project>') + 10)
                );
                applyFlags(
                    myself.cloud.parseDict(
                        hash.substr(hash.indexOf('</project>') + 10)
                    )
                );
            // no project, only flags
            } else if (idx == 0){
                applyFlags(myself.cloud.parseDict(hash));
            // xml file path
            // three path types allowed:
            //  (1) absolute (http...),
            //  (2) relative to site ("/path") or
            //  (3) relative to folder ("path")
            } else {
                this.shield = new Morph();
                this.shield.alpha = 0;
                this.shield.setExtent(this.parent.extent());
                this.parent.add(this.shield);
                this.showMessage('Fetching project...');
                if (idx > 0) {
                    dict = myself.cloud.parseDict(hash.substr(idx));
                    hash = hash.slice(0,idx);
                }
                this.getURL(
                    hash,
                    projectData => {
                        var msg;
                        this.nextSteps([
                            () => msg = this.showMessage('Opening project...'),
                            () => {
                                if (projectData.indexOf('<snapdata') === 0) {
                                    this.rawOpenCloudDataString(projectData);
                                } else if (
                                    projectData.indexOf('<project') === 0
                                ) {
                                    this.rawOpenProjectString(projectData);
                                }
                                this.hasChangedMedia = true;
                            },
                            () => {
                                this.shield.destroy();
                                this.shield = null;
                                msg.destroy();
                                // this.toggleAppMode(true);
                                applyFlags(dict);
                            }
                        ]);
                    }
                );
            }
        } else if (location.hash.substr(0, 9) === '#present:') {
            this.shield = new Morph();
            this.shield.color = this.color;
            this.shield.setExtent(this.parent.extent());
            this.parent.add(this.shield);
            myself.showMessage('Fetching project\nfrom the cloud...');

            // make sure to lowercase the username
            dict = myself.cloud.parseDict(location.hash.substr(9));
            dict.Username = dict.Username.toLowerCase();

            myself.cloud.getPublicProject(
                dict.ProjectName,
                dict.Username,
                projectData => {
                    var msg;
                    myself.nextSteps([
                        () => msg = myself.showMessage('Opening project...'),
                        () => {
                            if (projectData.indexOf('<snapdata') === 0) {
                                myself.rawOpenCloudDataString(projectData);
                            } else if (
                                projectData.indexOf('<project') === 0
                            ) {
                                myself.rawOpenProjectString(projectData);
                            }
                            myself.hasChangedMedia = true;
                        },
                        () => {
                            myself.shield.destroy();
                            myself.shield = null;
                            msg.destroy();
                            applyFlags(dict);
                        }
                    ]);
                },
                this.cloudError()
            );
        } else if (location.hash.substr(0, 7) === '#cloud:') {
            this.shield = new Morph();
            this.shield.alpha = 0;
            this.shield.setExtent(this.parent.extent());
            this.parent.add(this.shield);
            myself.showMessage('Fetching project\nfrom the cloud...');

            // make sure to lowercase the username
            dict = myself.cloud.parseDict(location.hash.substr(7));

            myself.cloud.getPublicProject(
                dict.ProjectName,
                dict.Username,
                projectData => {
                    var msg;
                    myself.nextSteps([
                        () => msg = myself.showMessage('Opening project...'),
                        () => {
                            if (projectData.indexOf('<snapdata') === 0) {
                                myself.rawOpenCloudDataString(projectData);
                            } else if (
                                projectData.indexOf('<project') === 0
                            ) {
                                myself.rawOpenProjectString(projectData);
                            }
                            myself.hasChangedMedia = true;
                        },
                        () => {
                            myself.shield.destroy();
                            myself.shield = null;
                            msg.destroy();
                            myself.toggleAppMode(false);
                        }
                    ]);
                },
                this.cloudError()
            );
        } else if (location.hash.substr(0, 4) === '#dl:') {
            myself.showMessage('Fetching project\nfrom the cloud...');

            // make sure to lowercase the username
            dict = myself.cloud.parseDict(location.hash.substr(4));
            dict.Username = dict.Username.toLowerCase();

            myself.cloud.getPublicProject(
                dict.ProjectName,
                dict.Username,
                projectData => {
                	myself.saveXMLAs(projectData, dict.ProjectName);
                 	myself.showMessage(
                  	   'Saved project\n' + dict.ProjectName,
                      	2
                 	);
                },
                this.cloudError()
            );
        } else if (location.hash.substr(0, 6) === '#lang:') {
            dict = myself.cloud.parseDict(location.hash.substr(6));
            applyFlags(dict);
        } else if (location.hash.substr(0, 7) === '#signup') {
            this.createCloudAccount();
        }
        this.loadNewProject = false;
    }

    function launcherLangSetting() {
        var langSetting = null;
        if (location.hash.substr(0, 6) === '#lang:') {
            if (location.hash.charAt(8) === '_') {
                langSetting = location.hash.slice(6,11);
            } else {
                langSetting = location.hash.slice(6,8);
            }
        }
        // lang-flag wins lang-anchor setting
        langSetting = myself.cloud.parseDict(location.hash).lang || langSetting;
        return langSetting;
    }

    if (launcherLangSetting()) {
        // launch with this non-persisten lang setting
        this.loadNewProject = true;
        this.setLanguage(launcherLangSetting(), interpretUrlAnchors, true);
    } else if (this.userLanguage) {
        this.loadNewProject = true;
        this.setLanguage(this.userLanguage, interpretUrlAnchors);
    } else {
        interpretUrlAnchors.call(this);
    }

    if (location.protocol === 'file:') {
        Process.prototype.enableJS = true;
    } else {
        if (!sessionStorage.username) {
            // check whether login should persist across browser sessions
            this.cloud.initSession(initUser);
        } else {
            // login only persistent during a single browser session
            this.cloud.checkCredentials(initUser);
        }
    }

    world.keyboardFocus = this.stage;
    this.warnAboutIE();

    // configure optional settings
    this.applyConfigurations();

    this.warnAboutDev();
    return this;
};

// IDE_Morph configuration

IDE_Morph.prototype.applyConfigurations = function () {
    var cnf = this.config,
        refreshLater = false,
        lang, translation, src,

        refresh = () => {
            // load project
            if (cnf.load) {
                this.getURL(
                    cnf.load,
                    projectData => {
                        this.buildPanes();
                        this.fixLayout();
                        if (projectData.indexOf('<snapdata') === 0) {
                            this.rawOpenCloudDataString(projectData);
                        } else if (
                            projectData.indexOf('<project') === 0
                        ) {
                            this.rawOpenProjectString(projectData);
                        }
                        this.hasChangedMedia = true;
                        this.applyPaneHidingConfigurations();
                        if (cnf.onload) {
                            cnf.onload();
                        }
                    }
                );
            } else {
                this.buildPanes();
                this.fixLayout();
                this.newProject();
                this.applyPaneHidingConfigurations();
            }
        };

    if (!Object.keys(cnf).length) {
        return;
    }

    // design
    if (cnf.design) {
        if (cnf.design === 'flat') {
            this.setFlatDesign();
        } else if (cnf.design === 'classic') {
            this.setDefaultDesign();
        }
    }

    // theme
    if (cnf.theme) {
        if (cnf.theme === 'bright') {
            this.setBrightTheme();
        } else if (cnf.theme === 'dark') {
            this.setDefaultTheme();
        }
    }

    // interaction mode
    if (cnf.mode === "presentation") {
        this.toggleAppMode(true);
    } else {
        this.toggleAppMode(false);
    }

    // blocks size
    if (cnf.blocksZoom) {
        SyntaxElementMorph.prototype.setScale(
            Math.max(1, Math.min(cnf.blocksZoom, 12))
        );
        CommentMorph.prototype.refreshScale();
    }

    // blocks fade
    if (cnf.blocksFade) {
        SyntaxElementMorph.prototype.setAlphaScaled(100 - cnf.blocksFade);
    }

    // zebra coloring //
    if (isNil(cnf.zebra)) {
        BlockMorph.prototype.zebraContrast = 40;
    } else {
        BlockMorph.prototype.zebraContrast = cnf.zebra;
    }

    // language
    if (cnf.lang) {
        lang = cnf.lang;
        translation = document.getElementById('language');

        // this needs to be directed to something more generic:
        src = this.resourceURL('locale', 'lang-' + lang + '.js');

        SnapTranslator.unload();
        if (translation) {
            document.head.removeChild(translation);
        }
        SnapTranslator.language = lang;
        if (lang !== 'en') {
            refreshLater = true;
            translation = document.createElement('script');
            translation.id = 'language';
            translation.onload = () => refresh();
            document.head.appendChild(translation);
            translation.src = src;
        }
    }

    // no palette
    if (cnf.noPalette) {
        ScriptsMorph.prototype.enableKeyboard = false;
    }

    if (!refreshLater) {
        refresh();
    }

    // disable cloud access
    if (cnf.noCloud) {
        this.cloud.disable();
        this.fixLayout();
    }

    // disable onbeforeunload close warning
    if (cnf.noExitWarning) {
        window.noExitWarning = true;
    }
};

IDE_Morph.prototype.applyPaneHidingConfigurations = function () {
    var cnf = this.config;

    // hide controls
    if (cnf.hideControls) {
        this.logo.hide();
        this.controlBar.hide();
        window.noExitWarning = true;
    }

    // hide categories
    if (cnf.hideCategories) {
        this.categories.hide();
    }

    // no sprites
    if (cnf.noSprites) {
        this.controlBar.stageSizeButton.hide();
        this.controlBar.appModeButton.hide();
        this.controlBar.startButton.hide();
        this.stage.hide();
        cnf.noSpriteEdits = true;
    }

    // hide sprite editing widgets
    if (cnf.noSpriteEdits) {
        this.spriteBar.hide();
        this.stageHandle.hide();
        this.corralBar.hide();
        this.corral.hide();
    }

    // no palette
    if (cnf.noPalette) {
        this.categories.hide();
        this.palette.hide();
        this.paletteHandle.hide();
    }
};

// IDE_Morph construction

IDE_Morph.prototype.buildPanes = function () {
    this.createLogo();
    this.createControlBar();
    this.createCategories();
    this.createPalette();
    this.createStage();
    this.createSpriteBar();
    this.createSpriteEditor();
    this.createCorralBar();
    this.createCorral();
};

IDE_Morph.prototype.createLogo = function () {
    var myself = this;

    if (this.logo) {
        this.logo.destroy();
    }

    this.logo = new Morph();

    // the logo texture is not loaded dynamically as an image, but instead
    // hard-copied here to avoid tainting the world canvas. This lets us
    // use Snap's (and Morphic's) color pickers to sense any pixel which
    // otherwise would be compromised by annoying browser security.

    // this.logo.texture = this.logoURL; // original code, commented out
    this.logo.texture = "data:image/png;base64," +
        "iVBORw0KGgoAAAANSUhEUgAAACwAAAAYCAYAAACBbx+6AAAKiklEQVRYR5VXe3BU5RX/" +
        "ne+7924SwiOEJJvwUCAgCZFBEtRatIlVlATLIwlFsCgdeYWICu1MfbKUabVVtBoDQlUc" +
        "FCubEIpAAEUTrGhFGIXAAjZCFdhNQiTkQbK7997vdO7SREAo9P5zZ77HOb9zzu87D8JV" +
        "fOyBwGIwEdg5XrcmKRExcoSCNQKgWwXRTYKQDAKUQi1DbASrjzgsdqdM8zc6d6o80LIB" +
        "RR6oq1B52SN0pcteL+SUKbCdcw3lCUMsof2amAs0iVRNEoIhZYKoCcTtYBARxUUZ1IMZ" +
        "CIZxWDG9oVSv1/tP8Z12ZHAVNMqBdSW9l9uPAGYGoQwicqjQUQsmZ9kLSf8FGyhzzyCB" +
        "P8X1kO7TLaoREJuIxCeSzKNhWzRbKhgyRCwJZfcA2UOY+E4QTewZK2Ob2tQhIl6cPLmu" +
        "LKLPC+n8O2X/P+CJAXLAXXzpfLD+sqRHesaKF5vbHZtil4bCA98YeO+2f19J0Yl3+wzV" +
        "DH0GMz8cE0WxHSH8DZrxhPsX3x7rBO5YUFgI1Um3y8r0sCg8WOZgBQ54YPTJGNCPgehw" +
        "qNl/zfTmJoe3Dt9OeN15LgObTUs/JNB9prvA9/mljNvblCkyh+7l6p3AxVxt2JiQalty" +
        "IYB5AL5n5qWh1vqVA2cieCWjz+07AXd8C+eZAP71SY8Q6JlzfuajDPFMSkHg7brtSd1w" +
        "Vr2hVIymxX97f2IO2nCPP2be0EDaWZuMVttoP2tGBd5/dfCpToHnKMZUvWSJzP5ZNSin" +
        "uouv9RXX/MRW9lMgHkekaqCsVZDmZnfD4JMI7LXPPUgHXATaBVEvLDrg7tBgRDbrK9wz" +
        "GHwnM0Xrmsg3bT4eC5XV2FzfYnS/fkzK9zU7aQ7MXxbvnxkk8UhYUTcGTGJyMsM/Okw5" +
        "s3rVdY2Zs/foe1MyIw8UHjA8oCosEUA1cjw/AA94M/KUMOcQBW8gsptYuXYpa8Cr/aZW" +
        "7Sss9Mrhw33swWJkV1eL6uoc6wFPVVRDo3stmDN/xOFAed95EHYps7o/Jb/hrc6QTXt0" +
        "/4QzYa1Egd7TyCq3WEgBGkggMyGhbt2bnpyrDO8PJDizAYPbbS21Tw+rXk+BjzIQvhRF" +
        "8ub6MlhiF4h6dKU1J1M4xD+xvnc/CaMKpN5LntywqHM9d77vrwCNrCxNG32x0Oxs1lzp" +
        "vmtdQVnfe0DArGvsczNskUAaareWDP/SOT+2qKa/DkrtLu14k8HrW+JrsKbf1xFZN3ES" +
        "khrbJ7tPxYYMMRpsxQi4ajaVDjnobI8vrslWLLc6186lNYBqX041hiyoDR339ovWNGs7" +
        "GA3J+XUFneDGFft+T4zfCsYDm5enrzsfdF7R12lM1jsAfcPgNmJkMqE3AfEMWqYTlVpK" +
        "vcDAbSCcEUCcIO6jSyzWSW04a8rXmGAw4yQYg5nQkxi9GHhu6/L0pbnzfbcxoZIUFXd5" +
        "2KlEOR5Yfm/cACFduxnCl5zvv70TWN68/YNYauVSi77BNjs2CmDVQKF/WFIyJPTzh48m" +
        "GVbwCwK6E+MJJtpBLKUi+1kC3wNShbaF40KDrkM7FrQ0S5PmsyCMd5xAzHMVYRgzzbCV" +
        "/jkb4Z66En/WpGuisjryFIkGsFqrWN0XAXx+NQuUpyyJ70VPnz5jfapc7RNS7mltXLly" +
        "tj5nzipzbPG+gTrrTzIwQ2guTZmhHUoXxdteGnYkd/6hfUR8cMsr6dM6jcwt+nokkbkL" +
        "JBdseWXY6+dH5a6iw3dLUiuYsQJEPwXQurU07b7OM3c9ery3DLceAdHHgvl1xVQYIvzG" +
        "AUzshXCqTsP65NtsxioQWgAVw2w/kFLQuGfPykw9a84eqzPV3D2vZgQJ7UEp9YfYDtXa" +
        "mhwvLHs5QTRvKU2b3AW4+ND1YOwQQi3cXDJ8be78QwsZGCXAUgFDCdRPET8uGGMBiqlM" +
        "WDcBHo9yMkVZ2RQ7d75vEzMGMMmFUqqO0b2H/dMBGym/zBB1Fe6PwBAgvAxgBYMWpuQH" +
        "3nLq/5KdrA42f+Y69WXIdFKNA2pcsW+iYLzDjBIQZwHUWlmaNqnTsNzimiywtoFhL2PI" +
        "YQTOZfDbAH1B4CwCTSfiJxXTHQTun5gQk/emZ2Aw3XPA8HkywuOKfZXElFJZmjYykik9" +
        "LLrSWl1F0iyXIVaFgmqa5rI+NsO680LXJufXzedIo3ZhIv/Bi75qAvwMpEChrnJ52r1d" +
        "kSg6MlqStYZBxwFKZ4XpW1ek7XTuTiiq6W+SfA/Ez4FxB0EkbylNG3fem4ljoR1hoFLY" +
        "eJ50Kdtq/AcjHG7cFN/XDOu7AWpOzg+kH/DCiJdJXzFLocX7s5wK9+CivZnfne3WM0rD" +
        "4ZYwhWO7dbjskD6VSPwOij1MmE2E+srS9LFdmWXu4dtJU2VgOgxgqFDqKc0V827YDCaC" +
        "uIgYs1hxMQTdAubbFctJ21YM2z95ti85aGA5gFGsuISIHgNwshurWyKAAxXJy7q5sLA1" +
        "qGb1za9/zVnzlyeu6h7TbdbZjmNT3flYN3XBvj+22noRA8cY6CBCFJgSFdQaM6ReMlyi" +
        "nEDHKkvTZ3R5f77vTmIuZYlXSNEoEPKZcRiMehAsJ4URsEIJSiPmOQT+EKAWJhoEcIKm" +
        "xFxbKottVICwrrI0fTY5Pa5N8iunh2i3w2MGT2lqdhTWlSWNj4kxNp0Nth8Qoe/vSCph" +
        "c2rWgYk2EE8gYZNqs1l88feSjN0RPj908AZlo3X78uG1nYBnPHYoHh0dQweh+ZCzdgjx" +
        "eU5B0Q0+2MduOtAsY+Paw3qo1daeAXFSFJnLJIm+LIi6a+Hq1ctG+bwvfBq97pueg4TR" +
        "42jZi/07KFDh9ib20gpPnbH/4J4ceHLPSuhZc2AeW31tVFT34Fp3ojE50Gi9n5zqn0oj" +
        "0HSp0nmpNY/HIzwez1VNF+OLD35gM4W3lqbn/W/5TBRYn7iISPaxFXn7Fvi/9Hgg0tNB" +
        "zpRR571mIMtgSbcokXe2PcavKLaCYR4DFBT1qvWfnFZ984IFLU4rugRVoroaqKrKsZ0e" +
        "0OmxT3qzrlOC7pZojmbWmcggWylACNh2nBYb9VG4LTy9ZuqOJY/31my9dMziF3vGvDug" +
        "pSPb0GWzBdkEwWSdbs/aOPxXZZHIXTAidTbzzj9Srwns35QSgzDfJdjKBon+DM1m5gwi" +
        "dAjhL0yahG/+VZnqSt1dazoC9yZDZs6G5dwNbEhcBIXHAdpFZCu2NQ0kmahdWZyoubQj" +
        "aLMmbc/Z9pdR6a4Qv5bzYK2ufTwmZGUoTXxnsooxGByWetPTSRPC+yN9zeVC4OBd4gF5" +
        "zhsanUY/w4PwiQ19R0plvQWmpckFdd7Lyagrd29i4Nvkgrpix/DTHaboHa1HaCKMDFLh" +
        "9/lIo0c9/dmUOKkpXj36+TOuPm+KU8ZYSggfYGHYpMKSP+nwhzrnSnLCWZYOutyYEpm/" +
        "fOCLp9268uQXQOpGZnKKTBtLinaYAgJJojZWfCsDBSTlFPfEEzVXy/3/5UCHZlecmh0B" +
        "jrfLvBAJPlC/G1PlkNza0OkP4noGW4zVhkaTTAsWsTNnkDP02XSu82oTTPOSCgJvOw85" +
        "0xE09MezY9mpQp7i87IHwOJ0IiRcSNOIAdkRmZEJ5D9/VBCtnsd7nAAAAABJRU5ErkJg" +
        "gg==";

    this.logo.render = function (ctx) {
        var gradient = ctx.createLinearGradient(
                0,
                0,
                this.width(),
                0
            );
        gradient.addColorStop(0, 'black');
        gradient.addColorStop(0.5, myself.frameColor.toString());
        ctx.fillStyle = MorphicPreferences.isFlat ||
                IDE_Morph.prototype.isBright ?
            myself.frameColor.toString() : gradient;
        ctx.fillRect(0, 0, this.width(), this.height());
        if (this.cachedTexture) {
            this.renderCachedTexture(ctx);
        } else if (this.texture) {
            this.renderTexture(this.texture, ctx);
        }
    };

    this.logo.renderCachedTexture = function (ctx) {
        ctx.drawImage(
            this.cachedTexture,
            5,
            Math.round((this.height() - this.cachedTexture.height) / 2)
        );
        this.changed();
    };

    this.logo.mouseClickLeft = function () {
        myself.snapMenu();
    };

    this.logo.color = BLACK;
    this.logo.setExtent(new Point(200, 28)); // dimensions are fixed
    this.add(this.logo);
};

IDE_Morph.prototype.createControlBar = function () {
    // assumes the logo has already been created
    var padding = 5,
        button,
        slider,
        stopButton,
        pauseButton,
        startButton,
        projectButton,
        settingsButton,
        stageSizeButton,
        appModeButton,
        steppingButton,
        cloudButton,
        x,
        colors = this.isBright ? this.tabColors
        : [
            this.groupColor,
            this.frameColor.darker(50),
            this.frameColor.darker(50)
        ],
        activeColor = new Color(153, 255, 213),
        activeColors = [
            activeColor,
            activeColor.lighter(40),
            activeColor.lighter(40)
        ],
        myself = this;

    if (this.controlBar) {
        this.controlBar.destroy();
    }

    this.controlBar = new Morph();
    this.controlBar.color = this.frameColor;
    this.controlBar.setHeight(this.logo.height()); // height is fixed

    // let users manually enforce re-layout when changing orientation
    // on mobile devices
    // Leaving it out, because it's most probably unneeded
    /*
    this.controlBar.mouseClickLeft = function () {
        this.world().fillPage();
    };
    */

    this.add(this.controlBar);

    //smallStageButton
    button = new ToggleButtonMorph(
        null, //colors,
        this, // the IDE is the target
        'toggleStageSize',
        [
            new SymbolMorph('smallStage', 14),
            new SymbolMorph('normalStage', 14)
        ],
        () => this.isSmallStage // query
    );

    button.hasNeutralBackground = true;
    button.corner = 12;
    button.color = colors[0];
    button.highlightColor = colors[1];
    button.pressColor = colors[0];
    button.labelMinExtent = new Point(36, 18);
    button.padding = 0;
    button.labelShadowOffset = new Point(-1, -1);
    button.labelShadowColor = colors[1];
    button.labelColor = this.isBright ?
        WHITE
        : this.buttonLabelColor;
    button.contrast = this.buttonContrast;
    // button.hint = 'stage size\nsmall & normal';
    button.fixLayout();
    button.refresh();
    stageSizeButton = button;
    this.controlBar.add(stageSizeButton);
    this.controlBar.stageSizeButton = button; // for refreshing

    //appModeButton
    button = new ToggleButtonMorph(
        null, //colors,
        this, // the IDE is the target
        'toggleAppMode',
        [
            new SymbolMorph('fullScreen', 14),
            new SymbolMorph('normalScreen', 14)
        ],
        () => this.isAppMode // query
    );

    button.hasNeutralBackground = true;
    button.corner = 12;
    button.color = colors[0];
    button.highlightColor = colors[1];
    button.pressColor = colors[0];
    button.labelMinExtent = new Point(36, 18);
    button.padding = 0;
    button.labelShadowOffset = new Point(-1, -1);
    button.labelShadowColor = colors[1];
    button.labelColor = this.buttonLabelColor;
    button.contrast = this.buttonContrast;
    // button.hint = 'app & edit\nmodes';
    button.fixLayout();
    button.refresh();
    appModeButton = button;
    this.controlBar.add(appModeButton);
    this.controlBar.appModeButton = appModeButton; // for refreshing

    //steppingButton
    button = new ToggleButtonMorph(
        null, //colors,
        this, // the IDE is the target
        'toggleSingleStepping',
        [
            new SymbolMorph('footprints', 16),
            new SymbolMorph('footprints', 16)
        ],
        () => Process.prototype.enableSingleStepping // query
    );

    button.corner = 12;
    button.color = colors[0];
    button.highlightColor = colors[1];
    button.pressColor = activeColor;
    button.labelMinExtent = new Point(36, 18);
    button.padding = 0;
    button.labelShadowOffset = new Point(-1, -1);
    button.labelShadowColor = colors[1];
    button.labelColor = this.buttonLabelColor;
    button.contrast = this.buttonContrast;
    button.hint = 'Visible stepping';
    button.fixLayout();
    button.refresh();
    steppingButton = button;
    this.controlBar.add(steppingButton);
    this.controlBar.steppingButton = steppingButton; // for refreshing

    if (this.performerMode) {
        appModeButton.hide();
        stageSizeButton.hide();
    }

    // stopButton
    button = new ToggleButtonMorph(
        null, // colors
        this, // the IDE is the target
        'stopAllScripts',
        [
            new SymbolMorph('octagon', 14),
            new SymbolMorph('square', 14)
        ],
        () => this.stage ? // query
                myself.stage.enableCustomHatBlocks &&
                    myself.stage.threads.pauseCustomHatBlocks
            : true
    );

    button.corner = 12;
    button.color = colors[0];
    button.highlightColor = colors[1];
    button.pressColor = colors[2];
    button.labelMinExtent = new Point(36, 18);
    button.padding = 0;
    button.labelShadowOffset = new Point(-1, -1);
    button.labelShadowColor = colors[1];
    button.labelColor = new Color(
        this.isBright ? 128 : 200,
        0,
        0
    );
    button.contrast = this.buttonContrast;
    // button.hint = 'stop\nevery-\nthing';
    button.fixLayout();
    button.refresh();
    stopButton = button;
    this.controlBar.add(stopButton);
    this.controlBar.stopButton = stopButton; // for refreshing

    //pauseButton
    button = new ToggleButtonMorph(
        null, //colors,
        this, // the IDE is the target
        'togglePauseResume',
        [
            new SymbolMorph('pause', 12),
            new SymbolMorph('pointRight', 14)
        ],
        () => this.isPaused() // query
    );

    button.hasNeutralBackground = true;
    button.corner = 12;
    button.color = colors[0];
    button.highlightColor = colors[1];
    button.pressColor = colors[0];
    button.labelMinExtent = new Point(36, 18);
    button.padding = 0;
    button.labelShadowOffset = new Point(-1, -1);
    button.labelShadowColor = colors[1];
    button.labelColor = this.isBright ?
        new Color(220, 185, 0)
            : new Color(255, 220, 0);
    button.contrast = this.buttonContrast;
    // button.hint = 'pause/resume\nall scripts';
    button.fixLayout();
    button.refresh();
    pauseButton = button;
    this.controlBar.add(pauseButton);
    this.controlBar.pauseButton = pauseButton; // for refreshing

    // startButton
    button = new PushButtonMorph(
        this,
        'pressStart',
        new SymbolMorph('flag', 14)
    );
    button.corner = 12;
    button.color = colors[0];
    button.highlightColor = colors[1];
    button.pressColor = colors[2];
    button.labelMinExtent = new Point(36, 18);
    button.padding = 0;
    button.labelShadowOffset = new Point(-1, -1);
    button.labelShadowColor = colors[1];
    button.fps = 4;
    button.isActive = false;

    button.step = function () {
        var isRunning;
        if (!myself.stage) {
            return;
        }
        isRunning = !!myself.stage.threads.processes.length;
        if (isRunning === this.isActive) {
            return;
        }
        this.isActive = isRunning;
        if (isRunning) {
            this.color = activeColors[0];
            this.highlightColor = activeColors[1];
            this.pressColor = activeColors[2];
        } else {
            this.color = colors[0];
            this.highlightColor = colors[1];
            this.pressColor = colors[2];
        }
        this.rerender();
    };

    button.labelColor = new Color(
        0,
        this.isBright ? 100 : 200,
        0
    );
    button.contrast = this.buttonContrast;
    // button.hint = 'start green\nflag scripts';
    button.fixLayout();
    startButton = button;
    this.controlBar.add(startButton);
    this.controlBar.startButton = startButton;

    // steppingSlider
    slider = new SliderMorph(
        61,
        1,
        Process.prototype.flashTime * 100 + 1,
        6,
        'horizontal'
    );
    slider.action = (num) => {
        Process.prototype.flashTime = (num - 1) / 100;
        this.controlBar.refreshResumeSymbol();
    };
    // slider.alpha = MorphicPreferences.isFlat ? 0.1 : 0.3;
    slider.color = activeColor;
    slider.alpha = 0.3;
    slider.setExtent(new Point(50, 14));
    this.controlBar.add(slider);
    this.controlBar.steppingSlider = slider;

    // projectButton
    button = new PushButtonMorph(
        this,
        'projectMenu',
        new SymbolMorph('file', 14)
        //'\u270E'
    );
    button.corner = 12;
    button.color = colors[0];
    button.highlightColor = colors[1];
    button.pressColor = colors[2];
    button.labelMinExtent = new Point(36, 18);
    button.padding = 0;
    button.labelShadowOffset = new Point(-1, -1);
    button.labelShadowColor = colors[1];
    button.labelColor = this.buttonLabelColor;
    button.contrast = this.buttonContrast;
    // button.hint = 'open, save, & annotate project';
    button.fixLayout();
    projectButton = button;
    this.controlBar.add(projectButton);
    this.controlBar.projectButton = projectButton; // for menu positioning

    // settingsButton
    button = new PushButtonMorph(
        this,
        'settingsMenu',
        new SymbolMorph('gears', 14)
        //'\u2699'
    );
    button.corner = 12;
    button.color = colors[0];
    button.highlightColor = colors[1];
    button.pressColor = colors[2];
    button.labelMinExtent = new Point(36, 18);
    button.padding = 0;
    button.labelShadowOffset = new Point(-1, -1);
    button.labelShadowColor = colors[1];
    button.labelColor = this.buttonLabelColor;
    button.contrast = this.buttonContrast;
    // button.hint = 'edit settings';
    button.fixLayout();
    settingsButton = button;
    this.controlBar.add(settingsButton);
    this.controlBar.settingsButton = settingsButton; // for menu positioning

    // cloudButton
    button = new ToggleButtonMorph(
        null, //colors,
        this, // the IDE is the target
        'cloudMenu',
        [
            new SymbolMorph('cloudOutline', 11),
            new SymbolMorph('cloud', 11)
        ],
        () => !isNil(this.cloud.username) // query
    );

    button.hasNeutralBackground = true;
    button.corner = 12;
    button.color = colors[0];
    button.highlightColor = colors[1];
    button.pressColor = colors[0];
    button.labelMinExtent = new Point(36, 18);
    button.padding = 0;
    button.labelShadowOffset = new Point(-1, -1);
    button.labelShadowColor = colors[1];
    button.labelColor = this.buttonLabelColor;
    button.contrast = this.buttonContrast;
    // button.hint = 'cloud operations';
    button.fixLayout();
    button.refresh();
    cloudButton = button;
    this.controlBar.add(cloudButton);
    this.controlBar.cloudButton = cloudButton; // for menu positioning & refresh

    this.controlBar.fixLayout = function () {
        x = this.right() - padding;
        [stopButton, pauseButton, startButton].forEach(button => {
                button.setCenter(myself.controlBar.center());
                button.setRight(x);
                x -= button.width();
                x -= padding;
            }
        );

        x = startButton.left() - (3 * padding + 2 * stageSizeButton.width());
        if (!myself.config.noSprites) {
            x = Math.min(
                x,
                myself.right() - myself.stage.dimensions.x *
                    (myself.isSmallStage ? myself.stageRatio : 1) -
                    (myself.config.border || 0)
            );
            x = Math.max(x, this.left());
        }
        [stageSizeButton, appModeButton].forEach(button => {
                x += padding;
                button.setCenter(myself.controlBar.center());
                button.setLeft(x);
                x += button.width();
            }
        );

        slider.setCenter(myself.controlBar.center());
        if (myself.performerMode) {
            slider.setRight(startButton.left() - padding);
        } else {
            slider.setRight(stageSizeButton.left() - padding);
        }

        steppingButton.setCenter(myself.controlBar.center());
        steppingButton.setRight(slider.left() - padding);

        settingsButton.setCenter(myself.controlBar.center());
        settingsButton.setLeft(
            Math.max(
                this.left() - 55,
                Math.min(
                    this.left(),
                    steppingButton.left() -
                        settingsButton.width() -
                        padding -
                        35
                )
            )
        );

        if (myself.config.hideSettings) {
            settingsButton.hide();
        }

        projectButton.setCenter(myself.controlBar.center());

        if (myself.config.noImports || myself.config.hideProjects) {
            projectButton.hide();
        }

        if (myself.cloud.disabled) {
            cloudButton.hide();
            projectButton.setRight(settingsButton.left() - padding);
        } else {
            cloudButton.setCenter(myself.controlBar.center());
            cloudButton.setRight(settingsButton.left() - padding);
            projectButton.setRight(cloudButton.left() - padding);
        }

        this.refreshSlider();
        this.updateLabel();
    };

    this.controlBar.refreshSlider = function () {
        if (Process.prototype.enableSingleStepping && !myself.isAppMode) {
            slider.fixLayout();
            slider.rerender();
            slider.show();
        } else {
            slider.hide();
        }
        this.refreshResumeSymbol();
    };

    this.controlBar.refreshResumeSymbol = function () {
        var pauseSymbols;
        if (Process.prototype.enableSingleStepping &&
                Process.prototype.flashTime > 0.5) {
            myself.stage.threads.pauseAll(myself.stage);
            pauseSymbols = [
                new SymbolMorph('pause', 12),
                new SymbolMorph('stepForward', 14)
            ];
        } else {
            pauseSymbols = [
                new SymbolMorph('pause', 12),
                new SymbolMorph('pointRight', 14)
            ];
        }
        pauseButton.labelString = pauseSymbols;
        pauseButton.createLabel();
        pauseButton.fixLayout();
        pauseButton.refresh();
    };

    this.controlBar.updateLabel = function () {
        var prefix = myself.hasUnsavedEdits() ? '\u270E ' : '',
            suffix = myself.world().isDevMode ?
                ' - ' + localize('development mode') : '',
            name, scene, txt;

        if (this.label) {
            this.label.destroy();
        }
        if (myself.isAppMode || myself.config.hideProjectName) {
            return;
        }
        scene = myself.scenes.at(1) !== myself.scene ?
                ' (' + myself.scene.name + ')' : '';
        name = (myself.getProjectName() || localize('untitled'));
        if (!myself.config.preserveTitle) {
            document.title = "Snap! " +
                (myself.getProjectName() ? name : SnapVersion);
        }
        txt = new StringMorph(
            prefix + name +  scene + suffix,
            14,
            'sans-serif',
            true,
            false,
            false,
            IDE_Morph.prototype.isBright ? null : new Point(2, 1),
            myself.frameColor.darker(myself.buttonContrast)
        );
        txt.color = myself.buttonLabelColor;

        this.label = new FrameMorph();
        this.label.acceptsDrops = false;
        this.label.alpha = 0;
        txt.setPosition(this.label.position());
        this.label.add(txt);
        this.label.setExtent(
            new Point(
                steppingButton.left() - settingsButton.right() - padding * 2,
                txt.height()
            )
        );
        this.label.setCenter(this.center());
        this.label.setLeft(this.settingsButton.right() + padding);
        this.add(this.label);
    };
};

IDE_Morph.prototype.createCategories = function () {
    var myself = this,
        primCats = this.primitiveCategories(),
        categorySelectionAction = this.scene.unifiedPalette ? scrollToCategory
            : changePalette,
        categoryQueryAction = this.scene.unifiedPalette ? queryTopCategory
            : queryCurrentCategory,
        shift = this.config.noDefaultCat ? 4 : 0,
        flag = true;

    if (this.categories) {
        flag = this.categories.isVisible;
        this.categories.destroy();
    }
    this.categories = new Morph();
    this.categories.color = this.groupColor;
    this.categories.bounds.setWidth(this.paletteWidth);
    this.categories.buttons = [];
    this.categories.isVisible = flag;

    this.categories.droppedImage = (aCanvas, name, embeddedData) => {
        this.droppedImage(aCanvas, name, embeddedData, 'categories');
    };

    this.categories.refresh = function () {
        this.buttons.forEach(cat => {
            cat.refresh();
            if (cat.state) {
                cat.scrollIntoView();
            }
        });
    };

    this.categories.refreshEmpty = function () {
        // retained for backwards compatibility in 3rd party extensions
        myself.refreshEmptyCategories();
    };

    function changePalette(category) {
        return () => {
            myself.currentCategory = category;
            myself.categories.buttons.forEach(each =>
                each.refresh()
            );
            myself.refreshPalette(true);
        };
    }

    function scrollToCategory(category) {
        return () => myself.scrollPaletteToCategory(category);
    }

    function queryCurrentCategory(category) {
        return () => myself.currentCategory === category;
    }

    function queryTopCategory(category) {
        return () => myself.topVisibleCategoryInPalette() === category;
    }

    function addCategoryButton(category) {
        var button = categoryButton(category);
        myself.categories.add(button);
        myself.categories.buttons.push(button);
        return button;
    }

    function categoryButton(category) {
        var labelWidth = 75,
            colors = [
                myself.frameColor,
                myself.frameColor.darker(IDE_Morph.prototype.isBright ? 5 : 50),
                SpriteMorph.prototype.blockColor[category]
            ],
            button;

        button = new ToggleButtonMorph(
            colors,
            myself, // the IDE is the target
            categorySelectionAction(category),
            category[0].toUpperCase().concat(category.slice(1)), // label
            categoryQueryAction(category), // query
            null, // env
            null, // hint
            labelWidth, // minWidth
            true // has preview
        );

        button.category = category;
        button.corner = 8;
        button.padding = 0;
        button.labelShadowOffset = new Point(-1, -1);
        button.labelShadowColor = IDE_Morph.prototype.isBright ?
            CLEAR : colors[1];
        button.labelColor = myself.buttonLabelColor;
        if (IDE_Morph.prototype.isBright) {
            button.labelPressColor = WHITE;
        }
        button.fixLayout();
        button.refresh();
        return button;
    }

    function addCustomCategoryButton(category, color) {
        var labelWidth = 168,
            colors = [
                myself.frameColor,
                myself.frameColor.darker(IDE_Morph.prototype.isBright ? 5 : 50),
                color
            ],
            button;

        button = new ToggleButtonMorph(
            colors,
            myself, // the IDE is the target
            categorySelectionAction(category),
            category, // label
            categoryQueryAction(category), // query
            null, // env
            null, // hint
            labelWidth, // minWidth
            true // has preview
        );

        button.category = category;
        button.corner = 8;
        button.padding = 0;
        button.labelShadowOffset = new Point(-1, -1);
        button.labelShadowColor = IDE_Morph.prototype.isBright ?
            CLEAR : colors[1];
        button.labelColor = myself.buttonLabelColor;
        if (IDE_Morph.prototype.isBright) {
            button.labelPressColor = WHITE;
        }
        button.fixLayout();
        button.refresh();
        myself.categories.add(button);
        myself.categories.buttons.push(button);
        return button;
    }

    function fixCategoriesLayout() {
        var button = categoryButton('motion'),
            buttonWidth = button.width(),
            buttonHeight = button.height(),
            more = SpriteMorph.prototype.customCategories.size,
            len = primCats.length,
            halve = Math.ceil(len / 2),
            border = 3,
            xPadding = (200 // myself.logo.width()
                - border
                - buttonWidth * 2) / 3,
            yPadding = 2,
            l = myself.categories.left(),
            t = myself.categories.top(),
            scroller,
            row,
            col,
            i;

        myself.categories.children.forEach((button, i) => {
            row = i < len ? i % halve : i - Math.floor(len / 2);
            col = (i < halve || i > (len - 1)) ? 1 : 2;
            button.setPosition(new Point(
                l + (col * xPadding + ((col - 1) * buttonWidth)),
                t + (((row - shift) + 1) * yPadding + ((row - shift) *
                        buttonHeight) + border) +
                    (i > (len - 1) ? border + 2 : 0)
            ));
        });

        if (shift) { // hide the built-in category buttons
            for (i = 0; i < len; i += 1) {
                myself.categories.children[i].hide();
            }
        }

        if (more > 6) {
            scroller = new ScrollFrameMorph(null, null, myself.sliderColor);
            scroller.setColor(myself.groupColor);
            scroller.acceptsDrops = false;
            scroller.contents.acceptsDrops = false;
            scroller.setPosition(
                new Point(0, myself.categories.children[len].top())
            );
            scroller.setWidth(myself.paletteWidth);
            scroller.setHeight(buttonHeight * 6 + yPadding * 5);

            for (i = 0; i < more; i += 1) {
                scroller.addContents(myself.categories.children[len]);
            }
            myself.categories.add(scroller);
            myself.categories.scroller = scroller;
            myself.categories.setHeight(
                (halve + 1 - shift) * yPadding
                    + (halve - shift) * buttonHeight
                    + 6 * (yPadding + buttonHeight) + border + 2
                    + 2 * border
            );
        } else {
            myself.categories.setHeight(
                (halve + 1 - shift) * yPadding
                    + (halve - shift) * buttonHeight
                    + (more ?
                        (more * (yPadding + buttonHeight) + border + 2)
                            : 0)
                    + 2 * border
            );
        }
    }

    primCats.forEach(cat => addCategoryButton(cat));

    // sort alphabetically
    Array.from(
        SpriteMorph.prototype.customCategories.keys()
    ).sort().forEach(name =>
        addCustomCategoryButton(
            name,
            SpriteMorph.prototype.customCategories.get(name)
        )
    );

    fixCategoriesLayout();
    this.add(this.categories);
};

IDE_Morph.prototype.primitiveCategories = function () {
    // answer an array of categories for primitive blocks to be displayed
    // as buttons. By default these are all the usual ones, e.g. motion, looks
    // etc. but if the "hideEmptyCategories" setting is active only categories
    // that are populated with at least one block in at least one agent (sprite
    // or stage) in the current scene are answered
    var categories = SpriteMorph.prototype.categories.filter(cat =>
        !contains(['lists', 'other'], cat)),
        all;
    if (!this.scene.hideEmptyCategories) {
        return categories;
    }
    all = this.sprites.asArray();
    if (this.stage) {
        all = all.concat(this.stage);
    }
    return categories.filter(prim =>
        all.some(agent =>
            agent.populatedCategories()[prim]));
};

IDE_Morph.prototype.refreshEmptyCategories = function () {
    var dict = this.currentSprite.populatedCategories();
    dict.variables = dict.variables || dict.lists || dict.other;
    if (this.scene.hideEmptyCategories) {
        this.createCategories();
        this.createPaletteHandle();
        this.fixLayout();
    }
    this.categories.buttons.forEach(cat => {
        if (Object.hasOwn(dict, cat.category) && (dict[cat.category])) {
            cat.enable();
        } else {
            cat.disable();
        }
    });
};

IDE_Morph.prototype.createPalette = function (forSearching) {
    // assumes that the logo pane has already been created
    // needs the categories pane for layout
    var myself = this,
        vScrollAction;

    if (this.palette) {
        this.palette.destroy();
    }

    if (forSearching) {
        this.palette = new ScrollFrameMorph(
            null,
            null,
            this.currentSprite.sliderColor
        );
        this.palette.isForSearching = true;

        // search toolbar (floating cancel button):
        /* commented out for now
        this.palette.toolBar = new PushButtonMorph(
            this,
            () => {
                this.refreshPalette();
                this.palette.adjustScrollBars();
            },
            new SymbolMorph("magnifierOutline", 16)
        );
        this.palette.toolBar.alpha = 0.2;
        this.palette.toolBar.padding = 1;
        // this.palette.toolBar.hint = 'Cancel';
        this.palette.toolBar.labelShadowColor = new Color(140, 140, 140);
        this.palette.toolBar.fixLayout();
        this.palette.add(this.palette.toolBar);
	    */

    } else {
        this.palette = this.currentSprite.palette(this.currentCategory);
    }
    this.palette.isDraggable = false;
    this.palette.acceptsDrops = true;
    this.palette.enableAutoScrolling = false;
    this.palette.contents.acceptsDrops = false;

    if (this.scene.unifiedPalette) {
        this.palette.adjustScrollBars = function () {
            ScrollFrameMorph.prototype.adjustScrollBars.call(this);
            myself.categories.refresh();
        };

        vScrollAction = this.palette.vBar.action;
        this.palette.vBar.action = function (num) {
            vScrollAction(num);
            myself.categories.buttons.forEach(each => each.refresh());
        };
    }

    this.palette.wantsDropOf = (morph) => !(morph instanceof DialogBoxMorph);

    this.palette.reactToDropOf = (droppedMorph, hand) => {
        if (droppedMorph instanceof SpriteMorph) {
            this.removeSprite(droppedMorph);
        } else if (droppedMorph instanceof SpriteIconMorph) {
            droppedMorph.destroy();
            this.removeSprite(droppedMorph.object);
        } else if (droppedMorph instanceof CostumeIconMorph) {
            // this.currentSprite.wearCostume(null); // do we need this?
            droppedMorph.perish(myself.isAnimating ? 200 : 0);
        } else if (droppedMorph instanceof BlockMorph) {
            this.stage.threads.stopAllForBlock(droppedMorph);
            if (hand && hand.grabOrigin.origin instanceof ScriptsMorph) {
                hand.grabOrigin.origin.clearDropInfo();
                hand.grabOrigin.origin.lastDroppedBlock = droppedMorph;
                hand.grabOrigin.origin.recordDrop(hand.grabOrigin);
            }
            droppedMorph.perish(myself.isAnimating ? 200 : 0);
            this.currentSprite.recordUserEdit(
                'scripts',
                'block',
                'delete',
                droppedMorph.abstractBlockSpec()
            );
        } else {
            droppedMorph.perish(myself.isAnimating ? 200 : 0);
            if (droppedMorph instanceof CommentMorph) {
                this.currentSprite.recordUserEdit(
                    'scripts',
                    'comment',
                    'delete'
                );
            }
        }
    };

    this.palette.contents.reactToDropOf = (droppedMorph) => {
        // for "undrop" operation
        if (droppedMorph instanceof BlockMorph) {
            droppedMorph.destroy();
        }
    };

    this.palette.droppedImage = (aCanvas, name, embeddedData) => {
        this.droppedImage(aCanvas, name, embeddedData, 'palette');
    };

    this.palette.setWidth(this.logo.width());
    this.add(this.palette);
    return this.palette;
};

IDE_Morph.prototype.createPaletteHandle = function () {
    // assumes that the palette has already been created
    if (this.paletteHandle) {this.paletteHandle.destroy(); }
    this.paletteHandle = new PaletteHandleMorph(this.categories);
    this.add(this.paletteHandle);
};

IDE_Morph.prototype.createStage = function () {
    if (this.stage) {
        this.stage.destroy();
    }
    this.add(this.scene.stage);
    this.stage = this.scene.stage;
};

IDE_Morph.prototype.createStageHandle = function () {
    // assumes that the stage has already been created
    if (this.stageHandle) {this.stageHandle.destroy(); }
    if (!this.performerMode) {
        this.stageHandle = new StageHandleMorph(this.stage);
        this.add(this.stageHandle);
    }
};

IDE_Morph.prototype.createSpriteBar = function () {
    // assumes that the categories pane has already been created
    var rotationStyleButtons = [],
        thumbSize = new Point(45, 45),
        nameField,
        padlock,
        thumbnail,
        tabCorner = 15,
        tabColors = this.tabColors,
        tabBar = new AlignmentMorph('row', -tabCorner * 2),
        tab,
        symbols = [
            new SymbolMorph('arrowRightThin', 10),
            new SymbolMorph('turnAround', 10),
            new SymbolMorph('arrowLeftRightThin', 10),
        ],
        labels = ['don\'t rotate', 'can rotate', 'only face left/right'],
        myself = this;

    if (this.spriteBar) {
        this.spriteBar.destroy();
    }

    this.spriteBar = new Morph();
    this.spriteBar.color = this.frameColor;
    this.add(this.spriteBar);

    function addRotationStyleButton(rotationStyle) {
        var colors = myself.rotationStyleColors,
            button;

        button = new ToggleButtonMorph(
            colors,
            myself, // the IDE is the target
            () => {
                if (myself.currentSprite instanceof SpriteMorph) {
                    myself.currentSprite.rotationStyle = rotationStyle;
                    myself.currentSprite.changed();
                    myself.currentSprite.fixLayout();
                    myself.currentSprite.rerender();
                    myself.currentSprite.recordUserEdit(
                        'sprite',
                        'rotation',
                        rotationStyle
                    );
                }
                rotationStyleButtons.forEach(each =>
                    each.refresh()
                );
            },
            symbols[rotationStyle], // label
            () => myself.currentSprite instanceof SpriteMorph // query
                && myself.currentSprite.rotationStyle === rotationStyle,
            null, // environment
            localize(labels[rotationStyle])
        );

        button.corner = 8;
        button.labelMinExtent = new Point(11, 11);
        button.padding = 0;
        button.labelShadowOffset = new Point(-1, -1);
        button.labelShadowColor = colors[1];
        button.labelColor = myself.buttonLabelColor;
        button.fixLayout();
        button.refresh();
        rotationStyleButtons.push(button);
        button.setPosition(myself.spriteBar.position().add(new Point(2, 4)));
        button.setTop(button.top()
            + ((rotationStyleButtons.length - 1) * (button.height() + 2))
            );
        myself.spriteBar.add(button);
        if (myself.currentSprite instanceof StageMorph) {
            button.hide();
        }
        return button;
    }

    addRotationStyleButton(1);
    addRotationStyleButton(2);
    addRotationStyleButton(0);
    this.rotationStyleButtons = rotationStyleButtons;

    if (this.currentSprite instanceof SpriteMorph) {
        thumbnail = this.currentSprite.thumb(thumbSize);
        thumbnail.step = function () {
            if (thumbnail.version !== myself.currentSprite.version) {
                thumbnail.changed();
                thumbnail.version = myself.currentSprite.version;
            }
        };
    } else {
        thumbnail = new Morph();
        thumbnail.isCachingImage = true;
        thumbnail.bounds.setExtent(thumbSize);
        thumbnail.cachedImage = this.currentSprite.thumbnail(thumbSize);
        thumbnail.step = function () {
            if (thumbnail.version !== myself.currentSprite.version) {
                thumbnail.cachedImage = myself.currentSprite.thumbnail(
                    thumbSize,
                    thumbnail.cachedImage
                );
                thumbnail.changed();
                thumbnail.version = myself.currentSprite.version;
            }
        };
    }
    thumbnail.setPosition(
        rotationStyleButtons[0].topRight().add(new Point(5, 3))
    );
    this.spriteBar.add(thumbnail);
    thumbnail.fps = 3;

    nameField = new InputFieldMorph(this.currentSprite.name);
    nameField.setWidth(100); // fixed dimensions
    nameField.contrast = 90;
    nameField.setPosition(thumbnail.topRight().add(new Point(10, 3)));
    this.spriteBar.add(nameField);
    this.spriteBar.nameField = nameField;
    nameField.fixLayout();
    nameField.accept = function () {
        var newName = nameField.getValue();
        myself.currentSprite.setName(
            myself.newSpriteName(newName, myself.currentSprite)
        );
        nameField.setContents(myself.currentSprite.name);
    };
    this.spriteBar.reactToEdit = nameField.accept;

    // padlock
    padlock = new ToggleMorph(
        'checkbox',
        null,
        () => {
            this.currentSprite.isDraggable = !this.currentSprite.isDraggable;
            this.currentSprite.recordUserEdit(
                'sprite',
                'draggable',
                this.currentSprite.isDraggable
            );
        },
        localize('draggable'),
        () => this.currentSprite.isDraggable
    );
    padlock.label.isBold = false;
    padlock.label.setColor(this.buttonLabelColor);
    padlock.color = tabColors[2];
    padlock.highlightColor = tabColors[0];
    padlock.pressColor = tabColors[1];

    padlock.tick.shadowOffset = MorphicPreferences.isFlat ?
            ZERO : new Point(-1, -1);
    padlock.tick.shadowColor = BLACK;
    padlock.tick.color = this.buttonLabelColor;
    padlock.tick.isBold = false;
    padlock.tick.fixLayout();

    padlock.setPosition(nameField.bottomLeft().add(2));
    padlock.fixLayout();
    this.spriteBar.add(padlock);
    if (this.currentSprite instanceof StageMorph) {
        padlock.hide();
    }

    // tab bar
    tabBar.tabTo = function (tabString) {
        var active;
        if (myself.currentTab === tabString) {return; }
        myself.world().hand.destroyTemporaries();
        myself.currentTab = tabString;
        this.children.forEach(each => {
            each.refresh();
            if (each.state) {active = each; }
        });
        active.refresh(); // needed when programmatically tabbing
        myself.createSpriteEditor();
        myself.fixLayout('tabEditor');
    };

    tab = new TabMorph(
        tabColors,
        null, // target
        () => tabBar.tabTo('scripts'),
        [ // label
            new SymbolMorph('blocks', 10),
            localize('Scripts')
        ],
        () => this.currentTab === 'scripts' // query
    );
    tab.padding = 3;
    tab.corner = tabCorner;
    tab.edge = 1;
    tab.labelShadowOffset = new Point(-1, -1);
    tab.labelShadowColor = tabColors[1];
    tab.labelColor = this.buttonLabelColor;

    tab.getPressRenderColor = function () {
        if (MorphicPreferences.isFlat ||
                SyntaxElementMorph.prototype.alpha > 0.85) {
            return this.pressColor;
        }
        return this.pressColor.mixed(
            Math.max(SyntaxElementMorph.prototype.alpha - 0.15, 0),
            SpriteMorph.prototype.paletteColor
        );
    };

    tab.fixLayout();
    tabBar.add(tab);

    tab = new TabMorph(
        tabColors,
        null, // target
        () => tabBar.tabTo('costumes'),
        [ // label
            new SymbolMorph('brush', 10),
            localize(this.currentSprite instanceof SpriteMorph ? 'Costumes'
                : 'Backgrounds')
        ],
        () => this.currentTab === 'costumes' // query
    );
    tab.padding = 3;
    tab.corner = tabCorner;
    tab.edge = 1;
    tab.labelShadowOffset = new Point(-1, -1);
    tab.labelShadowColor = tabColors[1];
    tab.labelColor = this.buttonLabelColor;
    tab.fixLayout();
    tabBar.add(tab);

    tab = new TabMorph(
        tabColors,
        null, // target
        () => tabBar.tabTo('sounds'),
        [ // label
            new SymbolMorph('speaker', 10),
            localize('Sounds')
        ],
        () => this.currentTab === 'sounds' // query
    );
    tab.padding = 3;
    tab.corner = tabCorner;
    tab.edge = 1;
    tab.labelShadowOffset = new Point(-1, -1);
    tab.labelShadowColor = tabColors[1];
    tab.labelColor = this.buttonLabelColor;
    tab.fixLayout();
    tabBar.add(tab);

    tabBar.fixLayout();
    tabBar.children.forEach(each =>
        each.refresh()
    );
    this.spriteBar.tabBar = tabBar;
    this.spriteBar.add(this.spriteBar.tabBar);

    this.spriteBar.fixLayout = function () {
        this.tabBar.setLeft(this.left());
        this.tabBar.setBottom(this.bottom() + myself.padding);
    };
};

IDE_Morph.prototype.createSpriteEditor = function () {
    // assumes that the logo pane and the stage have already been created
    var scripts = this.currentSprite.scripts;

    if (this.spriteEditor) {
        this.spriteEditor.destroy();
    }

    if (this.currentTab === 'scripts') {
        scripts.isDraggable = false;
        if (this.performerMode) {
            scripts.alpha = 0;
        } else {
            scripts.alpha = 1;
            scripts.color = this.groupColor;
            scripts.cachedTexture = MorphicPreferences.isFlat ? null
                : this.scriptsTexture();
        }

        this.spriteEditor = new ScrollFrameMorph(
            scripts,
            null,
            this.sliderColor
        );
        if (this.performerMode) {
            this.spriteEditor.alpha = 0;
        } else {
            this.spriteEditor.color = this.groupColor;
        }
        this.spriteEditor.padding = 10;
        this.spriteEditor.growth = 50;
        this.spriteEditor.isDraggable = false;
        this.spriteEditor.acceptsDrops = false;
        this.spriteEditor.contents.acceptsDrops = true;

        scripts.scrollFrame = this.spriteEditor;
        scripts.updateToolbar();
        this.add(this.spriteEditor);
        this.spriteEditor.scrollX(this.spriteEditor.padding);
        this.spriteEditor.scrollY(this.spriteEditor.padding);
    } else if (this.currentTab === 'costumes') {
        this.spriteEditor = new WardrobeMorph(
            this.currentSprite,
            this.sliderColor
        );
        this.spriteEditor.color = this.groupColor;
        this.add(this.spriteEditor);
        this.spriteEditor.updateSelection();

        this.spriteEditor.acceptsDrops = false;
        this.spriteEditor.contents.acceptsDrops = false;
    } else if (this.currentTab === 'sounds') {
        this.spriteEditor = new JukeboxMorph(
            this.currentSprite,
            this.sliderColor
        );
        this.spriteEditor.color = this.groupColor;
        this.add(this.spriteEditor);
        this.spriteEditor.updateSelection();
        this.spriteEditor.acceptDrops = false;
        this.spriteEditor.contents.acceptsDrops = false;
    } else {
        this.spriteEditor = new Morph();
        this.spriteEditor.color = this.groupColor;
        this.spriteEditor.acceptsDrops = true;
        this.spriteEditor.reactToDropOf = (droppedMorph) => {
            if (droppedMorph instanceof DialogBoxMorph) {
                this.world().add(droppedMorph);
            } else if (droppedMorph instanceof SpriteMorph) {
                this.removeSprite(droppedMorph);
            } else {
                droppedMorph.destroy();
            }
        };
        this.add(this.spriteEditor);
    }

    this.spriteEditor.mouseEnterDragging = (morph) => {
        if (morph instanceof BlockMorph) {
            this.spriteBar.tabBar.tabTo('scripts');
        } else if (morph instanceof CostumeIconMorph) {
            this.spriteBar.tabBar.tabTo('costumes');
        } else if (morph instanceof SoundIconMorph) {
            this.spriteBar.tabBar.tabTo('sounds');
        }
    };

    this.spriteEditor.contents.mouseEnterDragging =
        this.spriteEditor.mouseEnterDragging;
};

IDE_Morph.prototype.createCorralBar = function () {
    // assumes the stage has already been created
    var padding = 5,
        newbutton,
        paintbutton,
        cambutton,
        trashbutton,
        flag = true,
        myself = this,
        colors = IDE_Morph.prototype.isBright ? this.tabColors
        : [
            this.groupColor,
            this.frameColor.darker(50),
            this.frameColor.darker(50)
        ];

    if (this.corralBar) {
        flag = this.corralBar.isVisible;
        this.corralBar.destroy();
    }

    this.corralBar = new Morph();
    this.corralBar.color = this.frameColor;
    this.corralBar.isVisible = flag;
    this.corralBar.setHeight(this.logo.height()); // height is fixed
    this.corralBar.setWidth(this.stage.width());
    this.add(this.corralBar);

    // new sprite button
    newbutton = new PushButtonMorph(
        this,
        "addNewSprite",
        new SymbolMorph("turtlePlus", 14)
    );
    newbutton.corner = 12;
    newbutton.color = colors[0];
    newbutton.highlightColor = colors[1];
    newbutton.pressColor = colors[2];
    newbutton.labelMinExtent = new Point(36, 18);
    newbutton.padding = 0;
    newbutton.labelShadowOffset = new Point(-1, -1);
    newbutton.labelShadowColor = colors[1];
    newbutton.labelColor = this.buttonLabelColor;
    newbutton.contrast = this.buttonContrast;
    newbutton.hint = "add a new Turtle sprite";
    newbutton.fixLayout();
    newbutton.setCenter(this.corralBar.center());
    newbutton.setLeft(this.corralBar.left() + padding);
    this.corralBar.add(newbutton);

    paintbutton = new PushButtonMorph(
        this,
        "paintNewSprite",
        new SymbolMorph("brushPlus", 15)
    );
    paintbutton.corner = 12;
    paintbutton.color = colors[0];
    paintbutton.highlightColor = colors[1];
    paintbutton.pressColor = colors[2];
    paintbutton.labelMinExtent = new Point(36, 18);
    paintbutton.padding = 0;
    paintbutton.labelShadowOffset = new Point(-1, -1);
    paintbutton.labelShadowColor = colors[1];
    paintbutton.labelColor = this.buttonLabelColor;
    paintbutton.contrast = this.buttonContrast;
    paintbutton.hint = "paint a new sprite";
    paintbutton.fixLayout();
    paintbutton.setCenter(this.corralBar.center());
    paintbutton.setLeft(
        this.corralBar.left() + padding + newbutton.width() + padding
    );
    this.corralBar.add(paintbutton);

    if (CamSnapshotDialogMorph.prototype.enableCamera) {
        cambutton = new PushButtonMorph(
                this,
                "newCamSprite",
                new SymbolMorph("cameraPlus", 15)
                );
        cambutton.corner = 12;
        cambutton.color = colors[0];
        cambutton.highlightColor = colors[1];
        cambutton.pressColor = colors[2];
        cambutton.labelMinExtent = new Point(36, 18);
        cambutton.padding = 0;
        cambutton.labelShadowOffset = new Point(-1, -1);
        cambutton.labelShadowColor = colors[1];
        cambutton.labelColor = this.buttonLabelColor;
        cambutton.contrast = this.buttonContrast;
        cambutton.hint = "take a camera snapshot and\n" +
        	"import it as a new sprite";
        cambutton.fixLayout();
        cambutton.setCenter(this.corralBar.center());
        cambutton.setLeft(
            this.corralBar.left() +
            padding +
            newbutton.width() +
            padding +
            paintbutton.width() +
            padding
        );
        this.corralBar.add(cambutton);
        document.addEventListener(
            'cameraDisabled',
            event => {
                cambutton.disable();
                cambutton.hint =
                    CamSnapshotDialogMorph.prototype.notSupportedMessage;
            }
        );
    }

    // trash button
    trashbutton = new PushButtonMorph(
        this,
        "undeleteSprites",
        new SymbolMorph("trash", 18)
    );
    trashbutton.corner = 12;
    trashbutton.color = colors[0];
    trashbutton.highlightColor = colors[1];
    trashbutton.pressColor = colors[2];
    trashbutton.labelMinExtent = new Point(36, 18);
    trashbutton.padding = 0;
    trashbutton.labelShadowOffset = new Point(-1, -1);
    trashbutton.labelShadowColor = colors[1];
    trashbutton.labelColor = this.buttonLabelColor;
    trashbutton.contrast = this.buttonContrast;
    // trashbutton.hint = "bring back deleted sprites";
    trashbutton.fixLayout();
    trashbutton.setCenter(this.corralBar.center());
    trashbutton.setRight(this.corralBar.right() - padding);
    this.corralBar.add(trashbutton);

    trashbutton.wantsDropOf = (morph) =>
        morph instanceof SpriteMorph || morph instanceof SpriteIconMorph;

    trashbutton.reactToDropOf = (droppedMorph) => {
        if (droppedMorph instanceof SpriteMorph) {
            this.removeSprite(droppedMorph);
        } else if (droppedMorph instanceof SpriteIconMorph) {
            droppedMorph.destroy();
            this.removeSprite(droppedMorph.object);
        }
    };

    this.corralBar.fixLayout = function () {
        function updateDisplayOf(button) {
            if (button && button.right() > trashbutton.left() - padding) {
                button.hide();
            } else {
                button.show();
            }
        }
        this.setWidth(myself.stage.width());
        trashbutton.setRight(this.right() - padding);
        updateDisplayOf(cambutton);
        updateDisplayOf(paintbutton);
    };
};

IDE_Morph.prototype.createCorral = function (keepSceneAlbum) {
    // assumes the corral bar has already been created
    var frame, padding = 5, myself = this,
        album = this.corral? this.corral.album : null;

    this.createStageHandle();
    this.createPaletteHandle();

    if (this.corral) {
        this.corral.destroy();
    }

    this.corral = new Morph();
    this.corral.color = this.groupColor;
    this.corral.getRenderColor = ScriptsMorph.prototype.getRenderColor;

    this.add(this.corral);

    this.corral.stageIcon = new SpriteIconMorph(this.stage);
    this.corral.stageIcon.isDraggable = false;
    this.corral.add(this.corral.stageIcon);

    frame = new ScrollFrameMorph(null, null, this.sliderColor);
    frame.acceptsDrops = false;
    frame.contents.acceptsDrops = false;

    frame.contents.wantsDropOf = (morph) => morph instanceof SpriteIconMorph;

    frame.contents.reactToDropOf = (spriteIcon) =>
        this.corral.reactToDropOf(spriteIcon);

    frame.alpha = 0;

    this.sprites.asArray().forEach(morph => {
        if (!morph.isTemporary) {
            frame.contents.add(new SpriteIconMorph(morph));
        }
    });

    this.corral.frame = frame;
    this.corral.add(frame);

    // scenes corral
    this.corral.album = keepSceneAlbum ? album
            : new SceneAlbumMorph(this, this.sliderColor);
    this.corral.album.color = this.frameColor;
    this.corral.add(this.corral.album);

    this.corral.fixLayout = function () {
        this.stageIcon.setCenter(this.center());
        this.stageIcon.setLeft(this.left() + padding);

        // scenes
        if (myself.tutorial || myself.scenes.length() < 2) {
            this.album.hide();
        } else {
            this.stageIcon.setTop(this.top());
            this.album.show();
            this.album.setLeft(this.left());
            this.album.setTop(this.stageIcon.bottom() + padding);
            this.album.setWidth(this.stageIcon.width() + padding * 2);
            this.album.setHeight(
                this.height() - this.stageIcon.height() - padding
            );
        }

        this.frame.setLeft(this.stageIcon.right() + padding);
        this.frame.setExtent(new Point(
            this.right() - this.frame.left(),
            this.height()
        ));
        this.arrangeIcons();
        this.refresh();
    };

    this.corral.arrangeIcons = function () {
        var x = this.frame.left(),
            y = this.frame.top(),
            max = this.frame.right(),
            start = this.frame.left();

        this.frame.contents.children.forEach(icon => {
            var w = icon.width();

            if (x + w > max) {
                x = start;
                y += icon.height(); // they're all the same
            }
            icon.setPosition(new Point(x, y));
            x += w;
        });
        this.frame.contents.adjustBounds();
    };

    this.corral.addSprite = function (sprite) {
        this.frame.contents.add(new SpriteIconMorph(sprite));
        this.fixLayout();
        sprite.recordUserEdit(
            'corral',
            'add',
            sprite.name
        );
    };

    this.corral.refresh = function () {
        this.stageIcon.refresh();
        this.frame.contents.children.forEach(icon =>
            icon.refresh()
        );
    };

    this.corral.wantsDropOf = (morph) => morph instanceof SpriteIconMorph;

    this.corral.reactToDropOf = function (spriteIcon) {
        var idx = 1,
            pos = spriteIcon.position();
        spriteIcon.destroy();
        this.frame.contents.children.forEach(icon => {
            if (pos.gt(icon.position()) || pos.y > icon.bottom()) {
                idx += 1;
            }
        });
        myself.sprites.add(spriteIcon.object, idx);
        myself.createCorral(true); // keep scenes
        myself.fixLayout();
    };
};

// IDE_Morph layout

IDE_Morph.prototype.fixLayout = function (situation) {
    // situation is a string, i.e.
    // 'selectSprite' or 'refreshPalette' or 'tabEditor'
    var padding = this.padding,
        cnf = this.config,
        border = cnf.border || 0,
        flag,
        mz,
        maxPaletteWidth;

    // logo
    this.logo.setLeft(this.left() + border);
    this.logo.setTop(this.top() + border);

    if (situation !== 'refreshPalette') {
        // controlBar
        this.controlBar.setPosition(this.logo.topRight());
        this.controlBar.setWidth(
            this.right() - this.controlBar.left() - border
        );
        this.controlBar.fixLayout();

        // categories
        this.categories.setLeft(this.logo.left());
        this.categories.setTop(
            cnf.hideControls ? this.top() + border : this.logo.bottom()
        );
        this.categories.setWidth(this.paletteWidth);
        if (this.categories.scroller) {
            this.categories.scroller.setWidth(this.paletteWidth);
        }
    }

    // palette
    this.palette.setLeft(this.logo.left());
    this.palette.setTop(
        cnf.hideCategories ?
            (cnf.hideControls ?
                this.top() + border
                : this.controlBar.bottom() + padding)
            : this.categories.bottom()
    );
    this.palette.setHeight(this.bottom() - this.palette.top() - border);
    this.palette.setWidth(this.paletteWidth);

    if (situation !== 'refreshPalette') {
        // stage
        if (this.performerMode) {
            this.stage.setLeft(this.palette.right() + padding);
            this.stage.setTop(this.spriteBar.bottom() + padding);
            this.stage.setScale(1);
            this.stageRatio = 1;
            this.isSmallStage = false;
            this.stage.dimensions = new Point(
                    (this.width() - this.palette.width()) / this.performerScale,
                    (this.palette.height() -
                        this.corralBar.height() -
                        this.corral.childThatIsA(SpriteIconMorph).height()
                    ) / this.performerScale
            );
            this.stage.stopVideo();
            this.stage.setExtent(new Point(
                this.stage.dimensions.x * this.performerScale,
                this.stage.dimensions.y * this.performerScale
            ));
            this.stage.resizePenTrails();
            Costume.prototype.maxDimensions = this.stage.dimensions;
            this.paletteHandle.fixLayout();
            this.controlBar.stageSizeButton.hide();
        } else if (this.isEmbedMode) {
            this.stage.setScale(Math.floor(Math.min(
                this.width() / this.stage.dimensions.x,
                this.height() / this.stage.dimensions.y
                ) * 100) / 100);
            flag = this.embedPlayButton.flag;
            flag.size = Math.floor(Math.min(
                        this.width(), this.height())) / 5;
            flag.fixLayout();
            this.embedPlayButton.size = flag.size * 1.6;
            this.embedPlayButton.fixLayout();
            if (this.embedOverlay) {
                this.embedOverlay.setExtent(this.extent());
            }
            this.stage.setCenter(this.center());
            this.embedPlayButton.setCenter(this.stage.center());
            flag.setCenter(this.embedPlayButton.center());
            flag.setLeft(flag.left() + flag.size * 0.1); // account for slight asymmetry
        } else if (this.isAppMode) {
            this.stage.setScale(Math.min(
                (this.width() - padding * 2) / this.stage.dimensions.x,
                (this.height() - this.controlBar.height() * 2 - padding * 2)
                    / this.stage.dimensions.y
            ));
            this.stage.setCenter(this.center());
        } else {
            this.stage.setScale(this.isSmallStage ? this.stageRatio : 1);
            this.stage.setTop(
                cnf.hideControls ?
                    this.top() + border
                        : this.logo.bottom() + padding
            );
            this.stage.setRight(this.right() - border);
            if (cnf.noSprites) {
                maxPaletteWidth = Math.max(
                    200,
                    this.width() -
                    border * 2
                );
            } else {
                maxPaletteWidth = Math.max(
                    200,
                    this.width() -
                        this.stage.width() -
                        this.spriteBar.tabBar.width() -
                        padding * 2 -
                        border * 2
                );
            }
            if (this.paletteWidth > maxPaletteWidth) {
                this.paletteWidth = maxPaletteWidth;
                this.fixLayout();
            }
            this.stageHandle.fixLayout();
            this.paletteHandle.fixLayout();
        }

        // spriteBar
        this.spriteBar.setLeft(cnf.noPalette ?
            this.left() + border
            : this.paletteWidth + padding + border
        );
        this.spriteBar.setTop(
            cnf.hideControls ?
                this.top() + border
                    : this.logo.bottom() + padding
        );
        this.spriteBar.setWidth(
            Math.max(0, this.stage.left() - padding - this.spriteBar.left())
        );
        this.spriteBar.setHeight(
            Math.round(this.logo.height() * 2.6)
        );
        this.spriteBar.fixLayout();

        // spriteEditor
        if (this.spriteEditor.isVisible) {
            if (this.performerMode) {
                this.spriteEditor.setTop(this.stage.top());
                this.spriteEditor.setLeft(this.stage.left());
                this.spriteEditor.setWidth(this.stage.width());
                this.spriteEditor.setHeight(this.stage.height());
            } else {
                this.spriteEditor.setLeft(this.spriteBar.left());
                this.spriteEditor.setTop(
                    cnf.noSprites || cnf.noSpriteEdits ?
                    (cnf.hideControls ? this.top() + border
                        : this.controlBar.bottom() + padding)
                    : this.spriteBar.bottom() + padding
                );
                this.spriteEditor.setWidth(
                    cnf.noSprites ?
                        this.right() - this.spriteEditor.left() - border
                        : this.spriteBar.width()
                );
                this.spriteEditor.setHeight(
                    this.bottom() - this.spriteEditor.top() - border
                );
            }
        }

        // corralBar
        this.corralBar.setLeft(this.stage.left());
        this.corralBar.setTop(this.stage.bottom() + padding);
        this.corralBar.setWidth(this.stage.width());

        // corral
        if (!contains(['selectSprite', 'tabEditor'], situation)) {
            this.corral.setPosition(this.corralBar.bottomLeft());
            this.corral.setWidth(this.stage.width());
            this.corral.setHeight(this.bottom() - this.corral.top() - border);
            this.corral.fixLayout();
        }
    }

    // adjust the global zoom if necessary
    mz = this.maxZoom();
    if (mz < (ZOOM * 100) && mz >= 100) {
        this.setZoom(mz);
    }
};

// IDE_Morph project properties

IDE_Morph.prototype.getProjectName = function () {
    return this.scenes.at(1).name;
};

IDE_Morph.prototype.setProjectName = function (string) {
    var projectScene = this.scenes.at(1),
        name = this.newSceneName(string, projectScene);
    if (name !== projectScene.name) {
        projectScene.name = name;
        projectScene.stage.version = Date.now();
        this.recordUnsavedChanges();
        if (projectScene === this.scene) {
            this.controlBar.updateLabel();
        }
    }
    return name;
};

IDE_Morph.prototype.getProjectNotes = function () {
    return this.scenes.at(1).notes;
};

IDE_Morph.prototype.setProjectNotes = function (string) {
    var projectScene = this.scenes.at(1);
    if (string !== projectScene.notes) {
        projectScene.notes = string;
        projectScene.stage.version = Date.now();
        this.recordUnsavedChanges();
        if (projectScene === this.scene) {
            this.controlBar.updateLabel();
        }
    }
};

// IDE_Morph resizing

IDE_Morph.prototype.setExtent = function (point) {
    var cnf = this.config,
        minExt,
        ext,
        maxWidth,
        maxHeight,
        minRatio,
        maxRatio,
        newRatio,
        delta;

    // determine the minimum dimensions making sense for the current mode
    if (this.isAppMode) {
        minExt = new Point(100, 100);
        if (!this.isEmbedMode) {
            minExt = minExt.add(this.controlBar.height() + 10);
        }
    } else if (cnf.noSprites) {
        minExt = new Point(100, 100);
    } else {
        minExt = new Point(this.minWidth(), this.minHeight());
    }
    if (this.performerMode) {
        ext = point;
    } else {
        ext = point.max(minExt);
    }
    if (!this.isAppMode) {
        // in edit mode adjust stage ratio if necessary
        // (in presentation mode this is already handled separately)
        if (!cnf.noSprites) {
            maxWidth = ext.x -
                (200 + this.spriteBar.tabBar.width() + (this.padding * 2));
            maxHeight = ext.y -
                SpriteIconMorph.prototype.thumbSize.y * 3;
            minRatio = Math.max(
                this.minStageWidth() / this.stage.dimensions.x,
                this.minStageHeight() / this.stage.dimensions.y
            );
            maxRatio = Math.min(
                maxWidth / this.stage.dimensions.x,
                maxHeight / this.stage.dimensions.y
            );
            newRatio = Math.min(
                maxRatio,
                Math.max(minRatio, this.stageRatio)
            );
            if (
                ext.gt(this.extent()) &&
                newRatio < 1 &&
                this.stage.extent().lt(new Point(maxWidth, maxHeight))
            ) {
                delta = ext.divideBy(this.extent());
                delta = Math.min(delta.x, delta.y);
                newRatio = Math.min(newRatio * delta, 1);
            }
            this.stageRatio = newRatio;
            this.isSmallStage = (this.stageRatio !== 1);
            this.controlBar.stageSizeButton.refresh();
        }
    }

    // apply
    IDE_Morph.uber.setExtent.call(this, ext);
    this.fixLayout();
};

IDE_Morph.prototype.minWidth = function () {
    // answer the minimum horizontal space required to render the full IDE
    // in edit mode with all panes and UI elements,
    // constrained by displaying all elements in the control bar
    var buttons = this.controlBar.children.filter(morph =>
            morph instanceof PushButtonMorph),
        minControlBarWidth = this.logo.width() - 60 +
            buttons.map(each => each.width()).reduce((a, b) => a + b) +
                this.controlBar.steppingSlider.width(),
        minTabBarWidth = this.minStageWidth() +
            this.spriteBar.tabBar.width() +
            this.logo.width();
    return Math.max(minControlBarWidth, minTabBarWidth);
};

IDE_Morph.prototype.minHeight = function () {
    // answer the minimum vertical space required to render the full IDE
    // in edit mode with all panes and UI elements,
    // constrained by displaying the control bar, and whichever requires more
    // space:
    // - a minimal stage and the corral with a single row of icons
    //      - the stage height is constrained by the minimum stage width
    // - the category buttons including user defined ones, a minimal palette
    // - the sprite bar (name field and tabs) and a minimal scripts pane
    var left = this.categories.height() + 100,
        middle = this.spriteBar.height() + 100,
        right = this.minStageHeight() +
            SpriteIconMorph.prototype.thumbSize.y * 3;
    return this.controlBar.height() + Math.max(left, middle, right);
};

IDE_Morph.prototype.minStageWidth = function () {
    // answer the minimum horizontal space to which the stage with its current
    // dimensions can be reduced without distorting the layout of the IDE in
    // edit mode, constrained by being able to display a minimal corral with
    // 2 icons and scroll bars
    return SpriteIconMorph.prototype.thumbSize.x * 3;
};

IDE_Morph.prototype.minStageHeight = function () {
    // answer the minimum vertical space required to display a minimal
    // renditions of the stage in its current dimensions,
    // constrained by the stage's dimensions and its minimum width
    var ratio = this.minStageWidth() / this.stage.dimensions.x;
    return this.stage.dimensions.y * ratio;
};

// IDE_Morph rendering

IDE_Morph.prototype.render = function (ctx) {
    var frame;
    IDE_Morph.uber.render.call(this, ctx);
    if (this.isAppMode && this.stage) {
        // draw a subtle outline rectangle around the stage
        // in presentation mode
        frame = this.stage.bounds.translateBy(
            this.position().neg()
        ).expandBy(2);
        ctx.strokeStyle = (this.isBright ? this.backgroundColor
            : this.groupColor).toString();
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(frame.origin.x, frame.origin.y);
        ctx.lineTo(frame.corner.x, frame.origin.y);
        ctx.lineTo(frame.corner.x, frame.corner.y);
        ctx.lineTo(frame.origin.x, frame.corner.y);
        ctx.closePath();
        ctx.stroke();
    }
};

// IDE_Morph events

IDE_Morph.prototype.reactToWorldResize = function (rect) {
    if (this.isAutoFill) {
        this.setPosition(rect.origin);
        this.setExtent(rect.extent());
    }
    if (this.filePicker) {
        document.body.removeChild(this.filePicker);
        this.filePicker = null;
        this.isImportingLocalFile = false;
    }
};

IDE_Morph.prototype.beginBulkDrop = function () {
    this.bulkDropInProgress = true;
    this.cachedSceneFlag = this.isAddingScenes;
    this.isAddingScenes = true;
};

IDE_Morph.prototype.endBulkDrop = function () {
    this.isAddingScenes = this.cachedSceneFlag;
    this.bulkDropInProgress = false;
};

IDE_Morph.prototype.droppedImage = function (aCanvas, name, embeddedData, src) {
    if (this.config.noImports) {return; }

    var costume = new Costume(
        aCanvas,
        this.currentSprite.newCostumeName(
            name ? name.split('.')[0] : '' // up to period
        )
    );

    if (costume.isTainted()) {
        this.inform(
            'Unable to import this image',
            'The picture you wish to import has been\n' +
                'tainted by a restrictive cross-origin policy\n' +
                'making it unusable for costumes in Snap!. \n\n' +
                'Try downloading this picture first to your\n' +
                'computer, and import it from there.'
        );
        return;
    }

    // directly import embedded blocks if the image was dropped on
    // a scripting area or the palette, otherwise import as costume
    // (with embedded data)
    if (!this.isImportingLocalFile &&
        isString(embeddedData) &&
        ['scripts', 'palette', 'categories'].includes(src) &&
        embeddedData[0] === '<' &&
        ['blocks', 'block', 'script', 'sprite'].some(tag =>
            embeddedData.slice(1).startsWith(tag))
    ) {
        this.isImportingLocalFile = false;
        return this.droppedText(embeddedData, name, '');
    }

    this.isImportingLocalFile = false;
    costume.embeddedData = embeddedData || null;
    this.currentSprite.addCostume(costume);
    this.currentSprite.wearCostume(costume);
    this.spriteBar.tabBar.tabTo('costumes');
    this.spriteEditor.updateList();
    this.hasChangedMedia = true;
    this.currentSprite.recordUserEdit(
        'costume',
        'imported',
        costume.name
    );
};

IDE_Morph.prototype.droppedSVG = function (anImage, name) {
    if (this.config.noImports) {return; }

    var myself,
        viewBox,
        w = 300, h = 150, // setting HTMLImageElement default values
        scale = 1,
        svgNormalized,
        headerLenght = anImage.src.search('base64') + 7,
            // usually 26 from "data:image/svg+xml;base64,"
        svgStrEncoded = anImage.src.substring(headerLenght),
        svgObj = new DOMParser().parseFromString(
            atob(svgStrEncoded), "image/svg+xml"
        ).firstElementChild,
        normalizing = true; // false; // v11.1: always reconfigure SVGs

    name = name.split('.')[0];

    // checking for svg 'width' and 'height' attributes
    if (svgObj.attributes.getNamedItem("width") &&
            svgObj.attributes.getNamedItem("height")) {
        w = parseFloat(svgObj.attributes.getNamedItem("width").value);
        h = parseFloat(svgObj.attributes.getNamedItem("height").value);
    } else {
        normalizing = true;
    }

    // checking for svg 'viewBox' attribute
    if (svgObj.attributes.getNamedItem("viewBox")) {
        viewBox = svgObj.attributes.getNamedItem('viewBox').value;
        viewBox = viewBox.split(/[ ,]/).filter(item => item);
        if (viewBox.length == 4) {
            if (normalizing) {
                w = parseFloat(viewBox[2]);
                h = parseFloat(viewBox[3]);
            }
        }
    } else {
        svgObj.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
        normalizing = true;
    }

    // checking if the costume is bigger than the stage and, if so, fit it
    if (this.stage.dimensions.x < w || this.stage.dimensions.y < h) {
        scale = Math.min(
            (this.stage.dimensions.x / w),
            (this.stage.dimensions.y / h)
        );
        normalizing = true;
        w = w * scale;
        h = h * scale;
    }

    // loading image, normalized if it needed
    // all the images are:
        // sized, with 'width' and 'height' attributes
        // fitted to stage dimensions
        // and with their 'viewBox' attribute
    if (normalizing) {
        svgNormalized = new Image(w, h);
        svgObj.setAttribute('width', w);
        svgObj.setAttribute('height', h);
        svgNormalized.src = 'data:image/svg+xml;base64,' +
            btoa(new XMLSerializer().serializeToString(svgObj));
        myself = this;
        svgNormalized.onload = () => myself.loadSVG(svgNormalized, name);
    } else {
        this.loadSVG(anImage, name);
    }
};

IDE_Morph.prototype.loadSVG = function (anImage, name) {
    var costume = new SVG_Costume(anImage, name);

    this.currentSprite.addCostume(costume);
    this.currentSprite.wearCostume(costume);
    this.spriteBar.tabBar.tabTo('costumes');
    this.spriteEditor.updateList();
    this.hasChangedMedia = true;
};

IDE_Morph.prototype.droppedAudio = function (anAudio, name) {
    if (this.config.noImports) {return; }

    if (anAudio.src.indexOf('data:audio') !== 0) {
        // fetch and base 64 encode samples using FileReader
        this.getURL(
            anAudio.src,
            blob => {
                var reader = new window.FileReader();
                reader.readAsDataURL(blob);
                reader.onloadend = () => {
                	var base64 = reader.result;
                    base64 = 'data:audio/mpeg;base64,' +
                        base64.split(',')[1];
                    anAudio.src = base64;
                    this.droppedAudio(anAudio, name);
                };
            },
            'blob'
        );
    } else {
    	this.currentSprite.addSound(anAudio, name.split('.')[0]); // up to '.'
    	this.spriteBar.tabBar.tabTo('sounds');
    	this.hasChangedMedia = true;
        this.currentSprite.recordUserEdit(
            'sound',
            'imported',
            name
        );
    }
};

IDE_Morph.prototype.droppedText = function (aString, name, fileType) {
    if (this.config.noImports) {return; }

    var lbl = name ? name.split('.')[0] : '',
        ext = name ? name.slice(name.lastIndexOf('.') + 1).toLowerCase() : '',
        setting = this.isAddingScenes;

    // handle the special situation of adding a scene to the current project
    if (this.isAddingNextScene) {
        this.isAddingScenes = true;
        if (aString.indexOf('<project') === 0) {
            location.hash = '';
            this.openProjectString(aString);
        } else if (aString.indexOf('<snapdata') === 0) {
            location.hash = '';
            this.openCloudDataString(aString);
        }
        this.isAddingScenes = setting;
        this.isAddingNextScene = false;
        return;
    }

    // check for Snap specific files, projects, libraries, sprites, scripts
    if (aString.indexOf('<project') === 0) {
        this.backup(
            () => {
                location.hash = '';
                this.openProjectString(aString);
            }
        );
        return;
    }
    if (aString.indexOf('<snapdata') === 0) {
        location.hash = '';
        return this.openCloudDataString(aString);
    }

    this.recordUnsavedChanges();

    if (aString.indexOf('<blocks') === 0) {
        return this.openBlocksString(aString, lbl, true);
    }
    if (aString.indexOf('<sprites') === 0) {
        return this.openSpritesString(aString);
    }
    if (aString.indexOf('<media') === 0) {
        return this.openMediaString(aString);
    }
    if (aString.indexOf('<block') === 0) {
        aString = '<script>' + aString + '</script>';
    }
    if (aString.indexOf('<scriptsonly') === 0) {
        return this.openScriptsOnlyString(aString);
    }
    if (aString.indexOf('<script') === 0) {
        return this.openScriptString(aString);
    }

    // check for encoded data-sets, CSV, JSON
    if (fileType.indexOf('csv') !== -1 || ext === 'csv') {
        return this.openDataString(aString, lbl, 'csv');
    }
    if (fileType.indexOf('json') !== -1 || ext === 'json') {
        return this.openDataString(aString, lbl, 'json');
    }

    // import as plain text data
    this.openDataString(aString, lbl, 'text');
};

IDE_Morph.prototype.droppedBinary = function (anArrayBuffer, name) {
    if (this.config.noImports) {return; }

    // dynamically load ypr->Snap!
    var ypr = document.getElementById('ypr'),
        myself = this,
        suffix = name.substring(name.length - 3);

    if (suffix.toLowerCase() !== 'ypr') {return; }

    function loadYPR(buffer, lbl) {
        var reader = new sb.Reader(),
            pname = lbl.split('.')[0]; // up to period
        reader.onload = function (info) {
            myself.droppedText(new sb.XMLWriter().write(pname, info));
        };
        reader.readYPR(new Uint8Array(buffer));
    }

    if (!ypr) {
        ypr = document.createElement('script');
        ypr.id = 'ypr';
        ypr.onload = function () {loadYPR(anArrayBuffer, name); };
        document.head.appendChild(ypr);
        ypr.src = this.resourceURL('src', 'ypr.js');
    } else {
        loadYPR(anArrayBuffer, name);
    }
};

// IDE_Morph global zoom gesture events

IDE_Morph.prototype.mouseScroll = function (y) {
    if (this.world().currentKey === 16 && !this.config.hideSettings) {
        this.setZoom(ZOOM * 100 - y * 5);
    }
};

IDE_Morph.prototype.mouseDoubleClick = function () {
    if (this.world().currentKey === 16 && !this.config.hideSettings) {
        this.setZoom(100);
    }
};

// IDE_Morph button actions

IDE_Morph.prototype.refreshPalette = function (shouldIgnorePosition) {
    var oldTop = this.palette.contents.top();

    this.createPalette();
    if (this.isAppMode) {
        this.palette.hide();
        return;
    }
    this.fixLayout('refreshPalette');
    if (!shouldIgnorePosition) {
        this.palette.contents.setTop(oldTop);
    }
    this.palette.adjustScrollBars();
};

IDE_Morph.prototype.scrollPaletteToCategory = function (category) {
    var palette = this.palette,
        msecs = this.isAnimating ? 200 : 0,
        firstInCategory,
        delta;

    if (palette.isForSearching) {
        this.refreshPalette();
        palette = this.palette;
    }
    firstInCategory = palette.contents.children.find(
        block => block.category === category
    );
    if (firstInCategory === undefined) {return; }
    delta = palette.top() - firstInCategory.top() + palette.padding;
    if (delta === 0) {return; }
    this.world().animations.push(new Animation(
        y => { // setter
            palette.contents.setTop(y);
            palette.contents.keepInScrollFrame();
            palette.adjustScrollBars();
        },
        () => palette.contents.top(), // getter
        delta, // delta
        msecs, // duration in ms
        t => Math.pow(t, 6), // easing
        null // onComplete
    ));
};

IDE_Morph.prototype.topVisibleCategoryInPalette = function () {
    // private - answer the topmost (partially) visible
    // block category in the palette, so it can be indicated
    // as "current category" in the category selection buttons
    var top;
    if (!this.palette) {return; }
    top = this.palette.contents.children.find(morph =>
        morph.category && morph.bounds.intersects(this.palette.bounds)
    );
    if (top) {
        if (top.category === 'other') {
            if (top.selector === 'doWarp') {
                return 'control';
            }
            if (top instanceof RingMorph) {
                return 'operators';
            }
            return 'variables';
        }
        if (top.category === 'lists') {
            return 'variables';
        }
        return top.category;
    }
    return null;
};

IDE_Morph.prototype.pressStart = function () {
    if (this.world().currentKey === 16) { // shiftClicked
        this.toggleFastTracking();
    } else {
        this.stage.threads.pauseCustomHatBlocks = false;
        this.controlBar.stopButton.refresh();
        this.runScripts();
    }
};

IDE_Morph.prototype.toggleFastTracking = function () {
    if (this.stage.isFastTracked) {
        this.stopFastTracking();
    } else {
        this.startFastTracking();
    }
};

IDE_Morph.prototype.toggleSingleStepping = function () {
    this.stage.threads.toggleSingleStepping();
    this.controlBar.steppingButton.refresh();
    this.controlBar.refreshSlider();
};

IDE_Morph.prototype.toggleCameraSupport = function () {
    CamSnapshotDialogMorph.prototype.enableCamera =
        !CamSnapshotDialogMorph.prototype.enableCamera;
    this.spriteBar.tabBar.tabTo(this.currentTab);
    this.createCorralBar();
    this.fixLayout();
};

IDE_Morph.prototype.startFastTracking = function () {
    this.stage.isFastTracked = true;
    this.controlBar.startButton.labelString = new SymbolMorph('flash', 14);
    this.controlBar.startButton.createLabel();
    this.controlBar.startButton.fixLayout();
    this.controlBar.startButton.rerender();
};

IDE_Morph.prototype.stopFastTracking = function () {
    this.stage.isFastTracked = false;
    this.controlBar.startButton.labelString = new SymbolMorph('flag', 14);
    this.controlBar.startButton.createLabel();
    this.controlBar.startButton.fixLayout();
    this.controlBar.startButton.rerender();
};

IDE_Morph.prototype.runScripts = function () {
    if (this.stage.threads.pauseCustomHatBlocks) {
        this.stage.threads.pauseCustomHatBlocks = false;
        this.controlBar.stopButton.refresh();
    }
    this.stage.fireGreenFlagEvent();
};

IDE_Morph.prototype.togglePauseResume = function () {
    if (this.stage.threads.isPaused()) {
        this.stage.threads.resumeAll(this.stage);
    } else {
        this.stage.threads.pauseAll(this.stage);
    }
    this.controlBar.pauseButton.refresh();
};

IDE_Morph.prototype.isPaused = function () {
    if (!this.stage) {return false; }
    return this.stage.threads.isPaused();
};

IDE_Morph.prototype.stopAllScripts = function () {
    if (this.world().currentKey === 16) { // shiftClicked
        this.scenes.map(scn => {
            if (scn !== this.tutorial?.scene) {
                scn.stop(true);
            }
        });
    } else {
        this.scene.stop();
    }
    this.controlBar.stopButton.refresh();
};

IDE_Morph.prototype.selectSprite = function (sprite, noEmptyRefresh) {
    // prevent switching to another sprite if a block editor or a block
    // visibility dialog box is open
    // so local blocks of different sprites don't mix
    if (
        detect(
            this.world().children,
            morph => morph instanceof BlockEditorMorph ||
                morph instanceof BlockDialogMorph ||
                morph instanceof BlockVisibilityDialogMorph
        )
    ) {
        return;
    }
    if (this.currentSprite && this.currentSprite.scripts.focus) {
        this.currentSprite.scripts.focus.stopEditing();
    }
    this.currentSprite = sprite;
    this.scene.currentSprite = sprite;
    if (!noEmptyRefresh) {
        this.refreshEmptyCategories();
    }
    this.createPalette();
    this.createSpriteBar();
    this.createSpriteEditor();
    this.corral.refresh();
    this.fixLayout('selectSprite');
    if (this.performerMode) {
        this.fixLayout();
        this.currentSprite.scripts.updateToolbar();
    }
    this.currentSprite.scripts.fixMultiArgs();
};

// IDE_Morph retina display support

IDE_Morph.prototype.toggleRetina = function () {
    if (isRetinaEnabled()) {
        disableRetinaSupport();
    } else {
        enableRetinaSupport();
    }
    this.world().fillPage();
    if (!MorphicPreferences.isFlat) {
        IDE_Morph.prototype.scriptsPaneTexture = this.scriptsTexture();
    }
    this.stage.clearPenTrails();
    this.refreshIDE();
};

// IDE_Morph skins

IDE_Morph.prototype.defaultLooks = function () {
    this.setDefaultDesign();
    this.setDefaultTheme();
    this.refreshIDE();
    this.removeSetting('design');
    this.removeSetting('theme');
};

IDE_Morph.prototype.flatBrightLooks = function () {
    this.setFlatDesign();
    this.setBrightTheme();
    this.refreshIDE();
    this.saveSetting('design', 'flat');
    this.saveSetting('theme', 'bright');
};

IDE_Morph.prototype.defaultDesign = function () {
    this.setDefaultDesign();
    this.refreshIDE();
    this.removeSetting('design');
};

IDE_Morph.prototype.flatDesign = function () {
    this.setFlatDesign();
    this.refreshIDE();
    this.saveSetting('design', 'flat');
};

IDE_Morph.prototype.defaultTheme = function () {
    this.setDefaultTheme();
    this.refreshIDE();
    this.removeSetting('theme');
};

IDE_Morph.prototype.brightTheme = function () {
    this.setBrightTheme();
    this.refreshIDE();
    this.saveSetting('theme', 'bright');
};

IDE_Morph.prototype.refreshIDE = function () {
    var projectData, onComplete, name, tutorial;

    if (this.scene.createdFromTemplate) {
        name = this.scene.name;
        tutorial = !isNil(this.tutorial);
        this.scene.createdFromTemplate = false;
        onComplete = () => {
            this.scene.createdFromTemplate = true;
            this.setProjectName(name);
            if (tutorial) {
                this.launchProjectTutorial();
            }
        };
    }

    this.scene.captureGlobalSettings();
    if (Process.prototype.isCatchingErrors) {
        try {
            projectData = this.serializer.serialize(
                new Project(this.scenes, this.scene)
            );
        } catch (err) {
            this.showMessage('Serialization failed: ' + err);
        }
    } else {
        projectData = this.serializer.serialize(
            new Project(this.scenes, this.scene)
        );
    }
    SpriteMorph.prototype.initBlocks();
    this.buildPanes();
    this.fixLayout();
    if (this.loadNewProject) {
        this.newProject();
    } else {
        this.openProjectString(
            projectData,
            null,
            null,
            true,  // keepRoles
            onComplete // restore name and template origin
        );
    }
};

// IDE_Morph settings persistance

IDE_Morph.prototype.applySavedSettings = function () {
    if (this.config.noUserSettings) {return; }

    var design = this.getSetting('design'),
        theme = this.getSetting('theme'),
        zoom = this.getSetting('zoom'),
        fade = this.getSetting('fade'),
        glow = this.getSetting('glow'),
        language = this.getSetting('language'),
        click = this.getSetting('click'),
        longform = this.getSetting('longform'),
        plainprototype = this.getSetting('plainprototype'),
        keyboard = this.getSetting('keyboard'),
        tables = this.getSetting('tables'),
        tableLines = this.getSetting('tableLines'),
        autoWrapping = this.getSetting('autowrapping'),
        solidshadow = this.getSetting('solidshadow');

    // design
    if (design === 'flat') {
        this.setFlatDesign();
    } else {
        this.setDefaultDesign();
    }

    // theme
    if (theme === 'bright') {
        this.setBrightTheme();
    } else {
        this.setDefaultTheme();
    }

    // blocks zoom
    if (zoom) {
        SyntaxElementMorph.prototype.setScale(Math.min(zoom, 12));
        CommentMorph.prototype.refreshScale();
    }

    // blocks fade
    if (!isNil(fade)) {
        this.setBlockTransparency(+fade);
    }

    // blocks afterglow //
    if (isNil(glow)) {
        this.setBlocksAfterglow(5);
    } else {
        this.setBlocksAfterglow(Math.max(0, Math.min(glow, 20)));
    }

    // language
    if (language && language !== 'en') {
        this.userLanguage = language;
    } else {
        this.userLanguage = null;
    }

    //  click
    if (click && !BlockMorph.prototype.snapSound) {
        BlockMorph.prototype.toggleSnapSound();
    }

    // long form
    if (longform) {
        InputSlotDialogMorph.prototype.isLaunchingExpanded = true;
    }

    // keyboard editing
    if (keyboard === 'false') {
        ScriptsMorph.prototype.enableKeyboard = false;
    } else {
        ScriptsMorph.prototype.enableKeyboard = true;
    }

    // tables
    if (tables === 'false') {
        List.prototype.enableTables = false;
    } else {
        List.prototype.enableTables = true;
    }

    // tableLines
    if (tableLines) {
        TableMorph.prototype.highContrast = true;
    } else {
        TableMorph.prototype.highContrast = false;
    }

    // nested auto-wrapping
    if (autoWrapping === 'false') {
        ScriptsMorph.prototype.enableNestedAutoWrapping = false;
    } else {
        ScriptsMorph.prototype.enableNestedAutoWrapping = true;
    }

    // plain prototype labels
    if (plainprototype) {
        BlockLabelPlaceHolderMorph.prototype.plainLabel = true;
    }

    // solid shadow
    if (solidshadow) {
        window.useBlurredShadows = false;
        this.rerender();
    }
};

IDE_Morph.prototype.applySavedMagnification = function () {
    var magnification = this.getSetting('magnification');
    if (magnification && magnification !== 1) {
        this.setZoom(magnification * 100);
    } else if (this.config.zoom) {
        this.setZoom(this.config.zoom * 100, true); // noSave
    }
};

IDE_Morph.prototype.applySavedStageScale = function () {
    // experimental, currently unused / commented out
    var stagescale = this.getSetting('stagescale');
    if (stagescale && stagescale !== 1) {
        this.stageRatio = stagescale;
        if (this.isSmallStage !== (this.stageRatio !== 1)) {
            this.isSmallStage = (this.stageRatio !== 1);
            this.controlBar.stageSizeButton.refresh();
        }
        this.setExtent(this.world().extent());
    }
};

IDE_Morph.prototype.saveSetting = function (key, value) {
    if (!this.savingPreferences || this.config.noUserSettings) {
        return;
    }
    if (this.hasLocalStorage()) {
        localStorage['-snap-setting-' + key] = value;
    }
};

IDE_Morph.prototype.getSetting = function (key) {
    if (this.hasLocalStorage()) {
        return localStorage['-snap-setting-' + key];
    }
    return null;
};

IDE_Morph.prototype.removeSetting = function (key) {
    if (this.hasLocalStorage()) {
        delete localStorage['-snap-setting-' + key];
    }
};

IDE_Morph.prototype.hasLocalStorage = function () {
	// checks whether localStorage is available,
    // this kludgy try/catch mechanism is needed
    // because Safari 11 is paranoid about accessing
    // localstorage from the file:// protocol
	try {
		return !isNil(localStorage);
	} catch (err) {
    	return false;
	}
};

// IDE_Morph recording unsaved changes

IDE_Morph.prototype.hasUnsavedEdits = function () {
    return this.scenes.itemsArray().some(any => any.hasUnsavedEdits);
};

IDE_Morph.prototype.recordUnsavedChanges = function (spriteName, details) {
    this.scene.hasUnsavedEdits = true;
    this.updateChanges(spriteName, details);
};

IDE_Morph.prototype.recordSavedChanges = function () {
    this.scenes.itemsArray().forEach(scene => scene.hasUnsavedEdits = false);
    this.updateChanges(this.currentSprite.name, ['project', 'save']);
};

IDE_Morph.prototype.updateChanges = function (spriteName, details) {
    // private
    // invalidate saved backup, if any - but don't actually delete it yet
    if (this.hasLocalStorage() &&
        (localStorage['-snap-bakuser-'] == this.cloud.username)) {
            localStorage['-snap-bakflag-'] = 'expired';
    }

    // update the version timestamp so my observer can react
    this.version = Date.now();

    // indicate unsaved changes in the project title display
    this.controlBar.updateLabel();

    // trigger an event
    this.stage.fireUserEditEvent(
        spriteName || this.currentSprite.name,
        details || [],
        this.version
    );
};

// IDE_Morph project backup

IDE_Morph.prototype.backup = function (callback) {
    // in case of unsaved changes let the user confirm whether to
    // abort the operation or go ahead with it.
    // Save the current project for the currently logged in user
    // to localstorage, then perform the given callback, e.g.
    // load a new project.
    if (this.hasUnsavedEdits()) {
        this.confirm(
            'Replace the current project with a new one?',
            'Unsaved Changes!',
            () => this.backupAndDo(callback)
        );
    } else {
        callback();
    }
};

IDE_Morph.prototype.backupAndDo = function (callback) {
    // private
    var username = this.cloud.username;
    this.scene.captureGlobalSettings();
    try {
        localStorage['-snap-backup-'] = this.serializer.serialize(
            new Project(this.scenes, this.scene)
        );
        delete localStorage['-snap-bakflag-'];
        if (username) {
            localStorage['-snap-bakuser-'] = username;
        } else {
            delete localStorage['-snap-bakuser-'];
        }
        callback();
    } catch (err) {
        nop(err);
        this.confirm(
            'Backup failed. This cannot be undone, proceed anyway?',
            'Unsaved Changes!',
            callback
        );
    }
};

IDE_Morph.prototype.clearBackup = function () {
    delete localStorage['-snap-bakflag-'];
    delete localStorage['-snap-bakuser-'];
    delete localStorage['-snap-backup-'];
};

IDE_Morph.prototype.availableBackup = function (anyway) {
    // return the name of the project that can be restored in double
    // quotes for the currently logged in user.
    // Otherwise return null
    var username = this.cloud.username,
        bak, ix;
    if (this.hasLocalStorage()) {
        if (
            localStorage['-snap-bakuser-'] == username &&  // null == undefined
            (!localStorage['-snap-bakflag-'] || anyway)
        ) {
            bak = localStorage['-snap-backup-'];
            if (bak) {
                ix = bak.indexOf('"', 15);
                if (ix > 15) {
                    return bak.slice(15, ix);
                }
            }
        }
    }
    return null;
};

IDE_Morph.prototype.restore = function () {
    // load the backed up project for the currently logged in user
    // and backup the current one, in case they want to switch back to it
    var username = this.cloud.username,
        bak;
    if (this.hasLocalStorage()) {
        if (localStorage['-snap-bakuser-'] == username) { // null == undefined
            bak = localStorage['-snap-backup-'];
            if (bak) {
                this.backup(() => {
                    this.openProjectString(
                        bak,
                        () => this.recordUnsavedChanges()
                    );
                });
            }
        }
    }
};

// IDE_Morph sprite list access

IDE_Morph.prototype.addNewSprite = function () {
    var sprite = new SpriteMorph(this.globalVariables),
        rnd = Process.prototype.reportBasicRandom;

    sprite.name = this.newSpriteName(sprite.name);
    sprite.setCenter(this.stage.center());
    this.stage.add(sprite);
    sprite.fixLayout();
    sprite.rerender();

    // randomize sprite properties
    sprite.setColorDimension(0, rnd.call(this, 0, 100));
    sprite.setColorDimension(1, 100);
    sprite.setColorDimension(2, rnd.call(this, 25, 75));

    sprite.setXPosition(rnd.call(this, -220, 220));
    sprite.setYPosition(rnd.call(this, -160, 160));

    if (this.world().currentKey === 16) { // shift-click
        sprite.turn(rnd.call(this, 1, 360));
    }

    this.sprites.add(sprite);
    this.corral.addSprite(sprite);
    this.selectSprite(sprite);
};

IDE_Morph.prototype.paintNewSprite = function () {
    var sprite = new SpriteMorph(this.globalVariables),
        cos = new Costume();

    sprite.name = this.newSpriteName(sprite.name);
    sprite.setCenter(this.stage.center());
    this.stage.add(sprite);
    this.sprites.add(sprite);
    this.corral.addSprite(sprite);
    this.selectSprite(sprite);
    cos.edit(
        this.world(),
        this,
        true,
        () => this.removeSprite(sprite),
        () => {
            sprite.addCostume(cos);
            sprite.wearCostume(cos);
        }
    );
};

IDE_Morph.prototype.newCamSprite = function () {
    var sprite = new SpriteMorph(this.globalVariables),
        camDialog;

    sprite.name = this.newSpriteName(sprite.name);
    sprite.setCenter(this.stage.center());
    this.stage.add(sprite);
    this.sprites.add(sprite);
    this.corral.addSprite(sprite);
    this.selectSprite(sprite);

    camDialog = new CamSnapshotDialogMorph(
        this,
        sprite,
        () => this.removeSprite(sprite),
        function (costume) { // needs to be "function" so it can access "this"
            sprite.addCostume(costume);
            sprite.wearCostume(costume);
            this.close();
        });

    camDialog.popUp(this.world());
};

IDE_Morph.prototype.recordNewSound = function () {
    var soundRecorder;

    soundRecorder = new SoundRecorderDialogMorph(
        audio => {
            var sound;
            if (audio) {
                sound = this.currentSprite.addSound(
                	audio,
                    this.newSoundName('recording')
                );
                this.makeSureRecordingIsMono(sound);
                this.spriteBar.tabBar.tabTo('sounds');
                this.hasChangedMedia = true;
            }
        });

    soundRecorder.key = 'microphone';
    soundRecorder.popUp(this.world());
};

IDE_Morph.prototype.makeSureRecordingIsMono = function (sound) {
    // private and temporary, a horrible kludge to work around browsers'
    // reluctance to implement audio recording constraints that let us
    // record sound in mono only. As of January 2020 the audio channelCount
    // constraint only works in Firefox, hence this terrible function to
    // force convert a stereo sound to mono for Chrome.
    // If this code is still here next year, something is very wrong.
    // -Jens

    decodeSound(sound, makeMono);

    function decodeSound(sound, callback) {
        var base64, binaryString, len, bytes, i, arrayBuffer, audioCtx;
        if (sound.audioBuffer) {
            return callback (sound);
        }
        base64 = sound.audio.src.split(',')[1];
        binaryString = window.atob(base64);
        len = binaryString.length;
        bytes = new Uint8Array(len);
        for (i = 0; i < len; i += 1)        {
            bytes[i] = binaryString.charCodeAt(i);
        }
        arrayBuffer = bytes.buffer;
        audioCtx = Note.prototype.getAudioContext();
        sound.isDecoding = true;
        audioCtx.decodeAudioData(
            arrayBuffer,
            buffer => {
                sound.audioBuffer = buffer;
                return callback (sound);
            },
            err => {throw err; }
        );
    }

    function makeMono(sound) {
        var samples, audio, blob, reader;
        if (sound.audioBuffer.numberOfChannels === 1) {return; }
        samples = sound.audioBuffer.getChannelData(0);

        audio = new Audio();
        blob = new Blob(
            [
                audioBufferToWav(
                    encodeSound(samples, 44100).audioBuffer
                )
            ],
            {type: "audio/wav"}
        );
        reader = new FileReader();
        reader.onload = () => {
            audio.src = reader.result;
            sound.audio = audio; // .... aaaand we're done!
            sound.audioBuffer = null;
            sound.cachedSamples = null;
            sound.isDecoding = false;
            // console.log('made mono', sound);
        };
        reader.readAsDataURL(blob);
    }

    function encodeSound(samples, rate) {
        var ctx = Note.prototype.getAudioContext(),
            frameCount = samples.length,
            arrayBuffer = ctx.createBuffer(1, frameCount, +rate || 44100),
            i,
            source;

        if (!arrayBuffer.copyToChannel) {
            arrayBuffer.copyToChannel = function (src, channel) {
                var buffer = this.getChannelData(channel);
                for (i = 0; i < src.length; i += 1) {
                    buffer[i] = src[i];
                }
            };
        }
        arrayBuffer.copyToChannel(
            Float32Array.from(samples),
            0,
            0
        );
        source = ctx.createBufferSource();
        source.buffer = arrayBuffer;
        source.audioBuffer = source.buffer;
        return source;
    }

    function audioBufferToWav(buffer, opt) {
        var sampleRate = buffer.sampleRate,
            format = (opt || {}).float32 ? 3 : 1,
            bitDepth = format === 3 ? 32 : 16,
            result;

        result = buffer.getChannelData(0);
        return encodeWAV(result, format, sampleRate, 1, bitDepth);
    }

    function encodeWAV(
        samples,
        format,
        sampleRate,
        numChannels,
        bitDepth
    ) {
        var bytesPerSample = bitDepth / 8,
            blockAlign = numChannels * bytesPerSample,
            buffer = new ArrayBuffer(44 + samples.length * bytesPerSample),
            view = new DataView(buffer);

        function writeFloat32(output, offset, input) {
            for (var i = 0; i < input.length; i += 1, offset += 4) {
                output.setFloat32(offset, input[i], true);
            }
        }

        function floatTo16BitPCM(output, offset, input) {
            var i, s;
            for (i = 0; i < input.length; i += 1, offset += 2) {
                s = Math.max(-1, Math.min(1, input[i]));
                output.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
            }
        }

        function writeString(view, offset, string) {
            for (var i = 0; i < string.length; i += 1) {
                view.setUint8(offset + i, string.charCodeAt(i));
            }
        }

        writeString(view, 0, 'RIFF'); // RIFF identifier
        // RIFF chunk length:
        view.setUint32(4, 36 + samples.length * bytesPerSample, true);
        writeString(view, 8, 'WAVE'); // RIFF type
        writeString(view, 12, 'fmt '); // format chunk identifier
        view.setUint32(16, 16, true); // format chunk length
        view.setUint16(20, format, true); // sample format (raw)
        view.setUint16(22, numChannels, true); // channel count
        view.setUint32(24, sampleRate, true); // sample rate
        // byte rate (sample rate * block align):
        view.setUint32(28, sampleRate * blockAlign, true);
        // block align (channel count * bytes per sample):
        view.setUint16(32, blockAlign, true);
        view.setUint16(34, bitDepth, true); // bits per sample
        writeString(view, 36, 'data'); // data chunk identifier
        // data chunk length:
        view.setUint32(40, samples.length * bytesPerSample, true);
        if (format === 1) { // Raw PCM
            floatTo16BitPCM(view, 44, samples);
        } else {
            writeFloat32(view, 44, samples);
        }
        return buffer;
    }
};

IDE_Morph.prototype.duplicateSprite = function (sprite) {
    var duplicate = sprite.fullCopy();
    duplicate.isDown = false;
    duplicate.setPosition(this.world().hand.position());
    duplicate.appearIn(this);
    duplicate.keepWithin(this.stage);
    duplicate.isDown = sprite.isDown;
    this.selectSprite(duplicate);
    duplicate.recordUserEdit(
        'corral',
        'duplicate',
        sprite.name
    );
};

IDE_Morph.prototype.instantiateSprite = function (sprite) {
    var instance = sprite.fullCopy(true),
        hats = instance.allHatBlocksFor('__clone__init__');
    instance.isDown = false;
    instance.appearIn(this);
    if (hats.length) {
        instance.initClone(hats);
    } else {
        instance.setPosition(this.world().hand.position());
        instance.keepWithin(this.stage);
    }
    instance.isDown = sprite.isDown;
    this.selectSprite(instance);
    instance.recordUserEdit(
        'corral',
        'clone',
        sprite.name
    );
};

IDE_Morph.prototype.removeSprite = function (sprite, enableUndelete = true) {
    var idx;
    sprite.parts.slice().forEach(part =>
    	this.removeSprite(part)
    );
    idx = this.sprites.asArray().indexOf(sprite) + 1;
    this.stage.threads.stopAllForReceiver(sprite);
    sprite.recordUserEdit(
        'corral',
        'delete',
        sprite.name
    );
    sprite.corpsify();
    sprite.destroy();
    this.stage.watchers().forEach(watcher => {
        if (watcher.object() === sprite) {
            watcher.destroy();
        }
    });
    if (idx > 0) {
        this.sprites.remove(idx);
    }
    this.createCorral(true); // keep scenes
    this.fixLayout();
    this.currentSprite = detect(
        this.stage.children,
        morph => morph instanceof SpriteMorph && !morph.isTemporary
    ) || this.stage;

    this.selectSprite(this.currentSprite);

    // remember the deleted sprite so it can be recovered again later
    if (enableUndelete) {
        this.scene.trash.push(sprite);
    }
};

IDE_Morph.prototype.newSoundName = function (name) {
    var lastSound = this.currentSprite.sounds.at(
            this.currentSprite.sounds.length()
        );

    return this.newName(
        name || lastSound.name,
        this.currentSprite.sounds.asArray().map(eachSound =>
            eachSound.name
        )
    );
};

IDE_Morph.prototype.newSpriteName = function (name, ignoredSprite) {
    var all = this.sprites.asArray().concat(this.stage).filter(each =>
            each !== ignoredSprite
        ).map(each => each.name);
    return this.newName(name, all);
};

IDE_Morph.prototype.newSceneName = function (name, ignoredScene) {
    var sName = name.replace(/['"]/g, ''), // filter out quotation marks
        all = this.scenes.asArray().filter(each =>
            each !== ignoredScene
        ).map(each => each.name);
    return this.newName(sName, all);
};

IDE_Morph.prototype.newName = function (name, elements) {
    var count = 1,
        newName = name,
        exist = e => snapEquals(e, newName);

    while (elements.some(exist)) {
        count += 1;
        newName = name + '(' + count + ')';
    }
    return newName;
};

// IDE_Morph identifying sprites by name

IDE_Morph.prototype.spriteNamed = function (name) {
    // answer the SnapObject (sprite or stage) indicated by its name
    // or the currently edited object if no name is given or none is found
    var match;
    if (name === this.stage.name) {
        return this.stage;
    }
    match = detect(
        this.sprites,
        sprite => sprite.name === name
    );
    if (!match) {
        // check if the sprite in question is currently being
        // dragged around
        match = detect(
            this.world().hand.children,
            morph => morph instanceof SpriteMorph && morph.name === name
        );
    }
    return match || this.currentSprite;
};

// IDE_Morph deleting scripts

IDE_Morph.prototype.removeBlock = function (aBlock, justThis) {
    this.stage.threads.stopAllForBlock(aBlock);
    aBlock.destroy(justThis);
};

// IDE_Morph menus

IDE_Morph.prototype.userMenu = function () {
    var menu = new MenuMorph(this);
    // menu.addItem('help', 'nop');
    return menu;
};

IDE_Morph.prototype.snapMenu = function () {
    var menu,
        world = this.world();

    menu = new MenuMorph(this);
    menu.addItem('About...', 'aboutSnap');
    menu.addLine();
    menu.addItem(
        'Reference manual',
        () => {
            var url = this.resourceURL('help', 'SnapManual.pdf');
            window.open(url, 'SnapReferenceManual');
        }
    );
    menu.addItem(
        'Snap! website',
        () => window.open('https://snap.berkeley.edu/', 'SnapWebsite')
    );
    menu.addItem(
        'Download source',
        () => window.open(
                'https://github.com/jmoenig/Snap/releases/latest',
                'SnapSource'
            )
    );
    if (world.isDevMode) {
        menu.addLine();
        menu.addItem(
            'Switch back to user mode',
            'switchToUserMode',
            'disable deep-Morphic\ncontext menus'
                + '\nand show user-friendly ones',
            new Color(0, 100, 0)
        );
    } else if (world.currentKey === 16) { // shift-click
        menu.addLine();
        menu.addItem(
            'Switch to dev mode',
            'switchToDevMode',
            'enable Morphic\ncontext menus\nand inspectors,'
                + '\nnot user-friendly!',
            new Color(100, 0, 0)
        );
    }
    menu.popup(world, this.logo.bottomLeft());
};

IDE_Morph.prototype.cloudMenu = function () {
    var menu,
        world = this.world(),
        pos = this.controlBar.cloudButton.bottomLeft(),
        shiftClicked = (world.currentKey === 16);

    if (location.protocol === 'file:' && !shiftClicked) {
        this.showMessage('cloud unavailable without a web server.');
        return;
    }

    menu = new MenuMorph(this);
    if (shiftClicked) {
        menu.addItem(
            'url...',
            'setCloudURL',
            null,
            new Color(100, 0, 0)
        );
        menu.addLine();
    }
    if (!this.cloud.username) {
        menu.addItem(
            'Login...',
            'initializeCloud'
        );
        menu.addItem(
            'Signup...',
            'createCloudAccount'
        );
        menu.addItem(
            'Reset Password...',
            'resetCloudPassword'
        );
        menu.addItem(
            'Resend Verification Email...',
            'resendVerification'
        );
    } else {
        menu.addItem(
            localize('Logout') + ' ' + this.cloud.username,
            'logout'
        );
        menu.addItem(
            'Change Password...',
            'changeCloudPassword'
        );
    }
    if (this.hasCloudProject()) {
        menu.addLine();
        menu.addItem(
            'Open in Community Site',
            () => {
                var dict = this.urlParameters();
                window.open(
                    this.cloud.showProjectPath(
                        dict.Username, dict.ProjectName
                    ),
                    '_blank'
                );
            }
        );
    }
    if (shiftClicked) {
        menu.addLine();
        menu.addItem(
            'export project media only...',
            () => {
                var pn = this.getProjectName();
                if (pn) {
                    this.exportProjectMedia(pn);
                } else {
                    this.prompt(
                        'Export Project As...',
                        name => this.exportProjectMedia(name),
                        null,
                        'exportProject'
                    );
                }
            },
            null,
            this.hasChangedMedia ? new Color(100, 0, 0) : new Color(0, 100, 0)
        );
        menu.addItem(
            'export project without media...',
            () => {
                var pn = this.getProjectName();
                if (pn) {
                    this.exportProjectNoMedia(pn);
                } else {
                    this.prompt(
                        'Export Project As...',
                        name => this.exportProjectNoMedia(name),
                        null,
                        'exportProject'
                    );
                }
            },
            null,
            new Color(100, 0, 0)
        );
        menu.addItem(
            'export project as cloud data...',
            () => {
                var pn = this.getProjectName();
                if (pn) {
                    this.exportProjectAsCloudData(pn);
                } else {
                    this.prompt(
                        'Export Project As...',
                        name => this.exportProjectAsCloudData(name),
                        null,
                        'exportProject'
                    );
                }
            },
            null,
            new Color(100, 0, 0)
        );
        menu.addLine();
        menu.addItem(
            'open shared project from cloud...',
            () => {
                this.prompt(
                    'Author name…',
                    usr => {
                        this.prompt(
                            'Project name...',
                            prj => {
                                this.showMessage(
                                    'Fetching project\nfrom the cloud...'
                                );
                                this.cloud.getPublicProject(
                                    prj,
                                    usr.toLowerCase(),
                                    projectData => {
                                        var msg;
                                        if (
                                            !Process.prototype.isCatchingErrors
                                        ) {
                                            window.open(
                                                'data:text/xml,' + projectData
                                            );
                                        }
                                    this.nextSteps([
                                        () => {
                                            msg = this.showMessage(
                                                'Opening project...'
                                            );
                                        },
                                        () => {
                                            this.rawOpenCloudDataString(
                                                projectData
                                            );
                                            msg.destroy();
                                        },
                                    ]);
                                },
                                this.cloudError()
                            );
                        },
                        null,
                        'project'
                    );
                },
                null,
                'project'
                );
            },
            null,
            new Color(100, 0, 0)
        );
    }
    menu.popup(world, pos);
};

IDE_Morph.prototype.settingsMenu = function () {
    var menu,
        stage = this.stage,
        world = this.world(),
        pos = this.controlBar.settingsButton.bottomLeft(),
        shiftClicked = (world.currentKey === 16),
        on = new SymbolMorph(
            'checkedBox',
            MorphicPreferences.menuFontSize * 0.75
        ),
        off = new SymbolMorph(
            'rectangle',
            MorphicPreferences.menuFontSize * 0.75
        );

    function addPreference(label, toggle, test, onHint, offHint, hide) {
        if (!hide || shiftClicked) {
            menu.addItem(
                [
                    (test? on : off),
                    localize(label)
                ],
                toggle,
                test ? onHint : offHint,
                hide ? new Color(100, 0, 0) : null
            );
        }
    }

    function addSubPreference(label, toggle, test, onHint, offHint, hide) {
        if (!hide || shiftClicked) {
            menu.addItem(
                [
                    (test? on : off),
                    '  ' + localize(label)
                ],
                toggle,
                test ? onHint : offHint,
                hide ? new Color(100, 0, 0) : null
            );
        }
    }

    menu = new MenuMorph(this);
    menu.addPair(
        [
            new SymbolMorph(
                'globe',
                MorphicPreferences.menuFontSize
            ),
            localize('Language...')
        ],
        'languageMenu'
    );
    menu.addItem(localize(
        'Magnification') + '...',
        'userZoom'
    );
    menu.addItem(
        localize('Looks') + '...',
        'looksMenu'
    );
    menu.addItem(
        'Stage size...',
        'userSetStageSize'
    );
    if (shiftClicked) {
        menu.addItem(
            'Dragging threshold...',
            'userSetDragThreshold',
            'specify the distance the hand has to move\n' +
                'before it picks up an object',
            new Color(100, 0, 0)
        );
    }
    menu.addItem(
        'Microphone resolution...',
        'microphoneMenu'
    );
    menu.addLine();
    if (shiftClicked) {
        menu.addItem(
            'Primitives palette',
            () => this.stage.restorePrimitives(),
            'EXPERIMENTAL - switch (back) to\n' +
                'primitive blocks in the palette',
            new Color(100, 0, 0)
        );
        menu.addItem(
            'Customize primitives',
            () => this.stage.customizeBlocks(),
            'EXPERIMENTAL - overload primitives\n' +
                'with custom block definitions',
            new Color(100, 0, 0)
        );
        menu.addLine();
        addPreference(
            'Blocks all the way',
            () => {
                if (SpriteMorph.prototype.isBlocksAllTheWay()) {
                    this.stage.restorePrimitives();
                } else {
                    this.bootstrapCustomizedPrimitives(
                        this.stage.customizeBlocks()
                    );
                }
            },
            SpriteMorph.prototype.isBlocksAllTheWay(),
            'uncheck to disable editing primitives\n' +
                'in the palette as custom blocks',
            'check to edit primitives\nin the palette as custom blocks',
            new Color(100, 0, 0)

        );
        if (SpriteMorph.prototype.hasCustomizedPrimitives()) {
            menu.addItem(
                'Use custom blocks',
                () => SpriteMorph.prototype.toggleAllCustomizedPrimitives(
                    this.stage,
                    false
                ),
                'EXPERIMENTAL - use custom blocks\n' +
                    'in all palette blocks',
                new Color(100, 0, 0)
            );
            menu.addItem(
                'Use primitives',
                () => SpriteMorph.prototype.toggleAllCustomizedPrimitives(
                    this.stage,
                    true
                ),
                'EXPERIMENTAL - use primitives\n' +
                    'in all palette blocks',
                new Color(100, 0, 0)
            );
            menu.addLine();
        }
    }
    addPreference(
        'JavaScript extensions',
        () => {
            /*
            if (!Process.prototype.enableJS) {
                this.logout();
            }
            */
            Process.prototype.enableJS = !Process.prototype.enableJS;
            if (Process.prototype.enableJS) {
                // show JS-func primitive in case a microworld hides it
                delete StageMorph.prototype.hiddenPrimitives.reportJSFunction;
            }
            this.flushBlocksCache('operators');
            this.refreshPalette();
            this.refreshEmptyCategories();
        },
        Process.prototype.enableJS,
        'uncheck to disable support for\nnative JavaScript functions',
        'check to support\nnative JavaScript functions' /* +
            '.\n' +
            'NOTE: You will have to manually\n' +
            'sign in again to access your account.' */
    );
    addPreference(
        'Extension blocks',
        () => {
            SpriteMorph.prototype.showingExtensions =
                !SpriteMorph.prototype.showingExtensions;
            this.flushBlocksCache('variables');
            this.refreshPalette();
            this.refreshEmptyCategories();
        },
        SpriteMorph.prototype.showingExtensions,
        'uncheck to hide extension\nprimitives in the palette',
        'check to show extension\nprimitives in the palette'
    );
    /*
    addPreference(
        'Add scenes',
        () => this.isAddingScenes = !this.isAddingScenes,
        this.isAddingScenes,
        'uncheck to replace the current project,\nwith a new one',
        'check to add other projects,\nto this one',
        true
    );
    */
    if (isRetinaSupported()) {
        addPreference(
            'Retina display support',
            'toggleRetina',
            isRetinaEnabled(),
            'uncheck for lower resolution,\nsaves computing resources',
            'check for higher resolution,\nuses more computing resources',
            true
        );
    }
    addPreference(
        'Input sliders',
        'toggleInputSliders',
        MorphicPreferences.useSliderForInput,
        'uncheck to disable\ninput sliders for\nentry fields',
        'check to enable\ninput sliders for\nentry fields'
    );
    if (MorphicPreferences.useSliderForInput) {
        addSubPreference(
            'Execute on slider change',
            'toggleSliderExecute',
            ArgMorph.prototype.executeOnSliderEdit,
            'uncheck to suppress\nrunning scripts\nwhen moving the slider',
            'check to run\nthe edited script\nwhen moving the slider'
        );
    }
    addPreference(
        'Turbo mode',
        'toggleFastTracking',
        this.stage.isFastTracked,
        'uncheck to run scripts\nat normal speed',
        'check to prioritize\nscript execution'
    );
    addPreference(
        'Visible stepping',
        'toggleSingleStepping',
        Process.prototype.enableSingleStepping,
        'uncheck to turn off\nvisible stepping',
        'check to turn on\n visible stepping (slow)',
        false
    );
    addPreference(
        'Log pen vectors',
        () => StageMorph.prototype.enablePenLogging =
            !StageMorph.prototype.enablePenLogging,
        StageMorph.prototype.enablePenLogging,
        'uncheck to turn off\nlogging pen vectors',
        'check to turn on\nlogging pen vectors',
        false
    );
    addPreference(
        'Case sensitivity',
        () => Process.prototype.isCaseInsensitive =
            !Process.prototype.isCaseInsensitive,
        !Process.prototype.isCaseInsensitive,
        'uncheck to ignore upper- and\n lowercase when comparing texts',
        'check to distinguish upper- and\n lowercase when comparing texts',
        false
    );
    addPreference(
        'Ternary Boolean slots',
        () => BooleanSlotMorph.prototype.isTernary =
            !BooleanSlotMorph.prototype.isTernary,
        BooleanSlotMorph.prototype.isTernary,
        'uncheck to limit\nBoolean slots to true / false',
        'check to allow\nempty Boolean slots',
        true
    );
    addPreference(
        'Camera support',
        'toggleCameraSupport',
        CamSnapshotDialogMorph.prototype.enableCamera,
        'uncheck to disable\ncamera support',
        'check to enable\ncamera support',
        true
    );
    addPreference(
        'Dynamic sprite rendering',
        () => SpriteMorph.prototype.isCachingImage =
            !SpriteMorph.prototype.isCachingImage,
        !SpriteMorph.prototype.isCachingImage,
        'uncheck to render\nsprites dynamically',
        'check to cache\nsprite renderings',
        true
    );
    addPreference(
        'Dynamic scheduling',
        () => StageMorph.prototype.enableQuicksteps =
            !StageMorph.prototype.enableQuicksteps,
        StageMorph.prototype.enableQuicksteps,
        'uncheck to schedule\nthreads framewise',
        'check to quickstep\nthreads atomically',
        true
    );
    addPreference(
        'Performer mode',
        () => this.togglePerformerMode(),
        this.performerMode,
        'uncheck to go back to regular\nlayout',
        'check to have the stage use up\nall space and go behind the\n' +
        'scripting area'
    );
    if (this.performerMode) {
        menu.addItem(
            'Performer mode scale...',
            'userSetPerformerModeScale',
            'specify the scale of the stage\npixels in performer mode'
        );
    }
    if (shiftClicked) {
        menu.addLine(); // everything visible below is currently hidden
    }
    addPreference(
        'Blurred shadows',
        'toggleBlurredShadows',
        useBlurredShadows,
        'uncheck to use solid drop\nshadows and highlights',
        'check to use blurred drop\nshadows and highlights',
        true
    );
    addPreference(
        'Zebra coloring',
        'toggleZebraColoring',
        BlockMorph.prototype.zebraContrast,
        'uncheck to disable alternating\ncolors for nested block',
        'check to enable alternating\ncolors for nested blocks',
        true
    );
    addPreference(
        'Dynamic input labels',
        'toggleDynamicInputLabels',
        SyntaxElementMorph.prototype.dynamicInputLabels,
        'uncheck to disable dynamic\nlabels for variadic inputs',
        'check to enable dynamic\nlabels for variadic inputs',
        true
    );
    addPreference(
        'Prefer empty slot drops',
        'togglePreferEmptySlotDrops',
        ScriptsMorph.prototype.isPreferringEmptySlots,
        'uncheck to allow dropped\nreporters to kick out others',
        'settings menu prefer empty slots hint',
        true
    );
    addPreference(
        'Animations',
        () => this.isAnimating = !this.isAnimating,
        this.isAnimating,
        'uncheck to disable\nIDE animations',
        'check to enable\nIDE animations',
        true
    );
    /*
    addPreference(
        'Cache Inputs',
        () => {
            BlockMorph.prototype.isCachingInputs =
                !BlockMorph.prototype.isCachingInputs;
        },
        BlockMorph.prototype.isCachingInputs,
        'uncheck to stop caching\ninputs (for debugging the evaluator)',
        'check to cache inputs\nboosts recursion',
        true
    );
    */
    addPreference(
        'Rasterize SVGs',
        () => MorphicPreferences.rasterizeSVGs =
            !MorphicPreferences.rasterizeSVGs,
        MorphicPreferences.rasterizeSVGs,
        'uncheck for smooth\nscaling of vector costumes',
        'check to rasterize\nSVGs on import',
        true
    );
    addPreference(
        'Nested auto-wrapping',
        () => {
            ScriptsMorph.prototype.enableNestedAutoWrapping =
                !ScriptsMorph.prototype.enableNestedAutoWrapping;
            if (ScriptsMorph.prototype.enableNestedAutoWrapping) {
                this.removeSetting('autowrapping');
            } else {
                this.saveSetting('autowrapping', false);
            }
        },
        ScriptsMorph.prototype.enableNestedAutoWrapping,
        'uncheck to confine auto-wrapping\nto top-level block stacks',
        'check to enable auto-wrapping\ninside nested block stacks',
        true
    );
    addPreference(
        'Sprite Nesting',
        () => SpriteMorph.prototype.enableNesting =
            !SpriteMorph.prototype.enableNesting,
        SpriteMorph.prototype.enableNesting,
        'uncheck to disable\nsprite composition',
        'check to enable\nsprite composition',
        true
    );
    addPreference(
        'First-Class Sprites',
        () => {
            SpriteMorph.prototype.enableFirstClass =
                !SpriteMorph.prototype.enableFirstClass;
            this.flushBlocksCache('sensing');
            this.refreshPalette();
            this.refreshEmptyCategories();
        },
        SpriteMorph.prototype.enableFirstClass,
        'uncheck to disable support\nfor first-class sprites',
        'check to enable support\n for first-class sprite',
        true
    );
    addPreference(
        'Keyboard Editing',
        () => {
            ScriptsMorph.prototype.enableKeyboard =
                !ScriptsMorph.prototype.enableKeyboard;
            this.currentSprite.scripts.updateToolbar();
            if (ScriptsMorph.prototype.enableKeyboard) {
                this.removeSetting('keyboard');
            } else {
                this.saveSetting('keyboard', false);
            }
        },
        ScriptsMorph.prototype.enableKeyboard,
        'uncheck to disable\nkeyboard editing support',
        'check to enable\nkeyboard editing support',
        true
    );
    addPreference(
        'Table support',
        () => {
            List.prototype.enableTables =
                !List.prototype.enableTables;
            if (List.prototype.enableTables) {
                this.removeSetting('tables');
            } else {
                this.saveSetting('tables', false);
            }
        },
        List.prototype.enableTables,
        'uncheck to disable\nmulti-column list views',
        'check for multi-column\nlist view support',
        true
    );
    if (List.prototype.enableTables) {
        addPreference(
            'Table lines',
            () => {
                TableMorph.prototype.highContrast =
                    !TableMorph.prototype.highContrast;
                if (TableMorph.prototype.highContrast) {
                    this.saveSetting('tableLines', true);
                } else {
                    this.removeSetting('tableLines');
                }
            },
            TableMorph.prototype.highContrast,
            'uncheck for less contrast\nmulti-column list views',
            'check for higher contrast\ntable views',
            true
        );
    }
    addPreference(
        'Live coding support',
        () => Process.prototype.enableLiveCoding =
            !Process.prototype.enableLiveCoding,
        Process.prototype.enableLiveCoding,
        'EXPERIMENTAL! uncheck to disable live\ncustom control structures',
        'EXPERIMENTAL! check to enable\n live custom control structures',
        true
    );
    addPreference(
        'JIT compiler support',
        () => {
            Process.prototype.enableCompiling =
                !Process.prototype.enableCompiling;
            this.flushBlocksCache('operators');
            this.refreshPalette();
            this.refreshEmptyCategories();
        },
        Process.prototype.enableCompiling,
        'EXPERIMENTAL! uncheck to disable live\nsupport for compiling',
        'EXPERIMENTAL! check to enable\nsupport for compiling',
        true
    );
    menu.addLine(); // everything below this line is stored in the project
    addPreference(
        'Template',
        () => this.scene.role = this.scene.role === 'template' ?
            null : 'template',
        this.scene.role === 'template',
        'uncheck to save this\nscene regularly',
        'check to turn this scene into an uneditable\ntemplate when saving it'
    );
    addPreference(
        'Tutorial',
        () => this.scene.role = this.scene.role === 'tutorial' ?
            null : 'tutorial',
        this.scene.role === 'tutorial',
        'uncheck to treat this\nscene regularly',
        'check to turn this scene\ninto a tutorial'
    );
    addPreference(
        'Thread safe scripts',
        () => stage.isThreadSafe = !stage.isThreadSafe,
        this.stage.isThreadSafe,
        'uncheck to allow\nscript reentrance',
        'check to disallow\nscript reentrance'
    );
    addPreference(
        'Flat line ends',
        () => SpriteMorph.prototype.useFlatLineEnds =
            !SpriteMorph.prototype.useFlatLineEnds,
        SpriteMorph.prototype.useFlatLineEnds,
        'uncheck for round ends of lines',
        'check for flat ends of lines'
    );
    addPreference(
        'Codification support',
        () => {
            StageMorph.prototype.enableCodeMapping =
                !StageMorph.prototype.enableCodeMapping;
            this.flushBlocksCache('variables');
            this.refreshPalette();
            this.refreshEmptyCategories();
        },
        StageMorph.prototype.enableCodeMapping,
        'uncheck to disable\nblock to text mapping features',
        'check for block\nto text mapping features',
        false
    );
    addPreference(
        'Inheritance support',
        () => {
            StageMorph.prototype.enableInheritance =
                !StageMorph.prototype.enableInheritance;
            this.flushBlocksCache('variables');
            this.refreshPalette();
            this.refreshEmptyCategories();
        },
        StageMorph.prototype.enableInheritance,
        'uncheck to disable\nsprite inheritance features',
        'check for sprite\ninheritance features',
        true
    );
    addPreference(
        'Hyper blocks support',
        () => Process.prototype.enableHyperOps =
            !Process.prototype.enableHyperOps,
        Process.prototype.enableHyperOps,
        'uncheck to disable\nusing operators on lists and tables',
        'check to enable\nusing operators on lists and tables',
        true
    );
    addPreference(
        'Single palette',
        () => this.toggleUnifiedPalette(),
        this.scene.unifiedPalette,
        'uncheck to show only the selected category\'s blocks',
        'check to show all blocks in a single palette',
        false
    );
    if (this.scene.unifiedPalette) {
        addSubPreference(
            'Show categories',
            () => this.toggleCategoryNames(),
            this.scene.showCategories,
            'uncheck to hide\ncategory names\nin the palette',
            'check to show\ncategory names\nin the palette'
        );
        addSubPreference(
            'Show buttons',
            () => this.togglePaletteButtons(),
            this.scene.showPaletteButtons,
            'uncheck to hide buttons\nin the palette',
            'check to show buttons\nin the palette'
        );
    }
    addPreference(
        'Hide empty categories',
        () => {
            this.scene.hideEmptyCategories = !this.scene.hideEmptyCategories;
            this.createCategories();
            this.createPaletteHandle();
            this.fixLayout();
        },
        this.scene.hideEmptyCategories,
        'uncheck to show all primitive block categories',
        'check to hide empty primitive block categories',
        false
    );
    addPreference(
        'Enforce input types',
        () => ScriptsMorph.prototype.enforceTypes =
            !ScriptsMorph.prototype.enforceTypes,
        ScriptsMorph.prototype.enforceTypes,
        'uncheck to allow\ndropping reporters\ninto unmatching slots',
        'disable dropping reporters\ninto unmatching slots',
        true
    );
    addPreference(
        'Wrap list indices',
        () => {
            List.prototype.enableWrapping =
                !List.prototype.enableWrapping;
        },
        List.prototype.enableWrapping,
        'uncheck to disable\nwrapping list indices',
        'check for wrapping\nlist indices',
        true
    );
    addPreference(
        'Persist linked sublist IDs',
        () => StageMorph.prototype.enableSublistIDs =
            !StageMorph.prototype.enableSublistIDs,
        StageMorph.prototype.enableSublistIDs,
        'uncheck to disable\nsaving linked sublist identities',
        'check to enable\nsaving linked sublist identities',
        true
    );
    addPreference(
        'Enable command drops in all rings',
        () => RingReporterSlotMorph.prototype.enableCommandDrops =
            !RingReporterSlotMorph.prototype.enableCommandDrops,
        RingReporterSlotMorph.prototype.enableCommandDrops,
        'uncheck to disable\ndropping commands in reporter rings',
        'check to enable\ndropping commands in all rings',
        true
    );

    addPreference(
        'HSL pen color model',
        () => {
            SpriteMorph.prototype.penColorModel =
                SpriteMorph.prototype.penColorModel === 'hsl' ? 'hsv' : 'hsl';
            this.refreshIDE();
        },
        SpriteMorph.prototype.penColorModel === 'hsl',
        'uncheck to switch pen colors\nand graphic effects to HSV',
        'check to switch pen colors\nand graphic effects to HSL',
        false
    );

    addPreference(
        'Disable click-to-run',
        () => ThreadManager.prototype.disableClickToRun =
            !ThreadManager.prototype.disableClickToRun,
        ThreadManager.prototype.disableClickToRun,
        'uncheck to enable\ndirectly running blocks\nby clicking on them',
        'check to disable\ndirectly running blocks\nby clicking on them',
        false
    );
    addPreference(
        'Disable dragging data',
        () => SpriteMorph.prototype.disableDraggingData =
            !SpriteMorph.prototype.disableDraggingData,
        SpriteMorph.prototype.disableDraggingData,
        'uncheck to drag media\nand blocks out of\nwatchers and balloons',
        'disable dragging media\nand blocks out of\nwatchers and balloons',
        false
    );
    menu.popup(world, pos);
};

IDE_Morph.prototype.bootstrapCustomizedPrimitives = function (skipped) {
    SpriteMorph.prototype.bootstrapCustomizedPrimitives(this.stage, skipped);
};

IDE_Morph.prototype.projectMenu = function () {
    var menu, tm,
        world = this.world(),
        pos = this.controlBar.projectButton.bottomLeft(),
        graphicsName = this.currentSprite instanceof SpriteMorph ?
                'Costumes' : 'Backgrounds',
        shiftClicked = (world.currentKey === 16),
        backup = this.availableBackup(shiftClicked),
        scns, help, work;

    menu = new MenuMorph(this);
    menu.addItem('Notes...', 'editNotes');
    menu.addLine();
    if (!this.config.noProjectItems) {
        menu.addPair('New', 'createNewProject', '^N');
        menu.addPair('Open...', 'openProjectsBrowser', '^O');
        menu.addPair('Save', "save", '^S');
        menu.addItem('Save As...', 'saveProjectsBrowser');
        if (backup) {
            menu.addItem(
                'Restore unsaved project',
                'restore',
                backup,
                shiftClicked ? new Color(100, 0, 0) : null
            );
            if (shiftClicked) {
                menu.addItem(
                    'Clear backup',
                    'clearBackup',
                    backup,
                    new Color(100, 0, 0)
                );
            }
        }
        menu.addLine();
        menu.addItem(
            'Import...',
            'importLocalFile',
            'file menu import hint'
                // looks up the actual text in the translator
        );
        menu.addItem(
            'Export project...',
            () => {
                var pn = this.getProjectName();
                if (pn) {
                    this.exportProject(pn);
                } else {
                    this.prompt(
                        'Export Project As...',
                        name => this.exportProject(name),
                        null,
                        'exportProject'
                    );
                }
            },
            'save project data as XML\nto your downloads folder'
        );
        menu.addItem(
            'Export summary...',
            () => this.exportProjectSummary(),
            'save a summary\nof this project'
        );
        if (shiftClicked) {
            menu.addItem(
                'Export summary with drop-shadows...',
                () => this.exportProjectSummary(true),
                'download and save' +
                    '\nwith a summary of this project' +
                    '\nwith drop-shadows on all pictures.' +
                    '\nnot supported by all browsers',
                new Color(100, 0, 0)
            );
            menu.addItem(
                'Export all scripts as pic...',
                () => this.exportScriptsPicture(),
                'show a picture of all scripts\nand block definitions',
                new Color(100, 0, 0)
            );
        }
        if (this.stage.trailsLog.length) {
            tm = new MenuMorph(this);
            tm.addItem(
                'png...',
                () => this.saveCanvasAs(
                    this.currentSprite.reportPenTrailsAsCostume().contents,
                    this.getProjectName() || this.stage.name
                ),
                'export pen trails\nas PNG image'
            );
            tm.addItem(
                'svg...',
                () => this.stage.exportTrailsLogAsSVG(),
                'export pen trails\nline segments as SVG'
            );
            tm.addItem(
                'poly svg...',
                () => this.stage.exportTrailsLogAsPolySVG(),
                'export pen trails\nline segments as polyline SVG'
            );
            tm.addItem(
                'dst...',
                () => this.stage.exportTrailsLogAsDST(),
                'export pen trails\nas DST embroidery file'
            );
            tm.addItem(
                'exp...',
                () => this.stage.exportTrailsLogAsEXP(),
                'export pen trails\nas EXP embroidery file'
            );
            menu.addMenu('Export pen trails', tm);
        } else {
            menu.addItem(
                'Export pen trails...',
                () => this.saveCanvasAs(
                    this.currentSprite.reportPenTrailsAsCostume().contents,
                    this.getProjectName() || this.stage.name
                ),
                'export pen trails\nas PNG image'
            );
        }
        menu.addLine();
        if (this.stage.globalBlocks.length ||
            SpriteMorph.prototype.hasCustomizedPrimitives()
        ) {
            menu.addItem(
                'Export blocks...',
                () => this.exportGlobalBlocks(),
                'save global custom block\ndefinitions as XML'
            );
        }
        if (this.stage.globalBlocks.length) {
            menu.addItem(
                'Unused blocks...',
                () => this.removeUnusedBlocks(),
                'find unused global custom blocks' +
                    '\nand remove their definitions'
            );
        }
        if (SpriteMorph.prototype.hasCustomizedPrimitives()) {
            if (shiftClicked) {
                menu.addItem(
                    'Export customized primitives...',
                    () => this.exportCustomizedPrimitives(),
                    'EXPERIMENTAL!',
                    new Color(100, 0, 0)
                );
            }
            menu.addItem(
                'Restore primitives',
                () => this.stage.restorePrimitives(),
                'switch (back) to primitive blocks in the palette,\n' +
                    'CAUTION - can break extensions.'
            );
        }
        menu.addItem(
            'Hide blocks...',
            () => new BlockVisibilityDialogMorph(
                    this.currentSprite
                ).popUp(world)
        );
        if (this.scene.template) {
            menu.addItem(
                'Restore palette',
                () => this.stage.restoreHiddenGlobalBlocks(
                    this.scene.template.hide,
                    this.scene.template.version
                ),
                '"' + this.scene.template.name + '"'
            );
            if (shiftClicked) {
                menu.addItem(
                    'Remove template',
                    () => this.scene.template = null,
                    '"' + this.scene.template.name + '"',
                    new Color(100, 0, 0)
                );
            }
        }
        menu.addItem(
            'New category...',
            () => this.createNewCategory()
        );
        if (SpriteMorph.prototype.customCategories.size) {
            menu.addItem(
                'Remove a category...',
                () => this.deleteUserCategory(pos)
            );
        }
        if (this.currentSprite instanceof SpriteMorph &&
            !this.currentSprite.solution) {
            menu.addItem(
                'Generate puzzle',
                'generatePuzzle',
                'generate a Parson\'s Puzzle\n' +
                    'from the current sprite'
            );
        }
        menu.addLine();
        if (this.scenes.length() > 1) {
            if (!this.tutorial) {
                scns = this.scenes.itemsArray();
                help = scns.find(any => any.role === 'tutorial');
                work = scns.find(any => any.role !== 'tutorial');
                if (help && work) {
                    menu.addItem('Launch tutorial...', 'launchProjectTutorial');
                }
            }
            menu.addItem('Scenes...', 'scenesMenu');
        }
        menu.addPair('New scene', 'createNewScene');
        menu.addPair('Add scene...', 'addScene');
        if (this.tutorial) {
            menu.addPair('Exit tutorial', 'escapeTutorial');
        }
        menu.addLine();
    }
    menu.addItem(
        'Libraries...',
        () => {
            if (location.protocol === 'file:') {
                this.importLocalFile();
                return;
            }
            this.getURL(
                this.resourceURL('libraries', 'LIBRARIES.json'),
                txt => {
                    var libraries = this.parseResourceFile(txt);
                    new LibraryImportDialogMorph(this, libraries).popUp();
                }
            );
        },
        'Select categories of additional blocks to add to this project.'
    );
    menu.addItem(
        localize(graphicsName) + '...',
        () => {
            if (location.protocol === 'file:') {
                this.importLocalFile();
                return;
            }
            this.importMedia(graphicsName);
        },
        'Select a costume from the media library'
    );
    menu.addItem(
        localize('Sounds') + '...',
        () => {
            if (location.protocol === 'file:') {
                this.importLocalFile();
                return;
            }
            this.importMedia('Sounds');
        },
        'Select a sound from the media library'
    );

    if (this.scene.trash.length) {
        menu.addLine();
        menu.addItem(
            'Undelete sprites...',
            () => this.undeleteSprites(
                this.controlBar.projectButton.bottomLeft()
            ),
            'Bring back deleted sprites'
        );
    }
    menu.popup(world, pos);
};

IDE_Morph.prototype.resourceURL = function () {
    // Take in variadic inputs that represent an a nested folder structure.
    // Method can be easily overridden if running in a custom location.
    // Default Snap! simply returns a path (relative to snap.html)
    // Note: You can specify a base path to the root directory in the
    // configuration object's "path" property that's passed when creating
    // an IDE instance, e.g. either a relative one: {path: '../' }
    // or a full url, depending on where (your) Snap! distro ist hosted
    var args = Array.prototype.slice.call(arguments, 0),
        path = this.config.path ? [this.config.path] : [];
    return path.concat(args).join('/');
};

IDE_Morph.prototype.getMediaList = function (dirname, callback) {
    // Invoke the given callback with a list of files in a directory
    // based on the contents file.
    // If no callback is specified, synchronously return the list of files
    // Note: Synchronous fetching has been deprecated and should be switched
    var url = this.resourceURL(dirname, `${dirname.toUpperCase()}.json`),
        async = callback instanceof Function,
        data;

    function alphabetically(x, y) {
        return x.name.toLowerCase() < y.name.toLowerCase() ? -1 : 1;
    }

    if (async) {
        this.getURL(
            url,
            txt => {
                var data = this.parseResourceFile(txt);
                data.sort(alphabetically);
                callback.call(this, data);
            }
        );
    } else {
        data = this.parseResourceFile(this.getURL(url));
        data.sort(alphabetically);
        return data;
    }
};

IDE_Morph.prototype.parseResourceFile = function (text) {
   /* A resource file is a JSON file with a list of objects:
    1. fileName
    2. name
    3. description
    4. categoires (optional, list)
    5. searchData (optional, list of keywords)
    6. translations (optional, map of language to name/description/searchData)

    These files are used for loading costumes, backgrounds, and sounds, and libraries.
    Translations are merged into the dictionary before rendering resourcres.
    Categories are not expected to be translated with each individual resource, instead
    translations are expected to be provided in each langauge's translation file.

    -- May 2024: categories, and searchData are not used in Snap! yet
    Categories: Used to group resources in the media/libraries viewers
    SearchData: Used to augment search results in the viewer, but not be displayed
   */
    let items = JSON.parse(text),
        language = SnapTranslator.language || 'en';

    // Update name, description, and searchData from translations
    for (let item of items) {
        if (item.translations && item.translations[language]) {
            let translation = item.translations[language];
            // ensure we never concatenate undefined arrays
            let searchData = translation.searchData || [];
            item.name = translation.name || item.name;
            item.description = translation.description || item.description;
            item.searchData = searchData + (item.searchData || []);
        }
        delete item.translations;
    }

    return items;
};

IDE_Morph.prototype.importLocalFile = function () {
    var inp = document.createElement('input'),
        addingScenes = this.isAddingScenes,
        myself = this,
        world = this.world();

    if (this.filePicker) {
        document.body.removeChild(this.filePicker);
        this.filePicker = null;
    }
    inp.type = 'file';
    inp.style.color = "transparent";
    inp.style.backgroundColor = "transparent";
    inp.style.border = "none";
    inp.style.outline = "none";
    inp.style.position = "absolute";
    inp.style.top = "0px";
    inp.style.left = "0px";
    inp.style.width = "0px";
    inp.style.height = "0px";
    inp.style.display = "none";
    inp.addEventListener(
        "change",
        () => {
            document.body.removeChild(inp);
            this.filePicker = null;
            if (addingScenes) {
                myself.isAddingNextScene = true;
            }
            myself.isImportingLocalFile = true;
            world.hand.processDrop(inp.files);
        },
        false
    );
    document.body.appendChild(inp);
    this.filePicker = inp;
    inp.click();
};

IDE_Morph.prototype.importMedia = function (folderName) {
    // open a dialog box letting the user browse available "built-in"
    // costumes, backgrounds or sounds
    var msg = this.showMessage('Opening ' + folderName + '...');
    this.getMediaList(
        folderName,
        items => {
            msg.destroy();
            this.popupMediaImportDialog(folderName, items);
        }
    );

};

IDE_Morph.prototype.popupMediaImportDialog = function (folderName, items) {
    // private - this gets called by importMedia() and creates
    // the actual dialog
    var dialog = new DialogBoxMorph().withKey('import' + folderName),
        frame = new ScrollFrameMorph(),
        selectedIcon = null,
        turtle = new SymbolMorph('turtle', 60),
        myself = this,
        world = this.world(),
        handle;

    frame.acceptsDrops = false;
    frame.contents.acceptsDrops = false;
    frame.color = myself.groupColor;
    frame.fixLayout = nop;
    dialog.labelString = folderName;
    dialog.createLabel();
    dialog.addBody(frame);
    dialog.addButton('ok', 'Import');
    dialog.addButton('cancel', 'Cancel');

    dialog.ok = function () {
        if (selectedIcon) {
            if (selectedIcon.object instanceof Sound) {
                myself.droppedAudio(
                    selectedIcon.object.copy().audio,
                    selectedIcon.labelString
                );
            } else if (selectedIcon.object instanceof SVG_Costume) {
                myself.droppedSVG(
                    selectedIcon.object.contents,
                    selectedIcon.labelString
                );
            } else {
                myself.droppedImage(
                    selectedIcon.object.contents,
                    selectedIcon.labelString
                );
            }
        }
    };

    dialog.fixLayout = function () {
        var th = fontHeight(this.titleFontSize) + this.titlePadding * 2,
            x = 0,
            y = 0,
            fp, fw;
        this.buttons.fixLayout();
        this.body.setPosition(this.position().add(new Point(
            this.padding,
            th + this.padding
        )));
        this.body.setExtent(new Point(
            this.width() - this.padding * 2,
            this.height() - this.padding * 3 - th - this.buttons.height()
        ));
        fp = this.body.position();
        fw = this.body.width();
        frame.contents.children.forEach(function (icon) {
              icon.setPosition(fp.add(new Point(x, y)));
            x += icon.width();
            if (x + icon.width() > fw) {
                x = 0;
                y += icon.height();
            }
        });
        frame.contents.adjustBounds();
        this.label.setCenter(this.center());
        this.label.setTop(this.top() + (th - this.label.height()) / 2);
        this.buttons.setCenter(this.center());
        this.buttons.setBottom(this.bottom() - this.padding);

        // refresh shadow
        this.removeShadow();
        this.addShadow();
    };

    items.forEach(item => {
        // Caution: creating very many thumbnails can take a long time!
        var url = this.resourceURL(folderName, item.fileName),
            img = new Image(),
            suffix = url.slice(url.lastIndexOf('.') + 1).toLowerCase(),
            isSVG = suffix === 'svg' && !MorphicPreferences.rasterizeSVGs,
            isSound = contains(['wav', 'mp3'], suffix),
            icon;

        if (isSound) {
            icon = new SoundIconMorph(new Sound(new Audio(), item.name));
        } else {
            icon = new CostumeIconMorph(
                new Costume(turtle.getImage(), item.name)
            );
        }
        icon.isDraggable = false;
        icon.userMenu = nop;
        icon.action = function () {
            if (selectedIcon === icon) {return; }
            var prevSelected = selectedIcon;
            selectedIcon = icon;
            if (prevSelected) {prevSelected.refresh(); }
        };
        icon.doubleClickAction = dialog.ok;
        icon.query = function () {
            return icon === selectedIcon;
        };
        frame.addContents(icon);
        if (isSound) {
            icon.object.audio.onloadeddata = function () {
                icon.createThumbnail();
                icon.fixLayout();
                icon.refresh();
            };

            icon.object.audio.src = url;
            icon.object.audio.load();
        } else if (isSVG) {
            img.onload = function () {
                icon.object = new SVG_Costume(img, item.name);
                icon.createThumbnail();
                icon.refresh();
            };
            this.getURL(
                url,
                txt => img.src = 'data:image/svg+xml;base64,' +
                    window.btoa(txt)
            );
        } else {
            img.onload = function () {
                var canvas = newCanvas(new Point(img.width, img.height), true);
                canvas.getContext('2d').drawImage(img, 0, 0);
                icon.object = new Costume(canvas, item.name);
                icon.createThumbnail();
                icon.refresh();
            };
            img.src = url;
        }
    });
    dialog.popUp(world);
    dialog.setExtent(new Point(400, 300));
    dialog.setCenter(world.center());

    handle = new HandleMorph(
        dialog,
        300,
        280,
        dialog.corner,
        dialog.corner
    );
};

IDE_Morph.prototype.undeleteSprites = function (pos) {
    // pop up a menu showing deleted sprites that can be recovered
    // by clicking on them

    var menu = new MenuMorph(sprite => this.undelete(sprite, pos), null, this);
        pos = pos || this.corralBar.bottomRight();

    if (!this.scene.trash.length) {
        this.showMessage('trash is empty');
        return;
    }
    this.scene.trash.forEach(sprite =>
        menu.addItem(
            [
                sprite.thumbnail(new Point(24, 24), null, true), // no corpse
                sprite.name,
            ],
            sprite
        )
    );
    menu.popup(this.world(), pos);
};

IDE_Morph.prototype.undelete = function (aSprite, pos) {
    var rnd = Process.prototype.reportBasicRandom;

    aSprite.setCenter(pos);
    this.world().add(aSprite);
    aSprite.glideTo(
        this.stage.center().subtract(aSprite.extent().divideBy(2)),
        this.isAnimating ? 100 : 0,
        null, // easing
        () => {
            aSprite.isCorpse = false;
            aSprite.version = Date.now();
            aSprite.name = this.newSpriteName(aSprite.name);
            this.stage.add(aSprite);
            aSprite.setXPosition(rnd.call(this, -50, 50));
            aSprite.setYPosition(rnd.call(this, -50, 59));
            aSprite.fixLayout();
            aSprite.rerender();
            this.sprites.add(aSprite);
            this.corral.addSprite(aSprite);
            this.selectSprite(aSprite);
            this.scene.updateTrash();
        }
    );
};

// IDE_Morph menu actions

IDE_Morph.prototype.aboutSnap = function () {
    var dlg, aboutTxt, noticeTxt, creditsTxt, versions = '', translations,
        module, btn1, btn2, btn3, btn4, licenseBtn, translatorsBtn,
        world = this.world();

    aboutTxt = 'Snap! ' + SnapVersion + '\nBuild Your Own Blocks\n\n'
        + 'Copyright \u24B8 2008-2026 Jens M\u00F6nig and '
        + 'Brian Harvey\n'
        + 'jens@moenig.org, bh@cs.berkeley.edu\n\n'
        + '        Snap! is developed by the University of California, '
        + 'Berkeley and SAP        \n'
        + 'with support from the National Science Foundation (NSF),\n'
        + 'MIOsoft and YC Research.\n'
        + 'The design of Snap! is influenced and inspired by Scratch,\n'
        + 'from the Lifelong Kindergarten group at the MIT Media Lab\n\n'

        + 'for more information see https://snap.berkeley.edu';

    noticeTxt = localize('License')
        + '\n\n'
        + 'Snap! is free software: you can redistribute it and/or modify\n'
        + 'it under the terms of the GNU Affero General Public License as\n'
        + 'published by the Free Software Foundation, either version 3 of\n'
        + 'the License, or (at your option) any later version.\n\n'

        + 'This program is distributed in the hope that it will be useful,\n'
        + 'but WITHOUT ANY WARRANTY; without even the implied warranty of\n'
        + 'MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the\n'
        + 'GNU Affero General Public License for more details.\n\n'

        + 'You should have received a copy of the\n'
        + 'GNU Affero General Public License along with this program.\n'
        + 'If not, see http://www.gnu.org/licenses/\n\n'

        + 'Want to use Snap! but scared by the open-source license?\n'
        + 'Get in touch with us, we\'ll make it work.';

    creditsTxt = localize('Contributors')
        + '\n\nNathan Dinsmore: Saving/Loading, Snap-Logo Design, '
        + '\ncountless bugfixes and optimizations'
        + '\nMichael Ball: Time/Date UI, Library Import Dialog,'
        + '\ncountless bugfixes and optimizations'
        + '\nBernat Romagosa: Countless contributions'
        + '\nBartosz Leper: Retina Display Support'
        + '\nDariusz Dorożalski: Web Serial Support,'
        + '\ncountless bugfixes and optimizations'
        + '\nZhenlei Jia and Dariusz Dorożalski: IME text editing'
        + '\nKen Kahn: IME support and countless other contributions'
        + '\nJosep Ferràndiz: Video Motion Detection'
        + '\nJoan Guillén: Countless contributions'
        + '\nKartik Chandra: Paint Editor'
        + '\nMichael Aschauer: Embroidery machine support'
        + '\nCarles Paredes: Initial Vector Paint Editor'
        + '\n"Ava" Yuan Yuan, Deborah Servilla: Graphic Effects'
        + '\nKyle Hotchkiss: Block search design'
        + '\nBrian Broll: Many bugfixes and optimizations'
        + '\nEckart Modrow: SciSnap! Extension'
        + '\nBambi Brewer: Birdbrain Robotics Extension Support'
        + '\nGlen Bull & team: TuneScope Music Extension'
        + '\nIan Reynolds: UI Design, Event Bindings, '
        + 'Sound primitives'
        + '\nJadga Hügle: Icons and countless other contributions'
        + '\nSimon Walters & Xavier Pi: MQTT extension'
        + '\nVictoria Phelps: Reporter results tracing'
        + '\nSimon Mong: Custom blocks palette arrangement'
        + '\nIvan Motyashov: Initial Squeak Porting'
        + '\nLucas Karahadian: Piano Keyboard Design'
        + '\nego-lay-atman-bay: Piano Keyboard Octave Switching'
        + '\nDavide Della Casa: Morphic Optimizations'
        + '\nAchal Dave: Web Audio'
        + '\nJoe Otto: Morphic Testing and Debugging'
        + '\n\n'
        + 'Jahrd, Derec, Jamet, Sarron, Aleassa, and Lirin costumes'
        + '\nare watercolor paintings by Meghan Taylor and represent'
        + '\n characters from her webcomic Prophecy of the Circle,'
        + '\nlicensed to us only for use in Snap! projects.'
        + '\nMeghan also painted the Tad costumes,'
        + '\nbut that character is in the public domain.';

    for (module in modules) {
        if (Object.prototype.hasOwnProperty.call(modules, module)) {
            versions += ('\n' + module + ' (' +
                            modules[module] + ')');
        }
    }
    if (versions !== '') {
        versions = localize('current module versions:') + ' \n\n' +
            'morphic (' + morphicVersion + ')' +
            versions;
    }
    translations = localize('Translations') + '\n' + SnapTranslator.credits();

    dlg = new DialogBoxMorph();

    function txt(textString) {
        var tm = new TextMorph(
                textString,
                dlg.fontSize,
                dlg.fontStyle,
                true,
                false,
                'center',
                null,
                null,
                MorphicPreferences.isFlat ? null : new Point(1, 1),
                WHITE
            ),
            scroller,
            maxHeight = world.height() - dlg.titleFontSize * 10;
        if (tm.height() > maxHeight) {
            scroller = new ScrollFrameMorph();
            scroller.acceptsDrops = false;
            scroller.contents.acceptsDrops = false;
            scroller.bounds.setWidth(tm.width());
            scroller.bounds.setHeight(maxHeight);
            scroller.addContents(tm);
            scroller.color = new Color(0, 0, 0, 0);
            return scroller;
        }
        return tm;
    }

    dlg.inform('About Snap', aboutTxt, world, this.logo.cachedTexture);
    btn1 = dlg.buttons.children[0];
    translatorsBtn = dlg.addButton(
        () => {
            dlg.addBody(txt(translations));
            dlg.body.fixLayout();
            btn1.show();
            btn2.show();
            btn3.hide();
            btn4.hide();
            licenseBtn.hide();
            translatorsBtn.hide();
            dlg.fixLayout();
            dlg.setCenter(world.center());
        },
        'Translators...'
    );
    btn2 = dlg.addButton(
        () => {
            dlg.addBody(txt(aboutTxt));
            dlg.body.fixLayout();
            btn1.show();
            btn2.hide();
            btn3.show();
            btn4.show();
            licenseBtn.show();
            translatorsBtn.hide();
            dlg.fixLayout();
            dlg.setCenter(world.center());
        },
        'Back...'
    );
    btn2.hide();
    licenseBtn = dlg.addButton(
        () => {
            dlg.addBody(txt(noticeTxt));
            dlg.body.fixLayout();
            btn1.show();
            btn2.show();
            btn3.hide();
            btn4.hide();
            licenseBtn.hide();
            translatorsBtn.hide();
            dlg.fixLayout();
            dlg.setCenter(world.center());
        },
        'License...'
    );
    btn3 = dlg.addButton(
        () => {
            dlg.addBody(txt(versions));
            dlg.body.fixLayout();
            btn1.show();
            btn2.show();
            btn3.hide();
            btn4.hide();
            licenseBtn.hide();
            translatorsBtn.hide();
            dlg.fixLayout();
            dlg.setCenter(world.center());
        },
        'Modules...'
    );
    btn4 = dlg.addButton(
        () => {
            dlg.addBody(txt(creditsTxt));
            dlg.body.fixLayout();
            btn1.show();
            btn2.show();
            translatorsBtn.show();
            btn3.hide();
            btn4.hide();
            licenseBtn.hide();
            dlg.fixLayout();
            dlg.setCenter(world.center());
        },
        'Credits...'
    );
    translatorsBtn.hide();
    dlg.fixLayout();
};

IDE_Morph.prototype.scenesMenu = function () {
    var menu = new MenuMorph(scn => this.switchToScene(scn), null, this),
        world = this.world(),
        pos = this.controlBar.projectButton.bottomLeft(),
        tick = new SymbolMorph(
            'tick',
            MorphicPreferences.menuFontSize * 0.75
        ),
        empty = tick.fullCopy();

    empty.render = nop;
    this.scenes.asArray().forEach(scn =>
        menu.addItem(
            [
                this.scene === scn ? tick : empty,
                scn.name
            ],
            scn
        )
    );
    menu.popup(world, pos);
};

IDE_Morph.prototype.editNotes = function () {
    var dialog = new DialogBoxMorph().withKey('notes'),
        frame = new ScrollFrameMorph(),
        text = new TextMorph(this.scenes.at(1).notes || ''),
        size = 250,
        world = this.world();

    frame.padding = 6;
    frame.setWidth(size);
    frame.acceptsDrops = false;
    frame.contents.acceptsDrops = false;

    text.setWidth(size - frame.padding * 2);
    text.setPosition(frame.topLeft().add(frame.padding));
    text.enableSelecting();
    text.isEditable = true;

    frame.setHeight(size);
    frame.fixLayout = nop;
    frame.edge = InputFieldMorph.prototype.edge;
    frame.fontSize = InputFieldMorph.prototype.fontSize;
    frame.typeInPadding = InputFieldMorph.prototype.typeInPadding;
    frame.contrast = InputFieldMorph.prototype.contrast;
    frame.render = InputFieldMorph.prototype.render;
    frame.drawRectBorder = InputFieldMorph.prototype.drawRectBorder;

    frame.addContents(text);

    dialog.getInput = () => text.text;

    dialog.target = this;

    dialog.action = (note) => {
        this.scene.notes = note;
        this.recordUnsavedChanges();
    };

    dialog.justDropped = () => text.edit();

    dialog.labelString = 'Notes';
    dialog.createLabel();
    dialog.addBody(frame);
    dialog.addButton('ok', 'OK');
    dialog.addButton('cancel', 'Cancel');
    dialog.fixLayout();
    dialog.popUp(world);
    dialog.setCenter(world.center());
    text.edit();
};

IDE_Morph.prototype.newProject = function () {
    var project = new Project();

    project.addDefaultScene();
    this.source = this.cloud.username ? 'cloud' : null;
    if (location.hash.substr(0, 6) !== '#lang:') {
        location.hash = '';
    }
    this.openProject(project);
};

IDE_Morph.prototype.createNewScene = function () {
    var setting = this.isAddingScenes;
    this.isAddingScenes = true;
    this.newProject();
    this.isAddingScenes = setting;
};

IDE_Morph.prototype.createNewCategory = function () {
    new DialogBoxMorph(
        this,
        cat => this.addPaletteCategory(cat.name, cat.color),
        this
    ).promptCategory(
        "New Category",
        null,
        new Color(0,116,143),
        this.world(),
        null, // pic
        'Blocks category name:' // msg
    );
};

IDE_Morph.prototype.addPaletteCategory = function (name, color) {
    if (name === '') {return; }
    SpriteMorph.prototype.customCategories.set(name, color);
    this.createCategories();
    this.refreshEmptyCategories();
    this.createPaletteHandle();
    this.categories.fixLayout();
    this.fixLayout();
};

IDE_Morph.prototype.changeUserCategory = function (pos) {
    var menu = new MenuMorph(
        this.changeCustomCategory,
        null,
        this
    );

    // sort alphabetically
    Array.from(
        SpriteMorph.prototype.customCategories.keys()
    ).sort().forEach(name =>
        menu.addItem(
            name,
            name,
            null,
            null,
            null,
            null,
            null,
            null,
            true // verbatim - don't translate
        )
    );
    if (pos) {
        menu.popup(this.world(), pos);
    } else {
        menu.popUpAtHand(this.world());
    }
};

IDE_Morph.prototype.changeCustomCategory = function (name) {
    new DialogBoxMorph(
        this,
        cat => this.changePaletteCategory(cat.old, cat.name, cat.color),
        this
    ).promptCategory(
        "Change Category",
        name,
        SpriteMorph.prototype.customCategories.get(name),
        this.world(),
        null, // pic
        'Blocks category name:' // msg
    );
};

IDE_Morph.prototype.changePaletteCategory = function (old, name, color) {
    SpriteMorph.prototype.customCategories.set(name, color);
    this.stage.globalBlocks.forEach(def =>{
        if (def.category === old) {
            def.category = name;
            this.currentSprite.allBlockInstances(def).reverse().forEach(
                block => block.refresh()
            );
        }
    });
    this.sprites.asArray().concat(this.stage).forEach(obj => {
        obj.customBlocks.forEach(def => {
            if (def.category === old) {
                def.category = name;
                obj.allDependentInvocationsOf(
                    def.blockSpec()
                ).reverse().forEach(
                    block => block.refresh(def)
                );
            }
        });
    });
    if (old === name) {
        this.createCategories();
        this.createPaletteHandle();
        this.categories.fixLayout();
        this.flushPaletteCache();
        this.refreshPalette(true);
        this.refreshEmptyCategories();
        this.fixLayout();
        this.recordUnsavedChanges();
    } else {
        this.deletePaletteCategory(old);
    }
};

IDE_Morph.prototype.deleteUserCategory = function (pos) {
    var menu = new MenuMorph(
        this.deletePaletteCategory,
        null,
        this
    );

    // sort alphabetically
    Array.from(
        SpriteMorph.prototype.customCategories.keys()
    ).sort().forEach(name =>
        menu.addItem(
            name,
            name,
            null,
            null,
            null,
            null,
            null,
            null,
            true // verbatim - don't translate
        )
    );
    if (pos) {
        menu.popup(this.world(), pos);
    } else {
        menu.popUpAtHand(this.world());
    }
};

IDE_Morph.prototype.deletePaletteCategory = function (name) {
    this.stage.globalBlocks.forEach(def =>{
        if (def.category === name) {
            def.category = 'other';
            this.currentSprite.allBlockInstances(def).reverse().forEach(
                block => block.refresh()
            );
        }
    });
    this.sprites.asArray().concat(this.stage).forEach(obj => {
        obj.customBlocks.forEach(def => {
            if (def.category === name) {
                def.category = 'other';
                obj.allDependentInvocationsOf(
                    def.blockSpec()
                ).reverse().forEach(
                    block => block.refresh(def)
                );
            }
        });
    });
    SpriteMorph.prototype.customCategories.delete(name);
    this.createCategories();
    this.createPaletteHandle();
    this.categories.fixLayout();
    this.flushPaletteCache();
    this.refreshPalette(true);
    this.refreshEmptyCategories();
    this.fixLayout();
    this.recordUnsavedChanges();
};

IDE_Morph.prototype.save = function () {
    // temporary hack - only allow exporting projects to disk
    // when running Snap! locally without a web server
    var pn = this.getProjectName();
    if (location.protocol === 'file:') {
        if (pn) {
            this.exportProject(pn);
        } else {
            this.prompt(
                'Export Project As...',
                name => this.exportProject(name),
                null,
                'exportProject'
            );
        }
        return;
    }

    if (this.source === 'examples' || this.source === 'local') {
        // cannot save to examples, deprecated localStorage
        this.source = null;
    }

    if (this.cloud.disabled) {this.source = 'disk'; }

    if (pn) {
        if (this.source === 'disk') {
            this.exportProject(pn);
        } else if (this.source === 'cloud') {
            this.saveProjectToCloud(pn);
        } else {
            this.saveProjectsBrowser();
        }
    } else {
        this.saveProjectsBrowser();
    }
};

IDE_Morph.prototype.exportProject = function (name) {
    // Export project XML, saving a file to disk
    var menu, str;
    if (name) {
        name = this.setProjectName(name);
        this.scene.captureGlobalSettings();
        try {
            menu = this.showMessage('Exporting');
            str = this.serializer.serialize(
                new Project(this.scenes, this.scene)
            );
            this.saveXMLAs(str, name);
            menu.destroy();
            this.recordSavedChanges();
            this.showMessage('Exported!', 1);
        } catch (err) {
            if (Process.prototype.isCatchingErrors) {
                this.showMessage('Export failed: ' + err);
            } else {
                throw err;
            }
        }
        this.scene.applyGlobalSettings();
    }
};

IDE_Morph.prototype.exportGlobalBlocks = function () {
    var blocks = SpriteMorph.prototype.bootstrappedBlocks().concat(
        this.stage.globalBlocks);
    if (blocks.length > 0) {
        new BlockExportDialogMorph(
            this.serializer,
            blocks,
            this
        ).popUp(this.world());
    } else {
        this.inform(
            'Export blocks',
            'this project doesn\'t have any\n'
                + 'custom global blocks yet'
        );
    }
};

IDE_Morph.prototype.exportCustomizedPrimitives = function () {
    var blocks = SpriteMorph.prototype.bootstrappedBlocks();
    if (blocks.length > 0) {
        new BlockExportDialogMorph(
            this.serializer,
            blocks,
            this
        ).popUp(this.world());
    } else {
        this.inform(
            'Export customized primitives',
            'this session doesn\'t have any\n'
                + 'customized primitives yet'
        );
    }
};

IDE_Morph.prototype.refreshCustomizedPalette = function () {
    var blocks = SpriteMorph.prototype.bootstrappedBlocks();
    if (blocks.length > 0) {
        this.serializer.loadBlocks(this.blocksLibraryXML(blocks));
    }
};

IDE_Morph.prototype.removeUnusedBlocks = function () {
    var targets = this.sprites.asArray().concat([this.stage]),
        globalBlocks = this.stage.globalBlocks,
        unused = [],
        isDone = false,
        found;

    function scan() {
        return globalBlocks.filter(def => {
            if (contains(unused, def)) {return false; }
            return targets.every((each, trgIdx) =>
                !each.usesBlockInstance(def, true, trgIdx, unused)
            );
        });
    }

    while (!isDone) {
        found = scan();
        if (found.length) {
            unused = unused.concat(found);
        } else {
            isDone = true;
        }
    }
    if (unused.length > 0) {
        new BlockRemovalDialogMorph(
            unused,
            this
        ).popUp(this.world());
    } else {
        this.inform(
            'Remove unused blocks',
            'there are currently no unused\n'
                + 'global custom blocks in this project'
        );
    }
};

IDE_Morph.prototype.generatePuzzle = function () {
    if (this.sprites.asArray().some(any => any.solution)) {
        return this.addToPuzzle();
    }

    var current = this.currentSprite,
        allBlocks = current.allPaletteBlocks(),
        used = current.scripts.allChildren().filter(
            m => m instanceof BlockMorph),
        uPrim = [],
        uCust = [],
        uVars = [],
        unused,
        puzzle;

    // add stage-only blocks
    this.stage.allPaletteBlocks().forEach(b => {
        if (!allBlocks.includes(b)) {
            allBlocks.push(b);
        }
    });

    // determine unused blocks
    used.forEach(b => {
        if (b.isCustomBlock) {
            uCust.push(b.isGlobal ? b.definition
                : current.getMethod(b.semanticSpec));
        } else if (b.selector === 'reportGetVar') {
            uVars.push(b.blockSpec);
        } else {
            uPrim.push(b.selector);
        }
    });
    unused = allBlocks.filter(b => {
        if (b.isCustomBlock) {
            return !contains(
                uCust,
                b.isGlobal ? b.definition
                    : current.getMethod(b.semanticSpec)
                );
        } else if (b.selector === 'reportGetVar') {
            return !contains(uVars, b.blockSpec);
        } else {
            return !contains(uPrim, b.selector);
        }
    });

    // hide all unused blocks and show all used ones in the palette
    allBlocks.forEach(block => current.changeBlockVisibility(
        block,
        contains(unused, block),
        true // quick - without palette update
    ));
    if (unused.length === 0) {
        StageMorph.prototype.hiddenPrimitives = [];
    }

    // fire user edit event
    current.recordUserEdit(
        'palette',
        'hide block'
    );

    // turn on single palette and hide buttons
    this.setUnifiedPalette(true);
    this.scene.showPaletteButtons = false;

    // refresh
    this.flushBlocksCache();
    this.refreshPalette();
    this.refreshEmptyCategories();

    // generate a new puzzle sprite by duplicating the current one
    this.duplicateSprite(current);
    puzzle = this.currentSprite; // this is now the duplicate
    puzzle.setPosition(current.position());
    puzzle.setName(this.newSpriteName(current.name + ' ' + localize('Puzzle')));

    // remove all scripts but keep the comments that are either unattached
    // or attached to the top block of a script
    puzzle.scripts.children.forEach(m => {
        if (m instanceof CommentMorph) {
            m.prepareToBeGrabbed();
        }
    });
    puzzle.scripts.children.filter(m =>
        m instanceof BlockMorph
    ).forEach(b => b.destroy());

    // store the solution inside the puzzlem
    // and remove the solution from the stage
    puzzle.solution = current;
    this.removeSprite(current, false); // disable undelete

    // refresh
    this.selectSprite(puzzle);
};

IDE_Morph.prototype.addToPuzzle = function () {
    var current = this.currentSprite,
        allBlocks = current.allPaletteBlocks(),
        used = current.scripts.allChildren().filter(
            m => m instanceof BlockMorph),
        uCust = [],
        unused,
        puzzle;

    // add stage-only blocks
    this.stage.allPaletteBlocks().forEach(b => {
        if (!allBlocks.includes(b)) {
            allBlocks.push(b);
        }
    });

    // determine unused local blocks only
    used.forEach(b => {
        if (b.isCustomBlock && !b.isGlobal) {
            uCust.push(current.getMethod(b.semanticSpec));
        }
    });
    unused = allBlocks.filter(b => b.isCustomBlock && !b.isGlobal &&
        !contains(uCust, current.getMethod(b.semanticSpec))
    );

    // hide unused local custom bocks
    unused.forEach(block => current.changeBlockVisibility(block, true, true));

    // show used blocks
    used.forEach(block => current.changeBlockVisibility(block, false, true));

    // fire user edit event
    current.recordUserEdit(
        'palette',
        'hide block'
    );

    // refresh
    this.flushBlocksCache();
    this.refreshPalette();
    this.refreshEmptyCategories();

    // generate a new puzzle sprite by duplicating the current one
    this.duplicateSprite(current);
    puzzle = this.currentSprite; // this is now the duplicate
    puzzle.setPosition(current.position());
    puzzle.setName(this.newSpriteName(current.name + ' ' + localize('Puzzle')));

    // remove all scripts but keep the comments that are either unattached
    // or attached to the top block of a script
    puzzle.scripts.children.forEach(m => {
        if (m instanceof CommentMorph) {
            m.prepareToBeGrabbed();
        }
    });
    puzzle.scripts.children.filter(m =>
        m instanceof BlockMorph
    ).forEach(b => b.destroy());

    // store the solution inside the puzzlem
    // and remove the solution from the stage
    puzzle.solution = current;
    this.removeSprite(current, false); // disable undelete

    // refresh
    this.selectSprite(puzzle);
};
IDE_Morph.prototype.exportSprite = function (sprite) {
    this.saveXMLAs(sprite.toXMLString(), sprite.name);
};

IDE_Morph.prototype.exportScriptsPicture = function () {
    var pics = [],
        pic,
        padding = 20,
        w = 0,
        h = 0,
        y = 0,
        ctx;

    // collect all script pics
    this.sprites.asArray().forEach(sprite => {
        pics.push(sprite.getImage());
        pics.push(sprite.scripts.scriptsPicture());
        sprite.customBlocks.forEach(def =>
            pics.push(def.scriptsPicture())
        );
    });
    pics.push(this.stage.getImage());
    pics.push(this.stage.scripts.scriptsPicture());
    this.stage.customBlocks.forEach(def =>
        pics.push(def.scriptsPicture())
    );

    // collect global block pics
    this.stage.globalBlocks.forEach(def =>
        pics.push(def.scriptsPicture())
    );

    pics = pics.filter(each => !isNil(each));

    // determine dimensions of composite
    pics.forEach(each => {
        w = Math.max(w, each.width);
        h += (each.height);
        h += padding;
    });
    h -= padding;
    pic = newCanvas(new Point(w, h));
    ctx = pic.getContext('2d');

    // draw all parts
    pics.forEach(each => {
        ctx.drawImage(each, 0, y);
        y += padding;
        y += each.height;
    });
    this.saveCanvasAs(pic, this.scene.name || localize('Untitled'));
};

IDE_Morph.prototype.exportProjectSummary = function (useDropShadows) {
    var html, head, meta, css, body, pname, notes, toc, globalVars,
        stage = this.stage;

    function addNode(tag, node, contents) {
        if (!node) {node = body; }
        return new XML_Element(tag, contents, node);
    }

    function add(contents, tag, node) {
        if (!tag) {tag = 'p'; }
        if (!node) {node = body; }
        return new XML_Element(tag, contents, node);
    }

    function addImage(canvas, node, inline) {
        if (!node) {node = body; }
        var para = !inline ? addNode('p', node) : null,
            pic = addNode('img', para || node);
        pic.attributes.src = canvas.toDataURL();
        return pic;
    }

    function addVariables(varFrame) {
        var names = varFrame.names().sort(),
            isFirst = true,
            ul;
        if (names.length) {
            add(localize('Variables'), 'h3');
            names.forEach(name => {
                /*
                addImage(
                    SpriteMorph.prototype.variableBlock(name).scriptPic()
                );
                */
                var watcher, listMorph, li, img;

                if (isFirst) {
                    ul = addNode('ul');
                    isFirst = false;
                }
                li = addNode('li', ul);
                watcher = new WatcherMorph(
                    name,
                    SpriteMorph.prototype.blockColor.variables,
                    varFrame,
                    name
                );
                listMorph = watcher.cellMorph.contentsMorph;
                if (listMorph instanceof ListWatcherMorph) {
                    listMorph.expand();
                }
                img = addImage(watcher.fullImage(), li);
                img.attributes.class = 'script';
            });
        }
    }

    function addBlocks(definitions) {
        if (definitions.length) {
            add(localize('Blocks'), 'h3');
            SpriteMorph.prototype.allCategories().forEach(category => {
                var isFirst = true,
                    ul;
                definitions.forEach(def => {
                    var li, blockImg;
                    if (def.category === category) {
                        if (isFirst) {
                            add(
                                localize(
                                    category[0].toUpperCase().concat(
                                        category.slice(1)
                                    )
                                ),
                                'h4'
                            );
                            ul = addNode('ul');
                            isFirst = false;
                        }
                        li = addNode('li', ul);
                        blockImg = addImage(
                            def.templateInstance().scriptPic(),
                            li
                        );
                        blockImg.attributes.class = 'script';
                        def.sortedElements().forEach(script => {
                            var defImg = addImage(
                                script instanceof BlockMorph ?
                                        script.scriptPic()
                                                : script.fullImage(),
                                li
                            );
                            defImg.attributes.class = 'script';
                        });
                    }
                });
            });
        }
    }

    pname = this.scene.name || localize('untitled');

    html = new XML_Element('html');
    html.attributes.lang = SnapTranslator.language;
    // html.attributes.contenteditable = 'true';

    head = addNode('head', html);

    meta = addNode('meta', head);
    meta.attributes.charset = 'UTF-8';

    if (useDropShadows) {
        css = 'img {' +
            'vertical-align: top;' +
            'filter: drop-shadow(2px 2px 4px rgba(0,0,0,0.5));' +
            '-webkit-filter: drop-shadow(2px 2px 4px rgba(0,0,0,0.5));' +
            '-ms-filter: drop-shadow(2px 2px 4px rgba(0,0,0,0.5));' +
            '}' +
            '.toc {' +
            'vertical-align: middle;' +
            'padding: 2px 1em 2px 1em;' +
            '}';
    } else {
        css = 'img {' +
            'vertical-align: top;' +
            '}' +
            '.toc {' +
            'vertical-align: middle;' +
            'padding: 2px 1em 2px 1em;' +
            '}' +
            '.sprite {' +
            'border: 1px solid lightgray;' +
            '}';
    }
    addNode('style', head, css);

    add(pname, 'title', head);

    body = addNode('body', html);
    add(pname, 'h1');

    /*
    if (this.cloud.username) {
        add(localize('by ') + this.cloud.username);
    }
    */
    if (location.hash.indexOf('#present:') === 0) {
        add(location.toString(), 'a', body).attributes.href =
            location.toString();
        addImage(
            stage.thumbnail(stage.dimensions)
        ).attributes.class = 'sprite';
        add(this.serializer.app, 'h4');
    } else {
        add(this.serializer.app, 'h4');
        addImage(
            stage.thumbnail(stage.dimensions)
        ).attributes.class = 'sprite';
    }

    // project notes
    notes = Process.prototype.reportTextSplit(this.scene.notes, 'line');
    notes.asArray().forEach(paragraph => add(paragraph));

    // table of contents
    add(localize('Contents'), 'h4');
    toc = addNode('ul');

    // sprites & stage
    this.sprites.asArray().concat([stage]).forEach(sprite => {
        var tocEntry = addNode('li', toc),
            scripts = sprite.scripts.sortedElements(),
            cl = sprite.costumes.length(),
            pic,
            ol;

        addNode('hr');
        addImage(
            sprite.thumbnail(new Point(40, 40)),
            tocEntry,
            true
        ).attributes.class = 'toc';
        add(sprite.name, 'a', tocEntry).attributes.href = '#' + sprite.name;

        add(sprite.name, 'h2').attributes.id = sprite.name;
        // if (sprite instanceof SpriteMorph || sprite.costume) {
        pic = addImage(
            sprite.thumbnail(sprite.extent().divideBy(stage.scale))
        );
        pic.attributes.class = 'sprite';
        if (sprite instanceof SpriteMorph) {
            if (sprite.exemplar) {
                addImage(
                    sprite.exemplar.thumbnail(new Point(40, 40)),
                    add(localize('Kind of') + ' ' + sprite.exemplar.name),
                    true
                ).attributes.class = 'toc';
            }
            if (sprite.anchor) {
                addImage(
                    sprite.anchor.thumbnail(new Point(40, 40)),
                    add(localize('Part of') + ' ' + sprite.anchor.name),
                    true
                ).attributes.class = 'toc';
            }
            if (sprite.parts.length) {
                add(localize('Parts'), 'h3');
                ol = addNode('ul');
                sprite.parts.forEach(part => {
                    var li = addNode('li', ol, part.name);
                    addImage(part.thumbnail(new Point(40, 40)), li, true)
                        .attributes.class = 'toc';
                });
            }
        }

        // costumes
        if (cl > 1 || (sprite.getCostumeIdx() !== cl)) {
            add(localize('Costumes'), 'h3');
            ol = addNode('ol');
            sprite.costumes.asArray().forEach(costume => {
                var li = addNode('li', ol, costume.name);
                addImage(costume.thumbnail(new Point(40, 40)), li, true)
                    .attributes.class = 'toc';
            });
        }

        // sounds
        if (sprite.sounds.length()) {
            add(localize('Sounds'), 'h3');
            ol = addNode('ol');
            sprite.sounds.asArray().forEach(sound =>
                add(sound.name, 'li', ol)
            );
        }

        // variables
        addVariables(sprite.variables);

        // scripts
        if (scripts.length) {
            add(localize('Scripts'), 'h3');
            scripts.forEach(script => {
                var img = addImage(script instanceof BlockMorph ?
                        script.scriptPic()
                                : script.fullImage());
                img.attributes.class = 'script';
            });
        }

        // custom blocks
        addBlocks(sprite.customBlocks);
    });

    // globals
    globalVars = stage.globalVariables();
    if (Object.keys(globalVars.vars).length || stage.globalBlocks.length) {
        addNode('hr');
        add(
            localize('For all Sprites'),
            'a',
            addNode('li', toc)
        ).attributes.href = '#global';
        add(localize('For all Sprites'), 'h2').attributes.id = 'global';

        // variables
        addVariables(globalVars);

        // custom blocks
        addBlocks(stage.globalBlocks);
    }

    this.saveFileAs(
        '<!DOCTYPE html>' + html.toString(),
        'text/html;charset=utf-8',
        pname
    );
};

IDE_Morph.prototype.openProjectString = function (
    str,
    callback,
    noPrims,
    keepRoles,
    onDone = nop
) {
    var msg;
    if (this.bulkDropInProgress || this.isAddingScenes) {
        this.rawOpenProjectString(str, noPrims, keepRoles);
        if (callback) {callback(); }
        return;
    }
    // reset prims
    SpriteMorph.prototype.initBlocks();

    this.nextSteps([
        () => msg = this.showMessage('Opening project...'),
        () => {
            this.rawOpenProjectString(str, noPrims, keepRoles);
            msg.destroy();
            if (callback) {callback(); }
        },
        onDone
    ]);
};

IDE_Morph.prototype.rawOpenProjectString = function (str, noPrims, keepRoles) {
    this.toggleAppMode(false);
    this.spriteBar.tabBar.tabTo('scripts');
    if (Process.prototype.isCatchingErrors) {
        try {
            this.openProject(
                this.serializer.load(str, this, noPrims, keepRoles)
            );
        } catch (err) {
            this.showMessage('Load failed: ' + err);
        }
    } else {
        this.openProject(
            this.serializer.load(str, this, noPrims, keepRoles)
        );
    }
    this.autoLoadExtensions();
    this.stopFastTracking();
};

IDE_Morph.prototype.openCloudDataString = function (str) {
    var msg,
        size = Math.round(str.length / 1024);
    this.nextSteps([
        () => msg = this.showMessage('Opening project\n' + size + ' KB...'),
        () => {
            this.rawOpenCloudDataString(str);
            msg.destroy();
        }
    ]);
};

IDE_Morph.prototype.rawOpenCloudDataString = function (str) {
    var model,
        setting = this.isAddingScenes;

    if (this.isAddingNextScene) {
        this.isAddingScenes = true;
    }
    if (Process.prototype.isCatchingErrors) {
        try {
            model = this.serializer.parse(str);
            this.serializer.loadMediaModel(model.childNamed('media'));
            this.openProject(
                this.serializer.loadProjectModel(
                    model.childNamed('project'),
                    this,
                    model.attributes.remixID
                )
            );
        } catch (err) {
            this.showMessage('Load failed: ' + err);
        }
    } else {
        model = this.serializer.parse(str);
        this.serializer.loadMediaModel(model.childNamed('media'));
        this.openProject(
            this.serializer.loadProjectModel(
                model.childNamed('project'),
                this,
                model.attributes.remixID
            )
        );
    }
    this.autoLoadExtensions();
    this.stopFastTracking();
    this.isAddingScenes = setting;
    this.isAddingNextScene = false;
};

IDE_Morph.prototype.openBlocksString = function (str, name, silently) {
    var msg;
    this.nextSteps([
        () => msg = this.showMessage('Opening blocks...'),
        () => {
            this.rawOpenBlocksString(str, name, silently);
            msg.destroy();
        }
    ]);
};

IDE_Morph.prototype.rawOpenBlocksString = function (str, name, silently) {
    // name is optional (string), so is silently (bool)
    var blocks;
    this.toggleAppMode(false);
    this.spriteBar.tabBar.tabTo('scripts');
    if (Process.prototype.isCatchingErrors) {
        try {
            blocks = this.serializer.loadBlocks(str, this.stage);
        } catch (err) {
            this.showMessage('Load failed: ' + err);
        }
    } else {
        blocks = this.serializer.loadBlocks(str, this.stage);
    }
    if (silently) {
        blocks.global.forEach(def => {
            def.receiver = this.stage;
            this.stage.globalBlocks.push(def);
            this.stage.replaceDoubleDefinitionsFor(def);
        });
        blocks.local.forEach(def => {
            def.receiver = this.currentSprite;
            this.currentSprite.customBlocks.push(def);
            this.currentSprite.replaceDoubleDefinitionsFor(def);
        });
        if (blocks.data) {
            this.globalVariables.merge(blocks.data);
            this.flushBlocksCache('variables');
        }
        if (blocks.localData) {
            this.currentSprite.variables.merge(blocks.localData);
            this.flushBlocksCache('variables');
        }
        this.flushPaletteCache();
        this.refreshPalette();
        this.showMessage(
            'Imported Blocks Module' + (name ? ': ' + name : '') + '.',
            2
        );
    } else {
        new BlockImportDialogMorph(
            blocks.global.concat(blocks.local),
            this.stage,
            name
        ).popUp();
    }
    this.createCategories();
    this.refreshEmptyCategories();
    this.createPaletteHandle();
    this.categories.fixLayout();
    this.fixLayout();
    this.autoLoadExtensions();
};

IDE_Morph.prototype.openSpritesString = function (str) {
    var msg;
    this.nextSteps([
        () => msg = this.showMessage('Opening sprite...'),
        () => {
            this.rawOpenSpritesString(str);
            msg.destroy();
        },
    ]);
};

IDE_Morph.prototype.rawOpenSpritesString = function (str) {
    this.toggleAppMode(false);
    this.spriteBar.tabBar.tabTo('scripts');
    if (Process.prototype.isCatchingErrors) {
        try {
            this.deserializeSpritesString(str);
        } catch (err) {
            this.showMessage('Load failed: ' + err);
        }
    } else {
        this.deserializeSpritesString(str);
    }
    this.autoLoadExtensions();
};

IDE_Morph.prototype.deserializeSpritesString = function (str) {
    var xml = this.serializer.parse(str, true), // assert version
        blocksModel = xml.childNamed('blocks'),
        blocks;

    if (blocksModel) {
        // load the custom block definitions the sprites depend on
        blocks = this.serializer.loadBlocksModel(blocksModel, this.stage);
        blocks.global.forEach(def => {
            def.receiver = this.stage;
            this.stage.globalBlocks.push(def);
            this.stage.replaceDoubleDefinitionsFor(def);
        });
        // load global variables which the custom blocks rely on
        if (blocks.data) {
            this.globalVariables.merge(blocks.data);
            this.flushBlocksCache('variables');
        }
        // notice, there should not be any local blocks or datain this part of
        // the model instead we're expecting them inside each sprite
        this.flushPaletteCache();
        this.refreshPalette();
        this.createCategories();
        this.refreshEmptyCategories();
        this.createPaletteHandle();
        this.categories.fixLayout();
        this.fixLayout();
    }
    this.serializer.loadSpritesModel(xml, this);
};

IDE_Morph.prototype.openMediaString = function (str) {
    if (Process.prototype.isCatchingErrors) {
        try {
            this.serializer.loadMedia(str);
        } catch (err) {
            this.showMessage('Load failed: ' + err);
        }
    } else {
        this.serializer.loadMedia(str);
    }
    this.showMessage('Imported Media Module.', 2);
};

IDE_Morph.prototype.openScriptString = function (str) {
    var msg;
    this.nextSteps([
        () => msg = this.showMessage('Opening script...'),
        () => {
            this.rawOpenScriptString(str);
            msg.destroy();
        }
    ]);
};

IDE_Morph.prototype.rawOpenScriptString = function (str, silently) {
    var world = this.world(),
        script;

    if (Process.prototype.isCatchingErrors) {
        try {
            script = this.deserializeScriptString(str);
        } catch (err) {
            this.showMessage('Load failed: ' + err);
        }
    } else {
        script = this.deserializeScriptString(str);
    }
    script.fixBlockColor(null, true);
    this.spriteBar.tabBar.tabTo('scripts');
    if (silently) {
        this.currentSprite.scripts.add(script);
        this.currentSprite.scripts.cleanUp();
    } else {
        script.pickUp(world);
        world.hand.grabOrigin = {
            origin: this.palette,
            position: this.palette.center()
        };
    }
    this.showMessage(
        'Imported Script.',
        2
    );
    this.autoLoadExtensions();
};

IDE_Morph.prototype.deserializeScriptString = function (str) {
    var xml = this.serializer.parse(str, true), // assert version
        blocksModel = xml.childNamed('blocks'),
        scriptModel = xml.childNamed('script') || xml,
        blocks;

    if (blocksModel) {
        // load the custom block definitions the script depends on
        blocks = this.serializer.loadBlocksModel(blocksModel, this.stage);
        blocks.global.forEach(def => {
            def.receiver = this.stage;
            this.stage.globalBlocks.push(def);
            this.stage.replaceDoubleDefinitionsFor(def);
        });
        blocks.local.forEach(def => {
            def.receiver = this.currentSprite;
            this.currentSprite.customBlocks.push(def);
            this.currentSprite.replaceDoubleDefinitionsFor(def);
        });
        if (blocks.data) {
            this.globalVariables.merge(blocks.data);
            this.flushBlocksCache('variables');
        }
        if (blocks.localData) {
            this.currentSprite.variables.merge(blocks.localData);
            this.flushBlocksCache('variables');
        }
        this.flushPaletteCache();
        this.refreshPalette();
        this.createCategories();
        this.refreshEmptyCategories();
        this.createPaletteHandle();
        this.categories.fixLayout();
        this.fixLayout();
    }
    return this.serializer.loadScriptModel(scriptModel, this.currentSprite);
};

IDE_Morph.prototype.openScriptsOnlyString = function (str) {
    // open scripts that do not contain dependencies such as variable
    // declarations and custom block definitions (!)
    var msg;
    this.nextSteps([
        () => msg = this.showMessage('Opening scripts...'),
        () => {
            this.rawOpenScriptsOnlyString(str);
            msg.destroy();
        }
    ]);
};

IDE_Morph.prototype.rawOpenScriptsOnlyString = function (str) {
    // import scripts that do not contain dependencies such as variable
    // declarations and custom block definitions (!)
    var object = this.currentSprite,
        scripts = object.scripts,
        xml;

    if (Process.prototype.isCatchingErrors) {
        try {
            xml = this.serializer.parse(str, true);
            this.serializer.loadScripts(object, scripts, xml);
        } catch (err) {
            this.showMessage('Load failed: ' + err);
        }
    } else {
        xml = this.serializer.parse(str, true);
        this.serializer.loadScripts(object, scripts, xml);
    }
    scripts.changed();
    this.spriteBar.tabBar.tabTo('scripts');
    this.showMessage(
        'Imported Scripts.',
        2
    );
};

IDE_Morph.prototype.openDataString = function (str, name, type) {
    var msg;
    this.nextSteps([
        () => msg = this.showMessage('Opening data...'),
        () => {
            this.rawOpenDataString(str, name, type);
            msg.destroy();
        }
    ]);
};

IDE_Morph.prototype.rawOpenDataString = function (str, name, type) {
    var data, vName, dlg,
        globals = this.currentSprite.globalVariables();

    function newVarName(name) {
        var existing = globals.names(),
            ix = name.indexOf('\('),
            stem = ((ix < 0) ? name : name.substring(0, ix)).trim(),
            count = 1,
            newName = stem;
        while (contains(existing, newName)) {
            count += 1;
            newName = stem + ' (' + count + ')';
        }
        return newName;
    }

    switch (type) {
        case 'csv':
            data = Process.prototype.parseCSV(str);
            break;
        case 'json':
            data = Process.prototype.parseJSON(str);
            break;
        default: // assume plain text
            data = str;
    }
    vName = newVarName(name || 'data');
    globals.addVar(vName);
    globals.setVar(vName, data);
    this.currentSprite.toggleVariableWatcher(vName, true); // global
    this.flushBlocksCache('variables');
    this.currentCategory = this.scene.unifiedPalette ? 'unified' : 'variables';
    this.categories.refresh();
    this.refreshPalette(true);
    if (data instanceof List) {
        dlg = new TableDialogMorph(data);
        dlg.labelString = localize(dlg.labelString) + ': ' + vName;
        dlg.createLabel();
        dlg.popUp(this.world());
    }
    this.autoLoadExtensions();
};

IDE_Morph.prototype.openProjectName = function (name) {
    var str;
    if (name) {
        this.showMessage('opening project\n' + name);
        this.setProjectName(name);
        str = localStorage['-snap-project-' + name];
        this.openProjectString(str);
    }
};

IDE_Morph.prototype.openProject = function (project, purgeCustomizedPrims) {
    var scn = project.currentScene || project.scenes.at(1),
        tutorial;
    if (this.isAddingScenes) {
        project.scenes.itemsArray().forEach(scene => {
            scene.name = this.newSceneName(scene.name, scene);
            this.scenes.add(scene);
        });
    } else {
        this.escapeTutorial();
        this.scenes = project.scenes;
    }
    this.performerMode = false;
    if (purgeCustomizedPrims) {
        scn.blocks = SpriteMorph.prototype.primitiveBlocks();
    }
    if (scn.createdFromTemplate) {
        // launch tutorial, if any exist
        tutorial = detect(
            project.scenes.asArray(),
            each => each.role == 'tutorial'
        );
        if (tutorial) {
            this.launchTutorial(tutorial);
        }
    }
    this.switchToScene(
        scn,
        true,  // refresh album
        null, // msg
        null, // data
        true // pause generic WHEN hat blocks
    );
};

IDE_Morph.prototype.autoLoadExtensions = function (optionalScene) {
    // experimental - allow auto-loading extensions from urls specified
    // in global variables whose names start with "__module__".
    // Still very much under construction, also needs to be tweaked for
    // asynch operation
    var urls = [],
        context = this;
    if (optionalScene) { context = optionalScene; }
    Object.keys(context.globalVariables.vars).forEach(vName => {
        var val;
        if (vName.startsWith('__module__')) {
            val = context.globalVariables.getVar(vName);
            if (isString(val)) {
                urls.push(val);
            }
        }
    });
    urls.forEach(url => {
        var scriptElement;
        if (contains(SnapExtensions.scripts, url)) {
            return;
        }
        if (Process.prototype.enableJS || SnapExtensions.urls.some(
            any => url.indexOf(any) === 0)
        ) {
            scriptElement = document.createElement('script');
            scriptElement.onload = () => {
                SnapExtensions.scripts.push(url);
            };
            document.head.appendChild(scriptElement);
            scriptElement.src = url;
        /*
        } else {
            // throw new Error(
                'unlisted extension url:\n"' + url + '"\n' +
                'JavaScript extensions for Snap!\nare turned off'
            );
        */
        }
    });
};

IDE_Morph.prototype.switchToScene = function (
    scene,
    refreshAlbum,
    msg,
    data,
    pauseHats
) {
    var appMode = this.isAppMode,
        listeners;
    if (!scene || !scene.stage) {
        return;
    }
    this.siblings().filter(
        morph => !morph.nag
    ).forEach(
        morph => morph.destroy()
    );
    this.scene.captureGlobalSettings();
    this.scene = scene;
    this.globalVariables = scene.globalVariables;
    listeners = this.stage.messageCallbacks;
    this.stage.destroy();
    this.add(scene.stage);
    this.stage = scene.stage;
    this.stage.messageCallbacks = listeners;
    this.stage.tutorialMode = null;
    this.sprites = scene.sprites;
    if (pauseHats) {
        this.stage.pauseGenericHatBlocks();
    }
    this.createCorral(!refreshAlbum); // keep scenes
    scene.applyGlobalSettings();
    this.selectSprite(this.scene.currentSprite, true);
    this.corral.album.updateSelection();
    this.hideSpritePanes(this.scene.hideSprites); // this.fixLayout();
    this.corral.album.contents.children.forEach(function (morph) {
        if (morph.state) {
            morph.scrollIntoView();
        }
    });
    if (!SpriteMorph.prototype.allCategories().includes(this.currentCategory)) {
        this.currentCategory = 'motion';
    }
    if (!this.setUnifiedPalette(scene.unifiedPalette)) {
        this.createCategories();
        this.createPaletteHandle();
        this.categories.fixLayout();
        this.fixLayout();
        this.flushBlocksCache();
        this.refreshEmptyCategories();
        this.currentSprite.palette(this.currentCategory);
        this.refreshPalette(true);
    }
    this.toggleAppMode(appMode && !this.scene.hideSprites);
    this.controlBar.stopButton.refresh();
    this.world().keyboardFocus = this.stage;
    this.autoLoadExtensions();
    if (msg) {
        this.stage.fireChangeOfSceneEvent(msg, data);
    }
};

IDE_Morph.prototype.saveFileAs = function (
    contents,
    fileType,
    fileName
) {
    /** Allow for downloading a file to a disk.
        This relies the FileSaver.js library which exports saveAs()
        Two utility methods saveImageAs and saveXMLAs should be used first.
    */
    var blobIsSupported = false,
        world = this.world(),
        fileExt,
        dialog;

    // fileType is a <kind>/<ext>;<charset> format.
    fileExt = fileType.split('/')[1].split(';')[0];
    // handle text/plain as a .txt file
    fileExt = '.' + (fileExt === 'plain' ? 'txt' : fileExt);

    function dataURItoBlob(text, mimeType) {
        var i,
            data = text,
            components = text.split(','),
            hasTypeStr = text.indexOf('data:') === 0;
        // Convert to binary data, in format Blob() can use.
        if (hasTypeStr && components[0].indexOf('base64') > -1) {
            text = atob(components[1]);
            data = new Uint8Array(text.length);
            i = text.length;
            while (i--) {
                data[i] = text.charCodeAt(i);
            }
        } else if (hasTypeStr) {
            // not base64 encoded
            text = text.replace(/^data:image\/.*?, */, '');
            data = new Uint8Array(text.length);
            i = text.length;
            while (i--) {
                data[i] = text.charCodeAt(i);
            }
        }
        return new Blob([data], {type: mimeType });
    }

    try {
        blobIsSupported = !!new Blob();
    } catch (e) {}

    if (blobIsSupported) {
        if (!(contents instanceof Blob)) {
            contents = dataURItoBlob(contents, fileType);
        }
        // download a file and delegate to FileSaver
        // false: Do not preprend a BOM to the file.
        saveAs(contents, fileName + fileExt, false);
    } else {
        dialog = new DialogBoxMorph();
        dialog.inform(
            localize('Could not export') + ' ' + fileName,
            'unable to export text',
            world
        );
        dialog.fixLayout();
    }
};

IDE_Morph.prototype.saveCanvasAs = function (canvas, fileName) {
    // Export a Canvas object as a PNG image
    // Note: This commented out due to poor browser support.
    // cavas.toBlob() is currently supported in Firefox, IE, Chrome but
    // browsers prevent easily saving the generated files.
    // Do not re-enable without revisiting issue #1191
    // if (canvas.toBlob) {
    //     var myself = this;
    //     canvas.toBlob(function (blob) {
    //         myself.saveFileAs(blob, 'image/png', fileName);
    //     });
    //     return;
    // }

    this.saveFileAs(canvas.toDataURL(), 'image/png', fileName);
};

IDE_Morph.prototype.saveAudioAs = function (audio, fileName) {
    // Export a Sound object as a WAV file
    this.saveFileAs(audio.src, 'audio/wav', fileName);
};

IDE_Morph.prototype.saveXMLAs = function(xml, fileName) {
    // wrapper to saving XML files with a proper type tag.
    this.saveFileAs(xml, 'text/xml;chartset=utf-8', fileName);
};

IDE_Morph.prototype.switchToUserMode = function () {
    var world = this.world();

    world.isDevMode = false;
    Process.prototype.isCatchingErrors = true;
    this.controlBar.updateLabel();
    this.isAutoFill = true;
    this.isDraggable = false;
    this.reactToWorldResize(world.bounds.copy());
    this.siblings().forEach(morph => {
        if (morph instanceof DialogBoxMorph) {
            world.add(morph); // bring to front
        } else {
            morph.destroy();
        }
    });
    this.flushBlocksCache();
    this.refreshPalette();
    this.refreshEmptyCategories();
    // prevent non-DialogBoxMorphs from being dropped
    // onto the World in user-mode
    world.reactToDropOf = (morph) => {
        if (!(morph instanceof DialogBoxMorph ||
        		(morph instanceof MenuMorph))) {
            if (world.hand.grabOrigin) {
                morph.slideBackTo(world.hand.grabOrigin);
            } else {
                world.hand.grab(morph);
            }
        }
    };
    this.showMessage('entering user mode', 1);
};

IDE_Morph.prototype.switchToDevMode = function () {
    var world = this.world();

    world.isDevMode = true;
    Process.prototype.isCatchingErrors = false;
    this.controlBar.updateLabel();
    this.isAutoFill = false;
    this.isDraggable = true;
    this.setExtent(world.extent().subtract(100));
    this.setPosition(world.position().add(20));
    this.flushBlocksCache();
    this.refreshPalette();
    this.refreshEmptyCategories();
    // enable non-DialogBoxMorphs to be dropped
    // onto the World in dev-mode
    delete world.reactToDropOf;
    this.showMessage(
        'entering development mode.\n\n'
            + 'error catching is turned off,\n'
            + 'use the browser\'s web console\n'
            + 'to see error messages.'
    );
};

IDE_Morph.prototype.flushBlocksCache = function (category) {
    // if no category is specified, the whole cache gets flushed
    if (category && category !== 'unified') {
        this.stage.primitivesCache[category] = null;
        this.stage.children.forEach(m => {
            if (m instanceof SpriteMorph) {
                m.primitivesCache[category] = null;
            }
        });
    } else {
        this.stage.primitivesCache = {};
        this.stage.children.forEach(m => {
            if (m instanceof SpriteMorph) {
                m.primitivesCache = {};
            }
        });
    }
    this.flushPaletteCache(category);
};

IDE_Morph.prototype.flushPaletteCache = function (category) {
    // if no category is specified, the whole cache gets flushed
    if (category) {
        this.stage.paletteCache[category] = null;
        this.stage.paletteCache.unified = null;
        this.stage.children.forEach(m => {
            if (m instanceof SpriteMorph) {
                m.paletteCache[category] = null;
                m.paletteCache.unified = null;
            }
        });
    } else {
        this.stage.paletteCache = {};
        this.stage.children.forEach(m => {
            if (m instanceof SpriteMorph) {
                m.paletteCache = {};
            }
        });
    }
    this.stage.categoriesCache = null;
    this.stage.children.forEach(m => {
        if (m instanceof SpriteMorph) {
            m.categoriesCache = null;
        }
    });
};

IDE_Morph.prototype.toggleZebraColoring = function () {
    var scripts = [];

    if (!BlockMorph.prototype.zebraContrast) {
        BlockMorph.prototype.zebraContrast = 40;
    } else {
        BlockMorph.prototype.zebraContrast = 0;
    }

    // select all scripts:
    this.stage.children.concat(this.stage).forEach(morph => {
        if (isSnapObject(morph)) {
            scripts = scripts.concat(
                morph.scripts.children.filter(morph =>
                    morph instanceof BlockMorph
                )
            );
        }
    });

    // force-update all scripts:
    scripts.forEach(topBlock =>
        topBlock.fixBlockColor(null, true)
    );
};

IDE_Morph.prototype.toggleDynamicInputLabels = function () {
    SyntaxElementMorph.prototype.dynamicInputLabels =
        !SyntaxElementMorph.prototype.dynamicInputLabels;
    this.refreshIDE();
};

IDE_Morph.prototype.toggleBlurredShadows = function () {
    window.useBlurredShadows = !useBlurredShadows;
    this.rerender();
    if (window.useBlurredShadows) {
        this.removeSetting('solidshadow');
    } else {
        this.saveSetting('solidshadow', false);
    }
};

IDE_Morph.prototype.toggleLongFormInputDialog = function () {
    InputSlotDialogMorph.prototype.isLaunchingExpanded =
        !InputSlotDialogMorph.prototype.isLaunchingExpanded;
    if (InputSlotDialogMorph.prototype.isLaunchingExpanded) {
        this.saveSetting('longform', true);
    } else {
        this.removeSetting('longform');
    }
};

IDE_Morph.prototype.togglePlainPrototypeLabels = function () {
    BlockLabelPlaceHolderMorph.prototype.plainLabel =
        !BlockLabelPlaceHolderMorph.prototype.plainLabel;
    if (BlockLabelPlaceHolderMorph.prototype.plainLabel) {
        this.saveSetting('plainprototype', true);
    } else {
        this.removeSetting('plainprototype');
    }
};

IDE_Morph.prototype.togglePreferEmptySlotDrops = function () {
    ScriptsMorph.prototype.isPreferringEmptySlots =
        !ScriptsMorph.prototype.isPreferringEmptySlots;
};

IDE_Morph.prototype.toggleInputSliders = function () {
    MorphicPreferences.useSliderForInput =
        !MorphicPreferences.useSliderForInput;
};

IDE_Morph.prototype.toggleSliderExecute = function () {
    ArgMorph.prototype.executeOnSliderEdit =
        !ArgMorph.prototype.executeOnSliderEdit;
};

IDE_Morph.prototype.togglePerformerMode = function () {
    this.setPerformerModeTo(!this.performerMode);
};

IDE_Morph.prototype.setPerformerModeTo = function (bool = false) {
    this.performerMode = bool;
    if (!this.performerMode) {
        this.setStageExtent(new Point(480, 360));
    }
    this.buildPanes();
    this.fixLayout();
    this.selectSprite(this.currentSprite);
};

IDE_Morph.prototype.setEmbedMode = function () {
    var myself = this;

    this.isEmbedMode = true;
    this.appModeColor = new Color(243,238,235);
    this.embedOverlay = new Morph();
    this.embedOverlay.color = new Color(128, 128, 128);
    this.embedOverlay.alpha = 0.5;

    this.embedPlayButton = new SymbolMorph('circleSolid');
    this.embedPlayButton.color = new Color(64, 128, 64);
    this.embedPlayButton.alpha = 0.75;
    this.embedPlayButton.flag = new SymbolMorph('flag');
    this.embedPlayButton.flag.color = new Color(128, 255, 128);
    this.embedPlayButton.flag.alpha = 0.75;
    this.embedPlayButton.add(this.embedPlayButton.flag);
    this.embedPlayButton.mouseClickLeft = function () {
        myself.runScripts();
        myself.embedOverlay.destroy();
        this.destroy();
    };

    this.controlBar.hide();

    this.add(this.embedOverlay);
    this.add(this.embedPlayButton);

    this.fixLayout();
};

IDE_Morph.prototype.userSetPerformerModeScale = function () {
   new DialogBoxMorph(
        this,
        num => {
            this.performerScale = Math.min(Math.max(+num, 1), 32);
            this.parentThatIsA(IDE_Morph).fixLayout();
        },
        this
    ).prompt(
        "Performer mode scale",
        this.performerScale.toString(),
        this.world(),
        null, // pic
        null, // choices
        null, // read only
        true, // numeric
        1,    // slider min
        32,   // slider max
        nop,  // slider action
        0     // decimals
    );
};

IDE_Morph.prototype.toggleAppMode = function (appMode) {
    var world = this.world(),
        elements = [
            this.logo,
            this.controlBar.cloudButton,
            this.controlBar.projectButton,
            this.controlBar.settingsButton,
            this.controlBar.steppingButton,
            this.controlBar.stageSizeButton,
            this.paletteHandle,
            this.stageHandle,
            this.corral,
            this.corralBar,
            this.spriteEditor,
            this.spriteBar,
            this.palette,
            this.categories
        ];

    this.isAppMode = isNil(appMode) ? !this.isAppMode : appMode;

    if (this.isAppMode) {
		this.wasSingleStepping = Process.prototype.enableSingleStepping;
		if (this.wasSingleStepping) {
     		this.toggleSingleStepping();
    	}
        this.setColor(this.appModeColor);
        this.controlBar.setColor(this.color);
        this.controlBar.appModeButton.refresh();
        elements.forEach(e =>
            e.hide()
        );
        world.children.forEach(morph => {
            if (morph instanceof DialogBoxMorph) {
                morph.hide();
            }
        });
        if (world.keyboardFocus instanceof ScriptFocusMorph) {
            world.keyboardFocus.stopEditing();
        }
    } else {
        if (this.wasSingleStepping && !Process.prototype.enableSingleStepping) {
             this.toggleSingleStepping();
        }
        this.setColor(this.backgroundColor);
        this.controlBar.setColor(this.frameColor);
        elements.forEach(e =>
            e.show()
        );
        this.stage.setScale(1);
        // show all hidden dialogs
        world.children.forEach(morph => {
            if (morph instanceof DialogBoxMorph) {
                morph.show();
            }
        });
        // prevent scrollbars from showing when morph appears
        world.allChildren().filter(c =>
            c instanceof ScrollFrameMorph
        ).forEach(s =>
            s.adjustScrollBars()
        );
        // prevent rotation and draggability controls from
        // showing for the stage
        if (this.currentSprite === this.stage) {
            this.spriteBar.children.forEach(child => {
                if (child instanceof PushButtonMorph) {
                    child.hide();
                }
            });
        }
        // update undrop controls
        this.currentSprite.scripts.updateToolbar();
        // hide hidden panes
        if (this.config.noSpriteEdits) {
            this.spriteBar.hide();
            this.stageHandle.hide();
            this.corralBar.hide();
            this.corral.hide();
        }
        // respect "blocks only" setting
        if (this.config.noSprites) {
            this.controlBar.stageSizeButton.hide();
        }
    }
    this.setExtent(this.world().extent());
};

IDE_Morph.prototype.toggleStageSize = function (isSmall, forcedRatio) {
    var myself = this,
        smallRatio = forcedRatio || 0.5,
        msecs = this.isAnimating ? 100 : 0,
        world = this.world(),
        shiftClicked = (world.currentKey === 16),
        altClicked = (world.currentKey === 18);

    function toggle() {
        myself.isSmallStage = isNil(isSmall) ? !myself.isSmallStage : isSmall;
    }

    function zoomTo(targetRatio) {
        myself.isSmallStage = true;
        world.animations.push(new Animation(
            ratio => {
                myself.stageRatio = ratio;
                myself.setExtent(world.extent());
            },
            () => myself.stageRatio,
            targetRatio - myself.stageRatio,
            msecs,
            null, // easing
            () => {
                myself.isSmallStage = (targetRatio !== 1);
                myself.controlBar.stageSizeButton.refresh();
                /* // save the stage size as setting, commented out for now
                if (myself.stageRatio === 1) {
                    myself.removeSetting('stagescale');
                } else {
                    myself.saveSetting('stagescale', myself.stageRatio);
                }
                */
            }
        ));
    }

    if (shiftClicked) {
        smallRatio = SpriteIconMorph.prototype.thumbSize.x * 3 /
            this.stage.dimensions.x;
        if (!this.isSmallStage || (smallRatio === this.stageRatio)) {
            toggle();
        }
    } else if (altClicked) {
        smallRatio = this.width() / 2 /
            this.stage.dimensions.x;
        if (!this.isSmallStage || (smallRatio === this.stageRatio)) {
            toggle();
        }
    } else {
        toggle();
    }
    if (this.isSmallStage) {
        zoomTo(smallRatio);
    } else {
        zoomTo(1);
    }
};

IDE_Morph.prototype.toggleUnifiedPalette = function () {
    this.setUnifiedPalette(!this.scene.unifiedPalette);
    this.recordUnsavedChanges();
};

IDE_Morph.prototype.setUnifiedPalette = function (bool) {
    // answer true or false indicating whether the palette
    // has already been refreshed by this operation
    if (this.scene.unifiedPalette === bool &&
        (bool === (this.currentCategory === 'unified'))
    ) {
        return false;
    }
    this.scene.unifiedPalette = bool;
    this.currentCategory = bool ? 'unified' : 'motion';
    this.createCategories();
    this.createPaletteHandle();
    this.categories.fixLayout();
    this.fixLayout();
    this.flushBlocksCache();
    this.refreshEmptyCategories();
    this.currentSprite.palette(this.currentCategory);
    this.refreshPalette(true);
    return true;
};

IDE_Morph.prototype.toggleCategoryNames = function () {
    this.scene.showCategories = !this.scene.showCategories;
    this.flushBlocksCache();
    this.refreshPalette();
    this.recordUnsavedChanges();
};

IDE_Morph.prototype.togglePaletteButtons = function () {
    this.scene.showPaletteButtons = !this.scene.showPaletteButtons;
    this.flushBlocksCache();
    this.refreshPalette();
    this.recordUnsavedChanges();
};

IDE_Morph.prototype.setPaletteWidth = function (newWidth) {
    var msecs = this.isAnimating ? 100 : 0,
        world = this.world();

    world.animations.push(new Animation(
        newWidth => {
            this.paletteWidth = newWidth;
            this.setExtent(world.extent());
        },
        () => this.paletteWidth,
        newWidth - this.paletteWidth,
        msecs
    ));
};

IDE_Morph.prototype.createNewProject = function () {
    this.backup(() => this.newProject());
};

IDE_Morph.prototype.addScene = function () {
    var setting = this.isAddingScenes;
    if (location.protocol === 'file:') {
        // bypass the project import dialog and directly pop up
        // the local file picker.
        // this should not be necessary, we should be able
        // to access the cloud even when running Snap! locally
        // to be worked on.... (jens)
        this.isAddingScenes = true;
        this.importLocalFile();
        this.isAddingScenes = setting;
        return;
    }
    new ProjectDialogMorph(this, 'add').popUp();
};

IDE_Morph.prototype.openProjectsBrowser = function () {
    if (location.protocol === 'file:') {
        // bypass the project import dialog and directly pop up
        // the local file picker.
        // this should not be necessary, we should be able
        // to access the cloud even when running Snap! locally
        // to be worked on.... (jens)
        this.importLocalFile();
        return;
    }
    new ProjectDialogMorph(this, 'open').popUp();
};

IDE_Morph.prototype.saveProjectsBrowser = function () {
    // temporary hack - only allow exporting projects to disk
    // when running Snap! locally without a web server
    if (location.protocol === 'file:') {
        this.prompt(
            'Export Project As...',
            name => this.exportProject(name),
            null,
            'exportProject'
        );
        return;
    }

    if (this.source === 'examples') {
        this.source = null; // cannot save to examples
    }
    new ProjectDialogMorph(this, 'save').popUp();
};

// IDE_Morph microphone settings

IDE_Morph.prototype.microphoneMenu = function () {
    var menu = new MenuMorph(this),
        world = this.world(),
        pos = this.controlBar.settingsButton.bottomLeft(),
        resolutions = ['low', 'normal', 'high', 'max'],
        microphone = this.stage.microphone,
        tick = new SymbolMorph(
            'tick',
            MorphicPreferences.menuFontSize * 0.75
        ),
        on = new SymbolMorph(
            'checkedBox',
            MorphicPreferences.menuFontSize * 0.75
        ),
        empty = tick.fullCopy();

    empty.render = nop;
    if (microphone.isReady) {
        menu.addItem(
            [
                on,
                localize('Microphone')
            ],
            () => microphone.stop()
        );
        menu.addLine();
    }
    resolutions.forEach((res, i) => {
        menu.addItem(
            [
                microphone.resolution === i + 1 ? tick : empty,
                localize(res)
            ],
            () => microphone.setResolution(i + 1)
        );
    });
    menu.popup(world, pos);
};

// IDE_Morph localization

IDE_Morph.prototype.languageMenu = function () {
    var menu = new MenuMorph(this),
        world = this.world(),
        pos = this.controlBar.settingsButton.bottomLeft(),
        tick = new SymbolMorph(
            'tick',
            MorphicPreferences.menuFontSize * 0.75
        ),
        empty = tick.fullCopy();

    empty.render = nop;
    SnapTranslator.languages().forEach(lang =>
        menu.addItem(
            [
                SnapTranslator.language === lang ? tick : empty,
                SnapTranslator.languageName(lang)
            ],
            () => {
                this.loadNewProject = false;
                this.setLanguage(
                    lang,
                    () => this.stage.fireUserEditEvent(
                        this.currentSprite.name,
                        ['project', 'language', lang],
                        this.version
                    )
                );
            }
        )
    );
    menu.popup(world, pos);
};

IDE_Morph.prototype.setLanguage = function (lang, callback, noSave) {
    var translation = document.getElementById('language'),
        src;
    SnapTranslator.unload();
    if (translation) {
        document.head.removeChild(translation);
    }
    if (!(lang in SnapTranslator.dict)) {
        if (lang.includes('_') && lang.split('_')[0] in SnapTranslator.dict) {
            lang = lang.split('_')[0];
        } else {
            lang = 'en';
        }
    }
    if (lang === 'en') {
        return this.reflectLanguage('en', callback, noSave);
    }

    src = this.resourceURL('locale', 'lang-' + lang + '.js');
    translation = document.createElement('script');
    translation.id = 'language';
    translation.onload = () =>
        this.reflectLanguage(lang, callback, noSave);
    document.head.appendChild(translation);
    translation.src = src;
};

IDE_Morph.prototype.reflectLanguage = function (lang, callback, noSave) {
    var projectData, onComplete, name, tutorial,
        urlBar = location.hash;
    SnapTranslator.language = lang;
    if (!this.loadNewProject) {
        if (this.scene.createdFromTemplate) {
            name = this.scene.name;
            tutorial = !isNil(this.tutorial);
            this.scene.createdFromTemplate = false;
            onComplete = () => {
                this.scene.createdFromTemplate = true;
                this.setProjectName(name);
                if (tutorial) {
                    this.launchProjectTutorial();
                }
            };
        }
        this.scene.captureGlobalSettings();
        if (Process.prototype.isCatchingErrors) {
            try {
                projectData = this.serializer.serialize(
                    new Project(this.scenes, this.scene)
                );
            } catch (err) {
                this.showMessage('Serialization failed: ' + err);
            }
        } else {
            projectData = this.serializer.serialize(
                new Project(this.scenes, this.scene)
            );
        }
    }
    SpriteMorph.prototype.initBlocks();
    this.spriteBar.tabBar.tabTo('scripts');
    this.createCategories();
    this.refreshEmptyCategories();
    this.createCorralBar();
    this.refreshCustomizedPalette();
    this.fixLayout();
    if (this.loadNewProject) {
        this.newProject();
        location.hash = urlBar;
        if (callback) {callback.call(this); }
    } else {
        this.openProjectString(
            projectData,
            callback,
            null,
            true, // keepRoles
            onComplete // restore name and template origin
        );
    }
    if (!noSave) {
        this.saveSetting('language', lang);
    }
};

// IDE_Morph design settings

IDE_Morph.prototype.looksMenu = function () {
    this.looksMenuData().popup(
        this.world(),
        this.controlBar.settingsButton.bottomLeft()
    );
};

IDE_Morph.prototype.looksMenuData = function () {
    var menu = new MenuMorph(this),
        world = this.world(),
        shiftClicked = (world.currentKey === 16),
        tick = new SymbolMorph(
            'tick',
            MorphicPreferences.menuFontSize * 0.75
        ),
        empty = tick.fullCopy(),
        on = new SymbolMorph(
            'checkedBox',
            MorphicPreferences.menuFontSize * 0.75
        ),
        off = new SymbolMorph(
            'rectangle',
            MorphicPreferences.menuFontSize * 0.75
        );

    menu.addPreference = function (label, toggle, test, onHint, offHint, hide) {
        if (!hide || shiftClicked) {
            menu.addItem(
                [
                    (test? on : off),
                    localize(label)
                ],
                toggle,
                test ? onHint : offHint,
                hide ? new Color(100, 0, 0) : null
            );
        }
    };

    empty.render = nop;

    menu.addItem(
        [
            MorphicPreferences.isFlat || IDE_Morph.prototype.isBright ? empty
                : tick,
            localize('Default')
        ],
        this.defaultLooks
    );
    menu.addItem(
        [
            MorphicPreferences.isFlat && IDE_Morph.prototype.isBright ? tick
                : empty,
            localize('Flat Bright')
        ],
        this.flatBrightLooks
    );
    menu.addLine();
    menu.addPreference(
        'Flat design',
        () => {
            if (MorphicPreferences.isFlat) {
                return this.defaultDesign();
            }
            this.flatDesign();
        },
        MorphicPreferences.isFlat,
        'uncheck for default\nGUI design',
        'check for alternative\nGUI design',
        false
    );
    menu.addPreference(
        'Bright theme',
        () => {
            if (IDE_Morph.prototype.isBright) {
                return this.defaultTheme();
            }
            this.brightTheme();
        },
        IDE_Morph.prototype.isBright,
        'uncheck for default\nGUI theme',
        'check for alternative\nGUI theme',
        false
    );
    menu.addLine();
    menu.addItem('Fade blocks...', 'userFadeBlocks');
    menu.addItem('Afterglow blocks...', 'userSetBlocksAfterglow');
    menu.addItem('Zoom blocks...', 'userSetBlocksScale');
    menu.addLine();
    menu.addPreference(
        'Long form input dialog',
        'toggleLongFormInputDialog',
        InputSlotDialogMorph.prototype.isLaunchingExpanded,
        'uncheck to use the input\ndialog in short form',
        'check to always show slot\ntypes in the input dialog'
    );
    menu.addPreference(
        'Plain prototype labels',
        'togglePlainPrototypeLabels',
        BlockLabelPlaceHolderMorph.prototype.plainLabel,
        'uncheck to always show (+) symbols\nin block prototype labels',
        'check to hide (+) symbols\nin block prototype labels'
    );
    menu.addPreference(
        'Clicking sound',
        () => {
            BlockMorph.prototype.toggleSnapSound();
            if (BlockMorph.prototype.snapSound) {
                this.saveSetting('click', true);
            } else {
                this.removeSetting('click');
            }
        },
        BlockMorph.prototype.snapSound,
        'uncheck to turn\nblock clicking\nsound off',
        'check to turn\nblock clicking\nsound on'
    );
    menu.addPreference(
        'Blocks only',
        () => this.hideSpritePanes(!this.scene.hideSprites),
        this.scene.hideSprites,
        'uncheck to show\nthe stage and\nsprite editor panes',
        'check to hide\nthe stage and \nsprite editor panes'
    );
    return menu;
};

// IDE_Morph zoom

IDE_Morph.prototype.userZoom = function () {
    var max = Math.floor(this.maxZoom()),
        options = {},
        scales = [100, 110, 125, 150, 175, 200, 250, 300, 400, 500, max].filter(
            n => n <= max),
        initial = ZOOM,
        ratio = this.stageRatio,
        last = ZOOM * 100,
        update,
        dlg;
    scales.forEach(n => options[n + '%'] = n);
    dlg = new DialogBoxMorph(
        this,
        'setZoom'
    ).withKey('zoom');
    /*
    if (MorphicPreferences.isTouchDevice) {
        dlg.isDraggable = false;
    }
    */
    dlg.cancel = () => {
        // restore initial zoom and stage scale
        this.setZoom(initial * 100);
        this.stageRatio = ratio;
        this.isSmallStage = (this.stageRatio !== 1);
        this.controlBar.stageSizeButton.refresh();
        this.setExtent(this.world().extent());
        dlg.destroy();
    };
    update = n => {
        var normal = dlg.position().divideBy(last / 100),
            target = normal.multiplyBy(n / 100),
            delta = dlg.position().subtract(target);
        this.setZoom(n);
        dlg.moveBy(delta);
        last = n;
    };
    dlg.prompt(
        'Magnification',
        Math.round(ZOOM * 100).toString(),
        this.world(),
        null, // pic
        options,
        false, // read only?
        true, // numeric
        100, // slider min
        max, // slider max
        update, // slider action
        2 // decimals
    );
};

IDE_Morph.prototype.setZoom = function (percent, noSave) {
    var wrld = this.world();
    this.controlBar.stageSizeButton.refresh();
    this.world().zoom(Math.max(Math.min(percent, this.maxZoom()), 100) / 100);
    this.siblings().forEach(morph => morph.keepWithin(wrld));
    if (noSave) {return; }
    if (ZOOM > 1) {
        this.saveSetting('magnification', ZOOM);
    } else {
        this.removeSetting('magnification');
    }
};

IDE_Morph.prototype.maxZoom = function () {
    var wc = this.world().worldCanvas;
    return Math.min(
        wc.width / this.minWidth(),
        wc.height / this.minHeight()
    ) * 100;
};

// IDE_Morph blocks scaling

IDE_Morph.prototype.userSetBlocksScale = function () {
    var scrpt,
        blck,
        shield,
        sample,
        action,
        dlg;

    scrpt = new CommandBlockMorph();
    scrpt.color = SpriteMorph.prototype.blockColor.motion;
    scrpt.setSpec(localize('build'));
    blck = new CommandBlockMorph();
    blck.color = SpriteMorph.prototype.blockColor.sound;
    blck.setSpec(localize('your own'));
    scrpt.nextBlock(blck);
    blck = new CommandBlockMorph();
    blck.color = SpriteMorph.prototype.blockColor.operators;
    blck.setSpec(localize('blocks'));
    scrpt.bottomBlock().nextBlock(blck);
    /*
    blck = SpriteMorph.prototype.blockForSelector('doForever');
    blck.inputs()[0].nestedBlock(scrpt);
    */

    sample = new FrameMorph();
    sample.acceptsDrops = false;
    sample.color = IDE_Morph.prototype.groupColor;
    if (!MorphicPreferences.isFlat &&
            SyntaxElementMorph.prototype.alpha > 0.8) {
        sample.cachedTexture = this.scriptsTexture();
    }
    sample.setExtent(new Point(250, 180));
    scrpt.setPosition(sample.position().add(10));
    sample.add(scrpt);

    shield = new Morph();
    shield.alpha = 0;
    shield.setExtent(sample.extent());
    shield.setPosition(sample.position());
    sample.add(shield);

    action = (num) => {
        scrpt.blockSequence().forEach(block => {
            block.setScale(num);
            block.setSpec(block.blockSpec);
        });
        scrpt.fullChanged();
    };

    dlg = new DialogBoxMorph(
        null,
        num => this.setBlocksScale(Math.min(num, 12))
    ).withKey('zoomBlocks');
    if (MorphicPreferences.isTouchDevice) {
        dlg.isDraggable = false;
    }
    dlg.prompt(
        'Zoom blocks',
        SyntaxElementMorph.prototype.scale.toString(),
        this.world(),
        sample, // pic
        {
            'normal (1x)' : 1,
            'demo (1.2x)' : 1.2,
            'presentation (1.4x)' : 1.4,
            'big (2x)' : 2,
            'huge (4x)' : 4,
            'giant (8x)' : 8,
            'monstrous (10x)' : 10
        },
        false, // read only?
        true, // numeric
        1, // slider min
        5, // slider max
        action // slider action
    );
};

IDE_Morph.prototype.setBlocksScale = function (num) {
    var projectData, onComplete, name, tutorial;
    if (this.scene.createdFromTemplate) {
        name = this.scene.name;
        tutorial = !isNil(this.tutorial);
        this.scene.createdFromTemplate = false;
        onComplete = () => {
            this.scene.createdFromTemplate = true;
            this.setProjectName(name);
            if (tutorial) {
                this.launchProjectTutorial();
            }
        };
    }
    this.scene.captureGlobalSettings();
    if (Process.prototype.isCatchingErrors) {
        try {
            projectData = this.serializer.serialize(
                new Project(this.scenes, this.scene)
            );
        } catch (err) {
            this.showMessage('Serialization failed: ' + err);
        }
    } else {
        projectData = this.serializer.serialize(
            new Project(this.scenes, this.scene)
        );
    }
    SpriteMorph.prototype.initBlocks();
    SyntaxElementMorph.prototype.setScale(num);
    CommentMorph.prototype.refreshScale();
    this.spriteBar.tabBar.tabTo('scripts');
    this.createCategories();
    this.refreshEmptyCategories();
    this.createCorralBar();
    this.refreshCustomizedPalette();
    this.fixLayout();
    this.openProjectString(
            projectData,
            null,
            null,
            true,  // keepRoles
            onComplete // restore name and template origin
        );
    this.saveSetting('zoom', num);
};

// IDE_Morph blocks fading

IDE_Morph.prototype.userFadeBlocks = function () {
    var dlg,
        initial = 100 - (SyntaxElementMorph.prototype.alpha * 100);

    dlg = new DialogBoxMorph(
        null,
        num => this.setBlockTransparency(num, true) // and save setting
    ).withKey('fadeBlocks');
    if (MorphicPreferences.isTouchDevice) {
        dlg.isDraggable = false;
    }

    dlg.cancel = () => {
        this.setBlockTransparency(initial);
        dlg.destroy();
    };

    dlg.prompt(
        'Fade blocks',
        initial.toString(),
        this.world(),
        null, // pic
        {
            'block-solid (0)' : 0,
            'medium (50)' : 50,
            'light (70)' : 70,
            'shimmering (80)' : 80,
            'elegant (90)' : 90,
            'subtle (95)' : 95,
            'text-only (100)' : 100
        },
        false, // read only?
        true, // numeric
        0, // slider min
        100, // slider max
        num => this.setBlockTransparency(num), // slider action
        0 // decimals
    );
};

IDE_Morph.prototype.setBlockTransparency = function (num, save) {
    SyntaxElementMorph.prototype.setAlphaScaled(100 - num);
    this.changed();
    if (save) {
        if (num === 0) {
            this.removeSetting('fade');
        } else {
            this.saveSetting('fade', num);
        }
    }
};

// IDE_Morph blocks scaling

IDE_Morph.prototype.userSetBlocksAfterglow = function () {
    var glow = ThreadManager.prototype.afterglow,
        scrpt,
        blck,
        shield,
        sample,
        action,
        timeout,
        dlg;

    scrpt = new CommandBlockMorph();
    scrpt.color = SpriteMorph.prototype.blockColor.motion;
    scrpt.setSpec(localize('build'));
    blck = new CommandBlockMorph();
    blck.color = SpriteMorph.prototype.blockColor.sound;
    blck.setSpec(localize('your own'));
    scrpt.nextBlock(blck);
    blck = new CommandBlockMorph();
    blck.color = SpriteMorph.prototype.blockColor.operators;
    blck.setSpec(localize('blocks'));
    scrpt.bottomBlock().nextBlock(blck);

    sample = new FrameMorph();
    sample.acceptsDrops = false;
    sample.color = IDE_Morph.prototype.groupColor;
    if (!MorphicPreferences.isFlat &&
            SyntaxElementMorph.prototype.alpha > 0.8) {
        sample.cachedTexture = this.scriptsTexture();
    }
    sample.setExtent(new Point(250, 180));
    scrpt.setPosition(sample.position().add(10));
    sample.add(scrpt);

    shield = new Morph();
    shield.alpha = 0;
    shield.setExtent(sample.extent());
    shield.setPosition(sample.position());
    shield.mouseClickLeft = () => action(glow);
    sample.add(shield);

    action = (num) => {
        glow = num;
        if (!isNil(timeout)) {
            clearTimeout(timeout);
        }
        if (!scrpt.getHighlight()) {
            scrpt.addHighlight();
        }
        timeout = setTimeout(
            () => scrpt.removeHighlight(),
            num * 16,67
        );
    };

    dlg = new DialogBoxMorph(
        null,
        num => this.setBlocksAfterglow(Math.max(0, Math.min(num, 20)))
    ).withKey('afterglow');
    if (MorphicPreferences.isTouchDevice) {
        dlg.isDraggable = false;
    }
    dlg.prompt(
        'Afterglow blocks',
        ThreadManager.prototype.afterglow.toString(),
        this.world(),
        sample, // pic
        {
            'off (0x)' : 0,
            'short (1x)' : 1,
            'normal (5x)' : 5,
            'long (10x)' : 10,
            'maximum (20x)' : 20
        },
        false, // read only?
        true, // numeric
        0, // slider min
        20, // slider max
        action, // slider action
        0 // decimals
    );
};

IDE_Morph.prototype.setBlocksAfterglow = function (num) {
    ThreadManager.prototype.afterglow = num;
    if (num === 5) {
        this.removeSetting('glow');
    } else {
        this.saveSetting('glow', num);
    }
};

// IDE_Morph stage size manipulation

IDE_Morph.prototype.userSetStageSize = function () {
    new DialogBoxMorph(
        this,
        this.setStageExtent,
        this
    ).promptVector(
        "Stage size",
        this.stage.dimensions,
        new Point(480, 360),
        'Stage width',
        'Stage height',
        this.world(),
        null, // pic
        null // msg
    );
};

IDE_Morph.prototype.setStageExtent = function (aPoint) {
    var myself = this,
        world = this.world(),
        ext = aPoint.max(new Point(240, 180));

    function zoom() {
        myself.step = function () {
            var delta = ext.subtract(
                myself.stage.dimensions
            ).divideBy(2);
            if (delta.abs().lt(new Point(5, 5))) {
                myself.stage.dimensions = ext;
                delete myself.step;
            } else {
                myself.stage.dimensions =
                    myself.stage.dimensions.add(delta);
            }
            myself.stage.setExtent(myself.stage.dimensions);
            myself.stage.clearPenTrails();
            myself.fixLayout();
            this.setExtent(world.extent());
        };
    }

    if (this.performerMode) {
        this.performerMode = false;
        this.buildPanes();
        this.fixLayout();
        this.selectSprite(this.currentSprite);
    }

    this.stageRatio = 1;
    this.isSmallStage = false;
    this.controlBar.stageSizeButton.refresh();
    this.stage.stopVideo();
    this.setExtent(world.extent());
    Costume.prototype.maxDimensions = aPoint;
    this.stage.stopVideo();
    this.stage.stopProjection();
    if (this.isAnimating) {
        zoom();
    } else {
        this.stage.dimensions = ext;
        this.stage.setExtent(this.stage.dimensions);
        this.stage.clearPenTrails();
        this.fixLayout();
        this.setExtent(world.extent());
    }
};

// IDE_Morph - hiding the sprites & stage related panes for "functions-first"
// microworlds, experimental in v12, not sure if this is a good idea - jens

IDE_Morph.prototype.hideSpritePanes = function (choice = true) {
    this.scene.hideSprites = (choice === true);
    if (this.scene.hideSprites) {
        this.config.noSprites = true;
        this.applyPaneHidingConfigurations();
        this.controlBar.stageSizeButton.hide();
        this.controlBar.appModeButton.hide();
        this.controlBar.startButton.hide();
        this.fixLayout();
    } else {
        this.config.noSprites = false;
        this.config.noSpriteEdits = false;
        this.controlBar.stageSizeButton.show();
        this.controlBar.appModeButton.show();
        this.controlBar.startButton.show();
        this.spriteBar.show();
        this.stageHandle.show();
        this.stage.show();
        this.corralBar.show();
        this.corral.show();
        this.fixLayout();
    }
};

// IDE_Morph dragging threshold (internal feature)

IDE_Morph.prototype.userSetDragThreshold = function () {
    new DialogBoxMorph(
        this,
        num => MorphicPreferences.grabThreshold = Math.min(
            Math.max(+num, 0),
            200
        ),
        this
    ).prompt(
        "Dragging threshold",
        MorphicPreferences.grabThreshold.toString(),
        this.world(),
        null, // pic
        null, // choices
        null, // read only
        true // numeric
    );
};

// IDE_Morph customize primitives

IDE_Morph.prototype.userCustomizePalette = function (callback = nop) {
    // highly experimental for v10 - tweak the palette blocks,
    // e.g. replace all primitives with custom block definitions etc.
    var projectData, onComplete, name, tutorial;
    if (this.scene.createdFromTemplate) {
        name = this.scene.name;
        tutorial = !isNil(this.tutorial);
        this.scene.createdFromTemplate = false;
        onComplete = () => {
            this.scene.createdFromTemplate = true;
            this.setProjectName(name);
            if (tutorial) {
                this.launchProjectTutorial();
            }
        };
    }
    this.scene.captureGlobalSettings();
    if (Process.prototype.isCatchingErrors) {
        try {
            projectData = this.serializer.serialize(
                new Project(this.scenes, this.scene)
            );
        } catch (err) {
            this.showMessage('Serialization failed: ' + err);
        }
    } else {
        projectData = this.serializer.serialize(
            new Project(this.scenes, this.scene)
        );
    }
    SpriteMorph.prototype.initBlocks();
    callback();
    this.spriteBar.tabBar.tabTo('scripts');
    this.createCategories();
    this.refreshEmptyCategories();
    this.createCorralBar();
    this.fixLayout();
    this.openProjectString(
        projectData,
        null,
        true, // no prims
        true, // keepRoles
        onComplete // restore name and template origin
    );
};

// IDE_Morph cloud interface

IDE_Morph.prototype.initializeCloud = function () {
    var world = this.world();
    new DialogBoxMorph(
        null,
        user => this.cloud.login(
            user.username.toLowerCase(),
            user.password,
            user.choice,
            (username, role, response) => {
                sessionStorage.username = username;
                this.controlBar.cloudButton.refresh();
                this.source = 'cloud';
                if (!isNil(response.days_left)) {
                    var duration = response.days_left + ' day' +
                        (response.days_left > 1 ? 's' : '');
                    new DialogBoxMorph().inform(
                        'Unverified account: ' + duration + ' left' +
                        'You are now logged in, and your account\n' +
                        'is enabled for ' + duration + '.\n' +
                        'Please use the verification link that\n' +
                        'was sent to your email address when you\n' +
                        'signed up.\n\n' +
                        'If you cannot find that email, please\n' +
                        'check your spam folder. If you still\n' +
                        'cannot find it, please use the "Resend\n' +
                        'Verification Email..." option in the cloud\n' +
                        'menu.\n\n' +
                        'You have ' + duration + ' left.',
                        world,
                        this.cloudIcon(null, new Color(0, 180, 0))
                    );
                } else if (response.title) {
                    new DialogBoxMorph().inform(
                        response.title,
                        response.message,
                        world,
                        this.cloudIcon(null, new Color(0, 180, 0))
                    );
                } else {
                    this.showMessage(response.message, 2);
                }
            },
            this.cloudError()
        )
    ).withKey('cloudlogin').promptCredentials(
        'Sign in',
        'login',
        null,
        null,
        null,
        null,
        'stay signed in on this computer\nuntil logging out',
        world,
        this.cloudIcon(),
        this.cloudMsg
    );
};

IDE_Morph.prototype.createCloudAccount = function () {
    var world = this.world();

    new DialogBoxMorph(
        null,
        user => this.cloud.signup(
            user.username,
            user.password,
            user.passwordRepeat,
            user.email,
            (txt, title) => new DialogBoxMorph().inform(
                title,
                txt + '.\n\nYou can now log in.',
                world,
                this.cloudIcon(null, new Color(0, 180, 0))
            ),
            this.cloudError()
        )
    ).withKey('cloudsignup').promptCredentials(
        'Sign up',
        'signup',
        'https://snap.berkeley.edu/tos.html',
        'Terms of Service...',
        'https://snap.berkeley.edu/privacy.html',
        'Privacy...',
        'I have read and agree\nto the Terms of Service',
        world,
        this.cloudIcon(),
        this.cloudMsg
    );
};

IDE_Morph.prototype.resetCloudPassword = function () {
    var world = this.world();

    new DialogBoxMorph(
        null,
        user => this.cloud.resetPassword(
            user.username,
            (txt, title) => new DialogBoxMorph().inform(
                title,
                txt +
                    '\n\nAn e-mail with a link to\n' +
                    'reset your password\n' +
                    'has been sent to the address provided',
                world,
                this.cloudIcon(null, new Color(0, 180, 0))
            ),
            this.cloudError()
        )
    ).withKey('cloudresetpassword').promptCredentials(
        'Reset password',
        'resetPassword',
        null,
        null,
        null,
        null,
        null,
        world,
        this.cloudIcon(),
        this.cloudMsg
    );
};

IDE_Morph.prototype.resendVerification = function () {
    var world = this.world();

    new DialogBoxMorph(
        null,
        user => this.cloud.resendVerification(
            user.username,
            (txt, title) => new DialogBoxMorph().inform(
                title,
                txt,
                world,
                this.cloudIcon(null, new Color(0, 180, 0))
            ),
            this.cloudError()
        )
    ).withKey('cloudresendverification').promptCredentials(
        'Resend verification email',
        'resendVerification',
        null,
        null,
        null,
        null,
        null,
        world,
        this.cloudIcon(),
        this.cloudMsg
    );
};

IDE_Morph.prototype.changeCloudPassword = function () {
    var world = this.world();

    new DialogBoxMorph(
        null,
        user => this.cloud.changePassword(
            user.oldpassword,
            user.password,
            user.passwordRepeat,
            () => this.showMessage('password has been changed.', 2),
            this.cloudError()
        )
    ).withKey('cloudpassword').promptCredentials(
        'Change Password',
        'changePassword',
        null,
        null,
        null,
        null,
        null,
        world,
        this.cloudIcon(),
        this.cloudMsg
    );
};

IDE_Morph.prototype.logout = function () {
    this.cloud.logout(
        () => {
            delete(sessionStorage.username);
            this.controlBar.cloudButton.refresh();
            this.showMessage('disconnected.', 2);
        },
        () => {
            delete(sessionStorage.username);
            this.controlBar.cloudButton.refresh();
            this.showMessage('disconnected.', 2);
        }
    );
};

IDE_Morph.prototype.buildProjectRequest = function () {
    var proj = new Project(this.scenes, this.scene),
        body,
        xml;

    this.scene.captureGlobalSettings();
    this.serializer.isCollectingMedia = true;
    xml = this.serializer.serialize(proj);
    body = {
        notes: proj.notes,
        xml: xml,
        /*
        media: this.hasChangedMedia ? // incremental media upload, disabled
            this.serializer.mediaXML(proj.name) : null,
        */
        media: this.serializer.mediaXML(proj.name),
        thumbnail: proj.thumbnail.toDataURL(),
        remixID: this.stage.remixID
    };
    this.serializer.isCollectingMedia = false;
    this.serializer.flushMedia();
    this.scene.applyGlobalSettings();

    return body;
};

IDE_Morph.prototype.verifyProject = function (body) {
    // Ensure the project is less than 10MB and serializes correctly.
    var encodedBody = JSON.stringify(body);
    if (encodedBody.length > Cloud.MAX_FILE_SIZE) {
        new DialogBoxMorph().inform(
            'Snap!Cloud - Cannot Save Project',
            'The media inside this project exceeds 10 MB.\n' +
                'Please reduce the size of costumes or sounds.\n',
            this.world(),
            this.cloudIcon(null, new Color(180, 0, 0))
        );
        return false;
    }

    // console.log(encodedBody.length);
    // check if serialized data can be parsed back again
    try {
        this.serializer.parse(body.xml);
    } catch (err) {
        this.showMessage('Serialization of program data failed:\n' + err);
        return false;
    }
    if (body.media !== null) {
        try {
            this.serializer.parse(body.media);
        } catch (err) {
            this.showMessage('Serialization of media failed:\n' + err);
            return false;
        }
    }
    this.serializer.isCollectingMedia = false;
    this.serializer.flushMedia();

    return encodedBody.length;
};

IDE_Morph.prototype.saveProjectToCloud = function (name) {
    var projectBody, projectSize;

    if (name) {
        name = this.setProjectName(name);
    }

    this.showMessage('Saving project\nto the cloud...');
    projectBody = this.buildProjectRequest();
    projectSize = this.verifyProject(projectBody);
    if (!projectSize) {return; } // Invalid Projects don't return anything.
    this.showMessage(
        'Uploading ' + Math.round(projectSize / 1024) + ' KB...'
    );
    this.cloud.saveProject(
        this.getProjectName(),
        projectBody,
        (message) => {
            this.recordSavedChanges();
            this.showMessage(message, 2);
        },
        this.cloudError()
    );
};

IDE_Morph.prototype.exportProjectMedia = function (name) {
    var menu, media;
    this.scene.captureGlobalSettings();
    this.serializer.isCollectingMedia = true;
    if (name) {
        this.setProjectName(name);
        try {
            menu = this.showMessage('Exporting');
            this.serializer.serialize(new Project(this.scenes, this.scene));
            media = this.serializer.mediaXML(name);
            this.saveXMLAs(media, this.getProjectName() + ' media');
            menu.destroy();
            this.showMessage('Exported!', 1);
        } catch (err) {
            if (Process.prototype.isCatchingErrors) {
                this.serializer.isCollectingMedia = false;
                this.showMessage('Export failed: ' + err);
            } else {
                throw err;
            }
        }
    }
    this.serializer.isCollectingMedia = false;
    this.serializer.flushMedia();
    // this.hasChangedMedia = false;
};

IDE_Morph.prototype.exportProjectNoMedia = function (name) {
    var menu, str;
    this.scene.captureGlobalSettings();
    this.serializer.isCollectingMedia = true;
    if (name) {
        name = this.setProjectName(name);
        if (Process.prototype.isCatchingErrors) {
            try {
                menu = this.showMessage('Exporting');
                str = this.serializer.serialize(
                    new Project(this.scenes, this.scene)
                );
                this.saveXMLAs(str, name);
                menu.destroy();
                this.showMessage('Exported!', 1);
            } catch (err) {
                this.serializer.isCollectingMedia = false;
                this.showMessage('Export failed: ' + err);
            }
        } else {
            menu = this.showMessage('Exporting');
            str = this.serializer.serialize(
                new Project(this.scenes, this.scene)
            );
            this.saveXMLAs(str, name);
            menu.destroy();
            this.showMessage('Exported!', 1);
        }
    }
    this.serializer.isCollectingMedia = false;
    this.serializer.flushMedia();
};

IDE_Morph.prototype.exportProjectAsCloudData = function (name) {
    var menu, str, media, dta;
    this.scene.captureGlobalSettings();
    this.serializer.isCollectingMedia = true;
    if (name) {
        name = this.setProjectName(name);
        if (Process.prototype.isCatchingErrors) {
            try {
                menu = this.showMessage('Exporting');
                str = this.serializer.serialize(
                    new Project(this.scenes, this.scene)
                );
                media = this.serializer.mediaXML(name);
                dta = '<snapdata>' + str + media + '</snapdata>';
                this.saveXMLAs(dta, name);
                menu.destroy();
                this.showMessage('Exported!', 1);
            } catch (err) {
                this.serializer.isCollectingMedia = false;
                this.showMessage('Export failed: ' + err);
            }
        } else {
            menu = this.showMessage('Exporting');
            str = this.serializer.serialize(
                new Project(this.scenes, this.scene)
            );
            media = this.serializer.mediaXML(name);
            dta = '<snapdata>' + str + media + '</snapdata>';
            this.saveXMLAs(str, name);
            menu.destroy();
            this.showMessage('Exported!', 1);
        }
    }
    this.serializer.isCollectingMedia = false;
    this.serializer.flushMedia();
    // this.hasChangedMedia = false;
};

IDE_Morph.prototype.cloudAcknowledge = function () {
    return (responseText, url) => {
        nop(responseText);
        new DialogBoxMorph().inform(
            'Cloud Connection',
            'Successfully connected to:\n'
                + 'http://'
                + url,
            this.world(),
            this.cloudIcon(null, new Color(0, 180, 0))
        );
    };
};

IDE_Morph.prototype.cloudResponse = function () {
    return (responseText, url) => {
        var response = responseText;
        if (response.length > 50) {
            response = response.substring(0, 50) + '...';
        }
        new DialogBoxMorph().inform(
            'Snap!Cloud',
            'http://'
                + url + ':\n\n'
                + 'responds:\n'
                + response,
            this.world(),
            this.cloudIcon(null, new Color(0, 180, 0))
        );
    };
};

IDE_Morph.prototype.cloudError = function () {
    return (responseText, url) => {
        // first, try to find out an explanation for the error
        // and notify the user about it,
        // if none is found, show an error dialog box
        var response = responseText,
            // explanation = getURL('https://snap.berkeley.edu/cloudmsg.txt'),
            explanation = null;
        if (this.shield) {
            this.shield.destroy();
            this.shield = null;
        }
        if (explanation) {
            this.showMessage(explanation);
            return;
        }
        new DialogBoxMorph().inform(
            'Snap!Cloud',
            (url ? url + '\n' : '')
                + response,
            this.world(),
            this.cloudIcon(null, new Color(180, 0, 0))
        );
    };
};

IDE_Morph.prototype.cloudIcon = function (height, color) {
    var clr = color || DialogBoxMorph.prototype.titleBarColor,
        isFlat = MorphicPreferences.isFlat,
        icon = new SymbolMorph(
            isFlat ? 'cloud' : 'cloudGradient',
            height || 50,
            clr,
            isFlat ? null : new Point(-1, -1),
            clr.darker(50)
        );
    if (!isFlat) {
        icon.addShadow(new Point(1, 1), 1, clr.lighter(95));
    }
    return icon;
};

IDE_Morph.prototype.setCloudURL = function () {
    new DialogBoxMorph(
        null,
        url => {
            this.cloud.url = url;
            this.cloud.checkCredentials(
                () => this.controlBar.cloudButton.refresh(),
                () => this.controlBar.cloudButton.refresh()
            );
        }
    ).withKey('cloudURL').prompt(
        'Cloud URL',
        this.cloud.url,
        this.world(),
        null,
        this.cloud.knownDomains
    );
};

IDE_Morph.prototype.urlParameters = function () {
    var parameters = location.hash.slice(location.hash.indexOf(':') + 1);
    return this.cloud.parseDict(parameters);
};

IDE_Morph.prototype.hasCloudProject = function () {
    var params = this.urlParameters();
    return params.hasOwnProperty('Username') &&
        params.hasOwnProperty('ProjectName');
};

// IDE_Morph HTTP data fetching

IDE_Morph.prototype.getURL = function (url, callback, responseType) {
    // fetch the contents of a url and pass it into the specified callback.
    // If no callback is specified synchronously fetch and return it
    // Note: Synchronous fetching has been deprecated and should be switched
    // Note: Do Not attemp to prevent caching of requests.
    //   This has caused issues for BJC and the finch.
    var request = new XMLHttpRequest(),
        async = callback instanceof Function,
        rsp;
    if (async) {
        request.responseType = responseType || 'text';
    }
    rsp = (!async || request.responseType === 'text') ? 'responseText'
        : 'response';
    try {
        request.open('GET', url, async);
        if (async) {
            request.onreadystatechange = () => {
                if (request.readyState === 4) {
                    if (request[rsp]) {
                        callback.call(
                            this,
                            request[rsp]
                        );
                    } else {
                        this.showMessage('unable to retrieve ' + url);
                        throw new Error('unable to retrieve ' + url);
                    }
                }
            };
        }
        request.send();
        if (!async) {
            if (request.status === 200) {
                return request[rsp];
            }
            throw new Error('unable to retrieve ' + url);
        }
    } catch (err) {
        this.showMessage(err.toString());
        if (async) {
            callback.call(this);
        } else {
            return request[rsp];
        }
    }
};

// IDE_Morph serialization helper ops

IDE_Morph.prototype.blocksLibraryXML = function (
    definitions,
    moreCategories,
    asFile,
    dataFrame, // optional: include global variable dependencies in libraries
    localData // optional: include sprite-local variable dependencies
) {
    // answer an XML string encoding of an array of CustomBlockDefinitions
    var prims = definitions.filter(def => def.isGlobal && def.selector),
        globals = definitions.filter(def => def.isGlobal && !def.selector),
        locals = definitions.filter(def => !def.isGlobal),
        primStr = prims.length ? this.serializer.serialize(prims, true) : '',
        glbStr = globals.length ? this.serializer.serialize(globals, true) : '',
        locStr = locals.length ? this.serializer.serialize(locals, true) : '',
        dtaStr = dataFrame && dataFrame.names(true).length ?
            this.serializer.serialize(dataFrame, true)
            : '',
        ldtStr = localData && localData.names(true).length ?
            this.serializer.serialize(localData, true)
            : '',
        cats = moreCategories || [],
        appStr = ' app="' +
            this.serializer.app +
            '" version="' +
            this.serializer.version +
            '"';

    return '<blocks' +
        (asFile ? appStr : '' ) +
        '>' +
        this.paletteXML(definitions.map(def => def.category).concat(cats)) +
        (globals.length ? glbStr : '') +
        (prims.length ? ('<primitives>' + primStr + '</primitives>') : '') +
        (locals.length ? ('<local>' + locStr + '</local>') : '') +
        (dtaStr ? '<variables>' + dtaStr + '</variables>' : '') +
        (ldtStr ? '<local-variables>' + ldtStr + '</local-variables>' : '') +
        '</blocks>';
};

IDE_Morph.prototype.paletteXML = function (categoryNames) {
    // answer an XML string containing the palette information
    // found in an array of category names
    var palette = new Map();
    categoryNames.forEach(cat => {
        if (SpriteMorph.prototype.customCategories.has(cat)) {
            palette.set(
                cat,
                SpriteMorph.prototype.customCategories.get(cat)
            );
        }
    });
    return this.serializer.paletteToXML(palette);
};

// IDE_Morph user dialog shortcuts

IDE_Morph.prototype.showMessage = function (message, secs, atHand = false) {
    var m = new MenuMorph(null, message),
        intervalHandle;
    if (atHand) {
        m.popUpCenteredAtHand(this.world());
    } else {
        m.popUpCenteredInWorld(this.world());
    }
    if (secs) {
        intervalHandle = setInterval(
            () => {
                m.destroy();
                clearInterval(intervalHandle);
            },
            secs * 1000
        );
    }
    return m;
};

IDE_Morph.prototype.inform = function (title, message) {
    return new DialogBoxMorph().inform(
        title,
        localize(message),
        this.world()
    );
};

IDE_Morph.prototype.confirm = function (message, title, action) {
    new DialogBoxMorph(null, action).askYesNo(
        title,
        localize(message),
        this.world()
    );
};

IDE_Morph.prototype.prompt = function (message, callback, choices, key) {
    (new DialogBoxMorph(null, callback)).withKey(key).prompt(
        message,
        '',
        this.world(),
        null,
        choices
    );
};

// IDE_Morph bracing against IE

IDE_Morph.prototype.warnAboutIE = function () {
    var dlg, txt;
    if (this.isIE()) {
        dlg = new DialogBoxMorph();
        txt = new TextMorph(
            'Please do not use Internet Explorer.\n' +
                'Snap! runs best in a web-standards\n' +
                'compliant browser',
            dlg.fontSize,
            dlg.fontStyle,
            true,
            false,
            'center',
            null,
            null,
            MorphicPreferences.isFlat ? null : new Point(1, 1),
            WHITE
        );

        dlg.key = 'IE-Warning';
        dlg.labelString = "Internet Explorer";
        dlg.createLabel();
        dlg.addBody(txt);
        dlg.fixLayout();
        dlg.popUp(this.world());
        dlg.nag = true;
    }
};

IDE_Morph.prototype.isIE = function () {
    var ua = navigator.userAgent;
    return ua.indexOf("MSIE ") > -1 || ua.indexOf("Trident/") > -1;
};

// IDE_Morph warn about saving project in the dev version

IDE_Morph.prototype.warnAboutDev = function () {
    if (!SnapVersion.includes('-dev') || this.config.noDevWarning) {
        return;
    }
    this.inform(
        "CAUTION! Development Version",
        'This version of Snap! is being developed.\n' +
            '*** It is NOT supported for end users. ***\n' +
            'Saving a project in THIS version is likely to\n' +
            'make it UNUSABLE or DEFECTIVE for current and\n' +
            'even future official versions!\n\n' +
            'visit https://snap.berkeley.edu/run\n' +
            'for the official Snap! installation.'
    ).nag = true;
};

// IDE_Morph tutorial scene

IDE_Morph.prototype.launchProjectTutorial = function () {
    // if both a tutorial and a non-tutorial scene exist in the project,
    // make sure the non-tutorial scene is active and launch the tutorial
    var scns = this.scenes.itemsArray(),
        help = scns.find(any => any.role === 'tutorial'),
        work = scns.find(any => any.role !== 'tutorial');
    if (help && work) {
        if (this.scene.role === 'tutorial') {
            this.switchToScene(work);
        }
        this.launchTutorial(help);
    }
};

IDE_Morph.prototype.launchTutorial = function (scene) {
    // open and run a scene in a separate dialog box
    var dlg = new DialogBoxMorph(
                null,
                () => {
                    scene.stop();
                    this.tutorial = null;
                    this.corral.fixLayout(); // update scene icons
                }
            ).withKey('tutorial ' + scene.name),
        handle,
        diff;

    // handle loading extension modules for the tutorial scene
    this.autoLoadExtensions(scene);

    dlg.padding = MorphicPreferences.isFlat ? 1 : dlg.corner;
    dlg.stackPadding = 0;
    this.escapeTutorial();
    dlg.scene = scene;
    dlg.ide = this;
    scene.stage.setScale(1);
    scene.stage.tutorialMode = scene;
    dlg.labelString = scene.name;
    dlg.createLabel();
    dlg.addBody(scene.stage);
    // dlg.addButton('ok', 'OK');
    dlg.fixLayout();
    dlg.popUp(this.world(), true); // noFocus
    dlg.nag = true; // don't close when switching scenes
    dlg.cancel = nop; // disallow pressing ESC to close the window
    this.tutorial = dlg;
    this.corral.fixLayout(); // update scene icons
    diff = dlg.extent().subtract(scene.stage.dimensions);
    dlg.minScale = (100 - (Math.min(diff.x, diff.y))) /
        Math.min(scene.stage.dimensions.x, scene.stage.dimensions.y);

    handle = new HandleMorph(
        dlg,
        100,
        100,
        dlg.padding,
        dlg.padding
    );

    handle.mouseMove = function (pos) {
        var newPos, newExt;
        newPos = pos.subtract(this.offset);
        newExt = newPos.add(
            this.extent().add(this.inset)
        ).subtract(this.target.bounds.origin).subtract(diff);
        newExt = newExt.max(this.minExtent);
        scene.stage.setScale(Math.min(
            newExt.x / scene.stage.dimensions.x,
            newExt.y / scene.stage.dimensions.y
        ));
        this.target.fixLayout();
    };

    dlg.fixLayout = function () {
        DialogBoxMorph.prototype.fixLayout.call(this);
        handle.setPosition(
            this.bottomRight().subtract(handle.extent().add(handle.inset))
        );
    };

    dlg.outlinePathBody = function (ctx, radius) {
        var th = Math.floor(fontHeight(this.titleFontSize)) +
                this.titlePadding * 2;
        ctx.roundRect(
            0,
            th,
            this.width(),
            this.height() - th,
            MorphicPreferences.isFlat ? 0 : [0, 0, radius, radius]
        );
    };

    scene.stage.fireGreenFlagEvent();
};

IDE_Morph.prototype.escapeTutorial = function () {
    if (!this.tutorial) {
        return;
    }
    this.tutorial.scene.stage.tutorialMode = null;
    this.tutorial.ok();
    this.tutorial = null;
    this.corral.fixLayout(); // update scene icons
};
