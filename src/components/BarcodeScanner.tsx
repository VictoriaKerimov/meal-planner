import { useEffect, useRef, useState } from 'react';
import { C, Icon } from './ui';

/** Full-screen camera that reads a package barcode, then calls onCode once. */
export default function BarcodeScanner({ onCode, onClose }: { onCode: (code: string) => void; onClose: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let stop: (() => void) | null = null;
    let done = false;
    (async () => {
      try {
        const { BrowserMultiFormatReader } = await import('@zxing/browser');
        const reader = new BrowserMultiFormatReader();
        const controls = await reader.decodeFromConstraints({ video: { facingMode: 'environment' } }, videoRef.current!, (result, _error, scan) => {
          // The first frame can be read before `controls` below is set, so stop with the scan passed in here.
          if (result && !done) {
            done = true;
            scan.stop();
            onCode(result.getText());
          }
        });
        stop = () => controls.stop();
        if (done) controls.stop();
      } catch {
        setError("Couldn't open the camera. Allow camera access for this app and try again.");
      }
    })();
    return () => {
      done = true;
      stop?.();
    };
  }, [onCode]);

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 60, background: '#1A1426', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <video ref={videoRef} muted playsInline style={{ width: '100%', maxWidth: 480, maxHeight: '80dvh', objectFit: 'cover' }} />
      <div aria-hidden="true" style={{ position: 'absolute', width: 260, height: 140, border: `3px solid ${C.primary}`, borderRadius: 18, boxShadow: '0 0 0 2000px rgba(26,20,38,0.45)' }} />
      <p style={{ position: 'absolute', bottom: 'calc(40px + var(--safe-bottom))', color: '#fff', fontWeight: 700, textAlign: 'center', padding: '0 24px' }}>{error || 'Point at the barcode on the package'}</p>
      <button type="button" aria-label="Close" onClick={onClose} className="circle" style={{ position: 'absolute', top: 'calc(22px + var(--safe-top))', left: 20, border: 0 }}>
        {Icon.close()}
      </button>
    </div>
  );
}
