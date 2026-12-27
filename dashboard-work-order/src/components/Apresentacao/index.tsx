import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { filtrarMesAnterior, inicioMesAnterior, resumirOrdens } from '../../api/parsing';
import { Ordem } from '../../api/types';
import Cards from '../Cards';
import NumeroAnimado from '../NumeroAnimado';
import { COR_FECHAMENTO, COR_GERAL, SEGUNDOS_ABERTURA, SEGUNDOS_POR_TELA } from './config';
import { montarTelas } from './telas';

const ABERTURA = -1;

function montarVersoes(ordens: Ordem[]) {
  const hoje = new Date();
  const mes = inicioMesAnterior(hoje).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  const geral = resumirOrdens(ordens);
  const fechamento = resumirOrdens(filtrarMesAnterior(ordens, hoje));
  return [
    { nome: 'Visão geral', periodo: 'Todas as ordens de serviço', cor: COR_GERAL, resumo: geral, telas: montarTelas(geral, COR_GERAL) },
    { nome: 'Fechamento do mês', periodo: mes, cor: COR_FECHAMENTO, resumo: fechamento, telas: montarTelas(fechamento, COR_FECHAMENTO) },
  ];
}

const Apresentacao = ({ ordens }: { ordens: Ordem[] }) => {
  const versoes = React.useMemo(() => montarVersoes(ordens), [ordens]);
  const [posicao, setPosicao] = React.useState({ versao: 0, tela: ABERTURA });

  // A atualização dos dados não pode reiniciar o tempo da tela atual
  const versoesRef = React.useRef(versoes);
  versoesRef.current = versoes;

  const naAbertura = posicao.tela === ABERTURA;
  const duracao = naAbertura ? SEGUNDOS_ABERTURA : SEGUNDOS_POR_TELA;

  React.useEffect(() => {
    const timeout = setTimeout(() => {
      setPosicao(({ versao, tela }) =>
        tela + 1 < versoesRef.current[versao].telas.length
          ? { versao, tela: tela + 1 }
          : { versao: (versao + 1) % versoesRef.current.length, tela: ABERTURA }
      );
    }, duracao * 1000);
    return () => clearTimeout(timeout);
  }, [posicao, duracao]);

  const { nome, periodo, cor, resumo, telas } = versoes[posicao.versao];
  const tela = telas[Math.min(Math.max(posicao.tela, 0), telas.length - 1)];

  return (
    <main className="relative flex-1 min-h-0 overflow-hidden">
      <AnimatePresence>
        {naAbertura ? (
          <motion.div
            key={`abertura-${posicao.versao}`}
            className="absolute inset-0 flex flex-col items-center justify-center text-white"
            style={{ backgroundColor: cor }}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.7, ease: 'easeInOut' }}
          >
            <motion.h2
              className="text-8xl font-bold"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.5 }}
            >
              {nome}
            </motion.h2>
            <motion.p
              className="text-5xl mt-6"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.85, duration: 0.5 }}
            >
              {periodo}
            </motion.p>
            <motion.p
              className="text-6xl font-bold mt-14"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1.1, type: 'spring' }}
            >
              <NumeroAnimado valor={resumo.total} /> OS
            </motion.p>
          </motion.div>
        ) : (
          <motion.div
            key={`versao-${posicao.versao}`}
            className="absolute inset-0 flex flex-col gap-3 p-3"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.7, ease: 'easeInOut' }}
          >
            <div className="rounded-lg text-white px-6 py-2 flex items-center gap-6" style={{ backgroundColor: cor }}>
              <span className="text-2xl 2xl:text-3xl font-bold whitespace-nowrap">{nome}</span>
              <span className="text-2xl 2xl:text-3xl whitespace-nowrap">{periodo}</span>
              <div className="flex-1 flex gap-2 ml-6">
                {telas.map((t, i) => (
                  <div key={t.key} className="flex-1 h-2 rounded bg-white/30 overflow-hidden">
                    {i <= posicao.tela && (
                      <motion.div
                        className="h-full bg-white origin-left"
                        initial={{ scaleX: i < posicao.tela ? 1 : 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: SEGUNDOS_POR_TELA, ease: 'linear' }}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
            <Cards resumo={resumo} cor={cor} />
            <div className="relative flex-1 min-h-0">
              <AnimatePresence mode="wait">
                <motion.div
                  key={tela.key}
                  className="absolute inset-0 bg-white rounded-xl shadow px-8 py-3 2xl:py-5 flex flex-col"
                  initial={{ opacity: 0, x: 120 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -120 }}
                  transition={{ duration: 0.4 }}
                >
                  <h2 className="text-2xl 2xl:text-4xl font-semibold text-gray-900 text-center mb-1 2xl:mb-4">{tela.titulo}</h2>
                  <div className="flex-1 min-h-0 flex flex-col">{tela.conteudo}</div>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
};

export default Apresentacao;
