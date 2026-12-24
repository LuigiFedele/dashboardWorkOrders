import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { bloquearOrigemExterna, ORIGENS_PERMITIDAS } from './seguranca';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.disable('x-powered-by');
  app.use(bloquearOrigemExterna);
  app.enableCors({ origin: ORIGENS_PERMITIDAS, methods: ['GET', 'POST'] });
  // Só este computador acessa a API; no Docker, HOST=0.0.0.0
  await app.listen(process.env.PORT ?? 8080, process.env.HOST ?? '127.0.0.1');
}
bootstrap();
