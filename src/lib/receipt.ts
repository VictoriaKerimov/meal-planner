import { toISO } from './dates';
import { tidyName } from './food';

export interface ParsedReceipt {
  store: string;
  date: string | null;
  total: number | null;
  items: { name: string; price: number }[];
}

const SKIP = /\b(sub\s*total|subtotal|total|tax|change|cash|visa|mastercard|amex|discover|debit|credit|balance|tender|payment|card|savings|you saved|saved|coupon|discount|bottle dep|deposit|points|rewards|price plus|items sold|auth|ref|approval|tip)\b/i;

const PRICE_AT_END = /^(.*?)[\s.:]*\$?\s*(-?\d{1,4}[.,]\d{2})\s*(?:[A-Z]{1,2}|[*#])?\s*$/;

const STORES: [RegExp, string][] = [
  [/shop\s*-?\s*rite/i, 'ShopRite'],
  [/trader\s*joe/i, "Trader Joe's"],
  [/\blidl\b/i, 'Lidl'],
  [/whole\s*foods/i, 'Whole Foods'],
  [/giant/i, 'Giant'],
  [/safeway/i, 'Safeway'],
  [/aldi/i, 'Aldi'],
  [/target/i, 'Target'],
  [/walmart/i, 'Walmart'],
  [/wegmans/i, 'Wegmans'],
  [/costco/i, 'Costco'],
  [/acme/i, 'Acme'],
  [/stop\s*&?\s*shop/i, 'Stop & Shop']
];

function parseDate(text: string): string | null {
  const m = text.match(/\b(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})\b/);
  if (!m) return null;
  let [, mm, dd, yy] = m;
  let year = Number(yy);
  if (year < 100) year += 2000;
  const month = Number(mm);
  const day = Number(dd);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return toISO(new Date(year, month - 1, day));
}

function cleanName(raw: string): string {
  return tidyName(
    raw
      .replace(/\b\d{5,}\b/g, ' ') // item codes / UPCs
      .replace(/[@*#=_|<>~]/g, ' ')
      .replace(/\b\d+\s*(?:x|@)\s*\$?\d*[.,]?\d*\b/gi, ' ') // "2 @ 1.99"
      .replace(/^[^a-z]+/i, '')
  );
}

/** Turn OCR text from a grocery receipt into items, store, date and total. */
export function parseReceipt(text: string): ParsedReceipt {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  let store = '';
  for (const [re, name] of STORES) {
    if (re.test(text)) {
      store = name;
      break;
    }
  }

  let total: number | null = null;
  const items: { name: string; price: number }[] = [];

  for (const line of lines) {
    const m = line.match(PRICE_AT_END);
    if (!m) continue;
    const price = Number(m[2].replace(',', '.'));
    if (/\btotal\b/i.test(line) && !/sub\s*total/i.test(line) && !/tax/i.test(line)) {
      total = price;
      continue;
    }
    if (price < 0) {
      // A negative line is usually a sale/coupon on the item right above.
      if (items.length) items[items.length - 1].price = Math.max(0, +(items[items.length - 1].price + price).toFixed(2));
      continue;
    }
    if (SKIP.test(line) || price === 0) continue;
    const name = cleanName(m[1]);
    if (name.replace(/[^a-z]/gi, '').length < 2) continue;
    items.push({ name, price });
  }

  if (!store && lines.length) store = tidyName(lines[0].replace(/[^a-z0-9 '&]/gi, ' ')).slice(0, 30);

  return { store, date: parseDate(text), total, items };
}
