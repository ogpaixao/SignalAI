import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { AgendaTab } from "@/components/sinal/AgendaTab";
import { DiagnosticoTab } from "@/components/sinal/DiagnosticoTab";
import { TimelineTab } from "@/components/sinal/TimelineTab";
import { LaudoTab } from "@/components/sinal/LaudoTab";
import type { Diagnostico } from "@/lib/sinal.functions";
import { ETAPAS_INICIAIS, type Etapa, type Mensagem } from "@/lib/sinal-types";
import { perfilPorId, type PerfilId } from "@/lib/sinal-perfis";
import { ProfileMenu } from "@/components/sinal/ProfileMenu";

export const Route = createFileRoute("/")({
  validateSearch: (search) =>
    z.object({ perfil: z.enum(["gerente", "posvenda", "mecanico"]).catch("gerente") }).parse(search),
  head: () => ({
    meta: [
      { title: "GRUPO SINAL · Agenda, Diagnóstico e Laudo Digital" },
      {
        name: "description",
        content:
          "Painel do GRUPO SINAL: agenda da oficina, diagnóstico de códigos de scanner com IA, timeline de verificação com evidências e Laudo Digital.",
      },
      { property: "og:title", content: "GRUPO SINAL · Agenda, Diagnóstico e Laudo Digital" },
      {
        property: "og:description",
        content:
          "Agenda dia/semana/mês, diagnóstico OBD com IA, verificação com evidências e Laudo Digital para o cliente.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const ROTULOS = {
  agenda: "Agenda",
  diagnostico: "Diagnóstico",
  timeline: "Timeline",
  laudo: "Laudo",
} as const;

type AbaId = keyof typeof ROTULOS;

const VEICULO = "Toyota Corolla 2019";
const KM = "142.380 km";

function Index() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const perfilId = search.perfil;
  const perfil = perfilPorId(perfilId);
  const [aba, setAba] = useState<AbaId>("agenda");
  const [diagnostico, setDiagnostico] = useState<Diagnostico | null>(null);
  const [etapas, setEtapas] = useState<Etapa[]>(ETAPAS_INICIAIS);
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [atribuicao, setAtribuicao] = useState({
    mecanico: "Everton Lima · Motor e injeção",
    posVenda: "Tatiane Moura · Carteira Frota",
  });

  const abas = perfil.abas;
  const abaAtiva: AbaId = abas.includes(aba) ? aba : abas[0]!;

  function trocarPerfil(id: PerfilId) {
    void navigate({ search: { perfil: id }, replace: true });
    const novo = perfilPorId(id);
    if (!novo.abas.includes(aba)) setAba(novo.abas[0]!);
  }

  return (
    <div className="min-h-screen bg-paper text-ink antialiased">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 h-[520px] w-[520px] rounded-full bg-brand/25 blur-[120px]" />
        <div className="absolute top-1/4 right-[-160px] h-[460px] w-[460px] rounded-full bg-accent-warm/25 blur-[120px]" />
        <div className="absolute bottom-[-200px] left-1/3 h-[520px] w-[520px] rounded-full bg-sky-300/40 blur-[120px]" />
      </div>

      <div className="relative">
        <header className="sticky top-0 z-40 border-b border-line bg-white/70 backdrop-blur-xl print:hidden">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-4 px-5 py-3">
            <ProfileMenu perfil={perfil} onChange={trocarPerfil} />

            <nav className="ml-auto flex items-center gap-1 rounded-xl bg-white/60 p-1 ring-1 ring-black/5">
              {abas.map((item) => (
                <button
                  key={item}
                  onClick={() => setAba(item)}
                  className={`rounded-lg px-3.5 py-2 text-sm transition-colors ${
                    abaAtiva === item
                      ? "bg-brand font-semibold text-brand-foreground ring-1 ring-black/5"
                      : "font-medium text-ink/60 hover:text-ink"
                  }`}
                >
                  {ROTULOS[item]}
                </button>
              ))}
            </nav>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-5 py-7">
          {abaAtiva === "agenda" && <AgendaTab perfil={perfil} />}
          {abaAtiva === "diagnostico" && (
            <DiagnosticoTab
              diagnostico={diagnostico}
              onDiagnostico={setDiagnostico}
              veiculo={VEICULO}
              km={KM}
              onVerHistorico={() => setAba("laudo")}
            />
          )}
          {abaAtiva === "timeline" && (
            <TimelineTab
              perfil={perfil}
              etapas={etapas}
              setEtapas={setEtapas}
              mensagens={mensagens}
              setMensagens={setMensagens}
              atribuicao={atribuicao}
              setAtribuicao={setAtribuicao}
            />
          )}
          {abaAtiva === "laudo" && (
            <LaudoTab diagnostico={diagnostico} etapas={etapas} veiculo={VEICULO} km={KM} />
          )}
        </main>
      </div>
    </div>
  );
}
