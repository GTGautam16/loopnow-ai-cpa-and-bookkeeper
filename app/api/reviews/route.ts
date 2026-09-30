import { NextResponse } from "next/server";
import { db } from "@/db/client";
import { approvals, auditEvents, receipts } from "@/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";

const reviewSchema = z.object({
  receiptId: z.string().uuid(),
  decision: z.enum(["approved", "rejected"]),
  reviewerComment: z.string().max(2000).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const input = reviewSchema.parse(body);

    const receipt = await db.query.receipts.findFirst({
      where: eq(receipts.id, input.receiptId),
    });

    if (!receipt) {
      return NextResponse.json(
        { error: "Receipt not found." },
        { status: 404 },
      );
    }

    if (receipt.status !== "review") {
      return NextResponse.json(
        { error: "Receipt is not awaiting human review." },
        { status: 409 },
      );
    }

    const approvalStatus = input.decision;

    const result = await db.transaction(async (tx) => {
      const [approval] = await tx
        .insert(approvals)
        .values({
          receiptId: receipt.id,
          status: approvalStatus,
          reviewedBy: "user",
          reviewerComment: input.reviewerComment,
          reviewedAt: new Date(),
        })
        .returning();

      const newReceiptStatus =
        input.decision === "approved" ? "approved" : "failed";

      const [updatedReceipt] = await tx
        .update(receipts)
        .set({
          status: newReceiptStatus,
          updatedAt: new Date(),
        })
        .where(eq(receipts.id, receipt.id))
        .returning();

      await tx.insert(auditEvents).values({
        actor: "user",
        receiptId: receipt.id,
        action: `human_review_${input.decision}`,
        status: "success",
        metadata: {
          approvalId: approval.id,
          reviewer: "user",
          comment: input.reviewerComment ?? null,
        },
      });

      return {
        approval,
        receipt: updatedReceipt,
      };
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Human review failed:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid review request.", details: error.issues },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { error: "Failed to process human review." },
      { status: 500 },
    );
  }
}
