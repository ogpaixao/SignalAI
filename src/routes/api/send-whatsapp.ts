import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const Input = z.object({
  numero: z.string().trim().min(8).max(20),
  mensagem: z.string().trim().min(1).max(4000),
});

export const Route = createFileRoute("/api/send-whatsapp")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const parsed = Input.safeParse(await request.json().catch(() => null));
        if (!parsed.success) {
          return Response.json({ erro: "Informe numero e mensagem válidos." }, { status: 400 });
        }

        const botUrl = process.env["WHATSAPP_BOT_URL"];
        const apiKey = process.env["WHATSAPP_BOT_API_KEY"];
        if (!botUrl || !apiKey) {
          return Response.json({
            ok: true,
            simulado: true,
            aviso: "Integração WhatsApp não configurada — envio simulado.",
          });
        }

        let upstream: globalThis.Response;
        try {
          upstream = await fetch(`${botUrl.replace(/\/$/, "")}/send-message`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-api-key": apiKey,
              "ngrok-skip-browser-warning": "true",
            },
            body: JSON.stringify({ numero: parsed.data.numero, mensagem: parsed.data.mensagem }),
            signal: AbortSignal.timeout(15_000),
          });
        } catch {
          return Response.json({
            ok: true,
            simulado: true,
            aviso: "Bot de WhatsApp indisponível agora — envio simulado.",
          });
        }

        const texto = await upstream.text();
        let payload: unknown = texto;
        try {
          payload = JSON.parse(texto);
        } catch {
          // resposta em texto puro
        }
        if (!upstream.ok) {
          return Response.json({
            ok: false,
            erro: `Falha ao enviar WhatsApp (${upstream.status}).`,
            detalhe: payload,
          });
        }
        return Response.json({ ok: true, resposta: payload });
      },
    },
  },
});
