import { readFileSync } from "fs";
import { parse } from "csv-parse/sync";
import { RawRow } from "./types";

export function readCSV(filePath: string): RawRow[] {
  const content = readFileSync(filePath, "utf-8");

  return parse(content, {
    columns: true,          // ใช้ row แรกเป็น header
    skip_empty_lines: true,
    trim: true,
  }) as RawRow[];
}