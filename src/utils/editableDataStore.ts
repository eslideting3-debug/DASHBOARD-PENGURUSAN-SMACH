import { useCallback, useEffect, useRef, useState } from 'react';

const PREFIX = 'smach_editable_v1_';
const CHANGE_EVENT = 'smach-editable-data-changed';
const PUSH_EVENT = 'smach-editable-slice-push-request';

export function loadEditableSlice<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`${PREFIX}${key}`);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveEditableSlice<T>(
  key: string,
  value: T,
  options?: { skipHubPush?: boolean }
): void {
  try {
    localStorage.setItem(`${PREFIX}${key}`, JSON.stringify(value));
  } catch {
    // Ignore storage quota / file:// restriction errors
  }
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { key } }));
  if (!options?.skipHubPush) {
    window.dispatchEvent(new CustomEvent(PUSH_EVENT, { detail: { key, value } }));
  }
}

export function resetEditableSlice(key: string): void {
  try {
    localStorage.removeItem(`${PREFIX}${key}`);
  } catch {
    // Ignore storage restriction errors
  }
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { key } }));
}

export function hasEditableOverride(key: string): boolean {
  try {
    return localStorage.getItem(`${PREFIX}${key}`) !== null;
  } catch {
    return false;
  }
}

export function useEditableSlice<T>(
  key: string,
  fallback: T
): [T, (next: T | ((prev: T) => T)) => void, () => void, boolean] {
  const fallbackRef = useRef<T>(fallback);
  fallbackRef.current = fallback;
  const activeKeyRef = useRef<string>(key);

  const [data, setData] = useState<T>(() => loadEditableSlice(key, fallback));
  const [isCustomized, setIsCustomized] = useState<boolean>(() => hasEditableOverride(key));

  useEffect(() => {
    if (activeKeyRef.current !== key) {
      activeKeyRef.current = key;
      setData(loadEditableSlice(key, fallbackRef.current));
      setIsCustomized(hasEditableOverride(key));
    }
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{ key?: string }>).detail;
      if (!detail || detail.key === key) {
        setData(loadEditableSlice(key, fallbackRef.current));
        setIsCustomized(hasEditableOverride(key));
      }
    };
    window.addEventListener(CHANGE_EVENT, handler);
    return () => window.removeEventListener(CHANGE_EVENT, handler);
  }, [key]);

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      setData((prev) => {
        const resolved = typeof next === 'function' ? (next as (p: T) => T)(prev) : next;
        saveEditableSlice(key, resolved);
        setIsCustomized(true);
        return resolved;
      });
    },
    [key]
  );

  const reset = useCallback(() => {
    resetEditableSlice(key);
    setData(fallbackRef.current);
    setIsCustomized(false);
  }, [key]);

  return [data, update, reset, isCustomized];
}
