import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const WEB_SRC = path.join(__dirname, "..", "..");

function walk(dir: string, acc: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) {
      if (name === "node_modules") continue;
      walk(full, acc);
    } else if (/\.(ts|tsx)$/.test(name) && !/\.test\.(ts|tsx)$/.test(name)) {
      acc.push(full);
    }
  }
  return acc;
}

describe("client bundle secret audit", () => {
  it("does not reference service role env or keys in web source", () => {
    const forbidden = [
      /SUPABASE_SERVICE_ROLE/i,
      /service_role/i,
      /NEXT_PUBLIC_.*SERVICE/i,
    ];
    const files = walk(WEB_SRC);
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      for (const pattern of forbidden) {
        expect(text, `${path.relative(WEB_SRC, file)}`).not.toMatch(pattern);
      }
    }
  });
});
