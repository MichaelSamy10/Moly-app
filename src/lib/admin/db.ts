import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// One database client per server instance, made on first use (never at build time).
const holder = globalThis as unknown as { molyDb?: PrismaClient };

export function db(): PrismaClient {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  holder.molyDb ??= new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  return holder.molyDb;
}
