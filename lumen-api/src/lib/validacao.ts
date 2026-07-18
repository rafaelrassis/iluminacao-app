// Validação do payload de /api/analisar.
// Sem lib de schema no MVP1 — validação manual, mensagens em português.

export interface PedidoAnalise {
  ambiente: string;
  permanencia: string;
  usos: string[];
  idades: string[];
  luxAlvo: number;
  luxMedido: number | null;
  corPredominante: string | null;
  tendenciaCor: string | null;
  brilhoMedio: number | null;
  estilo: string | null;
  fotoBase64: string;
  fotoMediaType: "image/jpeg" | "image/png";
}

// 2 MB de binário ≈ 2,8 MB em base64 (4/3 + margem)
const MAX_FOTO_BASE64 = 2.8 * 1024 * 1024;

export type ResultadoValidacao =
  | { ok: true; dados: PedidoAnalise }
  | { ok: false; erro: string };

export function validarPedido(corpo: unknown): ResultadoValidacao {
  if (typeof corpo !== "object" || corpo === null) {
    return { ok: false, erro: "Corpo da requisição inválido." };
  }
  const b = corpo as Record<string, unknown>;

  if (typeof b.ambiente !== "string" || b.ambiente.trim() === "") {
    return { ok: false, erro: "Campo 'ambiente' é obrigatório." };
  }
  if (typeof b.permanencia !== "string" || b.permanencia.trim() === "") {
    return { ok: false, erro: "Campo 'permanencia' é obrigatório." };
  }
  if (!Array.isArray(b.usos) || !b.usos.every((u) => typeof u === "string")) {
    return { ok: false, erro: "Campo 'usos' deve ser uma lista de textos." };
  }
  if (
    !Array.isArray(b.idades) ||
    b.idades.length === 0 ||
    !b.idades.every((i) => typeof i === "string")
  ) {
    return { ok: false, erro: "Campo 'idades' deve ser uma lista com ao menos uma faixa etária." };
  }
  if (typeof b.luxAlvo !== "number" || !Number.isFinite(b.luxAlvo) || b.luxAlvo <= 0) {
    return { ok: false, erro: "Campo 'luxAlvo' deve ser um número positivo." };
  }
  if (b.luxMedido !== null && b.luxMedido !== undefined) {
    if (typeof b.luxMedido !== "number" || !Number.isFinite(b.luxMedido) || b.luxMedido < 0) {
      return { ok: false, erro: "Campo 'luxMedido' deve ser um número não negativo ou nulo." };
    }
  }
  if (typeof b.fotoBase64 !== "string" || b.fotoBase64.length === 0) {
    return { ok: false, erro: "Campo 'fotoBase64' é obrigatório." };
  }
  if (b.fotoBase64.length > MAX_FOTO_BASE64) {
    return { ok: false, erro: "Foto grande demais. Comprima para até 2 MB antes de enviar." };
  }
  if (b.fotoMediaType !== "image/jpeg" && b.fotoMediaType !== "image/png") {
    return { ok: false, erro: "Campo 'fotoMediaType' deve ser 'image/jpeg' ou 'image/png'." };
  }
  const estilo = typeof b.estilo === "string" && b.estilo.trim() !== "" ? b.estilo.trim() : null;
  if (estilo !== null && estilo.length > 200) {
    return { ok: false, erro: "Campo 'estilo' deve ter no máximo 200 caracteres." };
  }

  return {
    ok: true,
    dados: {
      ambiente: b.ambiente.trim(),
      permanencia: b.permanencia.trim(),
      usos: b.usos as string[],
      idades: b.idades as string[],
      luxAlvo: b.luxAlvo,
      luxMedido: b.luxMedido == null ? null : (b.luxMedido as number),
      corPredominante: typeof b.corPredominante === "string" ? b.corPredominante : null,
      tendenciaCor: typeof b.tendenciaCor === "string" ? b.tendenciaCor : null,
      brilhoMedio: typeof b.brilhoMedio === "number" ? b.brilhoMedio : null,
      estilo,
      fotoBase64: b.fotoBase64,
      fotoMediaType: b.fotoMediaType,
    },
  };
}
