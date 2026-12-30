// Part of `npm run build`: on the live site's build, updates the database tables and
// copies the content into them. A database problem only logs a warning, so it can
// never stop the site from updating (the pages still read the content files).
import { execSync } from "node:child_process";

if (process.env.VERCEL_ENV !== "production" || !process.env.DATABASE_URL) {
  console.log("database: skipped (not a production build with a database)");
} else {
  try {
    execSync("prisma migrate deploy", { stdio: "inherit", timeout: 120_000 });
    execSync("tsx scripts/sync-content.ts", { stdio: "inherit", timeout: 120_000 });
  } catch (e) {
    console.warn("database: NOT updated:", e.message);
  }
}
