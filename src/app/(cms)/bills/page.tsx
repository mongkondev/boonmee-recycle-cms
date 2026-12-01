import { Plus, ReceiptText } from "lucide-react";
import Link from "next/link";
import { FilterBar, readFilters, SortTh, sortRows, type SP } from "@/components/table-tools";
import { Card, PageHeader } from "@/components/ui";
import { getFilterOptions } from "@/lib/trade-queries";
import { fmtBillNo, fmtMoney, PAYMENT_LABEL } from "@/lib/bill";
import { getBills } from "@/lib/queries";
import { fmtDate } from "@/lib/trend";

export const metadata = { title: "บิลรับซื้อ" };

export default async function BillsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const f = readFilters(sp);
  const q = f.q;
  const [rows, options] = await Promise.all([getBills(q, 500, f), getFilterOptions()]);
  const bills = sortRows(rows, sp, {
    no: (b) => b.billNo,
    customer: (b) => b.customerName ?? "",
    date: (b) => b.billDate,
    pay: (b) => b.paymentMethod,
    total: (b) => b.total,
  });
  const sum = bills.reduce((s, b) => s + b.total, 0);
  return (
    <>
      <PageHeader
        title="รับซื้อเข้า / บิลเงินสด"
        description="ทุกรายการรับซื้อเข้าสต็อก · ออกบิล A5 ส่งลูกค้าเป็นรูปหรือ PDF ได้ทันทีหรือทีหลัง"
        actions={
          <Link href="/bills/new" className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white shadow-sm hover:bg-brand-600">
            <Plus className="size-4" /> รับซื้อ / สร้างบิล
          </Link>
        }
      />
      <FilterBar path="/bills" sp={sp} products={options.products} lots={options.lots} placeholder="เลขที่บิล เลข LOT ชื่อลูกค้า รายการ" />
      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs font-medium text-slate-500">
            <tr>
              <SortTh path="/bills" sp={sp} col="no" className="px-4 py-3">เลขที่</SortTh>
              <SortTh path="/bills" sp={sp} col="customer" textCol className="px-3 py-3">ลูกค้า</SortTh>
              <SortTh path="/bills" sp={sp} col="date" className="hidden px-3 py-3 md:table-cell">วันที่</SortTh>
              <SortTh path="/bills" sp={sp} col="pay" textCol className="hidden px-3 py-3 text-center sm:table-cell">การจ่าย</SortTh>
              <SortTh path="/bills" sp={sp} col="total" right className="px-4 py-3 text-right">รวม (บาท)</SortTh>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {bills.length === 0 && (
              <tr>
                <td colSpan={5} className="py-16 text-center text-slate-400">
                  <ReceiptText className="mx-auto mb-3 size-8" />
                  {q || f.from || f.to || f.product || f.lot ? "ไม่พบบิลตามตัวกรอง" : "ยังไม่มีรายการรับซื้อ"}
                </td>
              </tr>
            )}
            {bills.map((b) => (
              <tr key={b.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-2.5">
                  {b.billNo ? (
                    <Link href={`/bills/${b.id}`} className="font-semibold text-brand-700 tabular-nums hover:underline">{fmtBillNo(b.billNo)}</Link>
                  ) : (
                    <Link href={`/bills/${b.id}`} className="rounded-full bg-amber-50 px-2 py-0.5 text-xs whitespace-nowrap text-amber-700 ring-1 ring-amber-200">ยังไม่ออกบิล</Link>
                  )}
                </td>
                <td className="px-3 py-2.5">
                  <Link href={`/bills/${b.id}`} className="block">
                    <span className="font-medium text-slate-800">{b.customerName ?? "—"}</span>
                    <span className="block text-xs text-slate-400">
                      {b.lotNo} · {b.itemCount} รายการ<span className="md:hidden"> · {fmtDate(b.billDate)}</span>
                    </span>
                  </Link>
                </td>
                <td className="hidden px-3 py-2.5 text-xs whitespace-nowrap text-slate-500 md:table-cell">{fmtDate(b.billDate)}</td>
                <td className="hidden px-3 py-2.5 text-center sm:table-cell">
                  <span className={b.paymentMethod === "cash" ? "rounded-full bg-brand-50 px-2 py-0.5 text-xs text-brand-700" : "rounded-full bg-sky-50 px-2 py-0.5 text-xs text-sky-700"}>
                    {PAYMENT_LABEL[b.paymentMethod]}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-right font-semibold tabular-nums">{fmtMoney(b.total)}</td>
              </tr>
            ))}
          </tbody>
          {bills.length > 0 && (
            <tfoot className="border-t border-slate-200 bg-slate-50 text-sm">
              <tr>
                <td colSpan={2} className="px-4 py-3 text-slate-500 md:hidden">{bills.length} บิล</td>
                <td colSpan={4} className="hidden px-4 py-3 text-slate-500 md:table-cell">{bills.length} บิล{q && ` (ค้นหา "${q}")`}</td>
                <td className="px-4 py-3 text-right font-bold tabular-nums">{fmtMoney(sum)}</td>
              </tr>
            </tfoot>
          )}
        </table>
      </Card>
    </>
  );
}
