import { useState } from "react";
import { APOIOS_OEM, type ApoioOEM as Apoio } from "@/lib/sinal-oem";

export function ApoioOEM({ codigo }: { codigo?: string }) {
  const [aberto, setAberto] = useState<Apoio | null>(null);
  const codigoAtivo = codigo?.toUpperCase();
  const apoios = codigoAtivo
    ? APOIOS_OEM.filter((item) => item.codigos.includes(codigoAtivo))
    : [];

  return (
    <section className="mt-5 rounded-2xl bg-white/60 p-4 ring-1 ring-black/5 backdrop-blur-xl animate-rise">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink/45">
          Ajuda visual do diagnóstico
        </span>
        <span className="rounded-md bg-ok/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-ok">
          {codigoAtivo ? `Referências para ${codigoAtivo}` : "Aguardando código"}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {apoios.map((item) => (
          <button
            key={item.id}
            onClick={() => setAberto(item)}
            className="overflow-hidden rounded-xl bg-white/80 text-left ring-1 ring-black/5 backdrop-blur transition-shadow hover:shadow-md"
          >
            {item.tipo === "imagem" ? (
              <img
                src={item.src}
                alt={item.titulo}
                loading="lazy"
                width={1024}
                height={640}
                className="aspect-[16/10] w-full object-cover"
              />
            ) : (
              <div className="grid aspect-[16/10] w-full place-items-center bg-ink">
                <span className="grid size-10 place-items-center rounded-full bg-paper/90 text-sm text-ink">
                  ▶
                </span>
              </div>
            )}
            <div className="p-2.5">
              <p className="line-clamp-2 text-xs font-semibold">{item.titulo}</p>
              <p className="mt-1 font-mono text-[10px] text-ink/45">
                {item.referencia}
                {item.duracao ? ` · ${item.duracao}` : ""}
              </p>
            </div>
          </button>
        ))}
        {apoios.length === 0 && (
          <p className="col-span-full rounded-xl border border-dashed border-ink/20 bg-white/50 p-6 text-center text-sm text-ink/50">
            Execute a análise para carregar imagens e vídeos OEM relacionados ao código.
          </p>
        )}
      </div>

      {aberto && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-ink/60 p-6 backdrop-blur-sm"
          onClick={() => setAberto(null)}
        >
          <div
            className="max-h-[85vh] w-full max-w-3xl overflow-auto rounded-2xl bg-white p-4 ring-1 ring-black/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <p className="font-display text-lg font-extrabold">{aberto.titulo}</p>
                <p className="font-mono text-[10px] text-ink/50">
                  {aberto.fonte} · {aberto.referencia}
                </p>
              </div>
              <button
                onClick={() => setAberto(null)}
                className="grid size-7 place-items-center rounded-full bg-ink text-xs text-paper"
                aria-label="Fechar"
              >
                ✕
              </button>
            </div>
            {aberto.tipo === "imagem" ? (
              <img src={aberto.src} alt={aberto.titulo} className="w-full rounded-xl" />
            ) : (
              <div className="grid aspect-video w-full place-items-center rounded-xl bg-ink text-center text-paper/70">
                <div>
                  <span className="grid mx-auto size-12 place-items-center rounded-full bg-paper/90 text-ink">
                    ▶
                  </span>
                  <p className="mt-3 font-mono text-[11px]">
                    Vídeo técnico da montadora · {aberto.duracao}
                  </p>
                  <p className="mt-1 text-xs">
                    Reprodução liberada no portal oficial (protótipo).
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
