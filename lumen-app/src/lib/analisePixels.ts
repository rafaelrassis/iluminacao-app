// Análise local da foto: cor predominante, brilho médio e tendência de
// temperatura de cor. Reduz a imagem via expo-image-manipulator e decodifica o
// JPEG em JS puro (jpeg-js) — sem canvas, funciona no Expo Go.

import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { decode } from "jpeg-js";
import { rgbParaHex } from "./cor";

export interface ResultadoPixels {
  corPredominante: string; // hex, ex.: #C8B49A
  brilhoMedio: number; // 0–100
  tendenciaCor: string; // ex.: "quente (~3000K)"
}

function base64ParaBytes(base64: string): Uint8Array {
  // Hermes expõe atob global no runtime do RN moderno
  const binario = globalThis.atob(base64);
  const bytes = new Uint8Array(binario.length);
  for (let i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i);
  return bytes;
}

export async function analisarPixels(uri: string): Promise<ResultadoPixels> {
  // Reduz para 32px de largura: suficiente para média de cor e barato de decodificar
  const contexto = ImageManipulator.manipulate(uri);
  contexto.resize({ width: 32 });
  const imagem = await contexto.renderAsync();
  const salvo = await imagem.saveAsync({ format: SaveFormat.JPEG, compress: 0.9, base64: true });
  if (!salvo.base64) throw new Error("Falha ao gerar imagem reduzida para análise.");

  const { data, width, height } = decode(base64ParaBytes(salvo.base64), { useTArray: true });

  let somaR = 0;
  let somaG = 0;
  let somaB = 0;
  const totalPixels = width * height;
  for (let i = 0; i < totalPixels; i++) {
    somaR += data[i * 4];
    somaG += data[i * 4 + 1];
    somaB += data[i * 4 + 2];
  }
  const r = Math.round(somaR / totalPixels);
  const g = Math.round(somaG / totalPixels);
  const b = Math.round(somaB / totalPixels);

  // Luminância relativa (Rec. 601) em escala 0–100
  const brilhoMedio = Math.round(((0.299 * r + 0.587 * g + 0.114 * b) / 255) * 100);

  // Tendência: razão entre canais quente (R) e frio (B)
  const razao = r / Math.max(1, b);
  let tendenciaCor: string;
  if (razao >= 1.15) tendenciaCor = "quente (~3000K)";
  else if (razao <= 0.9) tendenciaCor = "fria (~5500K)";
  else tendenciaCor = "neutra (~4000K)";

  return { corPredominante: rgbParaHex(r, g, b), brilhoMedio, tendenciaCor };
}

// Comprime a foto para envio: lado maior ≤ 1280 px e base64 ≤ ~2,8 MB (≈2 MB binário).
const MAX_BASE64 = 2.8 * 1024 * 1024;

export async function comprimirFoto(
  uri: string,
  largura: number,
  altura: number
): Promise<{ uri: string; base64: string }> {
  const ladoMaior = Math.max(largura, altura);
  const contexto = ImageManipulator.manipulate(uri);
  if (ladoMaior > 1280) {
    if (largura >= altura) contexto.resize({ width: 1280 });
    else contexto.resize({ height: 1280 });
  }
  const imagem = await contexto.renderAsync();

  for (const qualidade of [0.7, 0.5, 0.35, 0.2]) {
    const salvo = await imagem.saveAsync({
      format: SaveFormat.JPEG,
      compress: qualidade,
      base64: true,
    });
    if (salvo.base64 && salvo.base64.length <= MAX_BASE64) {
      return { uri: salvo.uri, base64: salvo.base64 };
    }
  }
  throw new Error("Não foi possível comprimir a foto para menos de 2 MB.");
}
