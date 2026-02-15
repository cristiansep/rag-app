import { Chroma } from "@langchain/community/vectorstores/chroma";
import { OpenAIEmbeddings } from "@langchain/openai";
import { Document } from "@langchain/core/documents";

const COLLECTION_NAME = "pdf-rag";

function getEmbeddings() {
  return new OpenAIEmbeddings({
    model: "text-embedding-3-small",
  });
}

export async function getVectorStore(): Promise<Chroma> {
  return new Chroma(getEmbeddings(), {
    collectionName: COLLECTION_NAME,
    url: "http://localhost:8000",
  });
}

export async function ingestDocuments(docs: Document[]): Promise<void> {
  await Chroma.fromDocuments(docs, getEmbeddings(), {
    collectionName: COLLECTION_NAME,
    url: "http://localhost:8000",
  });
}
