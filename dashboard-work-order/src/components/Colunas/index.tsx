import * as React from 'react';
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { RankingItem } from '../../api/types';

const Colunas = ({ itens, cor }: { itens: RankingItem[]; cor: string }) => (
  <ResponsiveContainer width="100%" height="100%">
    <BarChart data={itens} margin={{ top: 45, right: 20, left: 20, bottom: 10 }}>
      <CartesianGrid vertical={false} stroke="#e5e7eb" />
      <XAxis dataKey="name" interval={0} tickLine={false} tick={{ fontSize: 24, fill: '#374151' }} height={45} />
      <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 18, fill: '#6b7280' }} />
      <Bar dataKey="value" fill={cor} radius={[6, 6, 0, 0]} maxBarSize={170} animationDuration={1200}>
        <LabelList dataKey="value" position="top" fontSize={34} fontWeight="bold" fill="#111827" />
      </Bar>
    </BarChart>
  </ResponsiveContainer>
);

export default Colunas;
