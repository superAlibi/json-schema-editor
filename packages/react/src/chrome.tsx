import {
  createContext,
  type ComponentType,
  type FC,
  type ReactNode,
  type Ref,
  useContext,
} from "react";

export type AddFieldButtonHandle = {
  open: () => void;
};

export type AddFieldButtonProps = {
  path: string[];
  variant?: "primary" | "secondary";
  /** Optional imperative handle (theme packs that support `actions.addField`). */
  ref?: Ref<AddFieldButtonHandle>;
};

/**
 * Theme packs (e.g. `@jse-editor/react-shadcn`) provide the concrete Add Field control.
 * Shell editors consume it — the framework package does not ship the widget.
 */
export const AddFieldButtonContext = createContext<
  ComponentType<AddFieldButtonProps> | null
>(null);

export const AddFieldButtonProvider: FC<{
  component: ComponentType<AddFieldButtonProps>;
  children: ReactNode;
}> = ({ component, children }) => (
  <AddFieldButtonContext.Provider value={component}>
    {children}
  </AddFieldButtonContext.Provider>
);

export function useAddFieldButton(): ComponentType<AddFieldButtonProps> | null {
  return useContext(AddFieldButtonContext);
}
