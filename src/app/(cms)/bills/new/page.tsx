import { TradeForm } from "@/components/trade-form";
import { unitNames } from "@/lib/units";
import { bangkokToday } from "@/lib/bill";
import { emptyParty } from "@/lib/party";
import { getBillProducts, getSettings, getUnits } from "@/lib/queries";
import { getCustomers } from "@/lib/trade-queries";

export const metadata = { title: "รับซื้อเข้า" };

export default async function NewBillPage() {
  const [products, customers, settings, units] = await Promise.all([getBillProducts(), getCustomers(), getSettings(), getUnits()]);
  return (
    <>
      <TradeForm
        title="รับซื้อเข้า / ออกบิล"
        description="ทุกการรับซื้อได้เลข LOT อัตโนมัติ · ราคาดึงจากราคาล่าสุด แก้ไขได้ · ยังไม่ออกบิลก็บันทึกไว้ก่อนได้"
        mode="buy"
        products={products}
        customers={customers}
        units={unitNames(units)}
        settings={settings}
        initial={{ party: emptyParty(), date: bangkokToday(), paymentMethod: "cash", note: "", rows: [] }}
      />
    </>
  );
}
