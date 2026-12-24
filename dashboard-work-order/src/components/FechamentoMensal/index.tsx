import * as React from 'react';
import { FechamentoMensalData, RankingItem } from '../../api/types';
import { CHART_DIMENSIONS } from '../OrdensChart/chartConfig';

const MAX_LINHAS = 10;

interface RankingProps {
  titulo: string;
  cor: string;
  itens: RankingItem[];
}

const Ranking = ({ titulo, cor, itens }: RankingProps) => {
  const visiveis = itens.slice(0, MAX_LINHAS);
  const maior = visiveis[0]?.value || 1;
  const total = itens.reduce((soma, item) => soma + item.value, 0);

  return (
    <section className="flex-1 min-w-0 flex flex-col">
      <div className="flex items-baseline justify-between border-b-2 border-gray-200 pb-2 mb-2">
        <h3 className="text-2xl font-semibold text-gray-800">{titulo}</h3>
        <span className="text-2xl text-gray-600">
          <strong className="text-gray-900">{total}</strong> concluídas
        </span>
      </div>
      {visiveis.length === 0 && (
        <p className="text-2xl text-gray-500 text-center mt-20">Nenhuma OS concluída registrada no mês</p>
      )}
      <ol>
        {visiveis.map((item, index) => (
          <li key={item.name} className="flex items-center gap-4" style={{ height: 54 }}>
            <span className="w-10 text-2xl font-bold text-gray-500 text-right">{index + 1}º</span>
            <div className="flex-1 min-w-0">
              <div className="text-xl text-gray-800 truncate">{item.name}</div>
              <div
                className="rounded-r"
                style={{ height: 12, width: `${(item.value / maior) * 100}%`, backgroundColor: cor }}
              />
            </div>
            <span className="w-16 text-3xl font-bold text-gray-900 text-right">{item.value}</span>
          </li>
        ))}
      </ol>
      {itens.length > MAX_LINHAS && (
        <p className="text-lg text-gray-500 mt-1">+ {itens.length - MAX_LINHAS} técnicos</p>
      )}
    </section>
  );
};

const FechamentoMensal = ({ data }: { data: FechamentoMensalData | null }) => {
  if (!data) {
    return (
      <div className="flex items-center justify-center text-2xl text-gray-500" style={{ height: CHART_DIMENSIONS.height }}>
        Fechamento mensal indisponível
      </div>
    );
  }

  const mes = new Date(data.ano, data.mes - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  return (
    <div className="flex flex-col" style={{ height: CHART_DIMENSIONS.height }}>
      <p className="text-2xl text-gray-600 text-center mb-2">
        OS concluídas em <strong className="text-gray-900">{mes}</strong>
        {data.parcial && <span> · dados parciais, o registro começou depois do início do mês</span>}
      </p>
      <div className="flex gap-16 flex-1 min-h-0">
        <Ranking titulo="DME · Elétrica" cor="#2a78d6" itens={data.dme} />
        <Ranking titulo="DMM · Mecânica" cor="#1baf7a" itens={data.dmm} />
      </div>
    </div>
  );
};

export default FechamentoMensal;
