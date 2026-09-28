import dotenv from "dotenv";

dotenv.config({
  path: ".env.local",
});

async function main() {
  const { db } = await import("../db/client");
  const { complianceRules } = await import("../db/schema");
  const { CRA_SOURCES } = await import("../domain/cra");

  const rules = [
    {
      ruleId: "CRA_DOCUMENTATION",
      name: "CRA Documentation Requirements",
      description:
        "Determines whether the available receipt documentation satisfies the configured CRA documentation requirements.",
      ruleVersion: "2026.09.1",
      authority: "CRA",
      sourceUrl: CRA_SOURCES.documentation.url,
      configuration: {
        documentationTiers: {
          tier1: "<30",
          tier2: "30-<150",
          tier3: ">=150",
        },
      },
    },

    {
      ruleId: "CRA_GST_HST_VALIDATION",
      name: "GST/HST Registration Number Validation",
      description:
        "Validates the structural format of a GST/HST registration number and distinguishes format validation from external registration verification.",
      ruleVersion: "2026.09.1",
      authority: "CRA",
      sourceUrl:
        "https://www.canada.ca/en/revenue-agency/services/e-services/e-services-businesses/gst-hst-registry.html",
      configuration: {
        expectedFormat:
          "9-digit Business Number + RT + 4-digit reference",
        externalVerificationRequired: true,
      },
    },

    {
      ruleId: "CRA_ITC",
      name: "Input Tax Credit Calculation",
      description:
        "Calculates the eligible input tax credit using deterministic money-safe arithmetic.",
      ruleVersion: "2026.09.1",
      authority: "CRA",
      sourceUrl: CRA_SOURCES.itc.url,
      configuration: {
        moneyRepresentation: "decimal",
        rounding: "ROUND_HALF_UP",
      },
    },

    {
      ruleId: "CRA_MEALS",
      name: "Meals and Entertainment ITC Eligibility",
      description:
        "Determines the configured ITC eligibility percentage for meals and entertainment expenses.",
      ruleVersion: "2026.09.1",
      authority: "CRA",
      sourceUrl: CRA_SOURCES.itc.url,
      configuration: {
        standardEligibilityPercentage: "50.00",
        charityOrPublicInstitution: "100.00",
        longHaulTruckDriver: "80.00",
      },
    },

    {
      ruleId: "CRA_GIFI",
      name: "GIFI Expense Classification",
      description:
        "Maps supported expense types to deterministic GIFI codes.",
      ruleVersion: "2026.09.1",
      authority: "CRA",
      sourceUrl: CRA_SOURCES.gifi.url,
      configuration: {
        catalogueType: "curated_supported_subset",
      },
    },
  ];

  for (const rule of rules) {
    await db
      .insert(complianceRules)
      .values({
        ruleId: rule.ruleId,
        name: rule.name,
        description: rule.description,
        ruleVersion: rule.ruleVersion,
        authority: rule.authority,
        sourceUrl: rule.sourceUrl,
        configuration: rule.configuration,
        active: true,
      })
      .onConflictDoUpdate({
        target: complianceRules.ruleId,
        set: {
          name: rule.name,
          description: rule.description,
          ruleVersion: rule.ruleVersion,
          authority: rule.authority,
          sourceUrl: rule.sourceUrl,
          configuration: rule.configuration,
          active: true,
        },
      });
  }

  console.log(
    `Seeded ${rules.length} CRA compliance rules.`,
  );

  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});