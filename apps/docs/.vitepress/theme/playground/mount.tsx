import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Playground } from "./Playground";

/** Renders the React playground into `element`; returns a function that unmounts it. */
export function mountPlayground(element: HTMLElement): () => void {
  const root = createRoot(element);
  root.render(
    <StrictMode>
      <Playground />
    </StrictMode>,
  );
  return () => {
    root.unmount();
  };
}
