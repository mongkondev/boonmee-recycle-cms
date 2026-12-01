import { ArrowDown, ArrowUp, ArrowUpDown, Search } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { cn } from "./ui";

/** Search params of a list page: filters and sort live in the URL so a table can be shared, reloaded and paged. */
export type SP = Record<string, string | string[] | undefined>;

export type Filters = { q: string; from: string | null; to: string | null; product: number | null; lot: number | null };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const isDay = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
const posInt = (s: string) => (/^\d+$/.test(s) ? Number(s) : null);

export function readFilters(sp: SP): Filters {
  let from = isDay(one(sp.from)) ? one(sp.from) : null;
  let to = isDay(one(sp.to)) ? one(sp.to) : null;
  if (from && to && from > to) [from, to] = [to, from];
  return { q: one(sp.q).trim().slice(0, 100), from, to, product: posInt(one(sp.product)), lot: posInt(one(sp.lot)) };
}

export const hasFilters = (f: Filters) => !!(f.q || f.from || f.to || f.product || f.lot);

/** Sort rows by the `sort` / `dir` params; unknown or missing columns keep the given order. */
export function sortRows<T>(rows: T[], sp: SP, cols: Record<string, (r: T) => string | number | null>): T[] {
  const get = cols[one(sp.sort)];
  if (!get) return rows;
  const dir = one(sp.dir) === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const x = get(a);
    const y = get(b);
    if (x === y) return 0;
    if (x === null) return 1;
    if (y === null) return -1;
    return (typeof x === "string" && typeof y === "string" ? x.localeCompare(y, "th") : x < y ? -1 : 1) * dir;
  });
}

export const isSorted = (sp: SP) => !!one(sp.sort);

function href(path: string, sp: SP, set: Record<string, string | null>) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) if (one(v)) p.set(k, one(v));
  for (const [k, v] of Object.entries(set)) {
    if (v === null) p.delete(k);
    else p.set(k, v);
  }
  const s = p.toString();
  return s ? `${path}?${s}` : path;
}

/**
 * Sortable column header: first click sorts high → low (text: ก → ฮ), the next flips it, the third goes back to
 * the default order.
 */
export function SortTh({
  path,
  sp,
  col,
  children,
  className,
  right,
  textCol,
}: {
  path: string;
  sp: SP;
  col: string;
  children: React.ReactNode;
  className?: string;
  right?: boolean;
  /** text columns start ก → ฮ */
  textCol?: boolean;
}) {
  const active = one(sp.sort) === col;
  const dir = one(sp.dir) === "asc" ? "asc" : "desc";
  const first = textCol ? "asc" : "desc";
  const next = !active ? { sort: col, dir: first } : dir === first ? { sort: col, dir: first === "asc" ? "desc" : "asc" } : { sort: null, dir: null };
  const Icon = !active ? ArrowUpDown : dir === "asc" ? ArrowUp : ArrowDown;
  return (
    <th className={className} aria-sort={active ? (dir === "asc" ? "ascending" : "descending") : undefined}>
      <Link
        href={href(path, sp, next)}
        scroll={false}
        className={cn("inline-flex items-center gap-1 hover:text-ink-900", right && "flex-row-reverse", active && "font-semibold text-ink-900")}
      >
        {children}
        <Icon className={cn("size-3.5 shrink-0", !active && "text-slate-300")} />
      </Link>
    </th>
  );
}

export type ProductOption = { id: number; title: string; group: string; unitName: string | null };
export type LotOption = { id: number; lotNo: string; customerName: string | null };

const fieldCls = "h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm shadow-sm outline-none focus:border-brand-500 focus:ring-3 focus:ring-brand-500/15";

/** Filter bar: ประเภทสินค้า, LOT, ช่วงเวลา, ค้นหาคำ. Submits as URL params (keeps sort and any `keep` params). */
export function FilterBar({
  path,
  sp,
  show = ["q", "product", "lot", "date"],
  products = [],
  lots = [],
  keep = [],
  placeholder = "ค้นหาคำ",
}: {
  path: string;
  sp: SP;
  show?: ("q" | "product" | "lot" | "date")[];
  products?: ProductOption[];
  lots?: LotOption[];
  /** other params the page needs kept, e.g. a tab */
  keep?: string[];
  placeholder?: string;
}) {
  const f = readFilters(sp);
  const groups = [...new Set(products.map((p) => p.group))];
  const active = hasFilters(f);
  return (
    <Form action={path} scroll={false} className="mb-4 flex flex-wrap items-end gap-2">
      {["sort", "dir", ...keep].map((k) => one(sp[k]) && <input key={k} type="hidden" name={k} value={one(sp[k])} />)}
      {show.includes("q") && (
        <label className="min-w-48 flex-1 text-xs text-slate-500 sm:max-w-xs">
          ค้นหาคำ
          <span className="relative mt-1 block">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
            <input name="q" defaultValue={f.q} placeholder={placeholder} className={cn(fieldCls, "w-full pl-9")} />
          </span>
        </label>
      )}
      {show.includes("product") && (
        <label className="text-xs text-slate-500">
          ประเภทสินค้า
          <select name="product" defaultValue={f.product ?? ""} className={cn(fieldCls, "mt-1 block max-w-56 px-2")}>
            <option value="">ทุกประเภท</option>
            {groups.map((g) => (
              <optgroup key={g} label={g}>
                {products
                  .filter((p) => p.group === g)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                      {p.unitName ? ` (${p.unitName})` : ""}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </label>
      )}
      {show.includes("lot") && (
        <label className="text-xs text-slate-500">
          LOT
          <select name="lot" defaultValue={f.lot ?? ""} className={cn(fieldCls, "mt-1 block max-w-56 px-2")}>
            <option value="">ทุก LOT</option>
            {lots.map((l) => (
              <option key={l.id} value={l.id}>
                {l.lotNo}
                {l.customerName ? ` · ${l.customerName}` : ""}
              </option>
            ))}
          </select>
        </label>
      )}
      {show.includes("date") && (
        <>
          <label className="text-xs text-slate-500">
            ตั้งแต่
            <input type="date" name="from" defaultValue={f.from ?? ""} className={cn(fieldCls, "mt-1 block")} />
          </label>
          <label className="text-xs text-slate-500">
            ถึง
            <input type="date" name="to" defaultValue={f.to ?? ""} className={cn(fieldCls, "mt-1 block")} />
          </label>
        </>
      )}
      <button className="h-10 rounded-lg bg-ink-900 px-4 text-sm font-medium text-white shadow-sm hover:bg-ink-700">กรอง</button>
      {active && (
        <Link
          href={href(path, sp, { q: null, from: null, to: null, product: null, lot: null })}
          scroll={false}
          className="flex h-10 items-center rounded-lg px-3 text-sm text-slate-500 hover:bg-slate-100"
        >
          ล้างตัวกรอง
        </Link>
      )}
    </Form>
  );
}
