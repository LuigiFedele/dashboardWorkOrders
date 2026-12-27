import * as React from 'react';
import { fetchOrdens } from '../api';
import { Ordem } from '../api/types';

// null até a primeira resposta do backend
export function useOrdensData(): Ordem[] | null {
  const [ordens, setOrdens] = React.useState<Ordem[] | null>(null);

  React.useEffect(() => {
    async function atualizar() {
      try {
        setOrdens(await fetchOrdens());
      } catch (error) {
        console.error('Erro ao buscar ordens:', error);
      }
    }
    atualizar();
    const interval = setInterval(atualizar, 30000);
    return () => clearInterval(interval);
  }, []);

  return ordens;
}
