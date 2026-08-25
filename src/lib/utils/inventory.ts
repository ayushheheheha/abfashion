import { StockStatusType } from "@/types/database";

/**
 * Standard ABFASHION inventory threshold strategy:
 * - 0 units: OUT_OF_STOCK
 * - 1 to 3 units: LOW_STOCK
 * - >3 units: IN_STOCK
 */
export function deriveStockStatus(totalStock: number): StockStatusType {
  if (totalStock <= 0) return "OUT_OF_STOCK";
  if (totalStock <= 3) return "LOW_STOCK";
  return "IN_STOCK";
}
