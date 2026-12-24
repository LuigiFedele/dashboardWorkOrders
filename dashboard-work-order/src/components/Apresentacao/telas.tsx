import * as React from 'react';
import { Resumo } from '../../api/parsing';
import { RankingItem } from '../../api/types';
import Colunas from '../Colunas';
import Ranking from '../Ranking';
import { COR_DME, COR_DMM } from './config';

export interface Tela {
  key: string;
  titulo: string;
  conteudo: React.ReactNode;
}

const temDados = (itens: RankingItem[]) => itens.some((i) => i.value > 0);

// Mesmas telas para as duas versões; as que não têm dados são puladas
export function montarTelas(r: Resumo, cor: string): Tela[] {
  const colunas = (key: string, titulo: string, itens: RankingItem[]) => ({
    key,
    titulo,
    visivel: temDados(itens),
    conteudo: <Colunas itens={itens} cor={cor} />,
  });
  const ranking = (key: string, titulo: string, itens: RankingItem[], limite: number, corBarra = cor) => ({
    key,
    titulo,
    visivel: temDados(itens),
    conteudo: <Ranking itens={itens} cor={corBarra} limite={limite} />,
  });

  return [
    {
      key: 'tecnicos',
      titulo: 'OS por técnico · DME e DMM',
      visivel: true,
      conteudo: (
        <div className="h-full flex gap-16">
          <Ranking titulo="DME · Elétrica" itens={r.tecnicosDme} cor={COR_DME} limite={10} />
          <Ranking titulo="DMM · Mecânica" itens={r.tecnicosDmm} cor={COR_DMM} limite={10} />
        </div>
      ),
    },
    colunas('status', 'Ordens por status', r.status),
    colunas('tipo', 'Ordens por tipo', r.tipo),
    ranking('equipamentos', 'Top 5 equipamentos com mais OS', r.equipamentos, 5),
    colunas('departamentos', 'Ordens por departamento', r.departamentos.slice(0, 8)),
    ranking('supervisores', 'Ordens por supervisor', r.supervisores, 11),
    ranking('mecanicos', 'Top 5 mecânicos que mais concluíram OS', r.concluidasDmm, 5, COR_DMM),
    ranking('eletricistas', 'Top 5 eletricistas que mais concluíram OS', r.concluidasDme, 5, COR_DME),
    ranking('abertas', 'Ordens abertas por supervisor', r.supervisoresAbertas, 11),
  ].filter((tela) => tela.visivel);
}
