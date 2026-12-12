/**
 * Browser persistence for the frontend-only project.
 * The hook saves catalogue, account, cart and booking records as JSON.
 * Updates synchronize across tabs on the same origin, not across devices.
 */
import { useState, useEffect } from "react";

export function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    // Corrupt or unavailable storage should not prevent the first page from loading.
    return fallback;
  }
}

export function useStore(key, initialValue) {
  const [value, setValue] = useState(() => read(key, initialValue));

  // Write the initial record only if the browser has never stored this key.
  useEffect(() => {
    if (localStorage.getItem(key) === null) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {}
    }
  }, [key]);

  // A browser storage event arrives when another tab saves a record.
  useEffect(() => {
    function synchronize(event) {
      if (event.key === key && event.newValue !== null) {
        try {
          setValue(JSON.parse(event.newValue));
        } catch {}
      }
    }
    window.addEventListener("storage", synchronize);
    return () => window.removeEventListener("storage", synchronize);
  }, [key]);

  // Persist before updating state so the caller can handle storage-quota errors.
  function save(nextValue) {
    const next = typeof nextValue === "function" ? nextValue(value) : nextValue;
    localStorage.setItem(key, JSON.stringify(next));
    setValue(next);
  }
  return [value, save];
}
