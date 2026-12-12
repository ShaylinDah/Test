// Reads the filled-in member sheet and writes lib/crm/sheet-data.json for the preview.
// Usage: npm run import-members -- path/to/AISC-Member-Import-Sheet.xlsx
// Passwords are stored as SHA-256 hashes, not as typed. This is still a demo, not real security.
import ExcelJS from "exceljs";
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";

const file = process.argv[2];
if (!file) { console.error("Give the path to the filled-in .xlsx"); process.exit(1); }

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(file);
const ws = wb.getWorksheet("Members");
if (!ws) { console.error('No "Members" sheet found'); process.exit(1); }

const text = (v) => {
  if (v == null) return "";
  if (v instanceof Date) return `${String(v.getUTCDate()).padStart(2, "0")}/${String(v.getUTCMonth() + 1).padStart(2, "0")}/${v.getUTCFullYear()}`;
  if (typeof v === "object") {
    if ("formula" in v || "sharedFormula" in v) return v.result == null ? "" : text(v.result);
    if ("richText" in v) return v.richText.map((t) => t.text).join("");
    if ("text" in v) return String(v.text);
  }
  return String(v).trim();
};
const clean = (s) => s.trim().toLowerCase().replace(/(^|[\s\-'.])\p{L}/gu, (m) => m.toUpperCase()).replace(/[\s\-'.]/g, "");

const headers = [];
ws.getRow(1).eachCell({ includeEmpty: true }, (c, i) => { headers[i] = text(c.value); });
const rows = [];
const accounts = [];
const problems = [];
ws.eachRow((row, r) => {
  if (r === 1) return;
  const rec = {};
  headers.forEach((h, i) => { if (h) rec[h] = text(row.getCell(i).value); });
  if (!rec["First name"] || !rec["Last name"]) return;
  // Recompute the username the same way the sheet does, in case the formula result wasn't saved.
  rec["Username"] = rec["Username"] || clean(rec["First name"]) + clean(rec["Last name"]).slice(0, 3) + String(r - 1).padStart(3, "0");
  const pw = rec["Password"];
  delete rec["Password"];
  if (pw) accounts.push({ username: rec["Username"], hash: createHash("sha256").update(pw).digest("hex") });
  else problems.push(`${rec["Username"]} has no password, so they can't sign in`);
  if (!rec["Login role"]) problems.push(`${rec["Username"]} has no Login role`);
  rows.push(rec);
});
writeFileSync(new URL("../lib/crm/sheet-data.json", import.meta.url), JSON.stringify({ importedAt: new Date().toISOString(), rows, accounts }, null, 1));
console.log(`Imported ${rows.length} members, ${accounts.length} with a password.`);
problems.forEach((p) => console.log("  - " + p));
