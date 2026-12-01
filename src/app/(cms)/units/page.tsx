import { Card, PageHeader } from "@/components/ui";
import { getUnits } from "@/lib/queries";
import { isWeight, UNITS } from "@/lib/units";

export const metadata = { title: "หน่วย" };

export default async function UnitsPage() {
  const units = await getUnits();
  const current = UNITS.map((name) => units.find((u) => u.name === name)).filter((u) => !!u);
  const legacy = units.filter((u) => !(UNITS as readonly string[]).includes(u.name));
  return (
    <>
      <PageHeader
        title="หน่วยนับ"
        description="รายการใหม่ใช้ 3 หน่วย · กก. ใส่ทศนิยมได้ 2 ตำแหน่ง และตอนขายตัดน้ำหนักจาก LOT เก่าก่อน (FIFO) ให้อัตโนมัติ · ชิ้น / เครื่อง เป็นจำนวนเต็ม"
      />
      <Card className="max-w-xl divide-y divide-slate-100">
        {current.map((u) => (
          <div key={u.id} className="flex items-center justify-between px-4 py-3 text-sm">
            <span className="font-medium text-ink-900">{u.name}</span>
            <span className="text-xs text-slate-500">
              {isWeight(u.name) ? "น้ำหนัก · ทศนิยม 2 ตำแหน่ง" : "จำนวนเต็ม"} · ใช้กับ {u.productCount} สินค้า
            </span>
          </div>
        ))}
      </Card>
      {legacy.length > 0 && (
        <Card className="mt-4 max-w-xl p-4 text-sm text-slate-500">
          <div className="mb-1 font-medium text-slate-700">หน่วยเดิม (เก็บไว้กับข้อมูลเก่า ไม่มีให้เลือกในรายการใหม่)</div>
          {legacy.map((u) => `${u.name} (${u.productCount} สินค้า)`).join(" · ")}
        </Card>
      )}
    </>
  );
}
