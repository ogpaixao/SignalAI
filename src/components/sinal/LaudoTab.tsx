import { useState } from "react";
import type { Diagnostico } from "@/lib/sinal.functions";
import type { Etapa } from "@/lib/sinal-types";
import {
  DONO_ANTERIOR,
  DONO_ATUAL,
  HISTORICO_LAUDOS,
  VEICULO_INFO,
} from "@/lib/sinal-veiculo";
import { DATA_AGENDA } from "@/lib/sinal-agenda";

type Props = {
  diagnostico: Diagnostico | null;
  etapas: Etapa[];
  veiculo: string;
  km: string;
};

const CHECKLIST = [
  "Veículo testado em rodagem",
  "Painel sem luz de anomalia",
  "Ferramentas e peças antigas devolvidas",
  "Interior e volante protegidos/limpos",
  "Garantia explicada ao cliente",
];

export function LaudoTab({ diagnostico, etapas, veiculo, km }: Props) {
  const [problema, setProblema] = useState("");
  const [servico, setServico] = useState("");
  const [pecas, setPecas] = useState("Termostato OEM · Fluido de arrefecimento 2L");
  const [checados, setChecados] = useState<string[]>(CHECKLIST.slice(0, 3));

  const problemaFinal =
    problema || (diagnostico ? `${diagnostico.codigo} — ${diagnostico.resumo}` : "—");
  const servicoFinal =
    servico ||
    etapas
      .filter((e) => e.fase === "servico" && e.aprovadoPor)
      .map((e) => e.titulo)
      .join(" · ") ||
    "—";
  const evidencias = etapas.reduce((total, e) => total + e.midias.length, 0);

  const toggle = (item: string) =>
    setChecados((prev) => (prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]));

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <section className="rounded-2xl bg-white/60 p-4 ring-1 ring-black/5 backdrop-blur-xl lg:col-span-5">
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink/45">
          Dados do laudo
        </span>
        <div className="mt-3 space-y-3">
          <div>
            <label htmlFor="problema" className="mb-1 block text-xs font-medium text-ink/60">
              Problema identificado
            </label>
            <input
              id="problema"
              value={problema}
              onChange={(e) => setProblema(e.target.value)}
              placeholder={problemaFinal}
              className="w-full rounded-lg bg-white px-3 py-2.5 text-sm ring-1 ring-black/5 placeholder:text-ink/35 focus:ring-2 focus:ring-brand focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="servico" className="mb-1 block text-xs font-medium text-ink/60">
              Serviço realizado
            </label>
            <textarea
              id="servico"
              value={servico}
              onChange={(e) => setServico(e.target.value)}
              rows={3}
              placeholder={servicoFinal}
              className="w-full resize-none rounded-lg bg-white px-3 py-2.5 text-sm ring-1 ring-black/5 placeholder:text-ink/35 focus:ring-2 focus:ring-brand focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="pecas" className="mb-1 block text-xs font-medium text-ink/60">
              Peças substituídas
            </label>
            <input
              id="pecas"
              value={pecas}
              onChange={(e) => setPecas(e.target.value)}
              className="w-full rounded-lg bg-white px-3 py-2.5 text-sm ring-1 ring-black/5 focus:ring-2 focus:ring-brand focus:outline-none"
            />
          </div>
          <div>
            <span className="mb-1 block text-xs font-medium text-ink/60">Checklist de entrega</span>
            <div className="space-y-1.5">
              {CHECKLIST.map((item) => (
                <label key={item} className="flex items-center gap-2 text-xs text-ink/75">
                  <input
                    type="checkbox"
                    checked={checados.includes(item)}
                    onChange={() => toggle(item)}
                    className="size-4 accent-[var(--brand)]"
                  />
                  {item}
                </label>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="lg:col-span-7">
        <div className="rounded-2xl bg-white p-6 ring-1 ring-black/5 print:ring-0" id="laudo">
          <div className="flex items-start justify-between border-b border-ink/10 pb-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent-warm">
                Grupo Sinal
              </p>
              <h2 className="font-display text-2xl font-extrabold tracking-tight">LAUDO DIGITAL</h2>
              <p className="mt-1 font-mono text-[11px] text-ink/50">
                OS #4821 · {veiculo} · {km}
              </p>
            </div>
            <span className="grid size-12 place-items-center rounded-xl bg-brand font-display text-sm font-extrabold text-brand-foreground">
              GS
            </span>
          </div>

          <div className="mt-4 space-y-4 text-sm">
            <Bloco titulo="Problema identificado" ok>
              {problemaFinal}
            </Bloco>
            <Bloco titulo="Serviço realizado" ok>
              {servicoFinal}
            </Bloco>
            <Bloco titulo="Peças substituídas" ok>
              {pecas || "—"}
            </Bloco>
            <Bloco titulo="Evidências anexadas" ok={evidencias > 0}>
              {evidencias} arquivo(s) em {etapas.filter((e) => e.midias.length > 0).length} etapa(s),
              com pré-verificação por IA e conferência humana.
            </Bloco>
            <Bloco titulo="Checklist de entrega" ok={checados.length === CHECKLIST.length}>
              <ul className="mt-1 space-y-1">
                {CHECKLIST.map((item) => (
                  <li key={item} className="flex gap-2 text-xs">
                    <span className={checados.includes(item) ? "text-ok" : "text-ink/30"}>
                      {checados.includes(item) ? "✓" : "○"}
                    </span>
                    <span className={checados.includes(item) ? "" : "text-ink/40"}>{item}</span>
                  </li>
                ))}
              </ul>
            </Bloco>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-ink/10 pt-4 font-mono text-[10px] text-ink/45">
            <span>Assinado digitalmente por GRUPO SINAL</span>
            <span>{DATA_AGENDA.toLocaleDateString("pt-BR")}</span>
          </div>
        </div>

        <div className="mt-5 rounded-2xl bg-white p-6 ring-1 ring-black/5 print:ring-0" id="historico">
          <div className="flex items-start justify-between border-b border-ink/10 pb-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent-warm">
                Grupo Sinal
              </p>
              <h2 className="font-display text-2xl font-extrabold tracking-tight">
                HISTÓRICO DO VEÍCULO
              </h2>
              <p className="mt-1 font-mono text-[11px] text-ink/50">
                {VEICULO_INFO.modelo} · Placa {VEICULO_INFO.placa} · Chassi {VEICULO_INFO.chassi}
              </p>
            </div>
            <span className="rounded-md bg-ink/5 px-2 py-1 font-mono text-[10px] text-ink/55">
              {HISTORICO_LAUDOS.length + 1} registros
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="rounded-xl bg-paper/60 p-3 ring-1 ring-black/5">
              <div className="font-mono text-[10px] uppercase tracking-wide text-ink/45">
                Proprietário atual
              </div>
              <div className="text-sm font-semibold">{DONO_ATUAL.nome}</div>
              <div className="text-xs text-ink/60">
                Desde {DONO_ATUAL.desde} · {DONO_ATUAL.vinculo}
              </div>
            </div>
            <div className="rounded-xl bg-paper/60 p-3 ring-1 ring-black/5">
              <div className="font-mono text-[10px] uppercase tracking-wide text-ink/45">
                Proprietário anterior
              </div>
              <div className="text-sm font-semibold">{DONO_ANTERIOR.nome}</div>
              <div className="text-xs text-ink/60">
                {DONO_ANTERIOR.periodo} · {DONO_ANTERIOR.vinculo}
              </div>
            </div>
          </div>

          <ol className="mt-4 space-y-2">
            {HISTORICO_LAUDOS.map((h) => (
              <li key={h.id} className="rounded-xl bg-paper/60 p-3 ring-1 ring-black/5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold">{h.problema}</span>
                  <span className="font-mono text-[10px] text-ink/50">
                    {h.data} · {h.km}
                  </span>
                </div>
                <p className="mt-1 text-xs text-ink/70">{h.servico}</p>
                <p className="mt-1 font-mono text-[10px] text-ink/45">
                  Peças: {h.pecas} · {h.evidencias} evidência(s) · {h.local} · Proprietário: {h.dono}
                </p>
              </li>
            ))}
            <li className="rounded-xl bg-brand/5 p-3 ring-1 ring-brand/20">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold">{problemaFinal}</span>
                <span className="font-mono text-[10px] text-brand">
                  Serviço atual · OS #4821 · {km}
                </span>
              </div>
              <p className="mt-1 text-xs text-ink/70">{servicoFinal}</p>
              <p className="mt-1 font-mono text-[10px] text-ink/45">
                Peças: {pecas || "—"} · {evidencias} evidência(s) · Proprietário: {DONO_ATUAL.nome}
              </p>
            </li>
          </ol>

          <div className="mt-5 flex items-center justify-between border-t border-ink/10 pt-4 font-mono text-[10px] text-ink/45">
            <span>Histórico consolidado GRUPO SINAL · concessionária e oficina</span>
            <span>{DATA_AGENDA.toLocaleDateString("pt-BR")}</span>
          </div>
        </div>

        <button
          onClick={() => window.print()}
          className="mt-4 w-full rounded-xl bg-ink py-3.5 text-sm font-semibold text-paper print:hidden"
        >
          Gerar / imprimir laudo + histórico em PDF
        </button>
      </section>
    </div>
  );
}

function Bloco({
  titulo,
  ok,
  children,
}: {
  titulo: string;
  ok: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center gap-2">
        <span
          className={`grid size-5 place-items-center rounded text-[11px] font-bold ${
            ok ? "bg-ok/15 text-ok" : "bg-ink/5 text-ink/35"
          }`}
        >
          ✓
        </span>
        <span className="font-display text-sm font-bold">{titulo}</span>
      </div>
      <div className="mt-1 pl-7 text-ink/70">{children}</div>
    </div>
  );
}
