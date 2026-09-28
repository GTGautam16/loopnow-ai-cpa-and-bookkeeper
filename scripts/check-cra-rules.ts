import dotenv from "dotenv";

dotenv.config({
  path: ".env.local",
});

async function main() {
  const { db } = await import("../db/client");
  const { complianceRules } = await import(
    "../db/schema"
  );

  const rules = await db
    .select({
      ruleId: complianceRules.ruleId,
      name: complianceRules.name,
      ruleVersion: complianceRules.ruleVersion,
      authority: complianceRules.authority,
      sourceUrl: complianceRules.sourceUrl,
      active: complianceRules.active,
    })
    .from(complianceRules);

  console.table(rules);

  if (rules.length !== 5) {
    throw new Error(
      `Expected 5 CRA compliance rules, found ${rules.length}.`,
    );
  }

  for (const rule of rules) {
    if (rule.authority !== "CRA") {
      throw new Error(
        `Rule ${rule.ruleId} does not have CRA authority.`,
      );
    }

    if (!rule.active) {
      throw new Error(
        `Rule ${rule.ruleId} is not active.`,
      );
    }

    if (!rule.sourceUrl) {
      throw new Error(
        `Rule ${rule.ruleId} is missing its source URL.`,
      );
    }
  }

  console.log(
    "CRA compliance rule verification passed.",
  );

  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});