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
