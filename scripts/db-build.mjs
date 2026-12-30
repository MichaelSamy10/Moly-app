// Part of `npm run build`: on the live site's build, updates the database tables (and,
// the very first time, moves the content files into them). The site reads the
// database, so a failure here stops the build and the previous version stays live.
import { execSync } from "node:child_process";

if (process.env.VERCEL_ENV !== "production" || !process.env.DATABASE_URL) {
  console.log("database: no changes (not a production build with a database)");
} else {
  execSync("prisma migrate deploy", { stdio: "inherit", timeout: 120_000 });
  execSync("tsx scripts/import-content.ts", { stdio: "inherit", timeout: 120_000 });
}
