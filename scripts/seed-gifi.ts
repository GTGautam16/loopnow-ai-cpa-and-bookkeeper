import dotenv from "dotenv";

dotenv.config({
  path: ".env.local",
});

async function main() {
  const { db } = await import("../db/client");
  const { gifiCodes } = await import("../db/schema");
  const { getGIFICatalogue } = await import("../domain/cra");

  const catalogue = getGIFICatalogue();

  for (const gifi of catalogue) {
    await db
      .insert(gifiCodes)
      .values({
        code: gifi.code,
        description: gifi.description,
        category: gifi.category,
        active: true,
      })
      .onConflictDoUpdate({
        target: gifiCodes.code,
        set: {
          description: gifi.description,
          category: gifi.category,
          active: true,
        },
      });
  }

  console.log(
    `Seeded ${catalogue.length} GIFI codes.`,
  );

  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});