import { HandCoins, Plus } from "lucide-react";
import Link from "next/link";
import { FilterBar, readFilters, SortTh, sortRows, type SP } from "@/components/table-tools";
import { Card, PageHeader } from "@/components/ui";
import { fmtMoney, fmtSaleNo, PAYMENT_LABEL } from "@/lib/bill";
import { getFilterOptions, getSales } from "@/lib/trade-queries";
import { fmtDate } from "@/lib/trend";

export const metadata = { title: "ขายออก" };

export default async function SalesPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const f = readFilters(sp);
  const q = f.q;
  const [rows, options] = await Promise.all([getSales(q, 500, f), getFilterOptions()]);
  const sales = sortRows(rows, sp, {
    no: (s) => s.id,
    buyer: (s) => s.buyerName ?? "",
    date: (s) => s.saleDate,
    pay: (s) => s.paymentMethod,
    total: (s) => s.total,
  });
  const sum = sales.reduce((s, b) => s + b.total, 0);
  return (
    <>
      <PageHeader
        title="ขายออก / รายรับ"
        description="ใบขาย A5 ส่งผู้ซื้อได้ · ขายตามประเภทสินค้า ตัดจาก LOT เก่าก่อน (FIFO)"
        actions={
          <Link href="/sales/new" className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white shadow-sm hover:bg-brand-600">
            <Plus className="size-4" /> บันทึกขายออก
          </Link>
        }
      />

      <FilterBar path="/sales" sp={sp} products={options.products} lots={options.lots} placeholder="เลขที่ ผู้ซื้อ รายการ เลข LOT" />
      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs font-medium text-slate-500">
            <tr>
              <SortTh path="/sales" sp={sp} col="no" className="px-4 py-3">เลขที่</SortTh>
              <SortTh path="/sales" sp={sp} col="buyer" textCol className="px-3 py-3">ผู้ซื้อ</SortTh>
              <SortTh path="/sales" sp={sp} col="date" className="hidden px-3 py-3 md:table-cell">วันที่</SortTh>
              <SortTh path="/sales" sp={sp} col="pay" textCol className="hidden px-3 py-3 text-center sm:table-cell">รับเงิน</SortTh>
              <SortTh path="/sales" sp={sp} col="total" right className="px-4 py-3 text-right">รวม (บาท)</SortTh>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sales.length === 0 && (
              <tr>
                <td colSpan={5} className="py-16 text-center text-slate-400">
                  <HandCoins className="mx-auto mb-3 size-8" />
                  {q || f.from || f.to || f.product || f.lot ? "ไม่พบรายการตามตัวกรอง" : "ยังไม่มีรายการขาย"}
                </td>
              </tr>
            )}
            {sales.map((s) => (
              <tr key={s.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-2.5">
                  <Link href={`/sales/${s.id}`} className="font-semibold text-brand-700 tabular-nums hover:underline">{fmtSaleNo(s.id)}</Link>
                </td>
                <td className="px-3 py-2.5">
                  <Link href={`/sales/${s.id}`} className="block">
                    <span className="font-medium text-slate-800">{s.buyerName ?? "—"}</span>
                    <span className="block text-xs text-slate-400">
                      {s.itemCount} รายการ{s.lots && ` · ${s.lots}`}<span className="md:hidden"> · {fmtDate(s.saleDate)}</span>
                    </span>
                  </Link>
                </td>
                <td className="hidden px-3 py-2.5 text-xs whitespace-nowrap text-slate-500 md:table-cell">{fmtDate(s.saleDate)}</td>
                <td className="hidden px-3 py-2.5 text-center sm:table-cell">
                  <span className={s.paymentMethod === "cash" ? "rounded-full bg-brand-50 px-2 py-0.5 text-xs text-brand-700" : "rounded-full bg-sky-50 px-2 py-0.5 text-xs text-sky-700"}>
                    {PAYMENT_LABEL[s.paymentMethod]}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-right font-semibold tabular-nums">{fmtMoney(s.total)}</td>
              </tr>
            ))}
          </tbody>
          {sales.length > 0 && (
            <tfoot className="border-t border-slate-200 bg-slate-50 text-sm">
              <tr>
                <td colSpan={2} className="px-4 py-3 text-slate-500 md:hidden">{sales.length} รายการ</td>
                <td colSpan={4} className="hidden px-4 py-3 text-slate-500 md:table-cell">{sales.length} รายการ</td>
                <td className="px-4 py-3 text-right font-bold tabular-nums">{fmtMoney(sum)}</td>
              </tr>
            </tfoot>
          )}
        </table>
      </Card>
    </>
  );
}
