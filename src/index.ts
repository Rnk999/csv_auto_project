// src/index.ts
import { join } from "path";
import { readCSV }            from "./reader";
import { validateAndClean }   from "./validator";
import { transform }          from "./transformer";
import { writeOutput }        from "./writer";
import type { Summary } from "./types";

const INPUT_PATH  = join(__dirname, "../input/data.csv");
const OUTPUT_DIR  = join(__dirname, "../output");

function main(): void {
  console.log("🚀 Starting CSV pipeline...\n");

  try {
    // STEP 1 — อ่าน CSV
    const rawRows = readCSV(INPUT_PATH);
    console.log(`📂 Loaded: ${rawRows.length} rows`);

    // STEP 2 — validate + clean
    const validation = validateAndClean(rawRows);
    console.log(`✅ Valid:  ${validation.valid.length} rows`);
    console.log(`❌ Errors: ${validation.errors.length} rows\n`);

    // STEP 3 — transform → summary
    const summary = transform(validation.valid);

    // STEP 4 — เขียน output files
    writeOutput(summary, validation, OUTPUT_DIR);

    // STEP 5 — แสดงผลสรุป
    printSummary(summary);

  } catch (err) {
    console.error("💥 Pipeline failed:", err);
    process.exit(1);
  }
}

function printSummary(summary: Summary): void {
  console.log("\n========== SUMMARY ==========");
  console.log(`💰 Total Revenue : $${summary.totalRevenue.toLocaleString()}`);
  console.log(`📦 Total Orders  : ${summary.totalOrders}`);

  console.log("\n📊 By Product Line:");
  for (const [line, stat] of Object.entries(summary.byProductLine)) {
    console.log(`   ${line.padEnd(20)} $${stat.revenue.toLocaleString()} (${stat.orders} orders)`);
  }

  console.log("\n🌍 By Country (Top 5):");
  const top5Countries = Object.entries(summary.byCountry)
    .sort((a, b) => b[1].revenue - a[1].revenue)
    .slice(0, 5);
  for (const [country, stat] of top5Countries) {
    console.log(`   ${country.padEnd(20)} $${stat.revenue.toLocaleString()} (${stat.orders} orders)`);
  }

  console.log("\n🏆 Top 3 Customers:");
  summary.topCustomers.slice(0, 3).forEach((c, i) => {
    console.log(`   ${i + 1}. ${c.name.padEnd(30)} $${c.revenue.toLocaleString()}`);
  });

  console.log("\n==============================\n");
}

main();
