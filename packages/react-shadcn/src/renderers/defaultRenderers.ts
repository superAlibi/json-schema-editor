import {
  defineRendererEntry,
  fieldTypeIs,
  isSlot,
  rankWith,
  schemaHasRef,
  type EditorRendererEntry,
} from "@jse-editor/ui-schema";
import type { ComponentType } from "react";
import { TypeDropdown } from "../components/editor/TypeDropdown.tsx";
import { ArrayEditor } from "../components/editor/types/ArrayEditor.tsx";
import { BooleanEditor } from "../components/editor/types/BooleanEditor.tsx";
import { CombinatorEditor } from "../components/editor/types/CombinatorEditor.tsx";
import { NumberEditor } from "../components/editor/types/NumberEditor.tsx";
import { ObjectEditor } from "../components/editor/types/ObjectEditor.tsx";
import { OneOfEditor } from "../components/editor/types/OneOfEditor.tsx";
import { RefEditor } from "../components/editor/types/RefEditor.tsx";
import { StringEditor } from "../components/editor/types/StringEditor.tsx";
import { DefaultDeleteButton } from "../components/fallbacks/DefaultDeleteButton.tsx";
import { DefaultExpandSymbol } from "../components/fallbacks/DefaultExpandSymbol.tsx";
import { DefaultKeyInput } from "../components/fallbacks/DefaultKeyInput.tsx";
import { DefaultRequiredToggle } from "../components/fallbacks/DefaultRequiredToggle.tsx";
import { DefaultStringFormatSelect } from "../components/fallbacks/DefaultStringFormatSelect.tsx";
import { DefaultTitleInput } from "../components/fallbacks/DefaultTitleInput.tsx";

type AnyComponent = ComponentType<any>;

/** shadcn/ui renderer set (rank 1). Host overrides should use rank >= 2. */
export function createDefaultEditorRenderers(): EditorRendererEntry<AnyComponent>[] {
  return [
    defineRendererEntry({
      name: "defaultExpandSymbol",
      renderer: DefaultExpandSymbol,
      tester: rankWith(1, isSlot("expandSymbol")),
    }),
    defineRendererEntry({
      name: "defaultKeyInput",
      renderer: DefaultKeyInput,
      tester: rankWith(1, isSlot("keyInput")),
    }),
    defineRendererEntry({
      name: "defaultTitleInput",
      renderer: DefaultTitleInput,
      tester: rankWith(1, isSlot("titleInput")),
    }),
    defineRendererEntry({
      name: "defaultTypeSelector",
      renderer: TypeDropdown,
      tester: rankWith(1, isSlot("typeSelector")),
    }),
    defineRendererEntry({
      name: "defaultRequiredToggle",
      renderer: DefaultRequiredToggle,
      tester: rankWith(1, isSlot("requiredToggle")),
    }),
    defineRendererEntry({
      name: "defaultDeleteButton",
      renderer: DefaultDeleteButton,
      tester: rankWith(1, isSlot("deleteButton")),
    }),
    defineRendererEntry({
      name: "defaultStringFormat",
      renderer: DefaultStringFormatSelect,
      tester: rankWith(1, isSlot("stringFormat")),
    }),
    defineRendererEntry({
      name: "defaultStringPanel",
      renderer: StringEditor,
      tester: rankWith(1, isSlot("typePanel"), fieldTypeIs("string")),
    }),
    defineRendererEntry({
      name: "defaultNumberPanel",
      renderer: NumberEditor,
      tester: rankWith(1, isSlot("typePanel"), fieldTypeIs("number")),
    }),
    defineRendererEntry({
      name: "defaultIntegerPanel",
      renderer: NumberEditor,
      tester: rankWith(1, isSlot("typePanel"), fieldTypeIs("integer")),
    }),
    defineRendererEntry({
      name: "defaultBooleanPanel",
      renderer: BooleanEditor,
      tester: rankWith(1, isSlot("typePanel"), fieldTypeIs("boolean")),
    }),
    defineRendererEntry({
      name: "defaultEnumPanel",
      renderer: OneOfEditor,
      tester: rankWith(1, isSlot("typePanel"), fieldTypeIs("enum")),
    }),
    defineRendererEntry({
      name: "defaultOneOfPanel",
      renderer: CombinatorEditor,
      tester: rankWith(1, isSlot("typePanel"), fieldTypeIs("oneOf")),
    }),
    defineRendererEntry({
      name: "defaultAnyOfPanel",
      renderer: CombinatorEditor,
      tester: rankWith(1, isSlot("typePanel"), fieldTypeIs("anyOf")),
    }),
    defineRendererEntry({
      name: "defaultAllOfPanel",
      renderer: CombinatorEditor,
      tester: rankWith(1, isSlot("typePanel"), fieldTypeIs("allOf")),
    }),
    defineRendererEntry({
      name: "defaultObjectPanel",
      renderer: ObjectEditor,
      tester: rankWith(1, isSlot("typePanel"), fieldTypeIs("object")),
    }),
    defineRendererEntry({
      name: "defaultArrayPanel",
      renderer: ArrayEditor,
      tester: rankWith(1, isSlot("typePanel"), fieldTypeIs("array")),
    }),
    defineRendererEntry({
      name: "defaultRefPanel",
      renderer: RefEditor,
      tester: rankWith(1, isSlot("typePanel"), fieldTypeIs("ref")),
    }),
    defineRendererEntry({
      name: "defaultRefPanelBySchema",
      renderer: RefEditor,
      tester: rankWith(1, isSlot("typePanel"), schemaHasRef()),
    }),
  ];
}

/** Alias for hosts that prefer an explicit shadcn naming. */
export const createShadcnEditorRenderers = createDefaultEditorRenderers;
