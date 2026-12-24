import { NextFunction, Request, Response } from 'express';

export const ORIGENS_PERMITIDAS = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
];

// CORS só impede a leitura da resposta. Isto impede que outro site aberto no
// navegador dispare a sincronização.
export function bloquearOrigemExterna(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const { origin } = req.headers;
  if (origin && !ORIGENS_PERMITIDAS.includes(origin)) {
    res.status(403).json({ message: 'Origem não permitida' });
    return;
  }
  next();
}
