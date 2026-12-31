import { createFileRoute } from "@tanstack/react-router";

const MAX_AUDIO_BYTES = 14 * 1024 * 1024;

export const Route = createFileRoute("/api/transcribe")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const form = await request.formData();
        const audio = form.get("audio");
        if (!(audio instanceof File) || audio.size < 1) {
          return new Response("Gravação vazia. Tente novamente.", { status: 400 });
        }
        if (audio.size > MAX_AUDIO_BYTES) {
          return new Response("A gravação é muito longa. Grave um trecho menor.", { status: 413 });
        }
        if (!audio.type.startsWith("audio/")) {
          return new Response("Formato de áudio não aceito.", { status: 400 });
        }
        const key = process.env["LOVABLE_API_KEY"];
        if (!key) return new Response("Serviço de ditado não configurado.", { status: 500 });
        const upstream = new FormData();
        upstream.append("model", "google/gemini-3.5-transcribe");
        upstream.append("file", audio, "ditado.wav");
        upstream.append("language", "pt-BR");
        upstream.append("stream", "true");
        const response = await fetch("https://ai.gateway.lovable.dev/v1/audio/transcriptions", {
          method: "POST",
          headers: { Authorization: `Bearer ${key}` },
          body: upstream,
        });
        if (!response.ok) {
          const message = await response.text().catch(() => "");
          if (response.status === 402) return new Response(message || "Créditos de IA esgotados.", { status: 402 });
          if (response.status === 403) return new Response(message || "Ditado bloqueado pela política da conta.", { status: 403 });
          if (response.status === 429) return new Response("Muitas solicitações. Aguarde e tente novamente.", { status: 429 });
          return new Response(message || "Não foi possível transcrever a gravação.", { status: response.status });
        }
        return new Response(response.body, {
          status: 200,
          headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" },
        });
      },
    },
  },
});