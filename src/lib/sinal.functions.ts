import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { callGatewayJson } from "./ai.server";

export type Causa = {
  titulo: string;
  detalhe: string;
  probabilidade: number;
};

export type Diagnostico = {
  codigo: string;
  resumo: string;
  gravidade: string;
  origem: string;
  causas: Causa[];
  passos: string[];
};

const DiagnosticoInput = z.object({
  codigo: z.string().min(2).max(12),
  veiculo: z.string().max(80).default(""),
});

export const diagnosticarCodigo = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => DiagnosticoInput.parse(input))
  .handler(async ({ data }): Promise<Diagnostico> => {
    const json = await callGatewayJson(
      [
        "Você é um assistente técnico automotivo do GRUPO SINAL, uma rede de oficinas no Brasil.",
        "Explique o código de falha OBD-II com base nas informações padrão de manual de montadora.",
        "Responda SEMPRE em português do Brasil, linguagem simples e direta para mecânicos de oficina.",
        'Responda apenas JSON no formato: {"resumo":"","gravidade":"Baixa|Moderada|Alta","origem":"","causas":[{"titulo":"","detalhe":"","probabilidade":0}],"passos":[""]}',
        "Liste exatamente 3 causas ordenadas da mais provável para a menos provável, probabilidade de 0 a 100.",
        "Liste 3 a 5 passos de verificação objetivos. 'origem' deve indicar a base de referência, ex: 'Manual OEM'.",
      ].join(" "),
      `Código do scanner: ${data.codigo}. Veículo: ${data.veiculo || "não informado"}.`,
    );

    const causas = Array.isArray(json['causas']) ? (json['causas'] as Causa[]) : [];
    return {
      codigo: data.codigo.toUpperCase(),
      resumo: String(json['resumo'] ?? "Sem descrição disponível."),
      gravidade: String(json['gravidade'] ?? "Moderada"),
      origem: String(json['origem'] ?? "Manual OEM"),
      causas: causas.slice(0, 3).map((c) => ({
        titulo: String(c?.titulo ?? ""),
        detalhe: String(c?.detalhe ?? ""),
        probabilidade: Math.max(0, Math.min(100, Number(c?.probabilidade) || 0)),
      })),
      passos: (Array.isArray(json['passos']) ? json['passos'] : []).map(String).slice(0, 5),
    };
  });

export type PreVerificacao = {
  aprovado: boolean;
  confianca: number;
  observacao: string;
  pendencias: string[];
};

const EvidenciaInput = z.object({
  etapa: z.string().min(1).max(120),
  descricao: z.string().max(400).default(""),
  imagem: z.string().nullable().default(null),
});

export const preVerificarEvidencia = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => EvidenciaInput.parse(input))
  .handler(async ({ data }): Promise<PreVerificacao> => {
    const instrucao = [
      "Você é o revisor de qualidade por IA do GRUPO SINAL.",
      "Avalie se a evidência enviada pelo mecânico comprova a etapa do serviço.",
      "Compare explicitamente a descrição com o que está visível na imagem. Reprove se a foto não comprovar o texto, estiver ilegível, genérica ou não mostrar a peça/ação descrita.",
      "Aponte divergências entre texto e imagem e liste o que precisa aparecer em uma nova evidência.",
      "Responda em português do Brasil, tom profissional e curto.",
      'Responda apenas JSON: {"aprovado":true,"confianca":0,"observacao":"","pendencias":[""]}',
      "confianca de 0 a 100. pendencias: até 3 itens do que falta para a aprovação humana.",
    ].join(" ");

    const texto = `Etapa: ${data.etapa}. Descrição do mecânico: ${data.descricao || "sem descrição"}.`;

    const json = await callGatewayJson(
      instrucao,
      data.imagem
        ? [
            { type: "text" as const, text: texto },
            { type: "image_url" as const, image_url: { url: data.imagem } },
          ]
        : texto,
    );

    return {
      aprovado: Boolean(json['aprovado']),
      confianca: Math.max(0, Math.min(100, Number(json['confianca']) || 0)),
      observacao: String(json['observacao'] ?? ""),
      pendencias: (Array.isArray(json['pendencias']) ? json['pendencias'] : []).map(String).slice(0, 3),
    };
  });
