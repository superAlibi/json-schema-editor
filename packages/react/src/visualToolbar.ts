import type { EditorFieldType } from "@jse-editor/core";
import type { ComponentType, ReactNode } from "react";
import type { AddFieldButtonProps } from "./chrome.tsx";

/**
 * Optional host overrides for the three visual-toolbar actions.
 * When a handler is omitted, the editor keeps its built-in behavior.
 *
 * Product labels: 添加字段 / 修改分组 / 全屏.
 * `changeGroup` maps to root `EditorFieldType` (object is labeled 分组).
 */
export type VisualToolbarActionHandlers = {
  /** 添加字段 — default opens the theme `AddFieldButton` dialog at path `[]`. */
  addField?: () => void;
  /** 修改分组 — default calls `store.setRootType(type)`. */
  changeGroup?: (type: EditorFieldType) => void;
  /** 全屏 — default calls `onToggleFullscreen` / shell toggle. */
  toggleFullscreen?: () => void;
};

/** Resolved actions always present on toolbar render props (override or default). */
export type VisualToolbarActions = {
  addField: () => void;
  changeGroup: (type: EditorFieldType) => void;
  toggleFullscreen: () => void;
};

export type VisualToolbarState = {
  rootType: EditorFieldType;
  readOnly: boolean;
  fullscreen: boolean;
  showFullscreenToggle: boolean;
  canAddField: boolean;
  shellTitle?: string;
};

export type VisualToolbarComponents = {
  /** Theme-injected add-field control, or `null` when unset. */
  AddFieldButton: ComponentType<AddFieldButtonProps> | null;
};

export type VisualToolbarSlotProps = {
  actions: VisualToolbarActions;
  state: VisualToolbarState;
  components: VisualToolbarComponents;
};

export type VisualToolbarRenderProp = (props: VisualToolbarSlotProps) => ReactNode;
