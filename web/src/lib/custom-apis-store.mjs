import fs from "node:fs";
import path from "node:path";
import { careerOpsRoot } from "@/lib/career-ops";
const FILE = ".devzard/custom-apis.json";
function filePath() { return path.join(careerOpsRoot(), FILE); }
export function readCustomApis() {
  try { return JSON.parse(fs.readFileSync(filePath(), "utf8")); } catch { return { apis: [] }; }
}
export function listCustomApis() {
  const data = readCustomApis();
  return Array.isArray(data.apis) ? data.apis : [];
}
export function writeCustomApis(apis) {
  const p = filePath();
  fs.mkdirSync(path.dirname(p), { recursive: true });
  const data = { apis, updatedAt: new Date().toISOString() };
  fs.writeFileSync(p, JSON.stringify(data, null, 2) + "\n", "utf8");
  return data;
}
export function upsertCustomApi(entry) {
  const list = listCustomApis();
  const idx = list.findIndex(a => a.id === entry.id);
  if (idx >= 0) list[idx] = { ...list[idx], ...entry, updatedAt: new Date().toISOString() };
  else list.push({ ...entry, createdAt: new Date().toISOString() });
  writeCustomApis(list);
  return list;
}
export function deleteCustomApi(id) {
  const list = listCustomApis().filter(a => a.id !== id);
  writeCustomApis(list);
  return list;
}
