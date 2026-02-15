import { NextRequest } from "next/server";
import { askQuestion } from "@/lib/chain";

export async function POST(request: NextRequest) {
  try {
    const { question } = await request.json();

    if (!question || typeof question !== "string") {
      return new Response(JSON.stringify({ error: "La pregunta es requerida" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    console.log("Ask: retrieving and generating for:", question);
    const stream = await askQuestion(question);

    const encoder = new TextEncoder();
    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const token = chunk.content;
            if (typeof token === "string" && token) {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ token })}\n\n`)
              );
            }
          }
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        } catch (err) {
          console.error("Stream error:", err);
          controller.error(err);
        }
      },
    });

    return new Response(readableStream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("Ask error:", error);
    return new Response(
      JSON.stringify({ error: "Error al procesar la pregunta" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
