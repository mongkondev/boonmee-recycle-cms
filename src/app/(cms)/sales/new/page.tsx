import { TradeForm } from "@/components/trade-form";
import { unitNames } from "@/lib/units";
import { bangkokToday } from "@/lib/bill";
import { emptyParty } from "@/lib/party";
import { getSettings, getUnits } from "@/lib/queries";
import { getCustomers, getSellProducts, getSourceOptions, getStockSources } from "@/lib/trade-queries";

export const metadata = { title: "ขายออก" };

export default async function NewSalePage() {
  const [products, sources, stock, customers, settings, units] = await Promise.all([
    getSellProducts(),
    getSourceOptions(),
    getStockSources(),
    getCustomers(),
    getSettings(),
    getUnits(),
  ]);
  return (
    <>
      <TradeForm
        title="ขายออก / รายรับ"
        description="ขายตามประเภทสินค้า: เลือกสินค้า กรอกจำนวน แล้วระบบตัดจาก LOT เก่าก่อน (FIFO) และบอกว่าตัดจาก LOT ไหนบ้าง"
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
          rows: [],
        }}
      />
    </>
  );
}
