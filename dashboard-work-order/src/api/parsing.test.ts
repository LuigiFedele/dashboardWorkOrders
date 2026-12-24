import { filtrarMesAnterior, resumirOrdens } from './parsing';
import { Ordem } from './types';

const os = (dados: Partial<Ordem>): Ordem => ({
  jobNum: '1',
  statusCode: 'C',
  equipamentCode: null,
  equipamentDescription: null,
  departmentCode: 'DME',
  classCode: null,
  schedgroupCode: null,
  assignedToPersonCode: null,
  assignedToPersonName: 'Ana',
  targetDate: null,
  ...dados,
});
const em = (ano: number, mes: number, dia: number) =>
  os({ targetDate: new Date(ano, mes - 1, dia).toISOString() });

test('mês anterior inclui do primeiro ao último dia, e só ele', () => {
  const dentro = [em(2026, 2, 1), em(2026, 2, 28)];
  const fora = [em(2026, 1, 31), em(2026, 3, 1), em(2025, 2, 10), os({})];
  expect(filtrarMesAnterior([...dentro, ...fora], new Date(2026, 2, 15))).toEqual(dentro);
});

test('em janeiro, o mês anterior é dezembro do ano passado', () => {
  const dezembro = em(2026, 12, 31);
  expect(filtrarMesAnterior([dezembro, em(2027, 1, 1)], new Date(2027, 0, 1))).toEqual([dezembro]);
});

test('ranking DME/DMM conta todas as OS, em ordem', () => {
  const r = resumirOrdens([
    os({ assignedToPersonName: 'Ana' }),
    os({ assignedToPersonName: 'Bia', statusCode: 'EXEC' }),
    os({ assignedToPersonName: 'Bia', statusCode: 'SVEX' }),
    os({ assignedToPersonName: 'Caio', departmentCode: 'DMM' }),
  ]);
  expect(r.tecnicosDme).toEqual([{ name: 'Bia', value: 2 }, { name: 'Ana', value: 1 }]);
  expect(r.tecnicosDmm).toEqual([{ name: 'Caio', value: 1 }]);
  expect(r.concluidasDme).toEqual([{ name: 'Ana', value: 1 }]);
});

test('PM é Projetos e Melhorias', () => {
  const { tipo } = resumirOrdens([os({ classCode: 'PM-SEGU' })]);
  expect(tipo.find((t) => t.value === 1)?.name).toBe('Projetos e Melhorias');
});
