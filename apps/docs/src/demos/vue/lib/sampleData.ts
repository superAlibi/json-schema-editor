import type { JSONSchema } from "@jse-editor/core";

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
