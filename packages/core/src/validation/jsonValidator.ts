import Ajv from "ajv";
import addFormats from "ajv-formats";
import type { JSONSchema } from "../schema/types.ts";

const ajv = new Ajv({
  allErrors: true,
  strict: false,
  validateSchema: false,
  validateFormats: false,
});
addFormats(ajv);

export interface ValidationError {
  path: string;
  message: string;
  line?: number;
  column?: number;
}

export interface ValidationResult {
  valid: boolean;
  errors?: ValidationError[];
}

/**
 * Pluggable JSON Schema validator contract (mirrors RJSF's validator adapter boundary).
 * Consumers can pass a custom validator or use the built-in `createAjvValidator()`.
 */
export interface SchemaValidator {
  validate(jsonString: string, schema: JSONSchema): ValidationResult;
}

export function createAjvValidator(): SchemaValidator {
  return {
    validate(jsonString: string, schema: JSONSchema): ValidationResult {
      return validateJson(jsonString, schema);
    },
  };
}

export function findLineNumberForPath(
  jsonStr: string,
  path: string,
): { line: number; column: number } | undefined {
  try {
    if (path === "/" || path === "") {
      return { line: 1, column: 1 };
    }

    const pathSegments = path.split("/").filter(Boolean);
    if (pathSegments.length === 0) {
      return { line: 1, column: 1 };
    }

    const lines = jsonStr.split("\n");

    if (pathSegments.length === 1) {
      const propName = pathSegments[0];
      const propPattern = new RegExp(`([\\s]*)("${propName}")`);

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (propPattern.exec(line)) {
          const columnPos = line.indexOf(`"${propName}"`) + 1;
          return { line: i + 1, column: columnPos };
        }
      }
    }

    if (pathSegments.length > 1) {
      let searchStart = 0;
      for (let segIdx = 0; segIdx < pathSegments.length - 1; segIdx++) {
        const seg = pathSegments[segIdx];
        if (/^\d+$/.test(seg)) continue;
        for (let i = searchStart; i < lines.length; i++) {
          if (lines[i].includes(`"${seg}"`)) {
            searchStart = i + 1;
            break;
          }
        }
      }

      const lastSegment = pathSegments[pathSegments.length - 1];
      for (let i = searchStart; i < lines.length; i++) {
        const line = lines[i];
        if (line.includes(`"${lastSegment}"`)) {
          const column = line.indexOf(`"${lastSegment}"`) + 1;
          return { line: i + 1, column };
        }
      }

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (line.includes(`"${lastSegment}"`)) {
          const column = line.indexOf(`"${lastSegment}"`) + 1;
          return { line: i + 1, column };
        }
      }
    }

    return undefined;
  } catch (error) {
    console.error("Error finding line number:", error);
    return undefined;
  }
}

export function extractErrorPosition(
  error: Error,
  jsonInput: string,
): { line: number; column: number } {
  let line = 1;
  let column = 1;
  const errorMessage = error.message;

  const lineColMatch = errorMessage.match(/at line (\d+) column (\d+)/);
  if (lineColMatch?.[1] && lineColMatch?.[2]) {
    line = Number.parseInt(lineColMatch[1], 10);
    column = Number.parseInt(lineColMatch[2], 10);
  } else {
    const positionMatch = errorMessage.match(/position (\d+)/);
    if (positionMatch?.[1]) {
      const position = Number.parseInt(positionMatch[1], 10);
      const jsonUpToError = jsonInput.substring(0, position);
      const lines = jsonUpToError.split("\n");
      line = lines.length;
      column = lines[lines.length - 1].length + 1;
    }
  }

  return { line, column };
}

export function validateJson(jsonInput: string, schema: JSONSchema): ValidationResult {
  if (!jsonInput.trim()) {
    return {
      valid: false,
      errors: [
        {
          path: "/",
          message: "Empty JSON input",
        },
      ],
    };
  }

  try {
    const jsonObject = JSON.parse(jsonInput);
    const validate = ajv.compile(schema);
    const valid = validate(jsonObject);

    if (!valid) {
      const errors =
        validate.errors?.map((error) => {
          const path = error.instancePath || "/";
          const position = findLineNumberForPath(jsonInput, path);
          return {
            path,
            message: error.message || "Unknown error",
            line: position?.line,
            column: position?.column,
          };
        }) || [];

      return { valid: false, errors };
    }

    return { valid: true, errors: [] };
  } catch (error) {
    if (!(error instanceof Error)) {
      return {
        valid: false,
        errors: [
          {
            path: "/",
            message: `Unknown error: ${error}`,
          },
        ],
      };
    }

    const { line, column } = extractErrorPosition(error, jsonInput);

    return {
      valid: false,
      errors: [
        {
          path: "/",
          message: error.message,
          line,
          column,
        },
      ],
    };
  }
}
