import { useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { AlertTriangle, Mic, Plus } from "lucide-react";
import { preVerificarEvidencia } from "@/lib/sinal.functions";
import { hora, type Etapa, type Mensagem, type Midia } from "@/lib/sinal-types";
import { EQUIPE_MECANICOS, EQUIPE_POSVENDA, pode, type Perfil } from "@/lib/sinal-perfis";
import { useVoiceDictation } from "@/hooks/use-voice-dictation";

type Atribuicao = { mecanico: string; posVenda: string };

type Props = {
  perfil: Perfil;
  etapas: Etapa[];
  setEtapas: (fn: (prev: Etapa[]) => Etapa[]) => void;
  mensagens: Mensagem[];
  setMensagens: (fn: (prev: Mensagem[]) => Mensagem[]) => void;
  atribuicao: Atribuicao;
  setAtribuicao: (fn: (prev: Atribuicao) => Atribuicao) => void;
};

const FASES = [
  { id: "pre", rotulo: "Pré-serviço" },
  { id: "servico", rotulo: "Execução do serviço" },
  { id: "pos", rotulo: "Pós-venda" },
] as const;

export function TimelineTab({
  perfil,
  etapas,
  setEtapas,
  mensagens,
  setMensagens,
  atribuicao,
  setAtribuicao,
}: Props) {
  const preVerificar = useServerFn(preVerificarEvidencia);
  const [carregando, setCarregando] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [canal, setCanal] = useState<"chat" | "email">("chat");
  // Número fictício do cliente — edite aqui no chat antes de enviar.
  const [numeroWhats, setNumeroWhats] = useState("+55 11 90000-0000");
  const [whatsStatus, setWhatsStatus] = useState<string | null>(null);
  const inputs = useRef<Record<string, HTMLInputElement | null>>({});

  const verMensagens = pode(perfil, "ver_mensagens");
  const podeExecutar = pode(perfil, "executar_servico");
  const podeAprovar = pode(perfil, "aprovar");
  const podeEnviar = pode(perfil, "enviar_cliente");

  const atualizar = (id: string, patch: Partial<Etapa>) =>
    setEtapas((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));

  async function anexar(id: string, files: FileList | null) {
    if (!files) return;
    const novas: Midia[] = [];
    for (const file of Array.from(files).slice(0, 4)) {
      const url = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.readAsDataURL(file);
      });
      novas.push({
        id: `${id}-${file.name}-${novas.length}`,
        url,
        nome: file.name,
        tipo: file.type.startsWith("video") ? "video" : "foto",
      });
    }
    const etapa = etapas.find((e) => e.id === id);
    atualizar(id, { midias: [...(etapa?.midias ?? []), ...novas], ia: null, aprovadoPor: null });
  }

  async function verificar(etapa: Etapa) {
    if (!etapa.descricao.trim() || !etapa.midias.some((m) => m.tipo === "foto")) {
      setErro("Inclua uma descrição e pelo menos uma foto antes da pré-verificação.");
      return;
    }
    setCarregando(etapa.id);
    setErro(null);
    try {
      const foto = etapa.midias.find((m) => m.tipo === "foto");
      const resultado = await preVerificar({
        data: { etapa: etapa.titulo, descricao: etapa.descricao, imagem: foto?.url ?? null },
      });
      atualizar(etapa.id, { ia: resultado });
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha na pré-verificação.");
    } finally {
      setCarregando(null);
    }
  }

  function removerMidia(etapa: Etapa, midiaId: string) {
    if (etapa.aprovadoPor) return;
    atualizar(etapa.id, { midias: etapa.midias.filter((m) => m.id !== midiaId), ia: null });
  }

  function notificar(texto: string, etapaId: string) {
    setMensagens((prev) => [
      ...prev,
      { id: `${etapaId}-${prev.length}`, canal, autor: "oficina", hora: hora(), texto },
    ]);
    window.setTimeout(() => {
      setMensagens((prev) => [
        ...prev,
        {
          id: `${etapaId}-resp-${prev.length}`,
          canal,
          autor: "cliente",
          hora: hora(),
          texto: "Recebido, obrigado pela transparência!",
        },
      ]);
    }, 900);
  }

  async function enviarWhatsApp(texto: string) {
    setWhatsStatus(null);
    try {
      const res = await fetch("/api/send-whatsapp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ numero: numeroWhats, mensagem: texto }),
      });
      const dados = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        erro?: string;
        aviso?: string;
      };
      setWhatsStatus(
        dados.erro ??
          (dados.aviso
            ? `${dados.aviso} (${numeroWhats})`
            : `WhatsApp enviado para ${numeroWhats}`),
      );
    } catch {
      setWhatsStatus("Sem conexão com o serviço de WhatsApp.");
    }
  }

  function enviarCliente(etapa: Etapa) {
    atualizar(etapa.id, { enviadoAoCliente: true });
    const texto =
      canal === "email"
        ? `Assunto: GRUPO SINAL · OS #4821 — ${etapa.titulo}\n\nEtapa concluída e verificada. ${etapa.midias.length} evidência(s) anexada(s). Conferido por ${etapa.aprovadoPor ?? "equipe técnica"}.`
        : `Etapa "${etapa.titulo}" concluída ✓ — ${etapa.midias.length} evidência(s) anexada(s), conferidas por ${etapa.aprovadoPor ?? "nossa equipe"}.`;
    if (canal === "chat") void enviarWhatsApp(texto);
    notificar(texto, etapa.id);
  }

  function adicionarProblema() {
    const id = `problema-${Date.now()}`;
    const nova: Etapa = {
      id,
      titulo: "Problema adicional identificado",
      descricao: "",
      fase: "servico",
      tipo: "problema",
      midias: [],
      ia: null,
      aprovadoPor: null,
      enviadoAoCliente: false,
      alteracaoValor: "",
    };
    setEtapas((prev) => {
      const entrega = prev.findIndex((item) => item.id === "e4");
      if (entrega < 0) return [...prev, nova];
      return [...prev.slice(0, entrega), nova, ...prev.slice(entrega)];
    });
  }

  const concluidas = etapas.filter((e) => e.aprovadoPor).length;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <section
        className={`rounded-2xl bg-white/60 p-4 ring-1 ring-black/5 backdrop-blur-xl ${
          verMensagens ? "lg:col-span-7" : "lg:col-span-12"
        }`}
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink/45">
            Jornada do cliente · OS #4821
          </span>
          <span className="font-mono text-[10px] text-ink/40">
            {concluidas}/{etapas.length} concluídas
          </span>
        </div>

        {perfil.id === "gerente" && (
          <div className="mb-4 grid grid-cols-1 gap-2.5 rounded-xl bg-white/80 p-3 ring-1 ring-black/5 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block font-mono text-[10px] uppercase tracking-wide text-ink/45">
                Mecânico responsável
              </span>
              <select
                value={atribuicao.mecanico}
                onChange={(e) => setAtribuicao((p) => ({ ...p, mecanico: e.target.value }))}
                className="w-full rounded-lg bg-white px-3 py-2 text-xs ring-1 ring-black/10 focus:ring-2 focus:ring-brand focus:outline-none"
              >
                {EQUIPE_MECANICOS.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block font-mono text-[10px] uppercase tracking-wide text-ink/45">
                Pós-venda responsável
              </span>
              <select
                value={atribuicao.posVenda}
                onChange={(e) => setAtribuicao((p) => ({ ...p, posVenda: e.target.value }))}
                className="w-full rounded-lg bg-white px-3 py-2 text-xs ring-1 ring-black/10 focus:ring-2 focus:ring-brand focus:outline-none"
              >
                {EQUIPE_POSVENDA.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </label>
          </div>
        )}

        {perfil.id !== "gerente" && (
          <p className="mb-4 rounded-xl bg-white/80 px-3 py-2 font-mono text-[10px] text-ink/50 ring-1 ring-black/5">
            Mecânico: {atribuicao.mecanico} · Pós-venda: {atribuicao.posVenda}
          </p>
        )}

        {erro && (
          <p className="mb-3 rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">{erro}</p>
        )}

        {FASES.map((fase) => (
          <div key={fase.id} className="mb-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink/40">{fase.rotulo}</p>
              {fase.id === "servico" && perfil.id === "mecanico" && (
                <button onClick={adicionarProblema} className="inline-flex items-center gap-1 rounded-md bg-ink/5 px-2 py-1 font-mono text-[10px] uppercase text-ink/60 hover:bg-ink/10">
                  <Plus className="size-3" /> Novo problema
                </button>
              )}
            </div>
            <ol className="relative space-y-3 pl-6">
              <span className="absolute top-2 bottom-2 left-[7px] w-px bg-ink/10" />
              {etapas
                .filter((e) => e.fase === fase.id)
                .map((etapa) => (
                  <li key={etapa.id} className="relative">
                    <span
                      className={`absolute top-3 -left-6 size-4 rounded-full ring-4 ${
                        etapa.aprovadoPor
                          ? "bg-ok ring-ok/20"
                          : etapa.ia
                            ? "bg-brand ring-brand/20"
                            : "bg-ink/25 ring-ink/10"
                      }`}
                    />
                    <div className="rounded-xl bg-white/80 p-3.5 ring-1 ring-black/5 backdrop-blur">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold">{etapa.titulo}</p>
                        <span
                          className={`rounded-md px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide ${
                            etapa.aprovadoPor
                              ? "bg-ok/15 text-ok"
                              : etapa.ia
                                ? "bg-brand/10 text-brand"
                                : "bg-ink/5 text-ink/45"
                          }`}
                        >
                          {etapa.aprovadoPor ? "Concluída" : etapa.ia ? "Pré-verificada" : "Pendente"}
                        </span>
                      </div>

                      {perfil.id === "posvenda" ? (
                        <ResumoSimples etapa={etapa} />
                      ) : (
                        <>
                          {etapa.tipo === "orcamento" && perfil.id === "gerente" && (
                            <BlocoOrcamento etapa={etapa} atualizar={atualizar} podeAprovar={podeAprovar} />
                          )}
                          {etapa.tipo === "agendado" && perfil.id === "gerente" && (
                            <BlocoAgendado etapa={etapa} atualizar={atualizar} />
                          )}
                          {etapa.tipo === "avaliacao" && perfil.id === "gerente" && (
                            <BlocoAvaliacao etapa={etapa} atualizar={atualizar} />
                          )}
                          {etapa.tipo === "relacionamento" && perfil.id === "gerente" && (
                            <BlocoRelacionamento
                              etapa={etapa}
                              atualizar={atualizar}
                              onEnviar={(texto) => verMensagens && notificar(texto, etapa.id)}
                            />
                          )}

                          {(etapa.tipo === "servico" || etapa.tipo === "problema") && (
                            <>
                              {etapa.tipo === "problema" && (
                                <div className="mt-2 flex items-center gap-2 rounded-lg bg-accent-warm/10 px-3 py-2 text-xs text-ink/70">
                                  <AlertTriangle className="size-4 shrink-0 text-accent-warm" /> Ocorrência fora do orçamento inicial; exige aprovação do gerente.
                                </div>
                              )}
                              {podeExecutar ? (
                                <ServicoDescricao etapa={etapa} atualizar={atualizar} />
                              ) : (
                                <p className="mt-2 text-xs text-ink/65">{etapa.descricao || "Aguardando descrição do mecânico."}</p>
                              )}
                              {etapa.tipo === "problema" && podeExecutar && (
                                <input value={etapa.alteracaoValor ?? ""} onChange={(e) => atualizar(etapa.id, { alteracaoValor: e.target.value })} placeholder="Alteração estimada de valor (ex.: + R$ 280,00)" className="mt-2 w-full rounded-lg bg-white px-3 py-2 text-xs ring-1 ring-black/5 focus:ring-2 focus:ring-brand focus:outline-none" />
                              )}

                              {etapa.midias.length > 0 && (
                                <div className="mt-2 grid grid-cols-3 gap-2">
                                  {etapa.midias.map((midia) => (
                                    <div key={midia.id} className="group relative">
                                      {midia.tipo === "foto" ? (
                                        <img
                                          src={midia.url}
                                          alt={`Evidência: ${midia.nome}`}
                                          className="aspect-[4/3] w-full rounded-lg object-cover ring-1 ring-black/5"
                                        />
                                      ) : (
                                        <video
                                          src={midia.url}
                                          controls
                                          className="aspect-[4/3] w-full rounded-lg bg-ink object-cover ring-1 ring-black/5"
                                        />
                                      )}
                                      {!etapa.aprovadoPor && (
                                        <button
                                          type="button"
                                          onClick={() => removerMidia(etapa, midia.id)}
                                          aria-label={`Remover ${midia.nome}`}
                                          className="absolute -top-1.5 -right-1.5 grid size-6 place-items-center rounded-full bg-ink text-xs font-bold text-paper ring-2 ring-white transition-colors hover:bg-destructive"
                                        >
                                          ✕
                                        </button>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              )}

                              <input
                                ref={(el) => {
                                  inputs.current[etapa.id] = el;
                                }}
                                type="file"
                                accept="image/*,video/*"
                                multiple
                                className="hidden"
                                onChange={(e) => void anexar(etapa.id, e.target.files)}
                              />

                              {podeExecutar && !etapa.aprovadoPor && (
                                <div className="mt-2.5 flex flex-wrap gap-2">
                                  <button
                                    onClick={() => inputs.current[etapa.id]?.click()}
                                    className="rounded-lg bg-white px-3 py-2 text-xs font-semibold text-ink/70 ring-1 ring-black/10 hover:text-ink"
                                  >
                                    Anexar foto/vídeo
                                  </button>
                                  <button
                                    onClick={() => void verificar(etapa)}
                                    disabled={carregando === etapa.id || etapa.midias.every((m) => m.tipo !== "foto") || !etapa.descricao.trim()}
                                    className="rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-brand-foreground disabled:opacity-50"
                                  >
                                    {carregando === etapa.id ? "Verificando…" : "Pré-verificar com IA"}
                                  </button>
                                </div>
                              )}

                              {etapa.ia && !etapa.aprovadoPor && !podeAprovar && (
                                <p className="mt-2 font-mono text-[10px] text-ink/45">Aguardando aprovação do gerente.</p>
                              )}
                              {etapa.ia && !etapa.aprovadoPor && podeAprovar && (
                                <button onClick={() => atualizar(etapa.id, { aprovadoPor: "Guilherme Paixão · Gerente" })} className="mt-2.5 rounded-lg bg-ink px-3 py-2 text-xs font-semibold text-paper">Aprovar etapa</button>
                              )}
                              {etapa.aprovadoPor && !etapa.enviadoAoCliente && podeEnviar && (
                                <button onClick={() => enviarCliente(etapa)} className="mt-2.5 rounded-lg bg-accent-warm px-3 py-2 text-xs font-semibold text-ink">Enviar ao cliente</button>
                              )}

                              {etapa.ia && (
                                <div className="mt-2.5 rounded-lg border border-dashed border-ink/20 bg-white/60 p-2.5">
                                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wide text-ink/45">
                                    <span>Pré-verificação IA</span>
                                    <span className={etapa.ia.aprovado ? "text-ok" : "text-accent-warm"}>
                                      {etapa.ia.aprovado ? "Consistente" : "Revisar"} ·{" "}
                                      {etapa.ia.confianca}%
                                    </span>
                                  </div>
                                  <p className="mt-1 text-xs text-ink/70">{etapa.ia.observacao}</p>
                                  {etapa.ia.pendencias.length > 0 && (
                                    <ul className="mt-1 space-y-0.5 text-xs text-ink/55">
                                      {etapa.ia.pendencias.map((p) => (
                                        <li key={p}>· {p}</li>
                                      ))}
                                    </ul>
                                  )}
                                </div>
                              )}

                              {etapa.aprovadoPor && (
                                <p className="mt-2 font-mono text-[10px] text-ok">
                                  Conferido por {etapa.aprovadoPor}
                                </p>
                              )}
                            </>
                          )}
                        </>
                      )}
                      {perfil.id === "posvenda" && etapa.aprovadoPor && !etapa.enviadoAoCliente && podeEnviar && (
                        <button onClick={() => enviarCliente(etapa)} className="mt-2.5 rounded-lg bg-accent-warm px-3 py-2 text-xs font-semibold text-ink">Enviar ao cliente</button>
                      )}
                    </div>
                  </li>
                ))}
            </ol>
          </div>
        ))}
      </section>

      {verMensagens && (
        <section className="flex flex-col rounded-2xl bg-white/60 p-4 ring-1 ring-black/5 backdrop-blur-xl lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink/45">
              Mensagens ao cliente
            </span>
            <div className="flex gap-1 rounded-lg bg-white/70 p-0.5 ring-1 ring-black/5">
              {(["chat", "email"] as const).map((c) => (
                <button
                  key={c}
                  onClick={() => setCanal(c)}
                  className={`rounded-md px-2.5 py-1 font-mono text-[10px] uppercase ${
                    canal === c ? "bg-brand text-brand-foreground" : "text-ink/50"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {canal === "chat" && (
            <div className="mb-3 rounded-xl bg-white/70 p-2.5 ring-1 ring-black/5">
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-[0.14em] text-ink/45">
                WhatsApp do cliente (fictício — edite para testar)
              </label>
              <input
                value={numeroWhats}
                onChange={(e) => setNumeroWhats(e.target.value)}
                placeholder="+55 11 90000-0000"
                className="w-full rounded-lg bg-white px-2.5 py-1.5 font-mono text-xs text-ink ring-1 ring-black/10 outline-none focus:ring-brand"
              />
              {whatsStatus && <p className="mt-1.5 text-[11px] text-ink/60">{whatsStatus}</p>}
            </div>
          )}

          <div className="flex-1 space-y-2.5 overflow-y-auto rounded-xl bg-white/70 p-3 ring-1 ring-black/5">
            {mensagens.length === 0 && (
              <p className="py-10 text-center text-xs text-ink/45">
                Conclua uma etapa e envie ao cliente para simular a notificação.
              </p>
            )}
            {mensagens.map((m) => (
              <div
                key={m.id}
                className={`max-w-[88%] rounded-xl px-3 py-2 text-xs whitespace-pre-line ${
                  m.autor === "oficina"
                    ? "ml-auto bg-brand text-brand-foreground"
                    : "bg-white text-ink ring-1 ring-black/5"
                }`}
              >
                {m.canal === "email" && (
                  <span className="mb-1 block font-mono text-[9px] uppercase opacity-70">
                    E-mail enviado
                  </span>
                )}
                {m.texto}
                <span className="mt-1 block text-right font-mono text-[9px] opacity-60">{m.hora}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

type Atualizar = (id: string, patch: Partial<Etapa>) => void;

function ResumoSimples({ etapa }: { etapa: Etapa }) {
  return (
    <p className="mt-1.5 text-xs text-ink/60">
      {etapa.tipo === "orcamento" && `Cotação ${etapa.valor ?? "—"} · ${etapa.orcamentoAprovado ? "aprovada pelo cliente" : "aguardando resposta"}`}
      {etapa.tipo === "agendado" && `Agendamento: ${etapa.agendadoEm || "a definir"} · ${(etapa.lembretes ?? []).filter((l) => l.ativo).length} lembrete(s) ativos`}
      {etapa.tipo === "servico" &&
        `${etapa.midias.length} evidência(s) · ${etapa.aprovadoPor ? "conferida" : "em andamento"}`}
      {etapa.tipo === "problema" &&
        `${etapa.descricao || "Aguardando descrição técnica"} · ${etapa.alteracaoValor || "valor a definir"}`}
      {etapa.tipo === "avaliacao" && `Nota do cliente: ${etapa.nota ?? "aguardando"}`}
      {etapa.tipo === "relacionamento" &&
        `${(etapa.cadencia ?? []).filter((c) => c.enviado).length}/${(etapa.cadencia ?? []).length} contatos da régua enviados`}
    </p>
  );
}

function BlocoOrcamento({ etapa, atualizar, podeAprovar }: { etapa: Etapa; atualizar: Atualizar; podeAprovar: boolean }) {
  return (
    <div className="mt-2 space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={etapa.valor ?? ""}
          onChange={(e) => atualizar(etapa.id, { valor: e.target.value })}
          placeholder="Valor da cotação"
          className="rounded-lg bg-white px-3 py-2 text-xs ring-1 ring-black/5 focus:ring-2 focus:ring-brand focus:outline-none"
        />
        <button
          onClick={() =>
            atualizar(etapa.id, {
              orcamentoAprovado: !etapa.orcamentoAprovado,
              aprovadoPor: !etapa.orcamentoAprovado ? "Guilherme Paixão · Gerente" : null,
            })
          }
          disabled={!podeAprovar}
          className={`rounded-lg px-3 py-2 text-xs font-semibold disabled:opacity-45 ${
            etapa.orcamentoAprovado ? "bg-ok text-white" : "bg-ink text-paper"
          }`}
        >
          {etapa.orcamentoAprovado ? "Orçamento aprovado ✓" : "Marcar como aprovado"}
        </button>
      </div>
      <textarea
        value={etapa.descricao}
        onChange={(e) => atualizar(etapa.id, { descricao: e.target.value })}
        rows={2}
        placeholder="Itens cotados, validade da proposta…"
        className="w-full resize-none rounded-lg bg-white px-3 py-2 text-xs ring-1 ring-black/5 placeholder:text-ink/35 focus:ring-2 focus:ring-brand focus:outline-none"
      />
    </div>
  );
}

function ServicoDescricao({ etapa, atualizar }: { etapa: Etapa; atualizar: Atualizar }) {
  const dictation = useVoiceDictation((texto) =>
    atualizar(etapa.id, { descricao: [etapa.descricao.trim(), texto].filter(Boolean).join(" ") }),
  );
  return (
    <div className="mt-2">
      <div className="relative">
        <textarea value={etapa.descricao} onChange={(e) => atualizar(etapa.id, { descricao: e.target.value, ia: null })} rows={2} placeholder={etapa.tipo === "problema" ? "Descreva o problema encontrado e o impacto no serviço…" : "Descreva o que foi feito nesta etapa…"} className="w-full resize-none rounded-lg bg-white px-3 py-2 pr-11 text-xs text-ink ring-1 ring-black/5 placeholder:text-ink/35 focus:ring-2 focus:ring-brand focus:outline-none" />
        <button type="button" onClick={() => void (dictation.recording ? dictation.stop() : dictation.start())} disabled={dictation.processing} aria-label={dictation.recording ? "Parar ditado" : "Ditado por voz"} title={dictation.recording ? "Parar ditado" : "Ditado por voz"} className={`absolute right-2 bottom-2 grid size-7 place-items-center rounded-full ${dictation.recording ? "bg-destructive text-destructive-foreground" : "bg-ink/5 text-ink/60"}`}>
          <Mic className="size-3.5" />
        </button>
      </div>
      {(dictation.recording || dictation.processing || dictation.error) && <p className={`mt-1 font-mono text-[10px] ${dictation.error ? "text-destructive" : "text-ink/45"}`}>{dictation.error ?? (dictation.recording ? "Gravando… toque para finalizar" : "Transcrevendo gravação…")}</p>}
    </div>
  );
}

function BlocoAgendado({ etapa, atualizar }: { etapa: Etapa; atualizar: Atualizar }) {
  const lembretes = etapa.lembretes ?? [];
  return (
    <div className="mt-2 space-y-2">
      <input
        type="datetime-local"
        value={etapa.agendadoEm ?? ""}
        onChange={(e) =>
          atualizar(etapa.id, {
            agendadoEm: e.target.value,
            aprovadoPor: e.target.value ? "Agenda confirmada com o cliente" : null,
          })
        }
        className="rounded-lg bg-white px-3 py-2 text-xs ring-1 ring-black/5 focus:ring-2 focus:ring-brand focus:outline-none"
      />
      <div className="rounded-lg border border-dashed border-ink/20 bg-white/60 p-2.5">
        <p className="font-mono text-[10px] uppercase tracking-wide text-ink/45">
          Avisos automáticos antes da data
        </p>
        <div className="mt-1.5 grid grid-cols-1 gap-1 sm:grid-cols-2">
          {lembretes.map((l) => (
            <label key={l.id} className="flex items-center gap-2 text-xs text-ink/70">
              <input
                type="checkbox"
                checked={l.ativo}
                onChange={() =>
                  atualizar(etapa.id, {
                    lembretes: lembretes.map((x) =>
                      x.id === l.id ? { ...x, ativo: !x.ativo } : x,
                    ),
                  })
                }
                className="size-4 accent-[var(--brand)]"
              />
              {l.rotulo}
            </label>
          ))}
        </div>
        <p className="mt-1.5 font-mono text-[10px] text-ink/40">
          As preferências padrão de cada perfil ficam no seletor de perfil, no topo.
        </p>
      </div>
    </div>
  );
}

function BlocoAvaliacao({ etapa, atualizar }: { etapa: Etapa; atualizar: Atualizar }) {
  return (
    <div className="mt-2 space-y-2">
      <p className="font-mono text-[10px] uppercase tracking-wide text-ink/45">
        Pesquisa enviada no dia seguinte à entrega
      </p>
      <div className="flex gap-1.5">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            onClick={() =>
              atualizar(etapa.id, { nota: n, aprovadoPor: `Avaliação registrada · nota ${n}` })
            }
            className={`size-8 rounded-lg text-sm font-semibold ring-1 ring-black/5 ${
              (etapa.nota ?? 0) >= n ? "bg-accent-warm text-ink" : "bg-white text-ink/40"
            }`}
          >
            {n}
          </button>
        ))}
      </div>
      <textarea
        value={etapa.comentario ?? ""}
        onChange={(e) => atualizar(etapa.id, { comentario: e.target.value })}
        rows={2}
        placeholder="Comentário do cliente…"
        className="w-full resize-none rounded-lg bg-white px-3 py-2 text-xs ring-1 ring-black/5 placeholder:text-ink/35 focus:ring-2 focus:ring-brand focus:outline-none"
      />
    </div>
  );
}

function BlocoRelacionamento({
  etapa,
  atualizar,
  onEnviar,
}: {
  etapa: Etapa;
  atualizar: Atualizar;
  onEnviar: (texto: string) => void;
}) {
  const cadencia = etapa.cadencia ?? [];
  const enviados = cadencia.filter((c) => c.enviado).length;

  return (
    <div className="mt-2">
      <p className="font-mono text-[10px] uppercase tracking-wide text-ink/45">
        Régua de recontato · {enviados}/{cadencia.length} enviados
      </p>
      <div className="mt-1.5 space-y-1.5">
        {cadencia.map((c) => (
          <div
            key={c.id}
            className="flex flex-wrap items-center gap-2 rounded-lg bg-white px-2.5 py-2 ring-1 ring-black/5"
          >
            <span className="w-24 font-mono text-[10px] uppercase text-ink/50">{c.rotulo}</span>
            <span className="min-w-0 flex-1 truncate text-xs text-ink/70">{c.oferta}</span>
            <button
              onClick={() => {
                const novo = cadencia.map((x) => (x.id === c.id ? { ...x, enviado: true } : x));
                atualizar(etapa.id, {
                  cadencia: novo,
                  aprovadoPor: novo.every((x) => x.enviado)
                    ? "Régua concluída · relacionamento encerrado em 2 anos"
                    : etapa.aprovadoPor,
                });
                if (!c.enviado)
                  onEnviar(
                    `GRUPO SINAL · ${c.rotulo} após o serviço: ${c.oferta}. Agende pelo nosso canal e garanta o benefício.`,
                  );
              }}
              disabled={c.enviado}
              className={`rounded-md px-2.5 py-1 font-mono text-[10px] uppercase ${
                c.enviado ? "bg-ok/15 text-ok" : "bg-ink text-paper"
              }`}
            >
              {c.enviado ? "Enviado" : "Enviar cupom"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
