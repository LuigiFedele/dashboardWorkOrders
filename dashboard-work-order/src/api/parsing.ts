import { MANAGER_MAP, Ordem, RankingItem, STATUS_MAP, TYPE_MAP } from './types';

// Conta as ordens por nome, do maior para o menor
function contarPor(ordens: Ordem[], nome: (o: Ordem) => string): RankingItem[] {
  const contagem = new Map<string, number>();
  ordens.forEach((o) => contagem.set(nome(o), (contagem.get(nome(o)) ?? 0) + 1));
  return Array.from(contagem, ([name, value]) => ({ name, value })).sort(
    (a, b) => b.value - a.value || a.name.localeCompare(b.name, 'pt-BR')
  );
}

const tecnico = (o: Ordem) => o.assignedToPersonName || o.assignedToPersonCode || 'Sem técnico';
const equipamento = (o: Ordem) => o.equipamentDescription || o.equipamentCode || 'Indefinido';
const departamento = (o: Ordem) => o.departmentCode || 'Indefinido';
const supervisor = (o: Ordem) => MANAGER_MAP[o.schedgroupCode || ''] || 'Indefinido';

function porStatus(ordens: Ordem[]): RankingItem[] {
  const contar = (codigos: string[]) =>
    ordens.filter((o) => codigos.includes((o.statusCode || '').toUpperCase())).length;
  const itens = [
    { name: 'Abertas', value: contar(STATUS_MAP.aberto) },
    { name: 'Aguardando', value: contar(STATUS_MAP.aguardando) },
    { name: 'Em Andamento', value: contar(STATUS_MAP.andamento) },
    { name: 'Concluídas', value: contar(STATUS_MAP.fechado) },
  ];
  const outros = ordens.length - itens.reduce((soma, i) => soma + i.value, 0);
  return outros > 0 ? [...itens, { name: 'Outros', value: outros }] : itens;
}

function porTipo(ordens: Ordem[]): RankingItem[] {
  const itens = Object.entries(TYPE_MAP).map(([prefixo, name]) => ({
    name,
    value: ordens.filter((o) => (o.classCode || '').toUpperCase().startsWith(prefixo)).length,
  }));
  const outros = ordens.length - itens.reduce((soma, i) => soma + i.value, 0);
  return outros > 0 ? [...itens, { name: 'Outros', value: outros }] : itens;
}

export function resumirOrdens(ordens: Ordem[]) {
  const concluidas = ordens.filter((o) => o.statusCode === 'C');
  const dme = (o: Ordem) => o.departmentCode === 'DME';
  const dmm = (o: Ordem) => o.departmentCode === 'DMM';
  return {
    total: ordens.length,
    status: porStatus(ordens),
    tipo: porTipo(ordens),
    equipamentos: contarPor(ordens, equipamento),
    departamentos: contarPor(ordens, departamento),
    supervisores: contarPor(ordens, supervisor),
    supervisoresAbertas: contarPor(ordens.filter((o) => o.statusCode === 'SVEX'), supervisor),
    tecnicosDme: contarPor(ordens.filter(dme), tecnico),
    tecnicosDmm: contarPor(ordens.filter(dmm), tecnico),
    concluidasDme: contarPor(concluidas.filter(dme), tecnico),
    concluidasDmm: contarPor(concluidas.filter(dmm), tecnico),
  };
}

export type Resumo = ReturnType<typeof resumirOrdens>;

export function inicioMesAnterior(hoje: Date): Date {
  return new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1);
}

// Ordens cuja data (não a de conclusão) cai no mês anterior
export function filtrarMesAnterior(ordens: Ordem[], hoje: Date): Ordem[] {
  const inicio = inicioMesAnterior(hoje);
  const fim = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
  return ordens.filter((o) => {
    if (!o.targetDate) return false;
    const data = new Date(o.targetDate);
    return data >= inicio && data < fim;
  });
}
