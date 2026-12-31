export const VEICULO_INFO = {
  modelo: "Toyota Corolla 2019",
  km: "142.380 km",
  placa: "GSL-4B21",
  chassi: "9BRBL3HE8K0123456",
  cor: "Prata Metálico",
  combustivel: "Flex",
  os: "#4821",
};

export const DONO_ATUAL = {
  nome: "Guilherme Paixão",
  desde: "Mar/2023",
  vinculo: "Cliente Frota Grupo Sinal · Plano Prata",
  contato: "(11) 98844-2210 · guilherme@exemplo.com.br",
  visitas: 6,
};

export const DONO_ANTERIOR = {
  nome: "Renata Albuquerque",
  periodo: "Jan/2019 – Fev/2023",
  vinculo: "Cliente da concessionária Sinal Motors (revisões de fábrica)",
};

export type LaudoHistorico = {
  id: string;
  data: string;
  km: string;
  dono: string;
  local: string;
  problema: string;
  servico: string;
  pecas: string;
  evidencias: number;
};

export const HISTORICO_LAUDOS: LaudoHistorico[] = [
  {
    id: "h1",
    data: "12/03/2019",
    km: "10.240 km",
    dono: "Renata Albuquerque",
    local: "Concessionária Sinal Motors",
    problema: "Revisão de garantia 10.000 km",
    servico: "Troca de óleo e filtros, inspeção de freios e suspensão",
    pecas: "Óleo 0W20 · Filtro de óleo · Filtro de ar",
    evidencias: 4,
  },
  {
    id: "h2",
    data: "27/09/2020",
    km: "48.910 km",
    dono: "Renata Albuquerque",
    local: "Concessionária Sinal Motors",
    problema: "Ruído na suspensão dianteira",
    servico: "Substituição de bieletas e alinhamento/balanceamento",
    pecas: "Par de bieletas OEM",
    evidencias: 6,
  },
  {
    id: "h3",
    data: "05/07/2022",
    km: "96.520 km",
    dono: "Renata Albuquerque",
    local: "Concessionária Sinal Motors",
    problema: "Falha P0301 — falha de ignição no cilindro 1",
    servico: "Troca de velas e bobina do cilindro 1",
    pecas: "4 velas iridium · 1 bobina de ignição",
    evidencias: 5,
  },
  {
    id: "h4",
    data: "18/08/2024",
    km: "121.700 km",
    dono: "Guilherme Paixão",
    local: "Oficina Grupo Sinal · Unidade Lapa",
    problema: "Freios com trepidação",
    servico: "Substituição de pastilhas e usinagem de discos",
    pecas: "Jogo de pastilhas dianteiras",
    evidencias: 7,
  },
  {
    id: "h5",
    data: "02/02/2026",
    km: "138.050 km",
    dono: "Guilherme Paixão",
    local: "Oficina Grupo Sinal · Unidade Lapa",
    problema: "Superaquecimento intermitente",
    servico: "Limpeza do sistema de arrefecimento e troca de fluido",
    pecas: "Fluido de arrefecimento 4L",
    evidencias: 3,
  },
];
