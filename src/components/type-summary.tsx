import { fmtMoney, fmtQty } from "@/lib/bill";
import type { getProductSummary } from "@/lib/trade-queries";
import { isSorted, readFilters, SortTh, sortRows, type SP } from "./table-tools";
import { cn } from "./ui";

type Groups = Awaited<ReturnType<typeof getProductSummary>>;
type Row = Groups[number]["rows"][number];

const COLS: Record<string, (r: Row) => string | number | null> = {
  title: (r) => r.title,
  bought: (r) => r.boughtAmount,
  sold: (r) => r.soldAmount,
  cost: (r) => r.soldCost,
  profit: (r) => r.profit,
  onhand: (r) => r.costLeft || r.onHand,
};

const dash = <span className="text-slate-300">—</span>;
const qty = (n: number, unit: string | null) => (
  <>
    {fmtQty(n)} <span className="text-xs text-slate-400">{unit}</span>
  </>
);

/**
 * ซื้อเข้า / ขายออก / ทุน / กำไร / คงเหลือ per item type (item + unit). Grouped by category by default; sorted
 * by a column it becomes one list. Filtered by ประเภท and ค้นหาคำ here (range and lot are applied by the query).
 */
export function TypeSummaryTable({ groups, sp, path }: { groups: Groups; sp: SP; path: string }) {
  const f = readFilters(sp);
  const q = f.q.toLowerCase();
  const keep = (r: Row) =>
    (!f.product || r.productId === f.product) && (!q || `${r.title} ${r.group} ${r.unitName ?? ""}`.toLowerCase().includes(q));
  const filtered = groups.map((g) => ({ ...g, rows: g.rows.filter(keep) })).filter((g) => g.rows.length);
  const all = filtered.flatMap((g) => g.rows);
  const sections = isSorted(sp) && COLS[String(sp.sort)] ? [{ name: "", rows: sortRows(all, sp, COLS) }] : filtered;
  const sum = all.reduce(
    (t, r) => ({ bought: t.bought + r.boughtAmount, sold: t.sold + r.soldAmount, cost: t.cost + r.soldCost, profit: t.profit + r.profit, left: t.left + r.costLeft }),
    { bought: 0, sold: 0, cost: 0, profit: 0, left: 0 },
  );
  const th = "px-3 py-2 font-medium";

  if (!all.length) return <p className="px-4 py-8 text-center text-sm text-slate-400">ไม่มีรายการตามตัวกรองนี้</p>;
  return (
    <table className="w-full min-w-[48rem] text-sm">
      <thead>
        <tr className="text-xs text-slate-500">
          <SortTh path={path} sp={sp} col="title" textCol className={cn(th, "pl-4 text-left")}>สินค้า (หน่วย)</SortTh>
          <SortTh path={path} sp={sp} col="bought" right className={cn(th, "text-right")}>ซื้อเข้า / ทุน</SortTh>
          <SortTh path={path} sp={sp} col="sold" right className={cn(th, "text-right")}>ขายออก</SortTh>
          <SortTh path={path} sp={sp} col="cost" right className={cn(th, "text-right")}>ทุนของที่ขาย</SortTh>
          <SortTh path={path} sp={sp} col="profit" right className={cn(th, "text-right")}>กำไร</SortTh>
          <SortTh path={path} sp={sp} col="onhand" right className={cn(th, "pr-4 text-right")}>คงเหลือ / ทุนคงเหลือ</SortTh>
        </tr>
      </thead>
      {sections.map((g) => (
        <tbody key={g.name || "sorted"} className="border-t border-slate-100">
          {g.name && (
            <tr>
              <td colSpan={6} className="bg-slate-50 px-4 py-1.5 text-xs font-semibold text-slate-600">{g.name}</td>
            </tr>
          )}
          {g.rows.map((r) => (
            <tr key={r.key} className="border-t border-slate-50">
              <td className="px-4 py-2 font-medium text-slate-800">
                {r.title} {r.unitName && <span className="text-xs font-normal text-slate-400">({r.unitName})</span>}
                {!g.name && <span className="block text-xs font-normal text-slate-400">{r.group}</span>}
              </td>
              <td className="px-3 py-2 text-right tabular-nums">
                {r.boughtQty || r.addedQty ? qty(r.boughtQty + r.addedQty, r.unitName) : dash}
                {r.boughtAmount > 0 && <span className="block text-xs text-slate-400">{fmtMoney(r.boughtAmount)}</span>}
              </td>
              <td className="px-3 py-2 text-right tabular-nums">
                {r.soldQty ? qty(r.soldQty, r.unitName) : dash}
                {r.soldAmount > 0 && <span className="block text-xs text-slate-400">{fmtMoney(r.soldAmount)}</span>}
              </td>
              <td className="px-3 py-2 text-right text-slate-600 tabular-nums">{r.soldQty ? fmtMoney(r.soldCost) : dash}</td>
              <td className={cn("px-3 py-2 text-right font-semibold tabular-nums", r.profit < 0 ? "text-accent-600" : r.profit > 0 ? "text-up" : "text-slate-400")}>
                {r.soldQty ? `${r.profit > 0 ? "+" : ""}${fmtMoney(r.profit)}` : dash}
              </td>
              <td className="px-4 py-2 text-right tabular-nums">
                <span className={cn("font-semibold", r.onHand > 0 ? "text-brand-700" : "text-slate-400")}>{fmtQty(r.onHand)}</span>{" "}
                <span className="text-xs text-slate-400">{r.unitName}</span>
                {r.costLeft > 0 && <span className="block text-xs text-slate-400">{fmtMoney(r.costLeft)}</span>}
              </td>
            </tr>
          ))}
        </tbody>
      ))}
      <tfoot className="border-t border-slate-200 bg-slate-50 font-semibold tabular-nums">
        <tr>
          <td className="px-4 py-2.5 text-slate-500">รวม {all.length} ประเภท</td>
          <td className="px-3 py-2.5 text-right">{fmtMoney(sum.bought)}</td>
          <td className="px-3 py-2.5 text-right">{fmtMoney(sum.sold)}</td>
          <td className="px-3 py-2.5 text-right">{fmtMoney(sum.cost)}</td>
          <td className={cn("px-3 py-2.5 text-right", sum.profit < 0 ? "text-accent-600" : "text-up")}>{fmtMoney(sum.profit)}</td>
          <td className="px-4 py-2.5 text-right">{fmtMoney(sum.left)}</td>
        </tr>
      </tfoot>
    </table>
  );
}
