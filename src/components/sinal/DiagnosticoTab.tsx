import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { diagnosticarCodigo, type Diagnostico } from "@/lib/sinal.functions";
import {
  DONO_ANTERIOR,
  DONO_ATUAL,
  HISTORICO_LAUDOS,
  VEICULO_INFO,
} from "@/lib/sinal-veiculo";
import { ApoioOEM } from "./ApoioOEM";

type Props = {
  diagnostico: Diagnostico | null;
  onDiagnostico: (d: Diagnostico) => void;
  veiculo: string;
  km: string;
  onVerHistorico: () => void;
};

export function DiagnosticoTab({
  diagnostico,
  onDiagnostico,
  veiculo,
  km,
  onVerHistorico,
}: Props) {
  const analisar = useServerFn(diagnosticarCodigo);
  const [codigo, setCodigo] = useState("P0128");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function executar() {
    if (!codigo.trim()) return;
    setCarregando(true);
    setErro(null);
    try {
      const resultado = await analisar({ data: { codigo: codigo.trim(), veiculo } });
      onDiagnostico(resultado);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível analisar o código.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3 animate-rise">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink/45">
            Diagnóstico · OBD-II
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-balance">
            {diagnostico ? (
              <>
                Código <span className="text-brand">{diagnostico.codigo}</span> — {diagnostico.resumo}
              </>
            ) : (
              <>Informe o código lido no scanner</>
            )}
          </h1>
        </div>
        <div className="flex items-center gap-2 font-mono text-[11px] text-ink/55">
          <span className="rounded-md bg-white/70 px-2.5 py-1 ring-1 ring-black/5 backdrop-blur">
            {veiculo}
          </span>
          <span className="rounded-md bg-white/70 px-2.5 py-1 ring-1 ring-black/5 backdrop-blur">
            {km}
          </span>
          <button
            onClick={onVerHistorico}
            className="rounded-md bg-ink px-3 py-1.5 font-mono text-[11px] uppercase tracking-wide text-paper transition-opacity hover:opacity-90"
          >
            Ver histórico de laudos ({HISTORICO_LAUDOS.length})
          </button>
        </div>
      </div>

      <section className="mb-5 rounded-2xl bg-white/60 p-4 ring-1 ring-black/5 backdrop-blur-xl animate-rise">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink/45">
            Cadastro do veículo e do cliente
          </span>
          <span className="rounded-md bg-brand/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-brand">
            {DONO_ATUAL.vinculo}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
          <Info rotulo="Proprietário atual" valor={DONO_ATUAL.nome} />
          <Info rotulo="Cliente desde" valor={DONO_ATUAL.desde} />
          <Info rotulo="Contato" valor={DONO_ATUAL.contato} />
          <Info rotulo="Passagens na rede" valor={`${DONO_ATUAL.visitas} atendimentos`} />
          <Info rotulo="Placa" valor={VEICULO_INFO.placa} />
          <Info rotulo="Chassi" valor={VEICULO_INFO.chassi} />
          <Info rotulo="Cor / combustível" valor={`${VEICULO_INFO.cor} · ${VEICULO_INFO.combustivel}`} />
          <Info rotulo="Proprietário anterior" valor={`${DONO_ANTERIOR.nome} (${DONO_ANTERIOR.periodo})`} />
        </div>
        <p className="mt-2.5 font-mono text-[10px] text-ink/45">{DONO_ANTERIOR.vinculo}</p>
      </section>


      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="rounded-2xl bg-white/60 p-4 ring-1 ring-black/5 backdrop-blur-xl lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink/45">
              Scanner
            </span>
            <span className="rounded-md bg-accent-warm/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-accent-warm">
              DTC ativo
            </span>
          </div>
          <label htmlFor="codigo" className="mb-1.5 block text-xs font-medium text-ink/60">
            Código do erro
          </label>
          <div className="flex flex-col gap-2">
            <input
              id="codigo"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value.toUpperCase())}
              onKeyDown={(e) => {
                if (e.key === "Enter") void executar();
              }}
              placeholder="P0420"
              className="w-full rounded-xl border-0 bg-ink px-4 py-3.5 font-mono text-lg tracking-widest text-paper ring-1 ring-black/10 placeholder:text-paper/30 focus:ring-2 focus:ring-brand focus:outline-none"
            />
            <button
              onClick={() => void executar()}
              disabled={carregando}
              className="w-full rounded-xl bg-brand py-3.5 text-sm font-semibold text-brand-foreground ring-1 ring-black/5 transition-colors hover:bg-brand/90 disabled:opacity-60"
            >
              {carregando ? "Analisando…" : "Executar análise IA"}
            </button>
          </div>
          {erro && (
            <p className="mt-3 rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {erro}
            </p>
          )}
          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-white/70 p-3 ring-1 ring-black/5 backdrop-blur">
              <div className="font-mono text-[10px] uppercase tracking-wide text-ink/45">
                Gravidade
              </div>
              <div className="mt-1 font-display text-lg font-extrabold text-accent-warm">
                {diagnostico?.gravidade ?? "—"}
              </div>
            </div>
            <div className="rounded-xl bg-white/70 p-3 ring-1 ring-black/5 backdrop-blur">
              <div className="font-mono text-[10px] uppercase tracking-wide text-ink/45">Origem</div>
              <div className="mt-1 font-display text-lg font-extrabold">
                {diagnostico?.origem ?? "Manual OEM"}
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-2xl bg-white/60 p-4 ring-1 ring-black/5 backdrop-blur-xl lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink/45">
              Causas prováveis · ranqueadas
            </span>
            <span className="font-mono text-[10px] text-ink/40">
              {diagnostico ? `${diagnostico.causas.length} resultados` : "aguardando"}
            </span>
          </div>

          {!diagnostico && !carregando && (
            <p className="rounded-xl border border-dashed border-ink/20 bg-white/50 p-6 text-center text-sm text-ink/50">
              Digite o código do scanner e execute a análise para ver as causas prováveis.
            </p>
          )}
          {carregando && (
            <div className="space-y-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-14 animate-pulse rounded-xl bg-white/70" />
              ))}
            </div>
          )}

          <div className="space-y-2">
            {diagnostico?.causas.map((causa, i) => (
              <div
                key={causa.titulo + i}
                className="flex items-center gap-3 rounded-xl bg-white/80 p-3 ring-1 ring-black/5 backdrop-blur animate-rise"
                style={{ animationDelay: `${0.08 * (i + 1)}s` }}
              >
                <span className="font-mono text-xs text-ink/40">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold">{causa.titulo}</div>
                  <div className="truncate text-xs text-ink/55">{causa.detalhe}</div>
                </div>
                <span className="h-1.5 w-24 shrink-0 overflow-hidden rounded-full bg-ink/10">
                  <span
                    className="block h-full bg-brand"
                    style={{ width: `${causa.probabilidade}%` }}
                  />
                </span>
                <span className="w-9 shrink-0 text-right font-mono text-xs text-brand">
                  {causa.probabilidade}%
                </span>
              </div>
            ))}
          </div>

          {diagnostico && diagnostico.passos.length > 0 && (
            <div className="mt-3 rounded-xl border border-dashed border-ink/20 bg-white/50 p-3">
              <div className="font-mono text-[10px] uppercase tracking-wide text-ink/45">
                Passos de verificação
              </div>
              <ol className="mt-1.5 space-y-1 text-xs text-ink/70">
                {diagnostico.passos.map((passo, i) => (
                  <li key={passo} className="flex gap-2">
                    <span className="font-mono text-brand">{i + 1}.</span> {passo}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </section>
      </div>

      <ApoioOEM {...(diagnostico ? { codigo: diagnostico.codigo } : {})} />
    </div>
  );
}

function Info({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="rounded-xl bg-white/75 p-2.5 ring-1 ring-black/5 backdrop-blur">
      <div className="font-mono text-[10px] uppercase tracking-wide text-ink/45">{rotulo}</div>
      <div className="mt-0.5 truncate text-xs font-semibold text-ink" title={valor}>
        {valor}
      </div>
    </div>
  );
}
