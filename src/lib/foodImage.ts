import { useEffect, useState } from 'react';

// Looks up a dish photo from a Wikipedia article (lead image), once per title,
// and remembers the answer on the phone so it only asks once.
const KEY = 'yum-food-images';
const mem: Record<string, string | null> = (() => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}');
  } catch {
    return {};
  }
})();
const pending = new Map<string, Promise<string | null>>();

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(mem));
  } catch {
    /* storage full: skip caching */
  }
}

export function foodImage(title: string): Promise<string | null> {
  if (title in mem) return Promise.resolve(mem[title]);
  let p = pending.get(title);
  if (!p) {
    p = fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const src: string | undefined = d?.thumbnail?.source;
        // Ask for a 480px-wide version so it stays sharp on phones.
        const url = src ? src.replace(/\/(\d+)px-/, '/480px-') : null;
        mem[title] = url;
        save();
        return url;
      })
      .catch(() => null); // offline: try again next time
    pending.set(title, p);
  }
  return p;
}

export function useFoodImage(title: string | undefined): string | null {
  const [url, setUrl] = useState<string | null>(title && title in mem ? mem[title] : null);
  useEffect(() => {
    if (!title) return;
    let live = true;
    foodImage(title).then((u) => {
      if (live) setUrl(u);
    });
    return () => {
      live = false;
    };
  }, [title]);
  return url;
}
