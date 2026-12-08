import {
  defineRendererEntry,
  fieldTypeIs,
  isSlot,
  rankWith,
  schemaHasRef,
  type EditorRendererEntry,
} from "@jse/ui-schema";
import { type Component, markRaw } from "vue";
import ArrayEditor from "../components/editor/types/ArrayEditor.vue";
import BooleanEditor from "../components/editor/types/BooleanEditor.vue";
import CombinatorEditor from "../components/editor/types/CombinatorEditor.vue";
import NumberEditor from "../components/editor/types/NumberEditor.vue";
import ObjectEditor from "../components/editor/types/ObjectEditor.vue";
import OneOfEditor from "../components/editor/types/OneOfEditor.vue";
import RefEditor from "../components/editor/types/RefEditor.vue";
import StringEditor from "../components/editor/types/StringEditor.vue";
import TypeDropdown from "../components/editor/TypeDropdown.vue";
import DefaultKeyInput from "../components/fallbacks/DefaultKeyInput.vue";
import DefaultOneOfInput from "../components/fallbacks/DefaultOneOfInput.vue";
import DefaultTitleInput from "../components/fallbacks/DefaultTitleInput.vue";

/** Built-in low-rank renderers; custom / theme entries should use rank >= 2. */
export function createDefaultEditorRenderers(): EditorRendererEntry<Component>[] {
  return [
    defineRendererEntry({
      name: "defaultKeyInput",
      renderer: markRaw(DefaultKeyInput),
      tester: rankWith(1, isSlot("keyInput")),
    }),
    defineRendererEntry({
      name: "defaultTitleInput",
      renderer: markRaw(DefaultTitleInput),
      tester: rankWith(1, isSlot("titleInput")),
    }),
    defineRendererEntry({
      name: "defaultOneOfInput",
      renderer: markRaw(DefaultOneOfInput),
      tester: rankWith(1, isSlot("oneOfInput")),
    }),
    defineRendererEntry({
      name: "defaultTypeSelector",
      renderer: markRaw(TypeDropdown),
      tester: rankWith(1, isSlot("typeSelector")),
    }),
    defineRendererEntry({
      name: "defaultStringField",
      renderer: markRaw(StringEditor),
      tester: rankWith(1, isSlot("field"), fieldTypeIs("string")),
    }),
    defineRendererEntry({
      name: "defaultNumberField",
      renderer: markRaw(NumberEditor),
      tester: rankWith(1, isSlot("field"), fieldTypeIs("number")),
    }),
    defineRendererEntry({
      name: "defaultIntegerField",
      renderer: markRaw(NumberEditor),
      tester: rankWith(1, isSlot("field"), fieldTypeIs("integer")),
    }),
    defineRendererEntry({
      name: "defaultBooleanField",
      renderer: markRaw(BooleanEditor),
      tester: rankWith(1, isSlot("field"), fieldTypeIs("boolean")),
    }),
    defineRendererEntry({
      name: "defaultEnumField",
      renderer: markRaw(OneOfEditor),
      tester: rankWith(1, isSlot("field"), fieldTypeIs("enum")),
    }),
    defineRendererEntry({
      name: "defaultOneOfField",
      renderer: markRaw(CombinatorEditor),
      tester: rankWith(1, isSlot("field"), fieldTypeIs("oneOf")),
    }),
    defineRendererEntry({
      name: "defaultAnyOfField",
      renderer: markRaw(CombinatorEditor),
      tester: rankWith(1, isSlot("field"), fieldTypeIs("anyOf")),
    }),
    defineRendererEntry({
      name: "defaultAllOfField",
      renderer: markRaw(CombinatorEditor),
      tester: rankWith(1, isSlot("field"), fieldTypeIs("allOf")),
    }),
    defineRendererEntry({
      name: "defaultObjectField",
      renderer: markRaw(ObjectEditor),
      tester: rankWith(1, isSlot("field"), fieldTypeIs("object")),
    }),
    defineRendererEntry({
      name: "defaultArrayField",
      renderer: markRaw(ArrayEditor),
      tester: rankWith(1, isSlot("field"), fieldTypeIs("array")),
    }),
    defineRendererEntry({
      name: "defaultRefField",
      renderer: markRaw(RefEditor),
      tester: rankWith(1, isSlot("field"), fieldTypeIs("ref")),
    }),
    defineRendererEntry({
      name: "defaultRefFieldBySchema",
      renderer: markRaw(RefEditor),
      tester: rankWith(1, isSlot("field"), schemaHasRef()),
    }),
  ];
}
