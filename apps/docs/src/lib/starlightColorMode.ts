/**
 * Resolve Starlight / Astro color mode for Vue islands.
 * Starlight sets `data-theme` on <html> (`light` | `dark` | `auto`).
 */
export function readStarlightDark(
  root: ParentNode | null | undefined = typeof document !== "undefined"
    ? document.documentElement
    : null,
): boolean {
  if (!root || !(root instanceof Element)) {
    return false;
  }

  const theme = root.getAttribute("data-theme");
  if (theme === "dark") {
    return true;
  }
  if (theme === "light") {
    return false;
  }

  // `auto` or missing: follow OS, then class fallbacks Starlight may leave behind.
  if (typeof window !== "undefined" && window.matchMedia) {
    if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return true;
    }
  }
  return root.classList.contains("dark");
}

export type StarlightColorModeStop = () => void;

/** Keep a callback in sync with Starlight theme toggles and system preference. */
export function watchStarlightDark(
  onChange: (isDark: boolean) => void,
): StarlightColorModeStop {
  if (typeof document === "undefined") {
    onChange(false);
    return () => {};
  }

  const root = document.documentElement;
  const sync = () => onChange(readStarlightDark(root));
  sync();

  const mo = new MutationObserver(sync);
  mo.observe(root, {
    attributes: true,
    attributeFilter: ["data-theme", "class"],
  });

  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const onMq = () => sync();
  mq.addEventListener("change", onMq);

  return () => {
    mo.disconnect();
    mq.removeEventListener("change", onMq);
  };
}
