import { FileDown } from "lucide-react";
import Link from "next/link";
import { FilterBar, readFilters, SortTh, sortRows, type SP } from "@/components/table-tools";
import { TrendBadge } from "@/components/trend";
import { Card, PageHeader } from "@/components/ui";
import { getHistory } from "@/lib/queries";
import { getFilterOptions } from "@/lib/trade-queries";
import { fmtDate, fmtPrice } from "@/lib/trend";

export const metadata = { title: "ประวัติราคา" };

export default async function HistoryPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const f = readFilters(sp);
  const [list, options] = await Promise.all([getHistory(300, f), getFilterOptions()]);
  const rows = sortRows(list, sp, {
    date: (r) => r.changedAt,
    title: (r) => r.title,
    old: (r) => r.oldPrice,
    new: (r) => r.newPrice,
    change: (r) => (r.oldPrice ? (r.newPrice - r.oldPrice) / r.oldPrice : 0),
    by: (r) => r.changedBy ?? "",
  });
  return (
    <>
      <PageHeader
        title="ประวัติการปรับราคา"
        description="300 รายการล่าสุด"
        actions={
          <Link href="/publications" className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50">
            <FileDown className="size-4" /> ดาวน์โหลดเมนูที่เคย Publish
          </Link>
        }
      />
      <FilterBar path="/history" sp={sp} show={["q", "product", "date"]} products={options.products} placeholder="ชื่อสินค้า หมวด" />
      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs font-medium text-slate-500">
            <tr>
              <SortTh path="/history" sp={sp} col="date" className="hidden px-4 py-3 sm:table-cell">วันเวลา</SortTh>
              <SortTh path="/history" sp={sp} col="title" textCol className="px-3 py-3">สินค้า</SortTh>
              <SortTh path="/history" sp={sp} col="old" right className="hidden px-3 py-3 text-right md:table-cell">ราคาเดิม</SortTh>
              <SortTh path="/history" sp={sp} col="new" right className="px-3 py-3 text-right">ราคาใหม่</SortTh>
              <SortTh path="/history" sp={sp} col="change" className="px-3 py-3">เปลี่ยนแปลง</SortTh>
              <SortTh path="/history" sp={sp} col="by" textCol className="hidden px-4 py-3 lg:table-cell">โดย</SortTh>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 && (
              <tr><td colSpan={6} className="py-16 text-center text-slate-400">{f.q || f.product || f.from || f.to ? "ไม่พบรายการตามตัวกรอง" : "ยังไม่มีการปรับราคา"}</td></tr>
            )}
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50/70">
                <td className="hidden px-4 py-2.5 text-xs whitespace-nowrap text-slate-500 sm:table-cell">{fmtDate(r.changedAt)}</td>
                <td className="px-3 py-2.5">
                  <Link href={`/products/${r.productId}`} className="font-medium text-slate-800 hover:text-brand-600">{r.title}</Link>
                  <div className="text-xs text-slate-400">{r.mainName}{r.subName && ` › ${r.subName}`}</div>
                  <div className="text-xs text-slate-400 sm:hidden">{fmtDate(r.changedAt)}</div>
                </td>
                <td className="hidden px-3 py-2.5 text-right text-slate-400 tabular-nums md:table-cell">{fmtPrice(r.oldPrice)}</td>
                <td className="px-3 py-2.5 text-right font-semibold tabular-nums">
                  {fmtPrice(r.newPrice)} <span className="text-xs font-normal text-slate-400">{r.unitName ? `/${r.unitName}` : ""}</span>
                </td>
                <td className="px-3 py-2.5"><TrendBadge price={r.newPrice} prev={r.oldPrice} /></td>
                <td className="hidden px-4 py-2.5 text-xs text-slate-500 lg:table-cell">{r.changedBy ?? "ระบบ"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}
