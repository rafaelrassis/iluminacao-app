// Estado compartilhado do wizard (E1–E5). Sem lib externa: Context + useState.

import React, { createContext, useContext, useMemo, useState } from "react";

export interface EstadoWizard {
  // E1 — questionário
  ambiente: string | null;
  luxBase: number;
  permanencia: string | null;
  usos: string[];
  idades: string[];
  luxAlvo: number | null;
  // E2 — medição
  luxMedido: number | null;
  sensorIndisponivel: boolean;
  // E3 — foto
  fotoUri: string | null;
  fotoBase64: string | null;
  corPredominante: string | null;
  tendenciaCor: string | null;
  brilhoMedio: number | null;
  // E4/E5 — análise
  analise: string | null;
  estilo: string | null;
}

const ESTADO_INICIAL: EstadoWizard = {
  ambiente: null,
  luxBase: 0,
  permanencia: null,
  usos: [],
  idades: [],
  luxAlvo: null,
  luxMedido: null,
  sensorIndisponivel: false,
  fotoUri: null,
  fotoBase64: null,
  corPredominante: null,
  tendenciaCor: null,
  brilhoMedio: null,
  analise: null,
  estilo: null,
};

interface ContextoWizard {
  estado: EstadoWizard;
  atualizar: (parcial: Partial<EstadoWizard>) => void;
  reiniciar: () => void;
}

const Contexto = createContext<ContextoWizard | null>(null);

export function WizardProvider({ children }: { children: React.ReactNode }) {
  const [estado, setEstado] = useState<EstadoWizard>(ESTADO_INICIAL);

  const valor = useMemo<ContextoWizard>(
    () => ({
      estado,
      atualizar: (parcial) => setEstado((atual) => ({ ...atual, ...parcial })),
      reiniciar: () => setEstado(ESTADO_INICIAL),
    }),
    [estado]
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useWizard(): ContextoWizard {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error("useWizard deve ser usado dentro de WizardProvider");
  return ctx;
}
