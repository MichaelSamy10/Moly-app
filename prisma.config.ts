import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // Set by Vercel (the Storage tab). Not needed to generate the client.
  datasource: { url: process.env.DATABASE_URL ?? "" },
});
