import * as React from 'react';
import Apresentacao from './components/Apresentacao';
import StatusSync from './components/StatusSync';
import { useOrdensData } from './hooks/useOrdensData';
import logoEctx from './assets/logo-ectx.svg';

function App() {
  const ordens = useOrdensData();

  React.useEffect(() => {
    const reloadTimeout = setTimeout(() => {
      window.location.reload();
    }, 3 * 60 * 60 * 1000); // 3 horas

    return () => clearTimeout(reloadTimeout);
  }, []);

  return (
    <div className="h-screen bg-gray-100 flex flex-col overflow-hidden">
      <header className="relative z-10 flex items-center justify-center gap-6 bg-white shadow p-1">
        <img src={logoEctx} alt="Eucatex" className="object-contain" style={{ width: 300, height: 72 }} />
        <h1 className="text-4xl font-bold text-gray-800">Acompanhamento ordens de serviço</h1>
        <StatusSync />
      </header>
      {ordens ? (
        <Apresentacao ordens={ordens} />
      ) : (
        <main className="flex-1 flex items-center justify-center text-3xl text-gray-600">Carregando ordens de serviço…</main>
      )}
      <footer className="text-center text-sm font-medium py-1">
        Desenvolvido por Luigi Fedele –{' '}
        <a href="https://github.com/LuigiFedele" target="_blank" rel="noopener noreferrer" className="text-blue-500 underline">
          GitHub
        </a>
      </footer>
    </div>
  );
}

export default App;
