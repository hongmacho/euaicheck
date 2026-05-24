export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { assessments } from "@/lib/schema";
import { analyzeCompliance } from "@/lib/ai";
import { desc } from "drizzle-orm";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      systemName?: string;
      sector?: string;
      purpose?: string;
      description?: string;
    };

    const { systemName, sector, purpose, description } = body;

    if (!systemName || !sector || !purpose || !description) {
      return NextResponse.json(
        { success: false, error: "systemName, sector, purpose, description are required" },
        { status: 400 }
      );
    }

    const result = await analyzeCompliance({ systemName, sector, purpose, description });

    const [saved] = await db
      .insert(assessments)
      .values({
        systemName,
        sector,
        purpose,
        description,
        riskLevel: result.riskLevel,
        riskRationale: result.riskRationale,
        checklistJson: JSON.stringify(result.checklist),
        recommendations: result.recommendations,
      })
      .returning();

    return NextResponse.json({ success: true, data: { ...saved, checklist: result.checklist } });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const rows = await db
      .select()
      .from(assessments)
      .orderBy(desc(assessments.createdAt))
      .limit(50);

    return NextResponse.json({ success: true, data: rows });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
