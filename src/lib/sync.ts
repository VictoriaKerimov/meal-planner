// Sync with Victoria's other apps (Plate today) through the small server in the plate repo's server/ folder.
// Every app connected with the same sync code can read the others' documents, and each app writes only its own,
// so nothing is ever overwritten. The code never leaves the phone: it makes the room id and the encryption key,
// and documents are encrypted before they are sent. The same rules live in Plate's js/sync.js: change both together.

const ALPHA = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // no I, L, O or U, so codes are easy to read out
const CODE_LEN = 26;
const enc = new TextEncoder();
const dec = new TextDecoder();

export interface Room {
  id: string;
  key: CryptoKey;
}

const groupCode = (c: string) => c.replace(/(.{5})(?=.)/g, '$1-');

export function newCode(): string {
  return groupCode([...crypto.getRandomValues(new Uint8Array(CODE_LEN))].map((b) => ALPHA[b & 31]).join(''));
}

/** A typed or pasted code, tidied ("o" is 0, "i" and "l" are 1). Empty when it isn't a sync code. */
export function cleanCode(text: string): string {
  const c = text.toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
  return c.length === CODE_LEN && [...c].every((x) => ALPHA.includes(x)) ? groupCode(c) : '';
}

export async function openRoom(code: string): Promise<Room> {
  const base = await crypto.subtle.importKey('raw', enc.encode(cleanCode(code).replace(/-/g, '')), 'HKDF', false, ['deriveBits', 'deriveKey']);
  const part = (info: string) => ({ name: 'HKDF', hash: 'SHA-256', salt: enc.encode('plate-sync-v1'), info: enc.encode(info) });
  const id = new Uint8Array(await crypto.subtle.deriveBits(part('room'), base, 256));
  const key = await crypto.subtle.deriveKey(part('key'), base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  return { id: [...id].map((b) => b.toString(16).padStart(2, '0')).join(''), key };
}

const toB64 = (bytes: Uint8Array) => {
  let s = '';
  bytes.forEach((b) => (s += String.fromCharCode(b)));
  return btoa(s);
};
const fromB64 = (text: string) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

/** The app's name is sealed in with its document, so the server can't pass one app's data off as another's. */
export async function seal(room: Room, app: string, data: unknown): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const out = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(app) }, room.key, enc.encode(JSON.stringify(data)));
  return `${toB64(iv)}.${toB64(new Uint8Array(out))}`;
}

export async function unseal(room: Room, app: string, body: string): Promise<unknown> {
  const [iv, text] = body.split('.');
  const out = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(iv), additionalData: enc.encode(app) }, room.key, fromB64(text));
  return JSON.parse(dec.decode(out));
}

async function call(url: string, room: Room, method: string, app?: string, body?: string, extra?: RequestInit) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 10000);
  try {
    const r = await fetch(`${url.replace(/\/+$/, '')}/v1/docs${app ? `/${app}` : ''}`, { method, body, signal: ctl.signal, headers: { Authorization: `Bearer ${room.id}` }, ...extra });
    if (!r.ok) throw new Error(`Sync server answered ${r.status}`);
    return r.status === 204 ? null : await r.json();
  } finally {
    clearTimeout(t);
  }
}

/** Every other app's document in the room. One that can't be read is skipped rather than breaking the rest. */
export async function pull(url: string, room: Room, me: string): Promise<Record<string, unknown>> {
  const { docs } = (await call(url, room, 'GET')) as { docs: Record<string, { body: string }> };
  const out: Record<string, unknown> = {};
  for (const [app, d] of Object.entries(docs)) {
    if (app === me) continue;
    try {
      out[app] = await unseal(room, app, d.body);
    } catch {
      /* written with something else, leave it out */
    }
  }
  return out;
}

export const push = async (url: string, room: Room, me: string, data: unknown) => call(url, room, 'PUT', me, await seal(room, me, data), { keepalive: true });
export const leave = (url: string, room: Room, me: string) => call(url, room, 'DELETE', me);
