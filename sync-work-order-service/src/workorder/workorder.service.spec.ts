import { Logger } from '@nestjs/common';
import axios, { AxiosError } from 'axios';
import { PrismaService } from '../prisma/prisma.service';
import { WorkOrderService } from './workorder.service';

describe('WorkOrderService', () => {
  const env = process.env;
  const prisma = {
    workOrder: { upsert: jest.fn() },
    syncState: { upsert: jest.fn() },
  };
  const service = new WorkOrderService(prisma as unknown as PrismaService);
  let logError: jest.SpyInstance;

  beforeEach(() => {
    process.env = {
      ...env,
      'API-Base-URL': 'http://eam',
      'X-API-Key': 'chave-secreta',
      'X-Tenant': 't',
      'X-Organization': 'o',
    };
    logError = jest.spyOn(Logger.prototype, 'error').mockImplementation();
  });

  afterEach(() => {
    process.env = env;
    jest.restoreAllMocks();
    jest.clearAllMocks();
  });

  it('grava a data da OS e compartilha sincronizações simultâneas', async () => {
    const get = jest.spyOn(axios, 'get').mockResolvedValue({
      data: {
        Result: {
          ResultData: {
            NEXTCURSORPOSITION: 0,
            DATARECORD: [
              {
                WORKORDERID: { JOBNUM: '1' },
                TARGETDATE: { YEAR: 1735707600000, MONTH: 2, DAY: 11 },
              },
            ],
          },
        },
      },
    });

    const resultados = await Promise.all([
      service.syncAllWorkOrders(),
      service.syncAllWorkOrders(),
    ]);

    expect(resultados).toEqual([true, true]);
    expect(get).toHaveBeenCalledTimes(1);
    expect(prisma.workOrder.upsert.mock.calls[0][0].update.targetDate).toEqual(
      new Date(2025, 1, 11),
    );
    expect(prisma.syncState.upsert).toHaveBeenCalledTimes(1);
  });

  it('na falha, não marca como atualizado nem registra a chave', async () => {
    jest.spyOn(axios, 'get').mockRejectedValue(
      new AxiosError('timeout', 'ECONNABORTED', {
        headers: { 'x-api-key': 'chave-secreta' },
      } as any),
    );

    await expect(service.syncAllWorkOrders()).resolves.toBe(false);
    expect(prisma.syncState.upsert).not.toHaveBeenCalled();
    expect(logError).toHaveBeenCalled();
    expect(JSON.stringify(logError.mock.calls)).not.toContain('chave-secreta');
  });
});
