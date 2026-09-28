import { createAgent } from "./agent";

async function main() {
  const agent = createAgent({
    provider: process.env.AI_PROVIDER ?? "",
    model: process.env.AI_MODEL ?? "",
    apiKey: process.env.AI_API_KEY ?? "",
    temperature: 0.2,
    maxOutputTokens: 1000,
  });

  const receiptId = "7a4ac492-e0e0-44ee-9152-856a4a60b34f";

  const result = await agent.run(
    `Retrieve the current receipt using the get_receipt tool.
Receipt ID: ${receiptId}

After retrieving it, summarize the receipt details.`,
    {
      receiptId,
    },
  );

  console.log("\n=== AGENT RESPONSE ===");
  console.log(result.text);

  console.log("\n=== USAGE ===");
  console.log(result.usage);

  console.log("\n=== TOOL CALLS ===");
  console.dir(result.toolCalls, { depth: null });

  console.log("\n=== TOOL RESULTS ===");
  console.dir(result.toolResults, { depth: null });
}

main().catch((error) => {
  console.error("Agent test failed:", error);
  process.exit(1);
});