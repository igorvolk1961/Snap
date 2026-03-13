// Global stuff ////////////////////////////////////////////////////////

/*global PaintEditorMorph, ListWatcherMorph, PushButtonMorph, ToggleMorph, ZERO,
DialogBoxMorph, InputFieldMorph, SpriteIconMorph, BlockMorph, SymbolMorph, nop,
ThreadManager, VariableFrame, detect, BlockMorph, BoxMorph, Color, Animation,
CommandBlockMorph, FrameMorph, HatBlockMorph, MenuMorph, Morph, MultiArgMorph,
ReporterBlockMorph, ScriptsMorph, StringMorph, SyntaxElementMorph, XML_Element,
TextMorph, contains, degrees, detect, newCanvas, radians, Array, CursorMorph,
Date, FrameMorph, Math, MenuMorph, Morph, invoke, MorphicPreferences, WHITE,
Object, PenMorph, Point, Rectangle, ScrollFrameMorph, SliderMorph, VideoMotion,
StringMorph, TextMorph, contains, copy, degrees, detect, document, isNaN, Point,
isString, newCanvas, nop, parseFloat, radians, window, modules, IDE_Morph,
VariableDialogMorph, HTMLCanvasElement, Context, List, RingMorph, HandleMorph,
SpeechBubbleMorph, InputSlotMorph, isNil, FileReader, TableDialogMorph, String,
BlockEditorMorph, BlockDialogMorph, PrototypeHatBlockMorph,  BooleanSlotMorph,
localize, TableMorph, TableFrameMorph, normalizeCanvas, VectorPaintEditorMorph,
AlignmentMorph, Process, WorldMap, copyCanvas, useBlurredShadows, BLACK,
BlockVisibilityDialogMorph, CostumeIconMorph, SoundIconMorph, MenuItemMorph,
embedMetadataPNG, SnapExtensions, SnapSerializer, snapEquals, display,
CustomBlockDefinition, exportEmbroidery, CustomHatBlockMorph, HandMorph*/

/*jshint esversion: 11*/

modules.objects = '2026-March-09';

export let SpriteMorph;
export let StageMorph;
export let SpriteBubbleMorph;
export let StageBubbleMorph;
export let Costume;
export let SVG_Costume;
export let CostumeEditorMorph;
export let Sound;
export let Note;
export let Microphone;
export let CellMorph;
export let WatcherMorph;
export let StagePrompterMorph;
export let Note;
export let SpriteHighlightMorph;
export let StagePickerMorph;
export let StagePickerItemMorph;

export function isSnapObject(thing) {
    return thing instanceof SpriteMorph || (thing instanceof StageMorph);
}
