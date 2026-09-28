import dotenv from "dotenv";

dotenv.config({
  path: ".env.local",
});

async function main() {
  const { db } = await import("../db/client");
  const { gifiCodes } = await import("../db/schema");

  const rows = await db.select().from(gifiCodes);

  console.log(rows);

  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});