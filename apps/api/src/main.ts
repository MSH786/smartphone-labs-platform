import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // Demo: allow the local web portals and Expo web. Lock this down per environment in production.
  app.enableCors();
  const port = Number(process.env.PORT ?? 3000);
  // 0.0.0.0 so a phone on the same Wi-Fi can reach the API via your LAN IP.
  await app.listen(port, '0.0.0.0');
  Logger.log(`API listening on http://localhost:${port} (health: /health)`, 'Bootstrap');
}

void bootstrap();
