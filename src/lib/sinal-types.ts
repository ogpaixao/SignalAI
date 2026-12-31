import type { PreVerificacao } from "./sinal.functions";

export type Midia = {
  id: string;
  url: string;
  nome: string;
  tipo: "foto" | "video";
};

export type Fase = "pre" | "servico" | "pos";
export type TipoEtapa =
  | "orcamento"
  | "agendado"
  | "servico"
  | "problema"
  | "avaliacao"
  | "relacionamento";

export type Lembrete = { id: string; rotulo: string; ativo: boolean };
export type ContatoCadencia = { id: string; rotulo: string; oferta: string; enviado: boolean };

export type Etapa = {
  id: string;
  titulo: string;
  descricao: string;
  fase: Fase;
  tipo: TipoEtapa;
  midias: Midia[];
  ia: PreVerificacao | null;
  aprovadoPor: string | null;
  enviadoAoCliente: boolean;
  // campos específicos
  valor?: string;
  orcamentoAprovado?: boolean;
  agendadoEm?: string;
  lembretes?: Lembrete[];
  nota?: number | null;
  comentario?: string;
  cadencia?: ContatoCadencia[];
  alteracaoValor?: string;
};

export type Mensagem = {
  id: string;
  canal: "chat" | "email";
  autor: "oficina" | "cliente";
  texto: string;
  hora: string;
};

const vazio = {
  descricao: "",
  midias: [] as Midia[],
  ia: null,
  aprovadoPor: null,
  enviadoAoCliente: false,
};

export const ETAPAS_INICIAIS: Etapa[] = [
  {
    id: "p1",
    titulo: "Orçamento · cotação do cliente",
    fase: "pre",
    tipo: "orcamento",
    valor: "R$ 1.180,00",
    orcamentoAprovado: false,
    ...vazio,
  },
  {
    id: "p2",
    titulo: "Agendado · reserva de box e lembretes",
    fase: "pre",
    tipo: "agendado",
    agendadoEm: "",
    lembretes: [
      { id: "l1", rotulo: "Lembrete 7 dias antes", ativo: true },
      { id: "l2", rotulo: "Lembrete 3 dias antes", ativo: true },
      { id: "l3", rotulo: "Lembrete 1 dia antes", ativo: true },
      { id: "l4", rotulo: "Lembrete na manhã do dia", ativo: false },
    ],
    ...vazio,
  },
  { id: "e1", titulo: "Recepção e leitura do scanner", fase: "servico", tipo: "servico", ...vazio },
  {
    id: "e2",
    titulo: "Desmontagem e identificação da peça",
    fase: "servico",
    tipo: "servico",
    ...vazio,
  },
  { id: "e3", titulo: "Substituição da peça", fase: "servico", tipo: "servico", ...vazio },
  { id: "e4", titulo: "Teste final e entrega", fase: "servico", tipo: "servico", ...vazio },
  {
    id: "s1",
    titulo: "Pós-venda · avaliação do serviço (D+1)",
    fase: "pos",
    tipo: "avaliacao",
    nota: null,
    comentario: "",
    ...vazio,
  },
  {
    id: "s2",
    titulo: "Pós-venda · relacionamento e cupons",
    fase: "pos",
    tipo: "relacionamento",
    cadencia: [
      { id: "c1", rotulo: "1 semana", oferta: "Check-up gratuito de retorno", enviado: false },
      { id: "c2", rotulo: "1 mês", oferta: "Cupom 10% em troca de óleo", enviado: false },
      { id: "c3", rotulo: "3 meses", oferta: "Alinhamento com 15% off", enviado: false },
      { id: "c4", rotulo: "6 meses", oferta: "Revisão preventiva com desconto", enviado: false },
      { id: "c5", rotulo: "1 ano", oferta: "Cupom de revisão anual", enviado: false },
      { id: "c6", rotulo: "1 ano e meio", oferta: "Inspeção de freios cortesia", enviado: false },
      { id: "c7", rotulo: "2 anos", oferta: "Revisão completa · encerra a régua", enviado: false },
    ],
    ...vazio,
  },
];

export const hora = () =>
  new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
