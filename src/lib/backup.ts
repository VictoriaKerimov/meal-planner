import { useStore } from '../store';

const KEY = 'meal-planner';

export interface Backup {
  app: 'yum';
  savedAt: string;
  /** The app's saved data, exactly as it's kept on the phone. */
  data: { state: Record<string, unknown>; version: number };
}

/** Everything the app has saved, as a backup file. */
export function makeBackupFile(): File {
  const raw = localStorage.getItem(KEY);
  const data = raw ? JSON.parse(raw) : { state: useStore.getState(), version: 3 };
  const backup: Backup = { app: 'yum', savedAt: new Date().toISOString(), data };
  const day = new Date().toISOString().slice(0, 10);
  return new File([JSON.stringify(backup)], `yum-backup-${day}.json`, { type: 'application/json' });
}

/** Share the backup (Save to Files, AirDrop, email…) or download it where sharing files isn't available. */
export async function saveBackup(): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const file = makeBackupFile();
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], title: 'Yum! backup' });
      return 'shared';
    } catch (e) {
      if ((e as Error).name === 'AbortError') return 'cancelled';
    }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return 'downloaded';
}

/** Read a backup file. Throws with a friendly message if it isn't one. */
export async function readBackup(file: File): Promise<Backup> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(await file.text());
  } catch {
    throw new Error("That file isn't a Yum! backup.");
  }
  const b = parsed as Partial<Backup>;
  if (b?.app !== 'yum' || !b.data || typeof b.data !== 'object' || !b.data.state) throw new Error("That file isn't a Yum! backup.");
  return b as Backup;
}

/** Replace everything on this phone with the backup. */
export async function restoreBackup(b: Backup): Promise<void> {
  localStorage.setItem(KEY, JSON.stringify(b.data));
  await useStore.persist.rehydrate();
}

/** Short summary for the confirm step: "12 recipes, 30 pantry items". */
export function backupSummary(b: Backup): string {
  const s = b.data.state as { recipes?: unknown[]; pantry?: unknown[]; shop?: unknown[] };
  const n = (a: unknown[] | undefined, one: string, many: string) => `${a?.length ?? 0} ${(a?.length ?? 0) === 1 ? one : many}`;
  return [n(s.recipes, 'recipe', 'recipes'), n(s.pantry, 'pantry item', 'pantry items'), n(s.shop, 'list item', 'list items')].join(', ');
}
