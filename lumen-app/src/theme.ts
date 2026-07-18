// Tokens de identidade visual do LUMEN (herdados da POC):
// fundo grafite, âmbar como cor de ação, azul-frio como contraponto.

export const cores = {
  fundo: "#1C1A17",
  fundoElevado: "#26231F",
  borda: "#3A362F",
  ambar: "#FFB84D",
  ambarEscuro: "#8A5A16",
  azulFrio: "#BFD7EA",
  texto: "#F3EFE8",
  textoSuave: "#B8B0A3",
  erro: "#E5735C",
  ok: "#8FC98B",
  alerta: "#E5A94D",
};

export const espacos = {
  xs: 4,
  s: 8,
  m: 16,
  l: 24,
  xl: 32,
};

export const tipografia = {
  titulo: { fontSize: 26, fontWeight: "700" as const, color: cores.texto },
  subtitulo: { fontSize: 17, fontWeight: "600" as const, color: cores.texto },
  corpo: { fontSize: 15, color: cores.texto, lineHeight: 22 },
  suave: { fontSize: 13, color: cores.textoSuave, lineHeight: 19 },
  numeroGigante: { fontSize: 72, fontWeight: "800" as const, color: cores.ambar },
};
