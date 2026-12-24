export interface RankingItem {
  name: string;
  value: number;
}

// Datas do EAM: YEAR é o epoch (ms) de 1º de janeiro; MONTH e DAY são numéricos
export function parseEamDate(date: any): Date | null {
  if (!date?.YEAR || !date.MONTH || !date.DAY) return null;
  // +12h evita cair no ano vizinho por causa do fuso do servidor do EAM
  const year = new Date(date.YEAR + 12 * 60 * 60 * 1000).getUTCFullYear();
  return new Date(
    year,
    date.MONTH - 1,
    date.DAY,
    date.HOUR ?? 0,
    date.MINUTE ?? 0,
    date.SECOND ?? 0,
  );
}

/**
 * Data de fechamento da OS. Usa COMPLETEDDATE quando o EAM informa. Sem ela,
 * uma OS que passou a "C" entre duas sincronizações recebe a data da última
 * sincronização completa: na sincronização das 6h, o que aparece fechado foi
 * concluído na véspera, então o dia 1º entra no mês certo.
 * Retorna null quando não há como saber (OS já fechada na primeira carga).
 */
export function resolveClosedAt(params: {
  statusCode: string | null;
  completedDate: Date | null;
  previous?: { statusCode: string | null; closedAt: Date | null };
  lastCompleteSync: Date | null;
}): Date | null {
  const { statusCode, completedDate, previous, lastCompleteSync } = params;
  if (statusCode !== 'C') return null;
  if (completedDate) return completedDate;
  if (previous?.statusCode === 'C') return previous.closedAt;
  return lastCompleteSync;
}

export function intervaloMesAnterior(hoje: Date): { inicio: Date; fim: Date } {
  return {
    inicio: new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1),
    fim: new Date(hoje.getFullYear(), hoje.getMonth(), 1),
  };
}

export function rankingPorTecnico(
  ordens: {
    assignedToPersonName: string | null;
    assignedToPersonCode: string | null;
  }[],
): RankingItem[] {
  const contagem = new Map<string, number>();
  for (const o of ordens) {
    const nome =
      o.assignedToPersonName || o.assignedToPersonCode || 'Indefinido';
    contagem.set(nome, (contagem.get(nome) ?? 0) + 1);
  }
  return [...contagem]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name, 'pt-BR'));
}
