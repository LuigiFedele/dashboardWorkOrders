import * as React from 'react';
import { fetchUltimaSincronizacao } from '../../api';

// A sincronização roda a cada 2 horas; acima disto, ao menos duas falharam
const LIMITE_MS = 5 * 60 * 60 * 1000;

const formatar = (data: Date) =>
  data.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

const StatusSync = () => {
  const [ultima, setUltima] = React.useState<Date | null>(null);
  const [semConexao, setSemConexao] = React.useState(false);
  const [carregado, setCarregado] = React.useState(false);

  React.useEffect(() => {
    async function atualizar() {
      try {
        setUltima(await fetchUltimaSincronizacao());
        setSemConexao(false);
      } catch {
        setSemConexao(true);
      }
      setCarregado(true);
    }
    atualizar();
    const interval = setInterval(atualizar, 30000);
    return () => clearInterval(interval);
  }, []);

  if (!carregado) return null;

  const desatualizado = semConexao || !ultima || Date.now() - ultima.getTime() > LIMITE_MS;
  const situacao = semConexao ? 'Sem conexão com o servidor' : desatualizado ? 'Dados desatualizados' : 'Atualizado';

  return (
    <div className={`absolute right-6 text-right text-xl ${desatualizado ? 'text-red-700 font-semibold' : 'text-gray-600'}`}>
      <div>{desatualizado ? `⚠ ${situacao}` : situacao}</div>
      <div>{ultima ? formatar(ultima) : 'Nenhuma sincronização'}</div>
    </div>
  );
};

export default StatusSync;
