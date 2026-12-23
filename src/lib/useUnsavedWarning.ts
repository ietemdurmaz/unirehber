import { useEffect } from "react";

/** Asks the browser to confirm leaving `target`; returns the cleanup. */
export function guardUnload(target: EventTarget): () => void {
  const warn = (e: Event) => {
    e.preventDefault();
    // Older Chromium only shows the dialog when returnValue is set.
    (e as BeforeUnloadEvent).returnValue = true;
  };
  target.addEventListener("beforeunload", warn);
  return () => target.removeEventListener("beforeunload", warn);
}

// shortcut: covers reload, close and external navigation only; in-app <Link> clicks are not intercepted.
export function useUnsavedWarning(dirty: boolean) {
  useEffect(() => (dirty ? guardUnload(window) : undefined), [dirty]);
}
