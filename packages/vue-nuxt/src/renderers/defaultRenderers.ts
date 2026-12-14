import {
  defineRendererEntry,
  fieldTypeIs,
  isSlot,
  rankWith,
  schemaHasRef,
  type EditorRendererEntry,
} from "@jse-editor/ui-schema";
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
import DefaultDeleteButton from "../components/fallbacks/DefaultDeleteButton.vue";
import DefaultExpandSymbol from "../components/fallbacks/DefaultExpandSymbol.vue";
import DefaultKeyInput from "../components/fallbacks/DefaultKeyInput.vue";
import DefaultRequiredToggle from "../components/fallbacks/DefaultRequiredToggle.vue";
import DefaultStringFormatSelect from "../components/fallbacks/DefaultStringFormatSelect.vue";
import DefaultTitleInput from "../components/fallbacks/DefaultTitleInput.vue";

/** Nuxt UI renderer set (rank 1). Host overrides should use rank >= 2. */
export function createDefaultEditorRenderers(): EditorRendererEntry<Component>[] {
  return [
    defineRendererEntry({
      name: "defaultExpandSymbol",
      renderer: markRaw(DefaultExpandSymbol),
      tester: rankWith(1, isSlot("expandSymbol")),
    }),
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
      name: "defaultTypeSelector",
      renderer: markRaw(TypeDropdown),
      tester: rankWith(1, isSlot("typeSelector")),
    }),
    defineRendererEntry({
      name: "defaultRequiredToggle",
      renderer: markRaw(DefaultRequiredToggle),
      tester: rankWith(1, isSlot("requiredToggle")),
    }),
    defineRendererEntry({
      name: "defaultDeleteButton",
      renderer: markRaw(DefaultDeleteButton),
      tester: rankWith(1, isSlot("deleteButton")),
    }),
    defineRendererEntry({
      name: "defaultStringFormat",
      renderer: markRaw(DefaultStringFormatSelect),
      tester: rankWith(1, isSlot("stringFormat")),
    }),
    defineRendererEntry({
      name: "defaultStringPanel",
      renderer: markRaw(StringEditor),
      tester: rankWith(1, isSlot("typePanel"), fieldTypeIs("string")),
    }),
    defineRendererEntry({
      name: "defaultNumberPanel",
      renderer: markRaw(NumberEditor),
      tester: rankWith(1, isSlot("typePanel"), fieldTypeIs("number")),
    }),
    defineRendererEntry({
      name: "defaultIntegerPanel",
      renderer: markRaw(NumberEditor),
      tester: rankWith(1, isSlot("typePanel"), fieldTypeIs("integer")),
    }),
    defineRendererEntry({
      name: "defaultBooleanPanel",
      renderer: markRaw(BooleanEditor),
      tester: rankWith(1, isSlot("typePanel"), fieldTypeIs("boolean")),
    }),
    defineRendererEntry({
      name: "defaultEnumPanel",
      renderer: markRaw(OneOfEditor),
      tester: rankWith(1, isSlot("typePanel"), fieldTypeIs("enum")),
    }),
    defineRendererEntry({
      name: "defaultOneOfPanel",
      renderer: markRaw(CombinatorEditor),
      tester: rankWith(1, isSlot("typePanel"), fieldTypeIs("oneOf")),
    }),
    defineRendererEntry({
      name: "defaultAnyOfPanel",
      renderer: markRaw(CombinatorEditor),
      tester: rankWith(1, isSlot("typePanel"), fieldTypeIs("anyOf")),
    }),
    defineRendererEntry({
      name: "defaultAllOfPanel",
      renderer: markRaw(CombinatorEditor),
      tester: rankWith(1, isSlot("typePanel"), fieldTypeIs("allOf")),
    }),
    defineRendererEntry({
      name: "defaultObjectPanel",
      renderer: markRaw(ObjectEditor),
      tester: rankWith(1, isSlot("typePanel"), fieldTypeIs("object")),
    }),
    defineRendererEntry({
      name: "defaultArrayPanel",
      renderer: markRaw(ArrayEditor),
      tester: rankWith(1, isSlot("typePanel"), fieldTypeIs("array")),
    }),
    defineRendererEntry({
      name: "defaultRefPanel",
      renderer: markRaw(RefEditor),
      tester: rankWith(1, isSlot("typePanel"), fieldTypeIs("ref")),
    }),
    defineRendererEntry({
      name: "defaultRefPanelBySchema",
      renderer: markRaw(RefEditor),
      tester: rankWith(1, isSlot("typePanel"), schemaHasRef()),
    }),
  ];
}

/** Alias for hosts that prefer an explicit Nuxt naming. */
export const createNuxtEditorRenderers = createDefaultEditorRenderers;
