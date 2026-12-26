"use client";

import { useSyncExternalStore } from "react";

export const BUSINESS_ID_KEY = "agendai:business-id";
export const chatIdKey = (slug: string) => `agendai:chat:${slug}:id`;
export const chatMessagesKey = (slug: string) =>
  `agendai:chat:${slug}:messages`;

const listeners = new Set<() => void>();

// Used when the browser blocks localStorage, so the page still works until
// it is closed.
const memory = new Map<string, string>();

export function readStored(key: string): string | null {
  try {
    return window.localStorage.getItem(key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
}

export function writeStored(key: string, value: string | null) {
  memory.delete(key);
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    if (value !== null) memory.set(key, value);
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/**
 * Reads a localStorage value and follows its changes. Returns `undefined`
 * during server rendering and hydration, then the value, or `null` if unset.
 */
export function useStored(key: string): string | null | undefined {
  return useSyncExternalStore<string | null | undefined>(
    subscribe,
    () => readStored(key),
    () => undefined,
  );
}
