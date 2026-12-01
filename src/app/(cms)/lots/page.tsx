import Link from "next/link";
import { LotTable } from "@/components/lot-table";
import { FilterBar, readFilters, sortRows, type SP } from "@/components/table-tools";
import { Card, cn, PageHeader } from "@/components/ui";
import { fmtMoney } from "@/lib/bill";
import { getFilterOptions, getLots } from "@/lib/trade-queries";

export const metadata = { title: "LOT" };

const TABS = [
  { key: "open", label: "เปิดอยู่" },
  { key: "closed", label: "ปิดแล้ว" },
  { key: "all", label: "ทั้งหมด" },
] as const;

export default async function LotsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const tab = TABS.find((t) => t.key === sp.tab)?.key ?? "open";
  const f = readFilters(sp);
  const q = f.q;
  const [rows, options] = await Promise.all([getLots({ open: tab === "all" ? undefined : tab === "open", search: q, ...f }), getFilterOptions()]);
  const lots = sortRows(rows, sp, {
    lot: (l) => l.lotNo,
    cost: (l) => l.cost,
    sold: (l) => l.sold,
    remaining: (l) => l.remaining,
  });
  const keepQs = new URLSearchParams(
    Object.entries(sp).flatMap(([k, v]) => (k !== "tab" && typeof v === "string" && v ? [[k, v]] : [])),
  ).toString();
  const remaining = lots.reduce((s, l) => s + l.remaining, 0);
  return (
    <>
      <PageHeader title="LOT รับซื้อ" description="ทุกการรับซื้อคือ 1 LOT · ขายออกหักจากทุนของ LOT เป็นเงิน · ปิด LOT เมื่อแกะขายหมดแล้ว" />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="flex rounded-lg bg-white p-1 ring-1 ring-slate-200">
          {TABS.map((t) => (
            <Link
              key={t.key}
              href={`/lots?tab=${t.key}${keepQs ? `&${keepQs}` : ""}`}
              className={cn("rounded-md px-3 py-1.5 text-sm", tab === t.key ? "bg-ink-900 font-medium text-white" : "text-slate-600 hover:bg-slate-50")}
            >
              {t.label}
            </Link>
          ))}
        </div>
        <span className="ml-auto text-sm text-slate-500">
          ทุนคงเหลือรวม <b className="text-ink-900 tabular-nums">{fmtMoney(remaining)}</b> บาท
        </span>
      </div>
      <FilterBar path="/lots" sp={sp} show={["q", "product", "date"]} keep={["tab"]} products={options.products} placeholder="เลข LOT, note, ลูกค้า, รายการ" />
      <Card className="overflow-x-auto">
        <LotTable lots={lots} empty={q || f.from || f.to || f.product ? "ไม่พบ LOT ตามตัวกรอง" : "ยังไม่มี LOT"} sort={{ path: "/lots", sp }} />
      </Card>
    </>
  );
}
