import { NextResponse } from "next/server";

import { createAgent } from "@/agent/agent";
import { modelConfig } from "@/agent/model/config";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (
      !body ||
      typeof body.receiptId !== "string" ||
      body.receiptId.trim().length === 0
    ) {
      return NextResponse.json(
        {
          error: "receiptId is required.",
        },
        { status: 400 },
      );
    }

    const agent = createAgent(modelConfig);

    const result = await agent.run(
      "Process the selected receipt. Read the current application state, validate the receipt documentation and GST/HST information, calculate the applicable ITC, evaluate meals eligibility when applicable, classify the expense, map the appropriate GIFI code, and provide the final compliance result.",
      {
        receiptId: body.receiptId,
      },
    );

    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Agent execution failed.";

    return NextResponse.json(
      {
        error: message,
      },
      { status: 500 },
    );
  }
}
