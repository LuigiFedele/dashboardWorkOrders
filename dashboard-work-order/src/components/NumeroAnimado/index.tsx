import * as React from 'react';
import { animate } from 'framer-motion';

// Conta do valor anterior até o novo
const NumeroAnimado = ({ valor }: { valor: number }) => {
  const [exibido, setExibido] = React.useState(0);
  const atual = React.useRef(0);

  React.useEffect(() => {
    const controle = animate(atual.current, valor, {
      duration: 1.4,
      ease: 'easeOut',
      onUpdate: (v) => {
        atual.current = v;
        setExibido(Math.round(v));
      },
    });
    return () => controle.stop();
  }, [valor]);

  return <>{exibido.toLocaleString('pt-BR')}</>;
};

export default NumeroAnimado;
