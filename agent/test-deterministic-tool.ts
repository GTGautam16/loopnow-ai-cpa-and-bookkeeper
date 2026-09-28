import { createAgent } from "./agent";
import { modelConfig } from "./model/config";

async function main() {
  const agent = createAgent(modelConfig);

  console.log("\n=== DETERMINISTIC TOOL TEST ===");

  const result = await agent.run(
    "Calculate the eligible ITC for a gross GST amount of 5.00 CAD at an eligibility percentage of 50%. You must use the calculate_itc tool and report the tool result.",
  );

  console.log("\n=== AGENT RESPONSE ===");
  console.log(result.text);

  console.log("\n=== TOOL CALLS ===");
  console.dir(result.toolCalls, { depth: null });

  console.log("\n=== TOOL RESULTS ===");
  console.dir(result.toolResults, { depth: null });
}

main().catch((error) => {
  console.error("\n=== TEST FAILED ===");
  console.error(error);
  process.exit(1);
});
