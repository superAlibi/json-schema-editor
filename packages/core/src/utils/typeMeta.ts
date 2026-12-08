import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Translation } from "../i18n/types.ts";
import type { EditorFieldType } from "../schema/types.ts";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function getTypeLabel(t: Translation, type: EditorFieldType): string {
  switch (type) {
    case "string":
      return t.schemaTypeString;
    case "number":
      return t.schemaTypeNumber;
    case "integer":
      return t.schemaTypeInteger;
    case "boolean":
      return t.schemaTypeBoolean;
    case "object":
      return t.schemaTypeObject;
    case "array":
      return t.schemaTypeArray;
    case "null":
      return t.schemaTypeNull;
    case "enum":
      return t.schemaTypeEnum;
    case "oneOf":
      return t.schemaTypeOneOf;
    case "anyOf":
      return t.schemaTypeAnyOf;
    case "allOf":
      return t.schemaTypeAllOf;
    case "ref":
      return t.schemaTypeRef;
  }
}

export function getTypeBadgeClass(type: EditorFieldType): string {
  switch (type) {
    case "string":
      return "jse-type-string";
    case "number":
      return "jse-type-number";
    case "integer":
      return "jse-type-integer";
    case "boolean":
      return "jse-type-boolean";
    case "object":
      return "jse-type-object";
    case "array":
      return "jse-type-array";
    case "null":
      return "jse-type-null";
    case "enum":
      return "jse-type-enum";
    case "oneOf":
      return "jse-type-oneof";
    case "anyOf":
      return "jse-type-anyof";
    case "allOf":
      return "jse-type-allof";
    case "ref":
      return "jse-type-ref";
  }
}
