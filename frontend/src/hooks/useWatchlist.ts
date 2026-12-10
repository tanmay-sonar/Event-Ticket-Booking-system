import { useCallback, useEffect, useState } from 'react';

export function useWatchlist(userId?: string | null) {
  const storageKey = userId ? `eventpulse_saved_${userId}` : 'eventpulse_saved_guest';
  const [savedIds, setSavedIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      setSavedIds(raw ? (JSON.parse(raw) as string[]) : []);
    } catch {
      setSavedIds([]);
    }
  }, [storageKey]);

  const toggleSave = useCallback(
    (eventId: string) => {
      setSavedIds((prev) => {
        const next = prev.includes(eventId)
          ? prev.filter((id) => id !== eventId)
          : [...prev, eventId];
        localStorage.setItem(storageKey, JSON.stringify(next));
        return next;
      });
    },
    [storageKey]
  );

  const isSaved = useCallback((eventId: string) => savedIds.includes(eventId), [savedIds]);

  return { savedIds, toggleSave, isSaved };
}

