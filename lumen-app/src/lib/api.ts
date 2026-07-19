// Cliente do backend lumen-api. A chave da Anthropic vive só no servidor.
//
// Configuração da URL: defina EXPO_PUBLIC_API_URL no .env (ou no ambiente do
// `expo start`). Em desenvolvimento com `next dev` na mesma rede, use o IP da
// máquina, ex.: EXPO_PUBLIC_API_URL=http://192.168.0.10:3000

import type { EstadoWizard } from "./wizard";

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000";

const TIMEOUT_MS = 90_000;

export class ErroApi extends Error {
  constructor(mensagem: string, public status: number | null) {
    super(mensagem);
  }
}

export async function pedirAnalise(estado: EstadoWizard, estilo: string | null): Promise<string> {
  const corpo = {
    ambiente: estado.ambiente,
    permanencia: estado.permanencia,
    usos: estado.usos,
    idades: estado.idades,
    luxAlvo: estado.luxAlvo,
    luxMedido: estado.luxMedido,
    corPredominante: estado.corPredominante,
    tendenciaCor: estado.tendenciaCor,
    brilhoMedio: estado.brilhoMedio,
    estilo,
    fotoBase64: estado.fotoBase64,
    fotoMediaType: "image/jpeg",
  };

  const controlador = new AbortController();
  const timer = setTimeout(() => controlador.abort(), TIMEOUT_MS);

  let resposta: Response;
  try {
    resposta = await fetch(`${API_URL}/api/analisar`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(corpo),
      signal: controlador.signal,
    });
  } catch (e) {
    clearTimeout(timer);
    if (e instanceof Error && e.name === "AbortError") {
      throw new ErroApi("A análise demorou demais. Verifique sua conexão e tente de novo.", null);
    }
    throw new ErroApi("Sem conexão com o servidor. Verifique sua internet e tente de novo.", null);
  }
  clearTimeout(timer);

  let json: { analise?: string; erro?: string } = {};
  try {
    json = await resposta.json();
  } catch {
    // corpo não-JSON — cai na mensagem genérica abaixo
  }

  if (!resposta.ok) {
    // Sem `erro` no corpo = a resposta não veio da rota do lumen-api (crash na
    // inicialização, timeout ou 404 da plataforma) — o código HTTP identifica a camada.
    throw new ErroApi(
      json.erro ??
        `O servidor não conseguiu analisar agora (código ${resposta.status}). Tente de novo em instantes.`,
      resposta.status
    );
  }
  if (!json.analise) {
    throw new ErroApi("Resposta inesperada do servidor. Tente de novo.", resposta.status);
  }
  return json.analise;
}
