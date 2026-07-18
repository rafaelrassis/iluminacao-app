import Anthropic from "@anthropic-ai/sdk";
import type { PedidoAnalise } from "./validacao";

const MODELO = "claude-sonnet-4-6";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const SISTEMA = `Você é um lighting designer brasileiro experiente, especializado em iluminação residencial.
Analise a foto do ambiente e os dados do questionário e produza um diagnóstico prático e acessível, em português do Brasil.

Regras de formato (obrigatórias):
- Responda em texto simples (sem markdown), com no máximo ~300 palavras.
- Estruture a resposta EXATAMENTE nestas 4 seções, com os títulos em caixa alta, nesta ordem:
DIAGNÓSTICO
PLANO DE LUZ
LISTA DE COMPRAS
CUIDADO
- DIAGNÓSTICO: avalie a iluminação atual vista na foto (quantidade, distribuição, temperatura de cor, sombras). Se houver medição de lux, compare EXPLICITAMENTE o valor medido com o alvo ajustado por idade (norma NBR ISO/CIE 8995-1) e diga se está adequado, abaixo ou acima.
- PLANO DE LUZ: proponha um plano em camadas (geral, tarefa, destaque/acento) adequado ao ambiente, aos usos e às idades dos usuários.
- LISTA DE COMPRAS: itens objetivos e encontráveis no Brasil (ex.: "2 lâmpadas LED bulbo E27 9W 3000K", "1 fita LED 2700K 5m com fonte", "1 luminária de mesa articulada"), com quantidade, potência e temperatura de cor.
- CUIDADO: um alerta curto e relevante (ofuscamento, excesso de contraste, temperatura de cor errada para o uso, segurança elétrica etc.).
- Se um estilo for informado, adapte TODAS as seções ao estilo pedido (materiais, acabamentos e tipos de luminária coerentes com ele).`;

function montarContexto(p: PedidoAnalise): string {
  const linhas = [
    `Ambiente: ${p.ambiente}`,
    `Tempo de permanência: ${p.permanencia}`,
    `Usos do ambiente: ${p.usos.length > 0 ? p.usos.join(", ") : "não informado"}`,
    `Faixas etárias dos usuários: ${p.idades.join(", ")}`,
    `Iluminância alvo ajustada por idade (NBR ISO/CIE 8995-1): ${p.luxAlvo} lux`,
    p.luxMedido !== null
      ? `Iluminância medida com o sensor do celular na área de uso: ${Math.round(p.luxMedido)} lux`
      : "Iluminância medida: não disponível (aparelho sem sensor de luz) — baseie-se apenas na foto",
  ];
  if (p.corPredominante) linhas.push(`Cor predominante da foto (análise local): ${p.corPredominante}`);
  if (p.tendenciaCor) linhas.push(`Tendência de temperatura de cor da foto: ${p.tendenciaCor}`);
  if (p.brilhoMedio !== null) linhas.push(`Brilho médio da foto (0-100): ${p.brilhoMedio}`);
  if (p.estilo) linhas.push(`ESTILO DESEJADO PELO USUÁRIO (adaptar toda a resposta): ${p.estilo}`);
  return linhas.join("\n");
}

export async function analisarAmbiente(pedido: PedidoAnalise): Promise<string> {
  const resposta = await client.messages.create({
    model: MODELO,
    max_tokens: 2048,
    system: SISTEMA,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: {
              type: "base64",
              media_type: pedido.fotoMediaType,
              data: pedido.fotoBase64,
            },
          },
          {
            type: "text",
            text: `Analise a iluminação deste ambiente com base na foto e nos dados abaixo.\n\n${montarContexto(pedido)}`,
          },
        ],
      },
    ],
  });

  const texto = resposta.content
    .filter((bloco) => bloco.type === "text")
    .map((bloco) => bloco.text)
    .join("\n")
    .trim();

  if (!texto) {
    throw new Error("Resposta vazia do modelo.");
  }
  return texto;
}
