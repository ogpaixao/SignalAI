import termostato from "@/assets/oem-termostato.jpg";
import sensor from "@/assets/oem-sensor.jpg";

export type ApoioOEM = {
  id: string;
  tipo: "imagem" | "video";
  titulo: string;
  fonte: string;
  referencia: string;
  src: string;
  duracao?: string;
  codigos: string[];
};

export const APOIOS_OEM: ApoioOEM[] = [
  {
    id: "oem1",
    tipo: "imagem",
    titulo: "Localização do termostato no circuito de arrefecimento",
    fonte: "Manual de serviço da montadora",
    referencia: "Seção 16-04 · fig. 3",
    src: termostato,
    codigos: ["P0128", "P0115", "P0116"],
  },
  {
    id: "oem2",
    tipo: "imagem",
    titulo: "Pinagem do sensor de temperatura e teste com multímetro",
    fonte: "Manual de serviço da montadora",
    referencia: "Seção 16-11 · fig. 7",
    src: sensor,
    codigos: ["P0128", "P0115", "P0116", "P0117", "P0118"],
  },
  {
    id: "oem3",
    tipo: "video",
    titulo: "Procedimento de sangria do sistema de arrefecimento",
    fonte: "Vídeo técnico oficial da montadora",
    referencia: "TSB 21-118 · vídeo",
    src: "",
    duracao: "04:12",
    codigos: ["P0128", "P0217"],
  },
  {
    id: "oem4",
    tipo: "video",
    titulo: "Remoção da carcaça do termostato sem danificar a junta",
    fonte: "Vídeo técnico oficial da montadora",
    referencia: "TSB 19-042 · vídeo",
    src: "",
    duracao: "06:35",
    codigos: ["P0128"],
  },
];
