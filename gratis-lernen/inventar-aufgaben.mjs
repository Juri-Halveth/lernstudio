import { MAX, parseU64, transfer } from "./inventar-regel.mjs";

export const inventoryCases = [
  ["7", "5", "3"],
  ["2", "8", "3"],
  ["5", String(MAX), "1"],
  ["4", "8", "0"]
];

export function validInventoryReceipt(value) {
  const rows = value?.cases;
  if (!Array.isArray(rows) || rows.length !== inventoryCases.length ||
      Object.keys(value).length !== 1 || Object.keys(rows).length !== rows.length) return false;
  return inventoryCases.every(([a, b, amount], index) => {
    const row = rows[index];
    if (!row || Object.keys(row).sort().join() !== "a,amount,b,predictedAccepted,predictedB" ||
        row.a !== a || row.b !== b || row.amount !== amount) return false;
    const expected = transfer(parseU64(a), parseU64(b), parseU64(amount));
    return row.predictedAccepted === expected.accepted && row.predictedB === String(expected.b);
  });
}
