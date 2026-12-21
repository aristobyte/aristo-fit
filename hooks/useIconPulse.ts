import { useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/context";

export function useIconPulse(selected?: boolean, busy = false) {
  const reduced = useReducedMotion();
  const previous = useRef(selected);
  const pending = useRef(false);
  const [pulse, setPulse] = useState(0);

  useLayoutEffect(() => {
    if (reduced) setPulse(0);
    if (reduced || !selected) pending.current = false;
    else if (!previous.current) pending.current = true;
    if (pending.current && !busy) {
      pending.current = false;
      setPulse((value) => value + 1);
    }
    previous.current = selected;
  }, [selected, reduced, busy]);

  function activate() {
    if (!reduced && selected === undefined) setPulse((value) => value + 1);
  }

  return { pulse: reduced ? 0 : pulse, activate };
}
