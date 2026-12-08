import type { JSONSchema } from "@jse/core";
import type { EditorUiSchema } from "@jse/ui-schema";

/** Sample: pure business data schema (no Form UI noise). */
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

/**
 * Host-written path UI hints for the schema editor (not a Form UI Schema product).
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
