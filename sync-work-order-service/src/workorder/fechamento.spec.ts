import {
  intervaloMesAnterior,
  parseEamDate,
  rankingPorTecnico,
} from './fechamento';

describe('fechamento mensal', () => {
  it('converte a data do EAM', () => {
    const d = parseEamDate({ YEAR: 1735707600000, MONTH: 2, DAY: 11 });
    expect(d).toEqual(new Date(2025, 1, 11));
    expect(parseEamDate(null)).toBeNull();
  });

  it('em janeiro, o mês anterior é dezembro do ano passado', () => {
    expect(intervaloMesAnterior(new Date(2027, 0, 1, 6))).toEqual({
      inicio: new Date(2026, 11, 1),
      fim: new Date(2027, 0, 1),
    });
  });

  it('ordena do maior para o menor', () => {
    const os = (n: string | null) => ({
      assignedToPersonName: n,
      assignedToPersonCode: null,
    });
    expect(
      rankingPorTecnico([os('Bia'), os('Ana'), os('Bia'), os(null)]),
    ).toEqual([
      { name: 'Bia', value: 2 },
      { name: 'Ana', value: 1 },
      { name: 'Indefinido', value: 1 },
    ]);
  });
});
