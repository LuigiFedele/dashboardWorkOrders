import { Ordem } from './types';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

async function buscar(caminho: string) {
  const response = await fetch(`${API_URL}${caminho}`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return await response.json();
}

export function fetchOrdens(): Promise<Ordem[]> {
  return buscar('/workorder/workorders');
}

// Data da última sincronização completa com o EAM
export async function fetchUltimaSincronizacao(): Promise<Date | null> {
  const { ultimaSincronizacao } = await buscar('/workorder/status');
  return ultimaSincronizacao ? new Date(ultimaSincronizacao) : null;
}
