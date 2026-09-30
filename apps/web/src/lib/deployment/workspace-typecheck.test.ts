import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const repoRoot = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
  "..",
  "..",
  "..",
);
const packagesDir = join(repoRoot, "packages");

describe("workspace typecheck preparation", () => {
  it("root typecheck builds all library packages before recursive typecheck", () => {
    const rootPkg = JSON.parse(
      readFileSync(join(repoRoot, "package.json"), "utf8"),
    ) as { scripts: { typecheck: string } };
    const script = rootPkg.scripts.typecheck;
    expect(script).toContain('./packages/*');
    expect(script).toContain("run build");
    expect(script).toContain("run typecheck");
    expect(script).not.toMatch(/@udc\/account-core run build/);
  });

  it("every package with dist exports defines a build script", () => {
    for (const name of readdirSync(packagesDir)) {
      const pkgPath = join(packagesDir, name, "package.json");
      const pkg = JSON.parse(readFileSync(pkgPath, "utf8")) as {
        exports?: Record<string, { types?: string }>;
        scripts?: { build?: string };
      };
      const typesPath = pkg.exports?.["."]?.types ?? "";
      if (typesPath.includes("/dist/")) {
        expect(pkg.scripts?.build, `${name} needs build script`).toBeTruthy();
      }
    }
  });
});
