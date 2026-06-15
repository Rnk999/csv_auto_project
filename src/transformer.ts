// src/transformer.ts
import { CleanRow, Summary, GroupStat, CustomerStat } from "./types";

export function transform(rows: CleanRow[]): Summary {
  const byProductLine: Record<string, GroupStat> = {};
  const byCountry:     Record<string, GroupStat> = {};
  const byStatus:      Record<string, GroupStat> = {};
  const byDealSize:    Record<string, GroupStat> = {};
  const byCustomer:    Record<string, GroupStat & { name: string }> = {};

  let totalRevenue = 0;
  let totalOrders  = 0;

  for (const row of rows) {
    totalRevenue += row.revenue;
    totalOrders  += 1;

    accumulate(byProductLine, row.productLine, row.revenue);
    accumulate(byCountry,     row.country,     row.revenue);
    accumulate(byStatus,      row.status,      row.revenue);
    accumulate(byDealSize,    row.dealSize,    row.revenue);

    // --- customer ต้องเก็บ name ด้วย ---
    if (!byCustomer[row.customer]) {
      byCustomer[row.customer] = { name: row.customer, revenue: 0, orders: 0 };
    }
    byCustomer[row.customer].revenue += row.revenue;
    byCustomer[row.customer].orders  += 1;
  }

  const topCustomers: CustomerStat[] = Object.values(byCustomer)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 10);

  return {
    totalRevenue: round2(totalRevenue),
    totalOrders,
    byProductLine: roundGroup(byProductLine),
    byCountry:     roundGroup(byCountry),
    byStatus:      roundGroup(byStatus),
    byDealSize:    roundGroup(byDealSize),
    topCustomers:  topCustomers.map(c => ({ ...c, revenue: round2(c.revenue) })),
  };
}

// --- helpers ---

function accumulate(
  group: Record<string, GroupStat>,
  key: string,
  revenue: number
): void {
  if (!group[key]) {
    group[key] = { revenue: 0, orders: 0 };
  }
  group[key].revenue += revenue;
  group[key].orders  += 1;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function roundGroup(group: Record<string, GroupStat>): Record<string, GroupStat> {
  const result: Record<string, GroupStat> = {};
  for (const [key, stat] of Object.entries(group)) {
    result[key] = { revenue: round2(stat.revenue), orders: stat.orders };
  }
  return result;
}