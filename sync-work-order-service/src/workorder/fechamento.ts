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
