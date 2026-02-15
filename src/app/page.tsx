"use client";

import { useState, useCallback } from "react";
import PdfUploader from "@/components/PdfUploader";
import ChatWindow, { Message } from "@/components/ChatWindow";
import MessageInput from "@/components/MessageInput";

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

  const handleUploadSuccess = useCallback((message: string) => {
    setMessages((prev) => [...prev, { role: "system", content: message }]);
  }, []);

  const handleSend = useCallback(async (question: string) => {
    setMessages((prev) => [...prev, { role: "user", content: question }]);
    setLoading(true);

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to get response");
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error("No response stream");

      const decoder = new TextDecoder();
      let assistantMessage = "";

      setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = decoder.decode(value);
        const lines = text.split("\n").filter((line) => line.startsWith("data: "));

        for (const line of lines) {
          const data = line.slice(6);
          if (data === "[DONE]") break;

          try {
            const parsed = JSON.parse(data);
            if (parsed.token) {
              assistantMessage += parsed.token;
              setMessages((prev) => {
                const updated = [...prev];
                updated[updated.length - 1] = {
                  role: "assistant",
                  content: assistantMessage,
                };
                return updated;
              });
            }
          } catch {
            // skip malformed chunks
          }
        }
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Error: ${err instanceof Error ? err.message : "Something went wrong"}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <div className="flex h-screen bg-gray-950">
      <aside className="w-80 border-r border-gray-800 bg-gray-900 p-4 flex flex-col gap-4">
        <h1 className="text-xl font-bold text-gray-100">PDF RAG Chat</h1>
        <p className="text-sm text-gray-400">
          Sube un documento PDF y haz preguntas sobre su contenido.
        </p>
        <PdfUploader onUploadSuccess={handleUploadSuccess} />
      </aside>

      <main className="flex-1 flex flex-col">
        <ChatWindow messages={messages} />
        <div className="p-4 border-t border-gray-800 bg-gray-900">
          <MessageInput onSend={handleSend} disabled={loading} />
        </div>
      </main>
    </div>
  );
}
