export interface RankingItem {
  name: string;
  value: number;
}

export interface Ordem {
  jobNum: string;
  statusCode: string | null;
  equipamentCode: string | null;
  equipamentDescription: string | null;
  departmentCode: string | null;
  classCode: string | null;
  schedgroupCode: string | null;
  assignedToPersonCode: string | null;
  assignedToPersonName: string | null;
  targetDate: string | null; // Data da OS
}

export interface StatusMap {
  aberto: string[];
  fechado: string[];
  andamento: string[];
  aguardando: string[];
}

export interface ManagerMap {
  [schedgroupCode: string]: string;
}

export const STATUS_MAP: StatusMap = {
  aberto: ['SVEX', 'PROG'],
  fechado: ['C', 'CANC', 'REJ'],
  andamento: ['EXEC', 'EMAN','ANFA',],
  aguardando: ['A', 'AGAT', 'AGET', 'AGMO', 'AGPA', 'AGRF', 'AMAT', 'APRG', 'PAUS', 'PROJ', 'Q', 'R'], 
};

// Prefixo do classCode -> nome exibido
export const TYPE_MAP: Record<string, string> = {
  'COR-': 'Corretivas',
  'PRV-': 'Preventivas',
  'PDT-': 'Preditivas',
  'PM-': 'Projetos e Melhorias',
  'EST-': 'Estratégicas',
};

export const MANAGER_MAP: ManagerMap = {
  RM013: 'Adilson Minichello',
  RM011: 'Albert Assis',
  RM007: 'Carlos Felipini',
  RM029: 'Cledson Gasparoto',
  RM022: 'Gilson Silesio',
  RM012: 'Marcio Costa',
  RM023: 'Marco Cignoni',
  RM021: 'Rodrigo Cesar',
  RM008: 'Sergio Barbosa',
  RM050: 'William Catharino',
  // RM073: 'Luigi Fedele',
}
