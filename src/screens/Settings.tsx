import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { BackButton, C, Icon, Sheet } from '../components/ui';
import ConnectPlate from '../components/ConnectPlate';
import { backupSummary, readBackup, restoreBackup, saveBackup, type Backup } from '../lib/backup';

/** Shrink a photo to a small square so it fits comfortably in phone storage. */
async function toAvatar(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  const size = 256;
  const s = Math.min(bmp.width, bmp.height);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  canvas.getContext('2d')!.drawImage(bmp, (bmp.width - s) / 2, (bmp.height - s) / 2, s, s, 0, 0, size, size);
  return canvas.toDataURL('image/jpeg', 0.85);
}

export default function Settings() {
  const nav = useNavigate();
  const { profile, setProfile } = useStore();
  const [name, setName] = useState(profile.name);
  const [photo, setPhoto] = useState(profile.photo);
  const fileRef = useRef<HTMLInputElement>(null);
  const backupRef = useRef<HTMLInputElement>(null);
  const [note, setNote] = useState('');
  const [pending, setPending] = useState<Backup | null>(null);
  const initial = (name.trim()[0] || '?').toUpperCase();

  return (
    <main className="screen" style={{ gap: 22 }}>
      <header className="head">
        <BackButton label="Back to home" />
        <h1 className="title-l">Settings</h1>
      </header>

      <input ref={fileRef} type="file" accept="image/*" hidden onChange={async (e) => e.target.files?.[0] && setPhoto(await toAvatar(e.target.files[0]))} />
      <section style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, paddingTop: 8 }}>
        <div style={{ position: 'relative', width: 120, height: 120 }}>
          <div aria-hidden="true" style={{ width: 120, height: 120, borderRadius: 60, background: C.pink, color: C.pinkInk, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--display)', fontSize: 52, fontWeight: 800, overflow: 'hidden' }}>
            {photo ? <img src={photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initial}
          </div>
          <button type="button" aria-label="Change profile picture" onClick={() => fileRef.current?.click()} style={{ position: 'absolute', right: -2, bottom: -2, width: 42, height: 42, borderRadius: 21, border: `3px solid ${C.bg}`, background: C.primary, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
            {Icon.camera(18)}
          </button>
        </div>
        <button type="button" className="link" style={{ color: C.primaryDark }} onClick={() => fileRef.current?.click()}>
          Change photo
        </button>
      </section>

      <label className="stack">
        Name
        <input className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
      </label>

      <button
        type="button"
        className="big-btn"
        style={{ marginTop: 8 }}
        onClick={() => {
          setProfile({ name: name.trim(), photo });
          nav('/');
        }}
      >
        Save
      </button>

      <ConnectPlate />

      <section className="card" style={{ gap: 10 }}>
        <h2 style={{ fontSize: 17, fontWeight: 800 }}>Backup</h2>
        <p style={{ fontSize: 14, fontWeight: 500, color: C.muted }}>Your recipes, pantry, lists and plans are only saved on this phone.</p>
        <div className="grid2">
          <button
            type="button"
            className="small-btn"
            style={{ height: 44, background: C.sky, color: C.skyInk, borderColor: 'transparent' }}
            onClick={async () => {
              const r = await saveBackup();
              setNote(r === 'cancelled' ? '' : r === 'shared' ? 'Backup ready. Save it to Files or iCloud Drive.' : 'Backup downloaded.');
            }}
          >
            Save a backup
          </button>
          <button type="button" className="small-btn" style={{ height: 44 }} onClick={() => backupRef.current?.click()}>
            Restore from backup
          </button>
        </div>
        {note ? <p style={{ fontSize: 13, fontWeight: 600, color: C.primaryDark }}>{note}</p> : null}
        <input
          ref={backupRef}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (!f) return;
            try {
              setPending(await readBackup(f));
              setNote('');
            } catch (err) {
              setNote((err as Error).message);
            }
          }}
        />
      </section>

      <Sheet open={!!pending} onClose={() => setPending(null)} title="Restore this backup?">
        {pending ? (
          <>
            <p style={{ fontSize: 15, fontWeight: 500 }}>
              From {new Date(pending.savedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}: {backupSummary(pending)}.
            </p>
            <p style={{ fontSize: 14, fontWeight: 600, color: C.redSoftInk }}>This replaces everything in Yum! on this phone right now.</p>
            <button
              type="button"
              className="big-btn"
              onClick={async () => {
                await restoreBackup(pending);
                setPending(null);
                nav('/');
              }}
            >
              Restore
            </button>
            <button type="button" className="small-btn" style={{ alignSelf: 'center' }} onClick={() => setPending(null)}>
              Cancel
            </button>
          </>
        ) : null}
      </Sheet>
    </main>
  );
}
