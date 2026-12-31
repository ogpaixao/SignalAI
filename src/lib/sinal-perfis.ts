export type PerfilId = "gerente" | "posvenda" | "mecanico";

export type Permissao =
  | "aprovar"
  | "executar_servico"
  | "enviar_cliente"
  | "ver_mensagens"
  | "atribuir_equipe";

export type Perfil = {
  id: PerfilId;
  nome: string;
  papel: string;
  iniciais: string;
  descricao: string;
  cargo: string;
  setor: string;
  concessionaria: string;
  email: string;
  telefone: string;
  especialidade: string;
  permissoes: readonly Permissao[];
  abas: readonly ("agenda" | "diagnostico" | "timeline" | "laudo")[];
};

export const PERFIS: Perfil[] = [
  {
    id: "gerente",
    nome: "Guilherme Paixão",
    papel: "Gerente da unidade",
    iniciais: "GP",
    descricao: "Acesso total: agenda, diagnóstico, timeline completa, mensagens e laudo.",
    cargo: "Gerente da unidade",
    setor: "Gestão de pós-venda",
    concessionaria: "GRUPO SINAL · Unidade Lapa",
    email: "guilherme.paixao@gruposinal.com.br",
    telefone: "(11) 3456-4821",
    especialidade: "Gestão técnica e qualidade",
    permissoes: ["aprovar", "enviar_cliente", "ver_mensagens", "atribuir_equipe"],
    abas: ["agenda", "diagnostico", "timeline", "laudo"],
  },
  {
    id: "posvenda",
    nome: "Tatiane Moura",
    papel: "Pós-venda / relacionamento",
    iniciais: "TM",
    descricao: "Acompanha o andamento e cuida das mensagens e e-mails enviados ao cliente.",
    cargo: "Analista de relacionamento",
    setor: "Pós-venda",
    concessionaria: "GRUPO SINAL · Unidade Lapa",
    email: "tatiane.moura@gruposinal.com.br",
    telefone: "(11) 3456-4822",
    especialidade: "Relacionamento e retenção",
    permissoes: ["enviar_cliente", "ver_mensagens"],
    abas: ["agenda", "timeline", "laudo"],
  },
  {
    id: "mecanico",
    nome: "Everton Lima",
    papel: "Mecânico diagnosticador",
    iniciais: "EL",
    descricao: "Diagnóstico com apoio visual da montadora e timeline de execução com evidências.",
    cargo: "Técnico diagnosticador",
    setor: "Oficina",
    concessionaria: "GRUPO SINAL · Unidade Lapa",
    email: "everton.lima@gruposinal.com.br",
    telefone: "(11) 3456-4823",
    especialidade: "Motor e injeção eletrônica",
    permissoes: ["executar_servico"],
    abas: ["agenda", "diagnostico", "timeline", "laudo"],
  },
];

export const EQUIPE_MECANICOS = [
  "Everton Lima · Motor e injeção",
  "Sandra Yamada · Elétrica",
  "Rafael Pontes · Suspensão e freios",
];

export const EQUIPE_POSVENDA = [
  "Tatiane Moura · Carteira Frota",
  "Bruno Cardoso · Varejo",
  "Larissa Nunes · Pós-venda digital",
];

export const perfilPorId = (id: PerfilId) => PERFIS.find((p) => p.id === id) ?? PERFIS[0]!;

export const pode = (perfil: Perfil, permissao: Permissao) =>
  perfil.permissoes.includes(permissao);
