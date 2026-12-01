/** Main units: weight in kilograms (2 decimals), pieces and machines (whole numbers). Older units stay usable. */
export const KG = "กก.";
export const UNITS = [KG, "ชิ้น", "เครื่อง"] as const;

/** Weighed items are sold first-in-first-out by weight; no lot is picked. */
export const isWeight = (unit: string | null | undefined) => (unit ?? "").trim() === KG;

/** Decimal places a quantity may have in this unit (legacy free-text units keep 3). */
export const qtyDecimals = (unit: string | null | undefined) => (isWeight(unit) ? 2 : (UNITS as readonly string[]).includes((unit ?? "").trim()) ? 0 : 3);


/** Unit names for dropdowns: the three main units first, then the shop's other units (still in use). */
export const unitNames = (units: { name: string }[]) => [
  ...UNITS,
  ...units.map((u) => u.name).filter((n) => !(UNITS as readonly string[]).includes(n)),
];
