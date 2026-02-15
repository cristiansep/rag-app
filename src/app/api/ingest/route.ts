import { NextRequest, NextResponse } from "next/server";
import { loadAndSplitPDF } from "@/lib/ingest";
import { ingestDocuments } from "@/lib/vectorStore";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (file.type !== "application/pdf") {
      return NextResponse.json(
        { error: "Only PDF files are supported" },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const docs = await loadAndSplitPDF(buffer, file.name);
    await ingestDocuments(docs);

    return NextResponse.json({
      message: `"${file.name}" procesado correctamente (${docs.length} fragmentos)`,
    });
  } catch (error) {
    console.error("Ingest error:", error);
    return NextResponse.json(
      { error: "Failed to process PDF" },
      { status: 500 }
    );
  }
}
