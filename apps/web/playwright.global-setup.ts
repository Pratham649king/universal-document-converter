import { execSync } from "node:child_process";
import path from "node:path";

export default function globalSetup() {
  const root = path.join(__dirname, "..", "..");
  execSync("pnpm fixtures:pdf", { cwd: root, stdio: "inherit" });
  execSync("pnpm fixtures:images", { cwd: root, stdio: "inherit" });
}
