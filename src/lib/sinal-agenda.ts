export type TipoEvento = "orcamento" | "servico" | "entrega" | "posvenda";

export type Evento = {
  id: string;
  titulo: string;
  cliente: string;
  veiculo: string;
  tipo: TipoEvento;
  responsavel: string;
  inicio: Date;
  duracao: number; // minutos
};

export const CORES_EVENTO: Record<TipoEvento, { chip: string; barra: string; rotulo: string }> = {
  orcamento: { chip: "bg-accent-warm/15 text-accent-warm", barra: "bg-accent-warm", rotulo: "Orçamento" },
  servico: { chip: "bg-brand/10 text-brand", barra: "bg-brand", rotulo: "Serviço" },
  entrega: { chip: "bg-ok/15 text-ok", barra: "bg-ok", rotulo: "Entrega" },
  posvenda: { chip: "bg-ink/10 text-ink/70", barra: "bg-ink/50", rotulo: "Pós-venda" },
};

function emDias(base: Date, dias: number, hora: number, minuto = 0) {
  const d = new Date(base);
  d.setDate(d.getDate() + dias);
  d.setHours(hora, minuto, 0, 0);
  return d;
}

// Base fixa no protótipo: evita diferenças entre a renderização inicial e o navegador.
export const DATA_AGENDA = new Date("2026-09-13T12:00:00-03:00");


export const EVENTOS: Evento[] = [
  { dias: 0, h: 8, m: 0, dur: 60, titulo: "Leitura de scanner · P0128", cliente: "Guilherme Paixão", veiculo: "Corolla 2019", tipo: "servico" as TipoEvento, responsavel: "Everton Lima" },
  { dias: 0, h: 9, m: 30, dur: 45, titulo: "Cotação de embreagem", cliente: "Marcos Vieira", veiculo: "Onix 2021", tipo: "orcamento" as TipoEvento, responsavel: "Tatiane Moura" },
  { dias: 0, h: 11, m: 0, dur: 90, titulo: "Troca de termostato · OS #4821", cliente: "Guilherme Paixão", veiculo: "Corolla 2019", tipo: "servico" as TipoEvento, responsavel: "Everton Lima" },
  { dias: 0, h: 14, m: 0, dur: 30, titulo: "Entrega e checklist", cliente: "Ana Prado", veiculo: "HB20 2020", tipo: "entrega" as TipoEvento, responsavel: "Guilherme Paixão" },
  { dias: 0, h: 16, m: 30, dur: 20, titulo: "Ligação de avaliação D+1", cliente: "Rogério Sales", veiculo: "Fiesta 2016", tipo: "posvenda" as TipoEvento, responsavel: "Tatiane Moura" },
  { dias: 1, h: 8, m: 30, dur: 60, titulo: "Revisão 40.000 km", cliente: "Fernanda Rocha", veiculo: "Corolla Cross 2023", tipo: "servico" as TipoEvento, responsavel: "Sandra Yamada" },
  { dias: 1, h: 13, m: 0, dur: 45, titulo: "Orçamento de suspensão", cliente: "Pedro Lacerda", veiculo: "Civic 2018", tipo: "orcamento" as TipoEvento, responsavel: "Bruno Cardoso" },
  { dias: 2, h: 10, m: 0, dur: 120, titulo: "Diagnóstico elétrico intermitente", cliente: "Transportes Vale", veiculo: "Hilux 2022", tipo: "servico" as TipoEvento, responsavel: "Sandra Yamada" },
  { dias: 2, h: 15, m: 0, dur: 30, titulo: "Campanha cupom 6 meses", cliente: "Carteira Frota", veiculo: "12 clientes", tipo: "posvenda" as TipoEvento, responsavel: "Larissa Nunes" },
  { dias: 3, h: 9, m: 0, dur: 60, titulo: "Freios · troca de pastilhas", cliente: "Juliana Mota", veiculo: "Argo 2021", tipo: "servico" as TipoEvento, responsavel: "Rafael Pontes" },
  { dias: 4, h: 11, m: 30, dur: 30, titulo: "Entrega Corolla · OS #4821", cliente: "Guilherme Paixão", veiculo: "Corolla 2019", tipo: "entrega" as TipoEvento, responsavel: "Guilherme Paixão" },
  { dias: 5, h: 14, m: 0, dur: 45, titulo: "Orçamento ar-condicionado", cliente: "Clínica Vida", veiculo: "Spin 2019", tipo: "orcamento" as TipoEvento, responsavel: "Bruno Cardoso" },
  { dias: 7, h: 9, m: 0, dur: 60, titulo: "Retorno de garantia", cliente: "Rogério Sales", veiculo: "Fiesta 2016", tipo: "servico" as TipoEvento, responsavel: "Everton Lima" },
  { dias: 9, h: 10, m: 30, dur: 30, titulo: "Cupom 1 mês · fidelidade", cliente: "Ana Prado", veiculo: "HB20 2020", tipo: "posvenda" as TipoEvento, responsavel: "Tatiane Moura" },
  { dias: 12, h: 8, m: 0, dur: 90, titulo: "Revisão de frota (3 veículos)", cliente: "Transportes Vale", veiculo: "Frota", tipo: "servico" as TipoEvento, responsavel: "Rafael Pontes" },
  { dias: -2, h: 10, m: 0, dur: 60, titulo: "Alinhamento e balanceamento", cliente: "Marcos Vieira", veiculo: "Onix 2021", tipo: "servico" as TipoEvento, responsavel: "Rafael Pontes" },
  { dias: -5, h: 16, m: 0, dur: 30, titulo: "Avaliação do serviço", cliente: "Juliana Mota", veiculo: "Argo 2021", tipo: "posvenda" as TipoEvento, responsavel: "Larissa Nunes" },
].map((e, i) => ({
  id: `ev${i}`,
  titulo: e.titulo,
  cliente: e.cliente,
  veiculo: e.veiculo,
  tipo: e.tipo,
  responsavel: e.responsavel,
  inicio: emDias(DATA_AGENDA, e.dias, e.h, e.m),
  duracao: e.dur,
}));

export const mesmoDia = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export const inicioSemana = (d: Date) => {
  const r = new Date(d);
  r.setHours(0, 0, 0, 0);
  r.setDate(r.getDate() - r.getDay());
  return r;
};

export const horaCurta = (d: Date) =>
  d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

export const DIAS_SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
