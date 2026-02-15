import { ChatOpenAI } from "@langchain/openai";
import { getVectorStore } from "./vectorStore";

const SYSTEM_PROMPT = `Eres un asistente útil que responde preguntas basándose en el contexto proporcionado de documentos PDF.
Si no sabes la respuesta basándote en el contexto, dilo honestamente.`;

export async function askQuestion(question: string) {
  const vectorStore = await getVectorStore();
  const retriever = vectorStore.asRetriever({ k: 4 });

  console.log("[chain] Retrieving docs...");
  const docs = await retriever.invoke(question);
  console.log("[chain] Retrieved", docs.length, "docs");
  const context = docs.map((d) => d.pageContent).join("\n\n---\n\n");

  const llm = new ChatOpenAI({
    model: "gpt-4o-mini",
    streaming: true,
  });

  console.log("[chain] Starting LLM stream...");
  const stream = await llm.stream([
    ["system", SYSTEM_PROMPT],
    ["human", `Contexto:\n${context}\n\nPregunta: ${question}`],
  ]);
  console.log("[chain] Stream created");

  return stream;
}
