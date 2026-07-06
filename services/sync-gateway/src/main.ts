import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SyncGatewayModule } from './sync-gateway.module';

async function bootstrap() {
  const app = await NestFactory.create(SyncGatewayModule);

  app.setGlobalPrefix('api/v1/sync');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  app.enableCors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  });

  const port = process.env.SYNC_PORT || 4000;
  await app.listen(port);
  console.log(`Sync Gateway running on port ${port}`);
}

bootstrap();
