import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { validarPedido } from "@/lib/validacao";
import { permitido } from "@/lib/rateLimit";
import { analisarAmbiente } from "@/lib/anthropic";

export const runtime = "nodejs";
export const maxDuration = 60;

function ipDoCliente(req: NextRequest): string {
  const encaminhado = req.headers.get("x-forwarded-for");
  if (encaminhado) return encaminhado.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "desconhecido";
}

export async function POST(req: NextRequest) {
  const ip = ipDoCliente(req);
  if (!permitido(ip)) {
    return NextResponse.json(
      { erro: "Muitas análises em pouco tempo. Tente de novo em até uma hora." },
      { status: 429 }
    );
  }

  let corpo: unknown;
  try {
    corpo = await req.json();
  } catch {
    return NextResponse.json({ erro: "Corpo da requisição não é um JSON válido." }, { status: 400 });
  }

  const validacao = validarPedido(corpo);
  if (!validacao.ok) {
    return NextResponse.json({ erro: validacao.erro }, { status: 400 });
  }

  try {
    const analise = await analisarAmbiente(validacao.dados);
    return NextResponse.json({ analise });
  } catch (e) {
    if (e instanceof Anthropic.APIError) {
      console.error(`Falha na Anthropic (${e.status}): ${e.message}`);
    } else {
      console.error("Falha ao analisar:", e);
    }
    return NextResponse.json(
      { erro: "Não foi possível concluir a análise agora. Tente de novo em instantes." },
      { status: 502 }
    );
  }
}
