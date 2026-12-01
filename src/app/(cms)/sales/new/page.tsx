import { TradeForm } from "@/components/trade-form";
import { unitNames } from "@/lib/units";
import { bangkokToday } from "@/lib/bill";
import { emptyParty } from "@/lib/party";
import { getSettings, getUnits } from "@/lib/queries";
import { getCustomers, getSellProducts, getSourceOptions, getStockSources } from "@/lib/trade-queries";

export const metadata = { title: "ขายออก" };

export default async function NewSalePage({ searchParams }: { searchParams: Promise<{ lot?: string }> }) {
  const [products, sources, stock, customers, settings, sp, units] = await Promise.all([
    getSellProducts(),
    getSourceOptions(),
    getStockSources(),
    getCustomers(),
   
    getSettings(),
    searchParams,
    getUnits(),
  ]);
  // opened from a lot page: start the first line on that lot
  const first = sp.lot ? sources.find((s) => String(s.lotId) === sp.lot) : undefined;
  return (
    <>
      <TradeForm
        title="ขายออก / รายรับ"
        description="เลือกสินค้า กรอกจำนวน แล้วระบบบอกว่าตัดจาก LOT ไหนบ้าง (LOT เก่าก่อน · FIFO) · สินค้าหน่วย กก. ตัดอัตโนมัติ ส่วน ชิ้น/เครื่อง เลือก LOT เองได้"
        mode="sell"
        products={products}
        sources={sources}
        stock={stock}
        customers={customers}
        units={unitNames(units)}
        settings={settings}
        initial={{
          party: emptyParty(),
          date: bangkokToday(),
          paymentMethod: "cash",
          note: "",
          rows: first ? [{ lotId: first.lotId, sourceItemId: sources.filter((s) => s.lotId === first.lotId).length === 1 ? first.id : null, productId: null, title: "", unitName: "", qty: "", unitPrice: "" }] : [],
        }}
      />
    </>
  );
}
