import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { PrismaService } from './../prisma/prisma.service';
import axios from 'axios';
import { Cron, CronExpression } from '@nestjs/schedule';
import {
  intervaloMesAnterior,
  parseEamDate,
  rankingPorTecnico,
} from './fechamento';

@Injectable()
export class WorkOrderService implements OnApplicationBootstrap {
  private readonly logger = new Logger(WorkOrderService.name);
  private syncEmAndamento: Promise<boolean> | null = null;

  constructor(private prisma: PrismaService) {}

  // Atualiza ao ligar o computador, sem atrasar a subida da API
  onApplicationBootstrap() {
    void this.syncAllWorkOrders();
  }

  // Retorna true se todas as páginas foram lidas. Chamadas simultâneas
  // compartilham a mesma sincronização.
  @Cron(CronExpression.EVERY_2_HOURS)
  syncAllWorkOrders(): Promise<boolean> {
    this.syncEmAndamento ??= this.executarSync()
      .catch((error) => {
        this.logger.error(`Falha na sincronização: ${error?.message}`);
        return false;
      })
      .finally(() => {
        this.syncEmAndamento = null;
      });
    return this.syncEmAndamento;
  }

  private async executarSync(): Promise<boolean> {
    const faltando = [
      'API-Base-URL',
      'X-API-Key',
      'X-Tenant',
      'X-Organization',
    ].filter((nome) => !process.env[nome]);
    if (faltando.length > 0) {
      this.logger.error(`Configure no .env: ${faltando.join(', ')}`);
      return false;
    }

    let cursor = 0;
    let finished = false;
    let complete = false;
    let processed = 0;

    const syncStartedAt = new Date();

    while (!finished) {
      try {
        const response = await axios.get(process.env['API-Base-URL']!, {
          timeout: 60_000,
          headers: {
            'x-api-key': process.env['X-API-Key']!,
            'tenant': process.env['X-Tenant']!,
            'organization': process.env['X-Organization']!,
            'cursorposition': cursor.toString(),
          },
        });

        const data = response.data?.Result?.ResultData;
        const records = data?.DATARECORD || [];

        for (const item of records) {
          const jobNum = item.WORKORDERID?.JOBNUM ?? null;
          const organizationCode = item.WORKORDERID?.ORGANIZATIONID?.ORGANIZATIONCODE ?? null;
          const workOrderDescription = item.WORKORDERID?.DESCRIPTION ?? null;
          const statusCode = item.STATUS?.STATUSCODE ?? null;
          const equipamentCode = item.EQUIPMENTID?.EQUIPMENTCODE ?? null;
          const equipamentDescription = item.EQUIPMENTID?.DESCRIPTION ?? null;
          const departmentCode = item.DEPARTMENTID?.DEPARTMENTCODE ?? null;
          const classCode = item.CLASSID?.CLASSCODE ?? null;
          const problemCode = item.PROBLEMCODEID?.PROBLEMCODE ?? null;
          const schedgroupCode = item.SCHEDGROUP ?? null;
          const assignedToPersonCode = item.ASSIGNEDTO?.PERSONCODE ?? null;
          const assignedToPersonName = item.ASSIGNEDTO?.DESCRIPTION ?? null;

          if (!jobNum) continue;
          processed++;

          const targetDate = parseEamDate(item.TARGETDATE);

          try {
            await this.prisma.workOrder.upsert({
              where: { jobNum },
              update: {
                organizationCode,
                workOrderDescription,
                statusCode,
                equipamentCode,
                equipamentDescription,
                departmentCode,
                classCode,
                problemCode,
                schedgroupCode,
                assignedToPersonCode,
                assignedToPersonName,
                targetDate,
              },
              create: {
                jobNum,
                organizationCode,
                workOrderDescription,
                statusCode,
                equipamentCode,
                equipamentDescription,
                departmentCode,
                classCode,
                problemCode,
                schedgroupCode,
                assignedToPersonCode,
                assignedToPersonName,
                targetDate,
              },
            });
          } catch (dbError) {
            this.logger.error(`Erro ao salvar a OS ${jobNum}: ${dbError?.message}`);
          }
        }

        cursor = data.NEXTCURSORPOSITION;
        if (!cursor || records.length === 0) {
          finished = true;
          complete = processed > 0;
        }
      } catch (error) {
        // Nunca registrar o erro inteiro: o do axios inclui a chave de API
        this.logger.error(`Erro ao buscar dados da API: ${error?.message}`);
        finished = true;
      }
    }

    if (complete) {
      await this.prisma.syncState.upsert({
        where: { id: 1 },
        update: { lastCompleteAt: syncStartedAt },
        create: { id: 1, lastCompleteAt: syncStartedAt },
      });
    }
    return complete;
  }

  async getAllWorkOrders() {
    return this.prisma.workOrder.findMany();
  }

  async getStatus() {
    const estado = await this.prisma.syncState.findUnique({ where: { id: 1 } });
    return { ultimaSincronizacao: estado?.lastCompleteAt ?? null };
  }

  // Ranking por técnico (DME/DMM) das OS concluídas com data no mês anterior
  async getFechamentoMensal(hoje = new Date()) {
    const { inicio, fim } = intervaloMesAnterior(hoje);
    const ordens = await this.prisma.workOrder.findMany({
      where: {
        statusCode: 'C',
        departmentCode: { in: ['DME', 'DMM'] },
        targetDate: { gte: inicio, lt: fim },
      },
    });

    return {
      ano: inicio.getFullYear(),
      mes: inicio.getMonth() + 1,
      dme: rankingPorTecnico(ordens.filter((o) => o.departmentCode === 'DME')),
      dmm: rankingPorTecnico(ordens.filter((o) => o.departmentCode === 'DMM')),
    };
  }
}
