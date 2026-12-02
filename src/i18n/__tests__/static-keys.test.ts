import fs from "fs";
import path from "path";

import en from "../locales/en.json";

const SRC_DIR = path.join(__dirname, "../..");
const PLURAL_SUFFIXES = ["_zero", "_one", "_two", "_few", "_many", "_other"];

function sourceFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory())
      return entry.name === "__tests__" ? [] : sourceFiles(full);
    return /\.tsx?$/.test(entry.name) ? [full] : [];
  });
}

function hasKey(key: string): boolean {
  let node: unknown = en;
  for (const part of key.split(".")) {
    if (typeof node !== "object" || node === null || !(part in node))
      return false;
    node = (node as Record<string, unknown>)[part];
  }
  return true;
}

describe("static translation keys", () => {
  it("resolve to an English string", () => {
    const missing = sourceFiles(SRC_DIR).flatMap((file) => {
      const source = fs.readFileSync(file, "utf8");
      return [...source.matchAll(/\bt\(\s*"([\w]+(?:\.[\w]+)+)"/g)]
        .map((match) => match[1])
        .filter(
          (key) =>
            !hasKey(key) &&
            !PLURAL_SUFFIXES.some((suffix) => hasKey(key + suffix)),
        )
        .map((key) => `${path.relative(SRC_DIR, file)}: ${key}`);
    });

    expect(missing).toEqual([]);
  });
});
