import { parseEamDate } from './eam-date';

describe('parseEamDate', () => {
  it('converte a data do EAM', () => {
    const d = parseEamDate({ YEAR: 1735707600000, MONTH: 2, DAY: 11 });
    expect(d).toEqual(new Date(2025, 1, 11));
  });

  it('devolve null sem data', () => {
    expect(parseEamDate(null)).toBeNull();
  });
});
