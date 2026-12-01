import { sql } from "drizzle-orm";

/** List filters shared by the bills / sales / lots pages (see FilterBar). */
export type ListFilter = { from?: string | null; to?: string | null; product?: number | null; lot?: number | null };

/** A line (alias `t`) is this catalogue item: picked from the catalogue, or typed with the same name. */
export const isProductLine = (t: string, productId: number) =>
  sql`(${sql.raw(t)}.product_id = ${productId} or (${sql.raw(t)}.product_id is null and lower(regexp_replace(${sql.raw(t)}.title, '\\s+', '', 'g'))
       = (select lower(regexp_replace(p.title, '\\s+', '', 'g')) from products p where p.id = ${productId})))`;
