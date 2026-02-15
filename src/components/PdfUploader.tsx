"use client";

import { useState, useCallback } from "react";

interface PdfUploaderProps {
  onUploadSuccess: (message: string) => void;
}

export default function PdfUploader({ onUploadSuccess }: PdfUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const uploadFile = useCallback(
    async (file: File) => {
      if (file.type !== "application/pdf") {
        alert("Solo se admiten archivos PDF");
        return;
      }

      setUploading(true);
      try {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/ingest", {
          method: "POST",
          body: formData,
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        onUploadSuccess(data.message);
      } catch (err) {
        alert(err instanceof Error ? err.message : "Error al subir el archivo");
      } finally {
        setUploading(false);
      }
    },
    [onUploadSuccess]
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files[0];
        if (file) uploadFile(file);
      }}
      className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
        dragOver
          ? "border-blue-500 bg-blue-900/30"
          : "border-gray-600 hover:border-gray-500"
      }`}
    >
      {uploading ? (
        <div className="flex items-center justify-center gap-2 text-gray-300">
          <svg
            className="animate-spin h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
          Procesando PDF...
        </div>
      ) : (
        <>
          <p className="text-gray-400 mb-2">
            Arrastra un PDF aquí o haz clic para seleccionar
          </p>
          <input
            type="file"
            accept=".pdf"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) uploadFile(file);
            }}
            className="hidden"
            id="pdf-input"
          />
          <label
            htmlFor="pdf-input"
            className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg cursor-pointer hover:bg-blue-700 transition-colors"
          >
            Seleccionar PDF
          </label>
        </>
      )}
    </div>
  );
}
