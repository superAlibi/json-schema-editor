import {
  type EditorFieldType,
  getTypeBadgeClass,
  getTypeLabel,
  listEditorFieldTypes,
} from "@jse/core";
import type { TypeSelectorContext } from "@jse/ui-schema";
import { ChevronDown } from "lucide-react";
import {
  type CSSProperties,
  type FC,
  type KeyboardEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useEditorRenderers } from "../../hooks/useEditorRenderers.ts";
import { mergeThemeClass, useThemeClasses } from "../../hooks/useThemeClasses.ts";
import { useTranslation } from "../../hooks/useTranslation.ts";

export type TypeDropdownProps = Partial<TypeSelectorContext> & {
  modelValue: EditorFieldType;
  readOnly?: boolean;
  onUpdate?: (value: EditorFieldType) => void;
  onUpdateModelValue?: (value: EditorFieldType) => void;
};

export const TypeDropdown: FC<TypeDropdownProps> = ({
  modelValue,
  readOnly = false,
  options: optionsProp,
  onUpdate,
  onUpdateModelValue,
}) => {
  const t = useTranslation();
  const registry = useEditorRenderers();
  const theme = useThemeClasses();

  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [menuStyle, setMenuStyle] = useState<CSSProperties>({});

  const typeOptions =
    optionsProp ??
    listEditorFieldTypes({
      enableEnumType: registry.enableEnumType,
      disabledFieldTypes: registry.disabledFieldTypes,
      includeNull: true,
    });

  const updateMenuPosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const menuWidth = 140;
    const viewportPadding = 8;
    const gap = 4;

    let left = rect.right - menuWidth;
    left = Math.max(viewportPadding, Math.min(left, window.innerWidth - menuWidth - viewportPadding));

    const spaceBelow = window.innerHeight - rect.bottom - viewportPadding;
    const spaceAbove = rect.top - viewportPadding;
    const preferBelow = spaceBelow >= 180 || spaceBelow >= spaceAbove;

    if (preferBelow) {
      setMenuStyle({
        position: "fixed",
        top: `${rect.bottom + gap}px`,
        left: `${left}px`,
        width: `${menuWidth}px`,
        maxHeight: `${Math.max(120, spaceBelow)}px`,
      });
    } else {
      setMenuStyle({
        position: "fixed",
        bottom: `${window.innerHeight - rect.top + gap}px`,
        left: `${left}px`,
        width: `${menuWidth}px`,
        maxHeight: `${Math.max(120, spaceAbove)}px`,
      });
    }
  }, []);

  const emitUpdate = (value: EditorFieldType) => {
    onUpdate?.(value);
    onUpdateModelValue?.(value);
  };

  const toggleOpen = () => {
    if (readOnly) return;
    setIsOpen((open) => {
      const next = !open;
      if (next) {
        queueMicrotask(updateMenuPosition);
      }
      return next;
    });
  };

  const selectType = (type: EditorFieldType) => {
    emitUpdate(type);
    setIsOpen(false);
  };

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (!isOpen) return;
      const target = event.target as Node | null;
      if (containerRef.current && target && !containerRef.current.contains(target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleViewportChange = () => updateMenuPosition();
    window.addEventListener("resize", handleViewportChange);
    window.addEventListener("scroll", handleViewportChange, true);
    return () => {
      window.removeEventListener("resize", handleViewportChange);
      window.removeEventListener("scroll", handleViewportChange, true);
    };
  }, [isOpen, updateMenuPosition]);

  const handleKeydown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      setIsOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="jse-dropdown" onKeyDown={handleKeydown}>
      <button
        ref={triggerRef}
        type="button"
        className={mergeThemeClass(
          `jse-badge ${getTypeBadgeClass(modelValue)} ${readOnly ? "" : "jse-type-trigger"}`.trim(),
          theme.badge,
        )}
        disabled={readOnly}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        data-jse-type-trigger=""
        onClick={(event) => {
          event.stopPropagation();
          toggleOpen();
        }}
      >
        <span>{getTypeLabel(t, modelValue)}</span>
        {!readOnly ? <ChevronDown size={12} aria-hidden="true" /> : null}
      </button>

      {isOpen ? (
        <div className="jse-dropdown-menu" role="listbox" style={menuStyle}>
          {typeOptions.map((option) => (
            <button
              key={option}
              type="button"
              role="option"
              aria-selected={option === modelValue}
              className={`jse-dropdown-item${option === modelValue ? " is-active" : ""}`}
              data-jse-type-option={option}
              onClick={(event) => {
                event.stopPropagation();
                selectType(option);
              }}
            >
              <span className={`jse-badge ${getTypeBadgeClass(option)}`}>
                {getTypeLabel(t, option)}
              </span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
};

export default TypeDropdown;
