"use client";
import type { Field } from "./schema";
import type { Member } from "./types";

// Builds a real .xlsx in the browser, with the same headers as the import sheet.
export async function downloadMembers(members: Member[], fields: Field[], name = "AISC-members") {
  const ExcelJS = (await import("exceljs")).default;
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Members", { views: [{ state: "frozen", ySplit: 1, xSplit: 3 }] });
  const cols = fields.filter((f) => f.key !== "password");
  ws.columns = cols.map((f) => ({ header: f.header, key: f.key, width: Math.max(12, Math.min(30, f.header.length + 4)) }));
  for (const m of members) ws.addRow(Object.fromEntries(cols.map((f) => [f.key, m.f[f.key] ?? ""])));
  const head = ws.getRow(1);
  head.font = { bold: true, color: { argb: "FFFFFFFF" } };
  head.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0B4A2B" } };
  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: cols.length } };
  await save(wb, name);
}

export async function downloadTable(sheet: string, headers: string[], rows: (string | number)[][], name: string) {
  const ExcelJS = (await import("exceljs")).default;
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(sheet);
  ws.addRow(headers).font = { bold: true };
  rows.forEach((r) => ws.addRow(r));
  ws.columns.forEach((c) => (c.width = 20));
  await save(wb, name);
}

async function save(wb: import("exceljs").Workbook, name: string) {
  const buf = await wb.xlsx.writeBuffer();
  const url = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${name}-${new Date().toISOString().slice(0, 10)}.xlsx`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

const text = (v: unknown): string => {
  if (v == null) return "";
  if (v instanceof Date) return `${String(v.getUTCDate()).padStart(2, "0")}/${String(v.getUTCMonth() + 1).padStart(2, "0")}/${v.getUTCFullYear()}`;
  if (typeof v === "object") {
    const o = v as Record<string, unknown>;
    if ("formula" in o || "sharedFormula" in o) return o.result == null ? "" : text(o.result);
    if ("richText" in o) return (o.richText as { text: string }[]).map((t) => t.text).join("");
    if ("text" in o) return String(o.text);
  }
  return String(v).trim();
};

// Reads the "Members" sheet (or the first sheet) of an uploaded workbook into rows keyed by header.
export async function readMembersFile(file: File): Promise<Record<string, string>[]> {
  const ExcelJS = (await import("exceljs")).default;
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await file.arrayBuffer());
  const ws = wb.getWorksheet("Members") ?? wb.worksheets[0];
  const headers: string[] = [];
  ws.getRow(1).eachCell({ includeEmpty: true }, (c, i) => { headers[i] = text(c.value); });
  const rows: Record<string, string>[] = [];
  ws.eachRow((row, r) => {
    if (r === 1) return;
    const rec: Record<string, string> = {};
    headers.forEach((h, i) => { if (h) rec[h] = text(row.getCell(i).value); });
    if (rec["First name"] && rec["Last name"]) {
      if (!rec["Username"]) {
        const clean = (s: string) => s.trim().toLowerCase().replace(/(^|[\s\-'.])\p{L}/gu, (m) => m.toUpperCase()).replace(/[\s\-'.]/g, "");
        rec["Username"] = clean(rec["First name"]) + clean(rec["Last name"]).slice(0, 3) + String(r - 1).padStart(3, "0");
      }
      rows.push(rec);
    }
  });
  return rows;
}
