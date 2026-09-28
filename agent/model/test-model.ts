import { generateText } from "ai";
import { modelProvider } from "./provider";

async function main() {
  const result = await generateText({
    model: modelProvider.getModel(),
    prompt: "Reply with exactly: AI connection successful",
  });

  console.log(result.text);
  console.log("Usage:", result.usage);
}

main().catch((error) => {
  console.error("Model test failed:", error);
  process.exit(1);
});