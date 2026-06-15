export interface RawRow {
  ORDERNUMBER: string
  QUANTITYORDERED: string
  PRICEEACH: string
  ORDERDATE: string
  STATUS: string
  PRODUCTLINE: string
  CUSTOMERNAME: string
  COUNTRY: string
  DEALSIZE: string
}

export interface CleanRow {
  orderId: number
  qty: number
  price: number
  orderDate: number       // เก็บเป็น Excel serial (ตาม choice B)
  status: string
  productLine: string
  customer: string
  country: string
  dealSize: string
  revenue: number         // qty × price
}

export interface GroupStat {
  revenue: number
  orders: number
}

export interface CustomerStat {
  name: string
  revenue: number
  orders: number
}

export interface Summary {
  totalRevenue: number
  totalOrders: number
  byProductLine: Record<string, GroupStat>
  byCountry: Record<string, GroupStat>
  byStatus: Record<string, GroupStat>
  byDealSize: Record<string, GroupStat>
  topCustomers: CustomerStat[]
}