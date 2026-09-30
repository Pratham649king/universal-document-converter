/**
 * Loads optional repo-root `.env.rls-test.local` for live RLS tests (gitignored).
 * Does not log values. Existing process.env wins over file.
 */
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadEnvFile } from "./src/load-env-file";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
loadEnvFile(join(root, ".env.rls-test.local"));
