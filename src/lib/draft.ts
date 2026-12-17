import { useEffect } from 'react';
import { useStore, type DraftPlan } from '../store';
import { today, nextWeekday } from './dates';

/** The trip plan being built. Starts on the next shopping day. */
export function useDraft(): [DraftPlan | null, (patch: Partial<DraftPlan>) => void] {
  const draft = useStore((s) => s.draft);
  const nextTrip = useStore((s) => s.nextTrip);
  const setDraft = useStore((s) => s.setDraft);

  useEffect(() => {
    const start = nextTrip && nextTrip >= today() ? nextTrip : null;
    if (!draft || draft.start < today()) {
      setDraft({ start: start ?? nextWeekday(0), days: 7, counts: draft?.counts ?? {}, placed: {}, prep: [] });
    } else if (start && draft.start !== start) {
      setDraft({ ...draft, start });
    }
  }, [draft, nextTrip, setDraft]);

  const update = (patch: Partial<DraftPlan>) => {
    const d = useStore.getState().draft;
    if (d) setDraft({ ...d, ...patch });
  };
  return [draft, update];
}

/** Drop placements past the new count, or past the end of the trip. */
export function prunePlaced(placed: Record<string, string[]>, counts: Record<string, number>, days: number): Record<string, string[]> {
  const used: Record<string, number> = {};
  const out: Record<string, string[]> = {};
  const keys = Object.keys(placed).sort((a, b) => {
    const [ad, as] = a.split('-').map(Number);
    const [bd, bs] = b.split('-').map(Number);
    return ad - bd || as - bs;
  });
  for (const key of keys) {
    const day = Number(key.split('-')[0]);
    if (day >= days) continue;
    const kept = placed[key].filter((id) => {
      used[id] = (used[id] ?? 0) + 1;
      return used[id] <= (counts[id] ?? 0);
    });
    if (kept.length) out[key] = kept;
  }
  return out;
}
