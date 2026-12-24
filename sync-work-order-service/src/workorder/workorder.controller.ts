import {
  BadGatewayException,
  Controller,
  Get,
  HttpCode,
  Post,
} from '@nestjs/common';
import { WorkOrderService } from './workorder.service';

@Controller('workorder')
export class WorkOrderController {
  constructor(private service: WorkOrderService) {}

  @Post('sync')
  @HttpCode(200)
  async sync() {
    if (!(await this.service.syncAllWorkOrders())) {
      throw new BadGatewayException(
        'Sincronização incompleta. Veja o log do backend.',
      );
    }
    return { message: 'Sincronização concluída' };
  }

  @Get('workorders')
  @HttpCode(200)
  async getWorkOrders() {
    return this.service.getAllWorkOrders();
  }

  @Get('status')
  async getStatus() {
    return this.service.getStatus();
  }

  @Get('fechamento-mensal')
  async getFechamentoMensal() {
    return this.service.getFechamentoMensal();
  }
}
