"use client";

import { useEffectEvent, useLayoutEffect } from "react";

/**
 * Runs `reset` when the user leaves the route. Next.js hides routes instead of
 * unmounting them, so state such as an open confirmation or a "Saved" note
 * would otherwise still be there on return.
 */
export function useOnHide(reset: () => void) {
  const onHide = useEffectEvent(reset);
  useLayoutEffect(() => () => onHide(), []);
}
