import * as React from 'react';
import { motion } from 'framer-motion';
import { RankingItem } from '../../api/types';
import NumeroAnimado from '../NumeroAnimado';

interface RankingProps {
  itens: RankingItem[];
  cor: string;
  limite: number;
  titulo?: string;
}

const Ranking = ({ itens, cor, limite, titulo }: RankingProps) => {
  const visiveis = itens.slice(0, limite);
  const maior = visiveis[0]?.value || 1;
  const total = itens.reduce((soma, item) => soma + item.value, 0);

  return (
    <section className="flex-1 min-w-0 min-h-0 flex flex-col">
      {titulo && (
        <div className="flex items-baseline justify-between border-b-2 border-gray-200 pb-1 mb-1 2xl:pb-2 2xl:mb-2 text-xl 2xl:text-2xl">
          <h3 className="font-semibold text-gray-800">{titulo}</h3>
          <span className="text-gray-600">
            <strong className="text-gray-900">{total.toLocaleString('pt-BR')}</strong> OS
          </span>
        </div>
      )}
      {visiveis.length === 0 && <p className="text-2xl text-gray-500 text-center mt-20">Nenhuma OS no período</p>}
      <ol className="flex-1 min-h-0 flex flex-col">
        {visiveis.map((item, i) => (
          <motion.li
            key={item.name}
            className="flex-1 min-h-0 flex items-center gap-4"
            style={{ maxHeight: 110 }}
            initial={{ opacity: 0, x: -60 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.12 * i, duration: 0.45 }}
          >
            <span className="w-12 text-lg 2xl:text-2xl font-bold text-gray-500 text-right">{i + 1}º</span>
            <div className="flex-1 min-w-0">
              <div className="text-base 2xl:text-2xl leading-tight 2xl:leading-tight text-gray-800 truncate">{item.name}</div>
              <motion.div
                className="rounded-r h-1.5 2xl:h-3 2xl:mt-1"
                style={{ backgroundColor: cor }}
                initial={{ width: 0 }}
                animate={{ width: `${(item.value / maior) * 100}%` }}
                transition={{ delay: 0.12 * i + 0.2, duration: 0.9, ease: 'easeOut' }}
              />
            </div>
            <span className="w-24 text-2xl 2xl:text-4xl font-bold text-gray-900 text-right">
              <NumeroAnimado valor={item.value} />
            </span>
          </motion.li>
        ))}
      </ol>
      {itens.length > limite && <p className="text-lg text-gray-500">+ {itens.length - limite} não exibidos</p>}
    </section>
  );
};

export default Ranking;
