import { randomBytes } from "node:crypto";
import { existsSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const envPath = resolve(process.cwd(), ".env");
if (existsSync(envPath)) {
  throw new Error(".env already exists; refusing to overwrite local configuration.");
}

const password = randomBytes(24).toString("hex");
const secret = randomBytes(32).toString("base64url");
const databaseUrl = `postgresql://hanyu_master:${password}@localhost:15433/hanyu_master?schema=public`;
const values = [
  `AUTH_SECRET=${secret}`,
  "AUTH_TRUST_HOST=true",
  `DATABASE_URL=${databaseUrl}`,
  "POSTGRES_DB=hanyu_master",
  "POSTGRES_USER=hanyu_master",
  `POSTGRES_PASSWORD=${password}`,
  "POSTGRES_PORT=15433",
];

writeFileSync(envPath, `${values.join("\n")}\n`, { flag: "wx", mode: 0o600 });
process.stdout.write("Created local .env with random credentials; values were not printed.\n");
