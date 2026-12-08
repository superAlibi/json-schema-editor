/**
 * Deep-clone JSON-shaped values into plain objects.
 * Prefer this over `structuredClone` for propsSchema / ui options: Vue (and other)
 * reactive Proxies throw DataCloneError under structuredClone.
 */
export function cloneJson<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}
