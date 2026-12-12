import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import pool from "./db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const schemaCandidates = [
  path.resolve(__dirname, "../../../database/schema.sql"),
  path.resolve(__dirname, "../../database/schema.sql")
];
const schemaPath = schemaCandidates.find((p) => fs.existsSync(p)) || schemaCandidates[0];
const outPath = path.resolve(path.dirname(schemaPath), "kairoedge_ojt.sql");

function sqlEscape(val) {
  if (val === null || val === undefined) return "NULL";
  if (typeof val === "number" || typeof val === "bigint") return String(val);
  if (typeof val === "boolean") return val ? "1" : "0";
  if (val instanceof Date) {
    return `'${val.toISOString().slice(0, 19).replace("T", " ")}'`;
  }
  if (typeof val === "object") {
    return `'${JSON.stringify(val).replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`;
  }
  return `'${String(val).replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/\n/g, "\\n").replace(/\r/g, "\\r")}'`;
}

async function runExport() {
  const schemaSql = fs.readFileSync(schemaPath, "utf8");
  const tables = [
    "admins",
    "ojt_domains",
    "ojt_fee_plans",
    "ojt_batches",
    "colleges",
    "ojt_registrations",
    "college_partnerships",
    "ojt_certificates",
    "site_settings"
  ];

  const chunks = [
    schemaSql.trim(),
    "",
    "-- ============================================================================",
    "-- SEEDED & CURRENT DATA DUMP",
    "-- ============================================================================",
    "SET FOREIGN_KEY_CHECKS = 0;",
    ""
  ];

  for (const table of tables) {
    const [rows] = await pool.query(`SELECT * FROM \`${table}\``);
    if (!rows.length) continue;
    const cols = Object.keys(rows[0]).map((c) => `\`${c}\``).join(", ");
    chunks.push(`-- Table: ${table} (${rows.length} rows)`);
    chunks.push(`TRUNCATE TABLE \`${table}\`;`);
    for (const row of rows) {
      const vals = Object.values(row).map(sqlEscape).join(", ");
      chunks.push(`INSERT INTO \`${table}\` (${cols}) VALUES (${vals});`);
    }
    chunks.push("");
  }

  chunks.push("SET FOREIGN_KEY_CHECKS = 1;");
  fs.writeFileSync(outPath, chunks.join("\n"), "utf8");
  console.log(`Exported full MySQL dump to ${outPath}`);
  await pool.end();
}

runExport().catch((err) => {
  console.error("Export failed:", err.message);
  process.exit(1);
});
