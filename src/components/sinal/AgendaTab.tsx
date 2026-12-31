import { useMemo, useState } from "react";
import {
  CORES_EVENTO,
  DATA_AGENDA,
  DIAS_SEMANA,
  EVENTOS,
  horaCurta,
  inicioSemana,
  mesmoDia,
  type Evento,
} from "@/lib/sinal-agenda";
import type { Perfil } from "@/lib/sinal-perfis";

type Vista = "dia" | "semana" | "mes";

const HORA_INICIO = 7;
const HORA_FIM = 19;
const PX_HORA = 52;

export function AgendaTab({ perfil }: { perfil: Perfil }) {
  const [vista, setVista] = useState<Vista>("dia");
  const [ref, setRef] = useState<Date>(() => new Date(DATA_AGENDA));
  const [somenteMeus, setSomenteMeus] = useState(false);
  const [selecionado, setSelecionado] = useState<Evento | null>(null);

  const eventos = useMemo(
    () =>
      somenteMeus
        ? EVENTOS.filter((e) => e.responsavel.split(" · ")[0] === perfil.nome)
        : EVENTOS,
    [somenteMeus, perfil.nome],
  );

  function mover(passo: number) {
    const d = new Date(ref);
    if (vista === "dia") d.setDate(d.getDate() + passo);
    if (vista === "semana") d.setDate(d.getDate() + passo * 7);
    if (vista === "mes") d.setMonth(d.getMonth() + passo);
    setRef(d);
  }

  const titulo =
    vista === "mes"
      ? ref.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })
      : vista === "semana"
        ? `Semana de ${inicioSemana(ref).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}`
        : ref.toLocaleDateString("pt-BR", {
            weekday: "long",
            day: "2-digit",
            month: "long",
          });

  return (
    <div className="animate-rise">
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="min-w-0">
          <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink/45">
            Agenda da unidade · Lapa
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight capitalize">{titulo}</h1>
        </div>

        <div className="ml-auto flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSomenteMeus((v) => !v)}
            className={`rounded-lg px-3 py-2 font-mono text-[10px] uppercase tracking-wide ring-1 ring-black/5 ${
              somenteMeus ? "bg-ink text-paper" : "bg-white/70 text-ink/60"
            }`}
          >
            Só meus compromissos
          </button>
          <div className="flex items-center gap-1 rounded-xl bg-white/70 p-1 ring-1 ring-black/5">
            <button onClick={() => mover(-1)} className="rounded-lg px-2.5 py-1.5 text-sm text-ink/60 hover:text-ink">
              ‹
            </button>
            <button
              onClick={() => setRef(new Date(DATA_AGENDA))}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold text-ink/70 hover:text-ink"
            >
              Hoje
            </button>
            <button onClick={() => mover(1)} className="rounded-lg px-2.5 py-1.5 text-sm text-ink/60 hover:text-ink">
              ›
            </button>
          </div>
          <div className="flex items-center gap-1 rounded-xl bg-white/60 p-1 ring-1 ring-black/5">
            {(["dia", "semana", "mes"] as const).map((v) => (
              <button
                key={v}
                onClick={() => setVista(v)}
                className={`rounded-lg px-3.5 py-1.5 text-xs capitalize transition-colors ${
                  vista === v
                    ? "bg-brand font-semibold text-brand-foreground"
                    : "font-medium text-ink/60 hover:text-ink"
                }`}
              >
                {v === "mes" ? "mês" : v}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="rounded-2xl bg-white/60 p-4 ring-1 ring-black/5 backdrop-blur-xl lg:col-span-9">
          {vista === "dia" && <VistaDia dia={ref} eventos={eventos} onSelecionar={setSelecionado} />}
          {vista === "semana" && (
            <VistaSemana ref_={ref} eventos={eventos} onSelecionar={setSelecionado} />
          )}
          {vista === "mes" && (
            <VistaMes
              ref_={ref}
              eventos={eventos}
              onSelecionar={setSelecionado}
              onAbrirDia={(d) => {
                setRef(d);
                setVista("dia");
              }}
            />
          )}
        </section>

        <aside className="space-y-4 lg:col-span-3">
          <div className="rounded-2xl bg-white/60 p-4 ring-1 ring-black/5 backdrop-blur-xl">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink/45">
              Detalhe
            </span>
            {selecionado ? (
              <div className="mt-2.5">
                <span
                  className={`rounded-md px-2 py-0.5 font-mono text-[10px] uppercase ${CORES_EVENTO[selecionado.tipo].chip}`}
                >
                  {CORES_EVENTO[selecionado.tipo].rotulo}
                </span>
                <p className="mt-2 text-sm font-semibold">{selecionado.titulo}</p>
                <p className="mt-1 text-xs text-ink/60">
                  {selecionado.cliente} · {selecionado.veiculo}
                </p>
                <p className="mt-2 font-mono text-[11px] text-ink/50">
                  {selecionado.inicio.toLocaleDateString("pt-BR")} · {horaCurta(selecionado.inicio)} ·{" "}
                  {selecionado.duracao} min
                </p>
                <p className="mt-1 font-mono text-[11px] text-ink/50">
                  Responsável: {selecionado.responsavel}
                </p>
              </div>
            ) : (
              <p className="mt-2.5 text-xs text-ink/50">
                Clique em um compromisso para ver cliente, veículo e responsável.
              </p>
            )}
          </div>

          <div className="rounded-2xl bg-white/60 p-4 ring-1 ring-black/5 backdrop-blur-xl">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink/45">
              Legenda
            </span>
            <div className="mt-2.5 space-y-1.5">
              {(Object.keys(CORES_EVENTO) as (keyof typeof CORES_EVENTO)[]).map((k) => (
                <div key={k} className="flex items-center gap-2 text-xs text-ink/65">
                  <span className={`size-2.5 rounded-full ${CORES_EVENTO[k].barra}`} />
                  {CORES_EVENTO[k].rotulo}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-white/60 p-4 ring-1 ring-black/5 backdrop-blur-xl">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink/45">
              Resumo do dia
            </span>
            <p className="mt-2 font-display text-3xl font-extrabold">
              {eventos.filter((e) => mesmoDia(e.inicio, ref)).length}
            </p>
            <p className="text-xs text-ink/55">compromissos em {ref.toLocaleDateString("pt-BR")}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Chip({ evento, onSelecionar }: { evento: Evento; onSelecionar: (e: Evento) => void }) {
  const cor = CORES_EVENTO[evento.tipo];
  return (
    <button
      onClick={() => onSelecionar(evento)}
      className={`w-full truncate rounded-md px-1.5 py-0.5 text-left font-mono text-[10px] ${cor.chip}`}
      title={`${horaCurta(evento.inicio)} · ${evento.titulo}`}
    >
      {horaCurta(evento.inicio)} {evento.titulo}
    </button>
  );
}

function VistaDia({
  dia,
  eventos,
  onSelecionar,
}: {
  dia: Date;
  eventos: Evento[];
  onSelecionar: (e: Evento) => void;
}) {
  const doDia = eventos.filter((e) => mesmoDia(e.inicio, dia));
  const horas = Array.from({ length: HORA_FIM - HORA_INICIO + 1 }, (_, i) => HORA_INICIO + i);
  const agora = DATA_AGENDA;

  return (
    <div className="relative overflow-hidden rounded-xl bg-white/70 ring-1 ring-black/5">
      <div className="relative" style={{ height: horas.length * PX_HORA }}>
        {horas.map((h, i) => (
          <div
            key={h}
            className="absolute right-0 left-0 border-t border-ink/8"
            style={{ top: i * PX_HORA }}
          >
            <span className="absolute -top-2 left-2 font-mono text-[10px] text-ink/35">
              {String(h).padStart(2, "0")}:00
            </span>
          </div>
        ))}

        {mesmoDia(agora, dia) && (
          <div
            className="absolute right-0 left-14 z-10 border-t border-destructive"
            style={{
              top: ((agora.getHours() + agora.getMinutes() / 60 - HORA_INICIO) * PX_HORA),
            }}
          >
            <span className="absolute -top-1 -left-1.5 size-2.5 rounded-full bg-destructive" />
          </div>
        )}

        {doDia.map((e) => {
          const top = (e.inicio.getHours() + e.inicio.getMinutes() / 60 - HORA_INICIO) * PX_HORA;
          const altura = Math.max(30, (e.duracao / 60) * PX_HORA - 4);
          const cor = CORES_EVENTO[e.tipo];
          return (
            <button
              key={e.id}
              onClick={() => onSelecionar(e)}
              style={{ top, height: altura }}
              className="absolute right-3 left-16 overflow-hidden rounded-lg bg-white p-2 text-left ring-1 ring-black/5 transition-shadow hover:shadow-md"
            >
              <span className={`absolute top-0 bottom-0 left-0 w-1 ${cor.barra}`} />
              <p className="truncate pl-2 text-xs font-semibold">{e.titulo}</p>
              <p className="truncate pl-2 font-mono text-[10px] text-ink/50">
                {horaCurta(e.inicio)} · {e.cliente} · {e.responsavel}
              </p>
            </button>
          );
        })}

        {doDia.length === 0 && (
          <p className="absolute inset-x-0 top-1/2 text-center text-xs text-ink/40">
            Nenhum compromisso neste dia.
          </p>
        )}
      </div>
    </div>
  );
}

function VistaSemana({
  ref_,
  eventos,
  onSelecionar,
}: {
  ref_: Date;
  eventos: Evento[];
  onSelecionar: (e: Evento) => void;
}) {
  const inicio = inicioSemana(ref_);
  const dias = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(inicio);
    d.setDate(d.getDate() + i);
    return d;
  });
  const hoje = DATA_AGENDA;

  return (
    <div className="grid grid-cols-7 gap-2">
      {dias.map((d, i) => (
        <div key={d.toISOString()} className="min-h-[320px] rounded-xl bg-white/70 p-2 ring-1 ring-black/5">
          <div className="mb-2 text-center">
            <div className="font-mono text-[10px] uppercase text-ink/40">{DIAS_SEMANA[i]}</div>
            <div
              className={`mx-auto mt-0.5 grid size-7 place-items-center rounded-full text-sm font-semibold ${
                mesmoDia(d, hoje) ? "bg-brand text-brand-foreground" : "text-ink/70"
              }`}
            >
              {d.getDate()}
            </div>
          </div>
          <div className="space-y-1">
            {eventos
              .filter((e) => mesmoDia(e.inicio, d))
              .sort((a, b) => a.inicio.getTime() - b.inicio.getTime())
              .map((e) => (
                <Chip key={e.id} evento={e} onSelecionar={onSelecionar} />
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function VistaMes({
  ref_,
  eventos,
  onSelecionar,
  onAbrirDia,
}: {
  ref_: Date;
  eventos: Evento[];
  onSelecionar: (e: Evento) => void;
  onAbrirDia: (d: Date) => void;
}) {
  const primeiro = new Date(ref_.getFullYear(), ref_.getMonth(), 1);
  const inicio = inicioSemana(primeiro);
  const celulas = Array.from({ length: 42 }, (_, i) => {
    const d = new Date(inicio);
    d.setDate(d.getDate() + i);
    return d;
  });
  const hoje = DATA_AGENDA;

  return (
    <div>
      <div className="mb-1 grid grid-cols-7">
        {DIAS_SEMANA.map((d) => (
          <div key={d} className="py-1 text-center font-mono text-[10px] uppercase text-ink/40">
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {celulas.map((d) => {
          const doDia = eventos
            .filter((e) => mesmoDia(e.inicio, d))
            .sort((a, b) => a.inicio.getTime() - b.inicio.getTime());
          const foraDoMes = d.getMonth() !== ref_.getMonth();
          return (
            <div
              key={d.toISOString()}
              className={`min-h-[96px] rounded-lg p-1.5 ring-1 ring-black/5 ${
                foraDoMes ? "bg-white/35" : "bg-white/75"
              }`}
            >
              <button
                onClick={() => onAbrirDia(d)}
                className={`mb-1 grid size-6 place-items-center rounded-full text-xs font-semibold ${
                  mesmoDia(d, hoje)
                    ? "bg-brand text-brand-foreground"
                    : foraDoMes
                      ? "text-ink/30"
                      : "text-ink/70"
                }`}
              >
                {d.getDate()}
              </button>
              <div className="space-y-0.5">
                {doDia.slice(0, 2).map((e) => (
                  <Chip key={e.id} evento={e} onSelecionar={onSelecionar} />
                ))}
                {doDia.length > 2 && (
                  <button
                    onClick={() => onAbrirDia(d)}
                    className="w-full text-left font-mono text-[10px] text-ink/45"
                  >
                    +{doDia.length - 2} mais
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
