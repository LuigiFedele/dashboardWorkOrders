import { Injectable } from '@nestjs/common';
import { PrismaService } from './../prisma/prisma.service';
import axios from 'axios';
import { Cron, CronExpression } from '@nestjs/schedule';
import {
  intervaloMesAnterior,
  parseEamDate,
  rankingPorTecnico,
  resolveClosedAt,
} from './fechamento';

@Injectable()
export class WorkOrderService {
  constructor(private prisma: PrismaService) {}

  @Cron(CronExpression.EVERY_DAY_AT_6AM)
  async syncAllWorkOrders() {
    let cursor = 0;
    let finished = false;
    let complete = false;
    let processed = 0;

    const syncStartedAt = new Date();
    const syncState = await this.prisma.syncState.findUnique({
      where: { id: 1 },
    });
    const known = new Map(
      (
        await this.prisma.workOrder.findMany({
          select: { jobNum: true, statusCode: true, closedAt: true },
        })
      ).map((o) => [o.jobNum, o]),
    );

    while (!finished) {
      try {
        const response = await axios.get(process.env['API-Base-URL']!, {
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

          const closedAt = resolveClosedAt({
            statusCode,
            completedDate: parseEamDate(item.COMPLETEDDATE),
            previous: known.get(jobNum),
            lastCompleteSync: syncState?.lastCompleteAt ?? null,
          });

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
                closedAt,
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
                closedAt,
              },
            });
          } catch (dbError) {
            console.error('Erro ao salvar no banco:', dbError, item);
          }
        }

        cursor = data.NEXTCURSORPOSITION;
        if (!cursor || records.length === 0) {
          finished = true;
          complete = processed > 0;
        }
      } catch (error) {
        console.error('Erro ao buscar dados da API:', error);
        finished = true;
      }
    }

    // Só uma sincronização completa serve de referência para datar fechamentos
    if (complete) {
      await this.prisma.syncState.upsert({
        where: { id: 1 },
        update: { lastCompleteAt: syncStartedAt },
        create: {
          id: 1,
          firstCompleteAt: syncStartedAt,
          lastCompleteAt: syncStartedAt,
        },
      });
    }
  }

  async getAllWorkOrders() {
    return this.prisma.workOrder.findMany();
  }

  // Ranking de OS concluídas por técnico (DME/DMM) no mês anterior
  async getFechamentoMensal(hoje = new Date()) {
    const { inicio, fim } = intervaloMesAnterior(hoje);
    const [ordens, semData, syncState] = await Promise.all([
      this.prisma.workOrder.findMany({
        where: {
          statusCode: 'C',
          departmentCode: { in: ['DME', 'DMM'] },
          closedAt: { gte: inicio, lt: fim },
        },
      }),
      this.prisma.workOrder.count({
        where: {
          statusCode: 'C',
          departmentCode: { in: ['DME', 'DMM'] },
          closedAt: null,
        },
      }),
      this.prisma.syncState.findUnique({ where: { id: 1 } }),
    ]);

    return {
      ano: inicio.getFullYear(),
      mes: inicio.getMonth() + 1,
      // O acompanhamento começou depois do início do mês e há OS sem data
      parcial:
        !syncState || (syncState.firstCompleteAt > inicio && semData > 0),
      dme: rankingPorTecnico(ordens.filter((o) => o.departmentCode === 'DME')),
      dmm: rankingPorTecnico(ordens.filter((o) => o.departmentCode === 'DMM')),
    };
  }
}
