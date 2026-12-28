import { useCallback, useEffect, useRef, useState } from "react";

/** Copies text; `copied` stays true for a moment so the button can say so. */
export function useCopy(onBlocked?: () => void) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = useCallback(
    async (text: string) => {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        // Some in-app browsers refuse clipboard access.
        onBlocked?.();
        return;
      }
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2000);
    },
    [onBlocked]
  );

  return { copied, copy };
}
