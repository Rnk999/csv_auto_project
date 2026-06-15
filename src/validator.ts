// src/validator.ts
import { RawRow, CleanRow } from "./types";

export interface ValidationResult {
  valid: CleanRow[];
  errors: { row: number; raw: RawRow; reason: string }[];
}

export function validateAndClean(rows: RawRow[]): ValidationResult {
  const valid: CleanRow[] = [];
  const errors: { row: number; raw: RawRow; reason: string }[] = [];

  rows.forEach((raw, index) => {
    const rowNum = index + 2; // +2 เพราะ row 1 คือ header

    const orderId = Number(raw.ORDERNUMBER);
    const qty     = Number(raw.QUANTITYORDERED);
    const price   = Number(raw.PRICEEACH);

    // --- ตรวจสอบ numeric fields ---
    if (isNaN(orderId) || orderId <= 0) {
      errors.push({ row: rowNum, raw, reason: "Invalid ORDERNUMBER" });
      return;
    }
    if (isNaN(qty) || qty <= 0) {
      errors.push({ row: rowNum, raw, reason: "Invalid QUANTITYORDERED" });
      return;
    }
    if (isNaN(price) || price <= 0) {
      errors.push({ row: rowNum, raw, reason: "Invalid PRICEEACH" });
      return;
    }

    // --- ตรวจสอบ string fields ว่างหรือเปล่า ---
    const requiredStrings: (keyof RawRow)[] = [
      "STATUS", "PRODUCTLINE", "CUSTOMERNAME", "COUNTRY", "DEALSIZE",
    ];
    for (const field of requiredStrings) {
      if (!raw[field] || raw[field].trim() === "") {
        errors.push({ row: rowNum, raw, reason: `Missing ${field}` });
        return;
      }
    }

    // --- แปลง ORDERDATE เป็น Excel serial ---
    const orderDate = parseExcelDate(raw.ORDERDATE);
    if (orderDate === null) {
      errors.push({ row: rowNum, raw, reason: "Invalid ORDERDATE" });
      return;
    }

    valid.push({
      orderId,
      qty,
      price,
      orderDate,
      status:      raw.STATUS.trim(),
      productLine: raw.PRODUCTLINE.trim(),
      customer:    raw.CUSTOMERNAME.trim(),
      country:     raw.COUNTRY.trim(),
      dealSize:    raw.DEALSIZE.trim(),
      revenue:     qty * price,
    });
  });

  return { valid, errors };
}

// แปลง "M/D/YYYY H:MM" → Excel serial number
function parseExcelDate(raw: string): number | null {
  if (!raw || raw.trim() === "") return null;

  const date = new Date(raw.trim());
  if (isNaN(date.getTime())) return null;

  // Excel epoch เริ่มที่ 1 Jan 1900 (serial = 1)
  const excelEpoch = new Date(Date.UTC(1899, 11, 30));
  const msPerDay   = 86400000;
  return Math.round((date.getTime() - excelEpoch.getTime()) / msPerDay);
}