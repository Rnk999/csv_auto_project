// src/writer.ts
import { writeFileSync, mkdirSync } from "fs";
import { join } from "path";
import { Summary } from "./types";
import { ValidationResult } from "./validator";

export function writeOutput(
  summary: Summary,
  validation: ValidationResult,
  outputDir: string
): void {
  // สร้าง folder ถ้ายังไม่มี
  mkdirSync(outputDir, { recursive: true });

  // --- เขียน summary.json ---
  const summaryPath = join(outputDir, "summary.json");
  writeFileSync(summaryPath, JSON.stringify(summary, null, 2), "utf-8");

  // --- เขียน errors.json ---
  const errorsPath = join(outputDir, "errors.json");
  const errorsOutput = {
    totalErrors: validation.errors.length,
    rows: validation.errors,
  };
  writeFileSync(errorsPath, JSON.stringify(errorsOutput, null, 2), "utf-8");

  console.log(`✅ summary.json → ${summaryPath}`);
  console.log(`✅ errors.json  → ${errorsPath}`);
}