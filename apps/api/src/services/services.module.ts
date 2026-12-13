import { Module } from '@nestjs/common';
import { ServicesController } from './services.controller.js';
import { InMemoryServicesRepository, ServicesRepository } from './services.repository.js';

@Module({
  controllers: [ServicesController],
  providers: [{ provide: ServicesRepository, useClass: InMemoryServicesRepository }],
  exports: [ServicesRepository],
})
export class ServicesModule {}
