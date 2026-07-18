// Cálculo da iluminância alvo por ambiente e idade (base: NBR ISO/CIE 8995-1).
// Regra do MVP1: luxAlvo = luxBase × max(fatores das idades selecionadas).

export interface OpcaoAmbiente {
  nome: string;
  luxBase: number;
}

export const AMBIENTES: OpcaoAmbiente[] = [
  { nome: "Sala de estar", luxBase: 150 },
  { nome: "Quarto", luxBase: 100 },
  { nome: "Cozinha", luxBase: 300 },
  { nome: "Banheiro", luxBase: 200 },
  { nome: "Home office", luxBase: 500 },
  { nome: "Sala de jantar", luxBase: 200 },
  { nome: "Corredor", luxBase: 100 },
  { nome: "Varanda", luxBase: 100 },
];

export const PERMANENCIAS = ["<1h/dia", "1–3h/dia", "3–6h/dia", ">6h/dia"];

export const USOS = [
  "descanso/lazer",
  "trabalho/estudo",
  "refeições",
  "tarefas domésticas",
  "convivência",
];

export interface FaixaEtaria {
  rotulo: string;
  fator: number;
}

export const FAIXAS_ETARIAS: FaixaEtaria[] = [
  { rotulo: "0–12", fator: 1.0 },
  { rotulo: "13–39", fator: 1.0 },
  { rotulo: "40–54", fator: 1.2 },
  { rotulo: "55–64", fator: 1.5 },
  { rotulo: "65+", fator: 2.0 },
];

export function calcularLuxAlvo(luxBase: number, idadesSelecionadas: string[]): number {
  const fatores = FAIXAS_ETARIAS.filter((f) => idadesSelecionadas.includes(f.rotulo)).map(
    (f) => f.fator
  );
  const fator = fatores.length > 0 ? Math.max(...fatores) : 1.0;
  return Math.round(luxBase * fator);
}
