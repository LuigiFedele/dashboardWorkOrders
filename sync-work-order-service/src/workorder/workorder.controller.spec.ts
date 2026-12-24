import { BadGatewayException } from '@nestjs/common';
import { WorkOrderController } from './workorder.controller';
import { WorkOrderService } from './workorder.service';

describe('WorkOrderController', () => {
  const comResultado = (ok: boolean) =>
    new WorkOrderController({
      syncAllWorkOrders: () => Promise.resolve(ok),
    } as unknown as WorkOrderService);

  it('confirma a sincronização completa', async () => {
    await expect(comResultado(true).sync()).resolves.toEqual({
      message: 'Sincronização concluída',
    });
  });

  it('devolve erro quando a sincronização falha', async () => {
    await expect(comResultado(false).sync()).rejects.toThrow(
      BadGatewayException,
    );
  });
});
