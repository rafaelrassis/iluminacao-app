// Rate limit simples em memória por IP: 10 requisições por hora.
// Suficiente para o MVP1 em uma única instância (Vercel: por instância de função).

const LIMITE = 10;
const JANELA_MS = 60 * 60 * 1000;

const registros = new Map<string, number[]>();

export function permitido(ip: string): boolean {
  const agora = Date.now();
  const anteriores = (registros.get(ip) ?? []).filter((t) => agora - t < JANELA_MS);
  if (anteriores.length >= LIMITE) {
    registros.set(ip, anteriores);
    return false;
  }
  anteriores.push(agora);
  registros.set(ip, anteriores);

  // limpeza oportunista para o Map não crescer sem limite
  if (registros.size > 5000) {
    for (const [chave, tempos] of registros) {
      if (tempos.every((t) => agora - t >= JANELA_MS)) registros.delete(chave);
    }
  }
  return true;
}
