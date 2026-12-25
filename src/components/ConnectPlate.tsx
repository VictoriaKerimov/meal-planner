import { useEffect, useState } from 'react';
import { C } from './ui';
import { connectPlate, disconnectPlate, SYNC_URL, syncPlate, usePlate } from '../plate';
import { newCode } from '../lib/sync';

/** Settings section: make or enter the sync code that links this app with Yum! - Calorie Tracker (repo `plate`). */
export default function ConnectPlate() {
  const { code, at, failed, plate } = usePlate();
  const [typed, setTyped] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState('');
  const [sure, setSure] = useState(false);

  useEffect(() => {
    void syncPlate();
  }, []);

  if (!SYNC_URL) return null;

  let status = `Your calorie tracker is connected. Last synced ${new Date(at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}.`;
  if (failed) status = "Couldn't reach the sync server. It will try again by itself.";
  else if (!at) status = 'Connecting…';
  else if (!plate) status = 'Waiting for your calorie tracker. Enter this code in its Settings, under Connect meal planner.';

  return (
    <section style={{ background: '#fff', border: `1.5px solid ${C.line}`, borderRadius: 24, padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <h2 style={{ fontSize: 20, fontWeight: 800 }}>Connect Calorie Tracker</h2>
      {code ? (
        <>
          <p style={{ background: C.lilac, borderRadius: 16, padding: 14, fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 18, fontWeight: 700, lineHeight: 1.5, textAlign: 'center', overflowWrap: 'anywhere', userSelect: 'all', WebkitUserSelect: 'all' }}>{code}</p>
          <button
            type="button"
            className="pill-btn"
            onClick={() =>
              navigator.clipboard.writeText(code).then(
                () => setCopied('Copied'),
                () => setCopied('Press and hold the code to copy it')
              )
            }
          >
            {copied || 'Copy code'}
          </button>
          <p role="status" style={{ fontSize: 14, fontWeight: 600 }}>{status}</p>
          <p className="muted" style={{ fontSize: 13 }}>Anyone with this code can read what your apps share, so keep it private.</p>
          <button type="button" className="link" style={{ alignSelf: 'center', minHeight: 44 }} onClick={() => (sure ? (setSure(false), setCopied(''), void disconnectPlate()) : setSure(true))}>
            {sure ? 'Tap again to disconnect' : 'Disconnect'}
          </button>
        </>
      ) : (
        <>
          <p className="muted" style={{ fontSize: 14 }}>Log planned meals in your calorie tracker with one tap, use your pantry's nutrition for what you eat, and see your calorie goal while you plan.</p>
          <button type="button" className="pill-btn" onClick={() => connectPlate(newCode())}>
            Make a sync code
          </button>
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              if (connectPlate(typed)) {
                setTyped('');
                setError('');
              } else setError("That code doesn't look right. It has 26 letters and numbers.");
            }}
          >
            <label className="stack">
              Or enter the code from the calorie tracker
              <input className="field" value={typed} onChange={(e) => setTyped(e.target.value)} autoCapitalize="characters" autoCorrect="off" spellCheck={false} />
            </label>
            {error ? <p role="alert" style={{ fontSize: 13, fontWeight: 600, color: C.redSoftInk }}>{error}</p> : null}
            <button type="submit" className="pill-btn" disabled={!typed.trim()}>
              Connect
            </button>
          </form>
        </>
      )}
    </section>
  );
}
