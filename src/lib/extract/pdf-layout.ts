import { DATE_RANGE, SINGLE_DATE } from "../resume/dates";

/** A run of text on a PDF page. The origin is the bottom left corner. */
export interface TextItem {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Row {
  y: number;
  items: TextItem[];
}

function toRows(items: TextItem[]): Row[] {
  const sorted = items.filter((i) => i.text.trim()).sort((a, b) => b.y - a.y || a.x - b.x);
  const rows: Row[] = [];
  for (const item of sorted) {
    const row = rows.at(-1);
    if (row && Math.abs(row.y - item.y) <= Math.max(2, item.height * 0.45)) row.items.push(item);
    else rows.push({ y: item.y, items: [item] });
  }
  for (const row of rows) row.items.sort((a, b) => a.x - b.x);
  return rows;
}

function joinRow(items: TextItem[]): string {
  let line = "";
  let end: number | null = null;
  for (const item of items) {
    if (end !== null) {
      const gap = item.x - end;
      const size = item.height || 10;
      if (gap > size * 1.6) line += "   ";
      else if (gap > size * 0.18 && !line.endsWith(" ") && !item.text.startsWith(" ")) line += " ";
    }
    line += item.text;
    end = item.x + item.width;
  }
  return line.trim();
}

/** Reads straight across the page, adding blank lines at larger vertical gaps. */
export function readAcross(items: TextItem[]): string {
  const rows = toRows(items);
  const lines: string[] = [];
  rows.forEach((row, index) => {
    const previous = rows[index - 1];
    const height = row.items[0].height || 10;
    if (previous && previous.y - row.y > height * 2.1) lines.push("");
    lines.push(joinRow(row.items));
  });
  return lines.join("\n");
}

const isDateOnly = (text: string) =>
  text.replace(DATE_RANGE, "").replace(SINGLE_DATE, "").replace(/[^\p{L}]/gu, "").length < 8 && SINGLE_DATE.test(text);

/**
 * Looks for a vertical gutter that text rarely crosses, with real content
 * starting at a consistent position to its right. Right-aligned dates are not
 * a second column. Returns the gutter position, or null for one column.
 */
export function findColumnGutter(items: TextItem[], pageWidth: number): number | null {
  const rows = toRows(items);
  if (rows.length < 12) return null;

  let best: { x: number; score: number } | null = null;
  for (let x = pageWidth * 0.22; x <= pageWidth * 0.75; x += 4) {
    let crossing = 0;
    let left = 0;
    const starts: number[] = [];
    for (const row of rows) {
      if (row.items.some((i) => i.x < x - 1 && i.x + i.width > x + 1)) {
        crossing++;
        continue;
      }
      if (row.items.some((i) => i.x + i.width <= x + 1)) left++;
      const right = row.items.filter((i) => i.x >= x - 1);
      if (right.length && !isDateOnly(joinRow(right))) starts.push(right[0].x);
    }
    if (crossing > rows.length * 0.15 || left < 8 || starts.length < Math.max(8, rows.length * 0.25)) continue;
    const aligned = Math.max(...starts.map((s) => starts.filter((t) => Math.abs(t - s) <= 6).length));
    if (aligned < starts.length * 0.55) continue;
    const score = aligned - crossing;
    if (!best || score > best.score) best = { x, score };
  }
  return best?.x ?? null;
}

/** Reads each column in turn, keeping full-width rows at the top as a header. */
export function readColumns(items: TextItem[], gutter: number): string {
  const spanning = items.filter((i) => i.x < gutter - 1 && i.x + i.width > gutter + 1);
  const headerFloor = spanning.length ? Math.min(...spanning.map((i) => i.y)) : Infinity;
  const header = spanning.length ? items.filter((i) => i.y >= headerFloor - 1) : [];
  const body = items.filter((i) => !header.includes(i));
  return [header, body.filter((i) => i.x < gutter - 1), body.filter((i) => i.x >= gutter - 1)]
    .filter((part) => part.length)
    .map(readAcross)
    .join("\n\n");
}
