import type { JSONSchema, ObjectJSONSchema } from "@jse/core";
import type { EditorUiSchema } from "@jse/ui-schema";

/** Tab 1 sample: pure business data schema (no UI noise). */
export const initialDataSchema: JSONSchema = {
  type: "object",
  title: "UserProfile",
  properties: {
    userId: { type: "string", minLength: 3, description: "Unique user identifier" },
    age: { type: "integer", minimum: 0, maximum: 150, description: "User age in years" },
    country: {
      type: "string",
      oneOf: [
        { const: "CN", title: "China" },
        { const: "US", title: "United States" },
        { const: "JP", title: "Japan" },
        { const: "GB", title: "United Kingdom" },
      ],
      description: "ISO-3166 country code",
    },
    role: {
      oneOf: [
        { const: "admin", title: "Administrator" },
        { const: "editor", title: "Editor" },
        { const: "viewer", title: "Viewer" },
      ],
      description: "Product enum (labeled oneOf const choices)",
    },
    active: { type: "boolean", default: true, description: "Whether account is active" },
    paymentMethod: {
      description: "True combinator oneOf (jsonjoy-style branches)",
      oneOf: [
        {
          type: "object",
          title: "Card",
          properties: {
            brand: { type: "string" },
            last4: { type: "string", minLength: 4, maxLength: 4 },
          },
          required: ["brand", "last4"],
        },
        {
          type: "object",
          title: "Bank transfer",
          properties: {
            iban: { type: "string" },
          },
          required: ["iban"],
        },
      ],
    },
  },
  required: ["userId", "country"],
};

/** Static propsSchema for DictKeySelect demo entry (host-owned options shape). */
export const initialDictKeyPropsSchema: ObjectJSONSchema = {
  type: "object",
  title: "DictKeySelectOptions",
  description: "Configurable ui:options for DictKeySelect widget",
  properties: {
    prefix: {
      type: "string",
      description: "Optional key prefix prepended to catalog selections (e.g. usr_)",
    },
    catalogGroup: {
      type: "string",
      oneOf: [
        { const: "user", title: "User" },
        { const: "commerce", title: "Commerce" },
        { const: "geo", title: "Geo" },
      ],
      description: "Business dictionary group",
    },
    allowCustom: {
      type: "boolean",
      default: true,
      description: "Allow typing arbitrary keys outside the catalog",
    },
  },
  required: ["catalogGroup"],
  additionalProperties: false,
};

export const dictOneOfPropsSchema: ObjectJSONSchema = {
  type: "object",
  title: "DictOneOfImporterOptions",
  properties: {
    preset: {
      type: "string",
      oneOf: [
        { const: "countries", title: "Countries" },
        { const: "roles", title: "Roles" },
        { const: "httpStatus", title: "HTTP Status" },
      ],
      description: "Highlighted preset dictionary button",
    },
  },
  additionalProperties: false,
};

export const pillTypePropsSchema: ObjectJSONSchema = {
  type: "object",
  title: "PillTypeSelectorOptions",
  properties: {
    dense: { type: "boolean", default: false, description: "Compact pill spacing" },
  },
  additionalProperties: false,
};

/**
 * Slot-specific oneOf importers MUST NOT use path-level `ui:renderer` — that force
 * ignores testers and also replaces typeSelector/keyInput/etc. at the same path.
 * Match via tester (`isSlot("oneOfInput")` + `optionIs("preset")`) and ui:options only.
 */
export const initialUiSchema: EditorUiSchema = {
  "ui:options": { catalogGroup: "user", allowCustom: true },
  country: {
    "ui:options": { preset: "countries" },
  },
  role: {
    "ui:options": { preset: "roles" },
  },
};
