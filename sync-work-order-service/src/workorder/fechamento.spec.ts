import {
  intervaloMesAnterior,
  parseEamDate,
  rankingPorTecnico,
  resolveClosedAt,
} from './fechamento';

describe('fechamento mensal', () => {
  const ultimaSync = new Date(2026, 10, 30, 6);
  const base = { completedDate: null, lastCompleteSync: ultimaSync };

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

  it('prefere COMPLETEDDATE', () => {
    const completedDate = new Date(2026, 9, 5);
    expect(resolveClosedAt({ ...base, statusCode: 'C', completedDate })).toBe(
      completedDate,
    );
  });

  it('data a OS que fechou desde a última sincronização, nova ou conhecida', () => {
    const previous = { statusCode: 'EXEC', closedAt: null };
    expect(resolveClosedAt({ ...base, statusCode: 'C', previous })).toBe(
      ultimaSync,
    );
    expect(resolveClosedAt({ ...base, statusCode: 'C' })).toBe(ultimaSync);
  });

  it('mantém a data já registrada e a ausência dela', () => {
    const closedAt = new Date(2026, 9, 5);
    expect(
      resolveClosedAt({
        ...base,
        statusCode: 'C',
        previous: { statusCode: 'C', closedAt },
      }),
    ).toBe(closedAt);
    expect(
      resolveClosedAt({
        ...base,
        statusCode: 'C',
        previous: { statusCode: 'C', closedAt: null },
      }),
    ).toBeNull();
  });

  it('não inventa data na primeira carga e limpa ao reabrir', () => {
    expect(
      resolveClosedAt({ ...base, statusCode: 'C', lastCompleteSync: null }),
    ).toBeNull();
    expect(
      resolveClosedAt({
        ...base,
        statusCode: 'EXEC',
        previous: { statusCode: 'C', closedAt: ultimaSync },
      }),
    ).toBeNull();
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
