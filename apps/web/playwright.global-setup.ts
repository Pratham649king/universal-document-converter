import { execSync } from "node:child_process";
import path from "node:path";

export default function globalSetup() {
  const root = path.join(__dirname, "..", "..");
  if (!process.env.CI) {
    execSync("pnpm run build:packages", { cwd: root, stdio: "inherit" });
  }
  execSync("pnpm fixtures:pdf", { cwd: root, stdio: "inherit" });
  execSync("pnpm fixtures:images", { cwd: root, stdio: "inherit" });
}
