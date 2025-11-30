import fs from "fs";
import path from "path";

const DATA_FILE = path.resolve(__dirname, "..", "data", "submissions.json");

export function readAll() {
  try {
    const raw = fs.readFileSync(DATA_FILE, "utf-8");
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}

export function writeAll(arr: any[]) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(arr, null, 2), "utf-8");
  } catch (e) {
    
    console.error("Failed to write submissions.json", e);
  }
}

export default { readAll, writeAll };
