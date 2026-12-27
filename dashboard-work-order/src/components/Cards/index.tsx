import * as React from 'react';
import { motion } from 'framer-motion';
import { Resumo } from '../../api/parsing';
import NumeroAnimado from '../NumeroAnimado';

const Cards = ({ resumo, cor }: { resumo: Resumo; cor: string }) => {
  // "Outros" aparece só no gráfico
  const cards = [{ name: 'Total de OS', value: resumo.total }, ...resumo.status, ...resumo.tipo].filter(
    (card) => card.name !== 'Outros'
  );
  return (
    <div className="grid grid-cols-10 gap-3">
      {cards.map((card, i) => (
        <motion.div
          key={card.name}
          className="bg-white rounded-lg shadow px-3 py-2 2xl:px-4 2xl:py-3 flex flex-col justify-between h-24 2xl:h-32 min-w-0"
          style={{ borderTop: `5px solid ${cor}` }}
          initial={{ opacity: 0, rotateX: 90 }}
          animate={{ opacity: 1, rotateX: 0 }}
          transition={{ delay: 0.06 * i, duration: 0.5 }}
        >
          <span className="text-gray-600 text-sm 2xl:text-lg leading-tight font-medium">{card.name}</span>
          <span className="text-3xl 2xl:text-4xl font-bold text-gray-900 text-right">
            <NumeroAnimado valor={card.value} />
          </span>
        </motion.div>
      ))}
    </div>
  );
};

export default Cards;
