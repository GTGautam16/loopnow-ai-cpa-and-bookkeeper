import { NextResponse } from "next/server";

import { db } from "@/db/client";
import { receipts } from "@/db/schema";
import { getReceiptOutputSchema } from "@/application/tools/tool-contracts";

export async function GET() {
  try {
    const rows = await db
      .select({
        id: receipts.id,
        receiptNumber: receipts.receiptNumber,
        vendorName: receipts.vendorName,
        gstHstNumber: receipts.gstHstNumber,
        receiptDate: receipts.receiptDate,
        currency: receipts.currency,
        subtotal: receipts.subtotal,
        gstAmount: receipts.gstAmount,
        pstAmount: receipts.pstAmount,
        totalAmount: receipts.totalAmount,
        status: receipts.status,
      })
      .from(receipts);

    const result = rows.map((receipt) =>
      getReceiptOutputSchema.parse({
        id: receipt.id,
        receiptNumber: receipt.receiptNumber,
        vendorName: receipt.vendorName,
        gstHstNumber: receipt.gstHstNumber,
        receiptDate: receipt.receiptDate
          ? receipt.receiptDate.toISOString()
          : null,
        currency: receipt.currency,
        subtotal: receipt.subtotal,
        gstAmount: receipt.gstAmount,
        pstAmount: receipt.pstAmount,
        totalAmount: receipt.totalAmount,
        status: receipt.status,
      }),
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("Failed to load receipts:", error);

    return NextResponse.json(
      { error: "Failed to load receipts." },
      { status: 500 },
    );
  }
}
