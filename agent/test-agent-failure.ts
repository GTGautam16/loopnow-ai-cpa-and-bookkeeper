import { createAgent } from "./agent";
import { modelConfig } from "./model/config";

async function main() {
  const agent = createAgent(modelConfig);

  try {
    const result = await agent.run(
      "Get the details of the current receipt.",
      {
        receiptId: "00000000-0000-0000-0000-000000000000",
      },
    );

    console.log("\n=== UNEXPECTED SUCCESS ===");
    console.dir(result, { depth: null });

    process.exit(1);
  } catch (error) {
    console.log("\n=== EXPECTED AGENT FAILURE ===");

    if (error instanceof Error) {
      console.log("Error:", error.message);
    } else {
      console.log("Error:", error);
    }
  }
}

main().catch((error) => {
  console.error("\n=== TEST SCRIPT FAILURE ===");
  console.error(error);
  process.exit(1);
});